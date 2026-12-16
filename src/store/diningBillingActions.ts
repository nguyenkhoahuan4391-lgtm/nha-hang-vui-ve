import { evaluateMasteryProgress } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp } from '../engine/cookingEngine';
import {
  appendReviewBounded,
  createCustomerReviewEntry,
  MIN_POPULARITY_FLOOR,
} from '../engine/customerReviews';
import { applyCustomerPaidToHardTrackers, resetHappyStreakOnWalkout } from '../engine/hardAchievementTracker';
import {
  applyBelugaCounterMasteryBoost, applyDiamondTablePayrollRefund, applyPinataComboProgress,
} from '../engine/v224Mechanics';
import { extendActiveBuffsFromBrittany, getCelestialOrbStatus } from '../engine/v225CelestialMechanics';
import { applyRisottoMarksOnCounters } from '../engine/veniceMechanics';
import type { CuisineId, OrderedDishItem, PlacedFurniture } from '../types/game';
import {
  computeCustomerBillBreakdown,
  type CustomerPaymentExtras,
  hasPhoenixBuddhaStocked,
  pickWeightedRecipeId,
  pullSinglePlateFromCounter,
  shouldPreserveSashimiServing,
} from './billingCalculators';
import { applyCoinIncomeWithDebtRepayment } from './financeAndPayroll';
import type { GameStoreState } from './useGameStore';

export { shouldPreserveSashimiServing };

// ============================================================================
// CHỌN MÓN RANDOM 1–4 MÓN (0 TRÙNG) + NEON SPOTLIGHT ×2.5 + THANH TOÁN V2.2.3
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createDiningBillingActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void
) {
  return {
    consumeRandomCustomerOrder(
      wantedCount: number,
      preferMostExpensive = false,
      preferredCuisineId?: CuisineId | null
    ): OrderedDishItem[] {
      const s = getState();
      const now = Date.now();
      const baseQty = Math.min(4, Math.max(1, Math.round(wantedCount)));
      const orbNow = getCelestialOrbStatus(s.furniture, s.celestialCycleSec ?? 0);
      const targetQty = baseQty === 1 && orbNow.active && orbNow.phase === 'venus' ? 2 : baseQty;
      const nextFurniture = s.furniture.map((f) => ({ ...f, counterState: f.counterState ? { ...f.counterState } : undefined }));
      const hasPhoenixAura = hasPhoenixBuddhaStocked(nextFurniture);
      const stocked = () => nextFurniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter' && f.counterState?.recipeId && f.counterState.servingsRemaining > 0);
      const availableInitial = stocked();
      if (availableInitial.length === 0) return [];
      const activeSpotUid = s.seoulSpotlightCounterUid && s.seoulSpotlightUntil > now ? s.seoulSpotlightCounterUid : null;
      const spotRecipeId = activeSpotUid ? (availableInitial.find((c) => c.uid === activeSpotUid)?.counterState?.recipeId ?? null) : null;

      const picked: OrderedDishItem[] = [];
      const pickedRecipeIds = new Set<string>();
      const tryPull = (counter: PlacedFurniture): boolean => {
        const rid = counter.counterState?.recipeId;
        if (!rid || pickedRecipeIds.has(rid)) return false;
        const pulled = pullSinglePlateFromCounter(counter, hasPhoenixAura, now);
        if (!pulled) return false;
        pickedRecipeIds.add(rid);
        picked.push(pulled);
        return true;
      };

      const distinctIds = Array.from(new Set(availableInitial.map((c) => c.counterState!.recipeId!)));
      const maxUniqueCount = Math.min(targetQty, distinctIds.length);

      // Nếu khách thèm 1 nền ẩm thực cụ thể đang có sẵn trên quầy -> ưu tiên bốc 1 món thuộc nền đó trước
      if (preferredCuisineId) {
        const cravingCounters = stocked().filter((c) => {
          const rid = c.counterState?.recipeId;
          return rid ? RECIPE_MAP.get(rid)?.cuisine === preferredCuisineId : false;
        });
        if (cravingCounters.length > 0) {
          tryPull(cravingCounters[Math.floor(Math.random() * cravingCounters.length)]);
        }
      }

      if (preferMostExpensive) {
        const bestPriceById = new Map<string, number>();
        for (const c of availableInitial) {
          const rid = c.counterState!.recipeId!;
          const price = c.counterState!.unitPrice;
          if ((bestPriceById.get(rid) ?? -1) < price) bestPriceById.set(rid, price);
        }
        const sortedUnique = [...distinctIds].sort(
          (a, b) => (bestPriceById.get(b) ?? 0) - (bestPriceById.get(a) ?? 0)
        );
        for (const recId of sortedUnique) {
          if (picked.length >= maxUniqueCount) break;
          const matching = stocked()
            .filter((c) => c.counterState?.recipeId === recId)
            .sort((a, b) => (b.counterState?.unitPrice ?? 0) - (a.counterState?.unitPrice ?? 0));
          if (matching.length > 0) tryPull(matching[0]);
        }
      } else {
        const remainingIds = [...distinctIds];
        while (picked.length < maxUniqueCount && remainingIds.length > 0) {
          const recId = pickWeightedRecipeId(remainingIds, spotRecipeId);
          const idx = remainingIds.indexOf(recId);
          if (idx >= 0) remainingIds.splice(idx, 1);
          const matching = stocked().filter((c) => c.counterState?.recipeId === recId);
          if (matching.length === 0) continue;
          const prefSpot = activeSpotUid ? matching.find((c) => c.uid === activeSpotUid) : undefined;
          tryPull(prefSpot ?? matching[Math.floor(Math.random() * matching.length)]);
        }
      }

      if (pickedRecipeIds.has('gacha_r1_dish') && picked.length < 4) {
        const unusedDistinct = stocked().filter(
          (c) => c.counterState?.recipeId && !pickedRecipeIds.has(c.counterState.recipeId)
        );
        if (unusedDistinct.length > 0) {
          tryPull(unusedDistinct[Math.floor(Math.random() * unusedDistinct.length)]);
        }
      }
      // Tacos Tôm Hùm Sốt Bơ Cay: 35% gọi kèm +1 đĩa Tráng miệng hoặc Đồ uống (<= 4 món, 0 trùng)
      if (pickedRecipeIds.has('gacha_fiesta_dish') && picked.length < 4 && Math.random() < 0.35) {
        const sweetPool = stocked().filter((c) => {
          const rid = c.counterState?.recipeId;
          if (!rid || pickedRecipeIds.has(rid)) return false;
          const cui = RECIPE_MAP.get(rid)?.cuisine;
          return cui === 'desserts' || cui === 'drinks_legendary';
        });
        if (sweetPool.length > 0) tryPull(sweetPool[Math.floor(Math.random() * sweetPool.length)]);
      }

      if (picked.length > 0) setState({ furniture: nextFurniture }, true);
      return picked;
    },

    consumeExtraDistinctDish(excludeRecipeIds: readonly string[]): OrderedDishItem | null {
      const s = getState();
      const exSet = new Set(excludeRecipeIds);
      const nextFurniture = s.furniture.map((f) => ({
        ...f,
        counterState: f.counterState ? { ...f.counterState } : undefined,
      }));
      const pool = nextFurniture.filter(
        (f) =>
          CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
          f.counterState?.recipeId &&
          f.counterState.servingsRemaining > 0 &&
          !exSet.has(f.counterState.recipeId)
      );
      if (pool.length === 0) return null;
      const pulled = pullSinglePlateFromCounter(pool[Math.floor(Math.random() * pool.length)], hasPhoenixBuddhaStocked(nextFurniture), Date.now());
      if (!pulled) return null;
      setState({ furniture: nextFurniture }, true);
      return pulled;
    },

    consumeMarrakechWildcardCharge(counterUid: string): void {
      const s = getState();
      const readyAt = Date.now() + 60_000;
      setState({
        furniture: s.furniture.map((f) =>
          f.uid === counterUid && f.counterState
            ? { ...f, counterState: { ...f.counterState, marrakechChargeReadyAt: readyAt } }
            : f
        ),
      }, true);
    },

    pullSpecificDishFromCounter(recipeId: string): OrderedDishItem | null {
      const s = getState();
      const nextFurniture = s.furniture.map((f) => ({
        ...f,
        counterState: f.counterState ? { ...f.counterState } : undefined,
      }));
      const counter = nextFurniture.find(
        (f) =>
          CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
          f.counterState?.recipeId === recipeId &&
          f.counterState.servingsRemaining > 0
      );
      if (!counter) return null;
      const pulled = pullSinglePlateFromCounter(counter, hasPhoenixBuddhaStocked(nextFurniture), Date.now());
      if (!pulled) return null;
      setState({ furniture: nextFurniture }, true);
      return pulled;
    },

    recordCustomerPayment(
      tableUid: string | null,
      dishes: readonly OrderedDishItem[],
      gx: number,
      gy: number,
      isNobleCustomer = false,
      otherEatingTablesCount = 0,
      extras: CustomerPaymentExtras & { missingCuisineId?: CuisineId | null } = {}
    ): void {
      const s = getState();
      const now = Date.now();
      const plateCount = Math.max(1, dishes.length);
      const table = tableUid ? s.furniture.find((f) => f.uid === tableUid) : undefined;
      const nextServedCount = s.customersServedCount + 1;

      const bill = computeCustomerBillBreakdown(
        table, dishes, s.furniture, s.awakenedDishes, s.goldenHourUntil > now,
        isNobleCustomer, otherEatingTablesCount, nextServedCount, extras, s.celestialCycleSec ?? 0
      );

      const isDiamondImmune = table ? CATALOG_MAP.get(table.itemId)?.passiveId === 'diamond_ice_table' : false;
      const isReluctant = Boolean(extras.reluctantFallback) && !isDiamondImmune;
      const pinataRes = applyPinataComboProgress(s.furniture, s.staff, bill.distinctCount);
      const diamondRef = applyDiamondTablePayrollRefund(pinataRes.nextFurniture, tableUid, pinataRes.nextStaff);
      const bonusTotalCoins = bill.totalCoins + pinataRes.bonusCoins + diamondRef.refundCoins;
      const bonusTotalExp = bill.baseExp + pinataRes.bonusExp;

      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, bonusTotalCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, bonusTotalExp);

      let nextMastery = s.recipeMastery;
      if (bill.isOceanTable && dishes.length > 0) {
        nextMastery = { ...s.recipeMastery };
        for (const d of dishes) {
          const rec = RECIPE_MAP.get(d.recipeId);
          if (!rec) continue;
          nextMastery[d.recipeId] = evaluateMasteryProgress(rec.cookTimeSec, (nextMastery[d.recipeId]?.cooksCompleted ?? 0) + 0.35);
        }
      }
      if (bill.belugaCount > 0) {
        nextMastery = applyBelugaCounterMasteryBoost(diamondRef.nextFurniture, nextMastery, bill.belugaCount).nextMastery;
      }

      const totalWellington = (s.wellingtonPlatesCounter ?? 0) + bill.wellingtonCount;
      const wellingtonStars = Math.floor(totalWellington / 5);
      const nextWellingtonCounter = totalWellington % 5;
      const totalSnakehead = (s.mekongSnakeheadCounter ?? 0) + bill.snakeheadCount;
      const snakeheadHearts = Math.floor(totalSnakehead / 8);
      const nextSnakeheadCounter = totalSnakehead % 8;
      const gainedStars = wellingtonStars + bill.extraStars;

      const isOutdoor = Boolean(table && table.gy >= s.gridSize);
      const nextTrackers = applyCustomerPaidToHardTrackers(s.hardTrackers, {
        isOutdoor, distinctDishCount: bill.distinctCount, seasonalPlatesCount: bill.seasonalPlatesCount,
        hadTip: bill.hadTip, satisfactionPct: isReluctant ? 50 : (extras.satisfactionPct ?? 90),
      });

      const nextPopularity = isReluctant
        ? Math.max(MIN_POPULARITY_FLOOR, s.popularity - 2)
        : Math.min(100, s.popularity + 1 + wellingtonStars + snakeheadHearts);
      const reviewEntry = createCustomerReviewEntry(isReluctant ? 2 : 5, isReluctant ? extras.missingCuisineId : null, false, now);
      const nextReviews = appendReviewBounded(s.recentReviews, reviewEntry);

      const baseFurniture = tableUid
        ? diamondRef.nextFurniture.map((f) =>
            f.uid === tableUid
              ? {
                  ...f,
                  dirtyPlates: bill.autoCleaned ? (f.dirtyPlates ?? 0) : (f.dirtyPlates ?? 0) + plateCount,
                  lastBillCoins: bill.totalCoins,
                  maiExpBoostNext: bill.usedMaiBoost ? false : f.maiExpBoostNext,
                }
              : f
          )
        : diamondRef.nextFurniture;
      const risottoRes = applyRisottoMarksOnCounters(baseFurniture, dishes, now);
      const buffExt = extendActiveBuffsFromBrittany(
        { goldenHourUntil: s.goldenHourUntil, seoulSpotlightUntil: s.seoulSpotlightUntil, celestialCycleSec: s.celestialCycleSec ?? 0, furniture: risottoRes.furniture },
        bill.brittanyCount,
        now
      );

      soundEngine.playSfx(lvRes.leveledUp || bill.koiBonus > 0 || gainedStars > 0 || pinataRes.exploded ? 'fanfare' : 'coin_gain');
      setState(
        {
          coins: repaid.coins, unpaidSalaryDebt: repaid.unpaidSalaryDebt, level: lvRes.level, exp: lvRes.exp,
          zingStars: s.zingStars + gainedStars, popularity: nextPopularity, recentReviews: nextReviews,
          customersServedCount: nextServedCount, wellingtonPlatesCounter: nextWellingtonCounter,
          mekongSnakeheadCounter: nextSnakeheadCounter, recipeMastery: nextMastery, hardTrackers: nextTrackers,
          staff: pinataRes.nextStaff, goldenHourUntil: buffExt.goldenHourUntil,
          seoulSpotlightUntil: buffExt.seoulSpotlightUntil, celestialCycleSec: buffExt.celestialCycleSec,
          stats: { ...s.stats, totalPlatesSold: s.stats.totalPlatesSold + plateCount, totalCoinsEarned: s.stats.totalCoinsEarned + bonusTotalCoins },
          furniture: buffExt.furniture,
        },
        true
      );
      if (pinataRes.exploded) {
        const rewardMsg = pinataRes.bonusCoins > 0 ? '+350 Xu' : pinataRes.bonusExp > 0 ? '+120 EXP' : `hồi +30% thể lực (${pinataRes.healedStaffNames.join(', ')})`;
        showToast(`🎉 Vỡ Piñata Nhận Lộc (15/15)! Nhận ngay ${rewardMsg}!`);
      } else if (diamondRef.refundCoins > 0) {
        showToast(`💎 Bàn Tiệc Kim Cương hoàn +${diamondRef.refundCoins} Xu (25% lương ${diamondRef.refundedStaffName ?? 'NV'})!`);
      } else if (risottoRes.activatedRoyalCount > 0) {
        showToast('👑 Dấu Ấn Đại Tiệc (20/20)! Quầy đã biến thành Quầy Hoàng Gia trong 2 phút!');
      } else if (repaid.repaidDebt > 0) {
        showToast(`Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`);
      }
      const [floatLabel, floatCol] = isReluctant
        ? [`⭐ 2★ • +${bill.totalCoins} Xu`, '#EA580C']
        : bill.muranoMask === 'star_mask' || gainedStars > 0
          ? [`🎭 +${gainedStars}★ & +${bill.totalCoins} Xu!`, '#CA8A04']
          : bill.muranoMask === 'gold_mask'
            ? [`🎭 Mặt Nạ Vàng +${bill.totalCoins} Xu!`, '#D97706']
            : bill.muranoMask === 'knowledge_mask'
              ? [`🎭 Tri Thức +${bill.baseExp} EXP`, '#0284C7']
              : bill.koiBonus > 0
                ? [`🧧 Lộc Cá Koi +${bill.totalCoins} Xu!`, '#DC2626']
                : bill.tipAmount > 0
                  ? [`+${bill.totalCoins} Xu (+${bill.tipAmount} Tip)`, '#D97706']
                  : bill.autoCleaned
                    ? [`+${bill.totalCoins} Xu ✨Tự sạch`, '#9333EA']
                    : [plateCount > 1 ? `+${bill.totalCoins} Xu (${plateCount} món)` : `+${bill.totalCoins} Xu`, '#F59E0B'];
      pushFloatingText(gx, gy, floatLabel, floatCol);
    },

    recordEmptyCravingWalkout(missingCuisineId?: CuisineId | null): void {
      const s = getState();
      const entry = createCustomerReviewEntry(2, missingCuisineId, true, Date.now());
      setState(
        {
          popularity: Math.max(MIN_POPULARITY_FLOOR, s.popularity - 2),
          recentReviews: appendReviewBounded(s.recentReviews, entry),
          hardTrackers: resetHappyStreakOnWalkout(s.hardTrackers),
        },
        true
      );
    },
  };
}
