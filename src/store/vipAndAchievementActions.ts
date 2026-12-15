import { ACHIEVEMENTS, getAchievementMetricValue } from '../data/achievements';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp } from '../engine/cookingEngine';
import { applyCoinIncomeWithDebtRepayment } from './financeAndPayroll';
import { computeLuxuryScore } from './storeHelpers';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS NHẬN THƯỞNG 60 THÀNH TỰU DÀI HẠN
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
