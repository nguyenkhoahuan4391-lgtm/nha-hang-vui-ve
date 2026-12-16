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
      const targetQty = Math.min(4, Math.max(1, Math.round(wantedCount)));
      const nextFurniture = s.furniture.map((f) => ({
        ...f,
        counterState: f.counterState ? { ...f.counterState } : undefined,
      }));
      const hasPhoenixAura = hasPhoenixBuddhaStocked(nextFurniture);

      const stocked = () =>
        nextFurniture.filter(
          (f) =>
            CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
            f.counterState?.recipeId &&
            f.counterState.servingsRemaining > 0
        );

      const availableInitial = stocked();
      if (availableInitial.length === 0) return [];

      // Kiểm tra Quầy đang được bật đèn Neon Spotlight (×2.5 trọng số ưu tiên chọn món)
      const activeSpotUid =
        s.seoulSpotlightCounterUid && s.seoulSpotlightUntil > now
          ? s.seoulSpotlightCounterUid
          : null;
      const spotCounter = activeSpotUid ? availableInitial.find((c) => c.uid === activeSpotUid) : undefined;
      const spotRecipeId = spotCounter?.counterState?.recipeId ?? null;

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

      if (picked.length > 0) setState({ furniture: nextFurniture }, true);
      return picked;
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
        table,
        dishes,
        s.furniture,
        s.awakenedDishes,
        s.goldenHourUntil > now,
        isNobleCustomer,
        otherEatingTablesCount,
        nextServedCount,
        extras
      );

      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, bill.totalCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, bill.baseExp);

      let nextMastery = s.recipeMastery;
      if (bill.isOceanTable && dishes.length > 0) {
        nextMastery = { ...s.recipeMastery };
        for (const d of dishes) {
          const rec = RECIPE_MAP.get(d.recipeId);
          if (!rec) continue;
          const prev = nextMastery[d.recipeId]?.cooksCompleted ?? 0;
          nextMastery[d.recipeId] = evaluateMasteryProgress(rec.cookTimeSec, prev + 0.35);
        }
      }

      const totalWellington = (s.wellingtonPlatesCounter ?? 0) + bill.wellingtonCount;
      const wellingtonStars = Math.floor(totalWellington / 5);
      const nextWellingtonCounter = totalWellington % 5;
      const gainedStars = wellingtonStars + bill.extraStars;

      const isReluctant = Boolean(extras.reluctantFallback);
      const isOutdoor = Boolean(table && table.gy >= s.gridSize);
      const nextTrackers = applyCustomerPaidToHardTrackers(s.hardTrackers, {
        isOutdoor,
        distinctDishCount: bill.distinctCount,
        seasonalPlatesCount: bill.seasonalPlatesCount,
        hadTip: bill.hadTip,
        satisfactionPct: isReluctant ? 50 : (extras.satisfactionPct ?? 90),
      });

      const nextPopularity = isReluctant
        ? Math.max(MIN_POPULARITY_FLOOR, s.popularity - 2)
        : Math.min(100, s.popularity + 1 + wellingtonStars);
      const reviewEntry = createCustomerReviewEntry(
        isReluctant ? 2 : 5,
        isReluctant ? extras.missingCuisineId : null,
        false,
        now
      );
      const nextReviews = appendReviewBounded(s.recentReviews, reviewEntry);

      const baseFurniture = tableUid
        ? s.furniture.map((f) =>
            f.uid === tableUid
              ? {
                  ...f,
                  dirtyPlates: bill.autoCleaned ? (f.dirtyPlates ?? 0) : (f.dirtyPlates ?? 0) + plateCount,
                  lastBillCoins: bill.totalCoins,
                  maiExpBoostNext: bill.usedMaiBoost ? false : f.maiExpBoostNext,
                }
              : f
          )
        : s.furniture;
      const risottoRes = applyRisottoMarksOnCounters(baseFurniture, dishes, now);

      soundEngine.playSfx(lvRes.leveledUp || bill.koiBonus > 0 || gainedStars > 0 ? 'fanfare' : 'coin_gain');
      setState(
        {
          coins: repaid.coins,
          unpaidSalaryDebt: repaid.unpaidSalaryDebt,
          level: lvRes.level,
          exp: lvRes.exp,
          zingStars: s.zingStars + gainedStars,
          popularity: nextPopularity,
          recentReviews: nextReviews,
          customersServedCount: nextServedCount,
          wellingtonPlatesCounter: nextWellingtonCounter,
          recipeMastery: nextMastery,
          hardTrackers: nextTrackers,
          stats: {
            ...s.stats,
            totalPlatesSold: s.stats.totalPlatesSold + plateCount,
            totalCoinsEarned: s.stats.totalCoinsEarned + bill.totalCoins,
          },
          furniture: risottoRes.furniture,
        },
        true
      );

      if (risottoRes.activatedRoyalCount > 0) {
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
