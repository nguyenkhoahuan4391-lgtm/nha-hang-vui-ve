import { ACHIEVEMENTS, getAchievementMetricValue } from '../data/achievements';
import { generateDailyVipOrders, getTodayDayKey } from '../data/vipOrders';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp } from '../engine/cookingEngine';
import { applyCoinIncomeWithDebtRepayment } from './financeAndPayroll';
import { computeLuxuryScore } from './storeHelpers';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS ĐƠN ĐẶT TIỆC VIP HẰNG NGÀY & NHẬN THƯỞNG 60 THÀNH TỰU DÀI HẠN
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createVipAndAchievementActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void
) {
  return {
    deliverToVipOrder(orderId: string): void {
      const s = getState();
      const order = s.vipOrders.find((o) => o.id === orderId);
      if (!order || order.completed) return;

      let anyDelivered = false;
      const nextFurniture = s.furniture.map((f) => ({
        ...f,
        counterState: f.counterState ? { ...f.counterState } : undefined,
      }));

      const nextReqs = order.requirements.map((req) => {
        let needed = req.platesRequired - req.platesDelivered;
        let deliveredNow = 0;
        if (needed > 0) {
          for (const item of nextFurniture) {
            const cs = item.counterState;
            if (cs && cs.recipeId === req.recipeId && cs.servingsRemaining > 0 && needed > 0) {
              const take = Math.min(needed, cs.servingsRemaining);
              cs.servingsRemaining -= take;
              if (cs.servingsRemaining <= 0) cs.recipeId = null;
              needed -= take;
              deliveredNow += take;
              anyDelivered = true;
            }
          }
        }
        return { ...req, platesDelivered: req.platesDelivered + deliveredNow };
      });

      if (!anyDelivered) {
        return showToast(
          'Chưa có đĩa món cần giao trên Quầy thức ăn! Hãy nấu và bưng ra Quầy trước nhé.'
        );
      }

      const nowCompleted = nextReqs.every((r) => r.platesDelivered >= r.platesRequired);
      const nextOrders = s.vipOrders.map((o) =>
        o.id === orderId ? { ...o, requirements: nextReqs, completed: nowCompleted } : o
      );

      if (nowCompleted) {
        const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, order.rewardCoins);
        const lvRes = applyExpAndLevelUp(s.level, s.exp, order.rewardExp);
        soundEngine.playSfx('fanfare');
        setState({
          furniture: nextFurniture,
          vipOrders: nextOrders,
          coins: repaid.coins,
          unpaidSalaryDebt: repaid.unpaidSalaryDebt,
          level: lvRes.level,
          exp: lvRes.exp,
          zingStars: s.zingStars + order.rewardStars,
          consumables: {
            ...s.consumables,
            [order.rewardConsumable]: (s.consumables[order.rewardConsumable] ?? 0) + 1,
          },
          stats: {
            ...s.stats,
            totalCoinsEarned: s.stats.totalCoinsEarned + order.rewardCoins,
            vipCompleted: s.stats.vipCompleted + 1,
          },
        });
        showToast(
          repaid.repaidDebt > 0
            ? `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
            : `Hoàn tất ${order.title}! Nhận +${order.rewardCoins.toLocaleString('vi-VN')} Xu & +${order.rewardStars} Zing Sao!`
        );
      } else {
        soundEngine.playSfx('coin_gain');
        setState({ furniture: nextFurniture, vipOrders: nextOrders });
        showToast('Đã giao một phần đĩa lên bàn Tiệc VIP! Hãy nấu thêm các món còn thiếu.');
      }
    },

    refreshVipOrdersFree(): void {
      const s = getState();
      const today = getTodayDayKey();
      const usedToday = s.vipDayKey === today ? s.vipRefreshCount : 0;
      if (usedToday >= 1) {
        return showToast('Hôm nay bạn đã dùng lượt đổi Đơn Tiệc VIP miễn phí rồi!');
      }
      const nextSeed = usedToday + 1;
      const fresh = generateDailyVipOrders(today, s.level, s.recipeMastery, nextSeed);
      setState({
        vipDayKey: today,
        vipRefreshCount: nextSeed,
        vipOrders: fresh,
      });
      showToast('Đã làm mới danh sách 3 Đơn Đặt Tiệc VIP hôm nay!');
    },

    claimAchievement(achId: string): void {
      const s = getState();
      if (s.claimedAchievements.includes(achId)) return;
      const def = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!def) return;

      const cur = getAchievementMetricValue(def.metric, {
        level: s.level,
        gridSize: s.gridSize,
        popularity: s.popularity,
        luxuryScore: computeLuxuryScore(s),
        furniture: s.furniture,
        staff: s.staff,
        recipeMastery: s.recipeMastery,
        stats: s.stats,
      });
      if (cur < def.target) return;

      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, def.rewardCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, def.rewardExp);
      soundEngine.playSfx('fanfare');
      setState({
        coins: repaid.coins,
        unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        level: lvRes.level,
        exp: lvRes.exp,
        zingStars: s.zingStars + def.rewardStars,
        claimedAchievements: [...s.claimedAchievements, achId],
        stats: { ...s.stats, totalCoinsEarned: s.stats.totalCoinsEarned + def.rewardCoins },
      });
      showToast(
        repaid.repaidDebt > 0
          ? `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
          : `Nhận thành tựu "${def.title}": +${def.rewardCoins.toLocaleString('vi-VN')} Xu & +${def.rewardStars} Sao!`
      );
    },

    claimAllAchievements(): void {
      const s = getState();
      const lux = computeLuxuryScore(s);
      const ready = ACHIEVEMENTS.filter((def) => {
        if (s.claimedAchievements.includes(def.id)) return false;
        const cur = getAchievementMetricValue(def.metric, {
          level: s.level,
          gridSize: s.gridSize,
          popularity: s.popularity,
          luxuryScore: lux,
          furniture: s.furniture,
          staff: s.staff,
          recipeMastery: s.recipeMastery,
          stats: s.stats,
        });
        return cur >= def.target;
      });
      if (ready.length === 0) return;

      let totalCoins = 0;
      let totalExp = 0;
      let totalStars = 0;
      const ids: string[] = [];
      for (const r of ready) {
        totalCoins += r.rewardCoins;
        totalExp += r.rewardExp;
        totalStars += r.rewardStars;
        ids.push(r.id);
      }

      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, totalCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, totalExp);
      soundEngine.playSfx('fanfare');
      setState({
        coins: repaid.coins,
        unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        level: lvRes.level,
        exp: lvRes.exp,
        zingStars: s.zingStars + totalStars,
        claimedAchievements: [...s.claimedAchievements, ...ids],
        stats: { ...s.stats, totalCoinsEarned: s.stats.totalCoinsEarned + totalCoins },
      });
      showToast(
        repaid.repaidDebt > 0
          ? `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
          : `Đã nhận gộp ${ready.length} Thành tựu (+${totalCoins.toLocaleString('vi-VN')} Xu, +${totalStars} Sao)!`
      );
    },
  };
}
