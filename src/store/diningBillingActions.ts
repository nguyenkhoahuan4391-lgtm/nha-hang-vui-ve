import { evaluateMasteryProgress } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp } from '../engine/cookingEngine';
import { applyCustomerPaidToHardTrackers } from '../engine/hardAchievementTracker';
import type { OrderedDishItem, PlacedFurniture } from '../types/game';
import {
  computeCustomerBillBreakdown,
  type CustomerPaymentExtras,
  hasPhoenixBuddhaStocked,
  isAsianCuisineRecipe,
} from './billingCalculators';
import { applyCoinIncomeWithDebtRepayment } from './financeAndPayroll';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// CHỌN MÓN RANDOM 1–4 MÓN (0 TRÙNG) + NEON SPOTLIGHT ×2.5 + THANH TOÁN V2.2.2
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function shouldPreserveSashimiServing(recipeId: string, roll = Math.random()): boolean {
  return recipeId === 'gacha_g3_dish' && roll < 0.15;
}

function pickWeightedRecipeId(
  pool: readonly string[],
  spotlightRecipeId: string | null
): string {
  if (!spotlightRecipeId || !pool.includes(spotlightRecipeId)) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  let totalW = 0;
  for (const id of pool) totalW += id === spotlightRecipeId ? 2.5 : 1;
  let roll = Math.random() * totalW;
  for (const id of pool) {
    roll -= id === spotlightRecipeId ? 2.5 : 1;
    if (roll <= 0) return id;
  }
  return pool[pool.length - 1];
}

function pullSinglePlateFromCounter(
  counter: PlacedFurniture,
  hasPhoenixAura: boolean
): OrderedDishItem | null {
  const cs = counter.counterState;
  if (!cs || !cs.recipeId || cs.servingsRemaining <= 0) return null;
  const meta = CATALOG_MAP.get(counter.itemId);
  const asianBoost =
    hasPhoenixAura && cs.recipeId !== 'gacha_phoenix_dish' && isAsianCuisineRecipe(cs.recipeId);
  const unitPrice = asianBoost ? Math.round(cs.unitPrice * 1.12) : cs.unitPrice;
  const isSantoriniLast =
    meta?.passiveId === 'santorini_last_plate_100' && cs.servingsRemaining === 1;

  const item: OrderedDishItem = {
    recipeId: cs.recipeId,
    unitPrice,
    starLevel: cs.starLevel,
    goldenStamped: Boolean(cs.goldenStamped),
    lastPlateBonusCoins: isSantoriniLast ? unitPrice : 0,
  };

  if (!shouldPreserveSashimiServing(cs.recipeId)) {
    cs.servingsRemaining -= 1;
    if (cs.servingsRemaining <= 0) {
      cs.recipeId = null;
      cs.goldenStamped = false;
    }
  }
  return item;
}

export function createDiningBillingActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void
) {
  return {
    consumeRandomCustomerOrder(wantedCount: number, preferMostExpensive = false): OrderedDishItem[] {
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
        const pulled = pullSinglePlateFromCounter(counter, hasPhoenixAura);
        if (!pulled) return false;
        pickedRecipeIds.add(rid);
        picked.push(pulled);
        return true;
      };

      const distinctIds = Array.from(new Set(availableInitial.map((c) => c.counterState!.recipeId!)));
      const maxUniqueCount = Math.min(targetQty, distinctIds.length);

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
      const pulled = pullSinglePlateFromCounter(counter, hasPhoenixBuddhaStocked(nextFurniture));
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
      extras: CustomerPaymentExtras = {}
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

      const isOutdoor = Boolean(table && table.gy >= s.gridSize);
      const nextTrackers = applyCustomerPaidToHardTrackers(s.hardTrackers, {
        isOutdoor,
        distinctDishCount: bill.distinctCount,
        seasonalPlatesCount: bill.seasonalPlatesCount,
        hadTip: bill.hadTip,
        satisfactionPct: extras.satisfactionPct ?? 90,
      });

      soundEngine.playSfx(lvRes.leveledUp || bill.koiBonus > 0 || gainedStars > 0 ? 'fanfare' : 'coin_gain');
      setState(
        {
          coins: repaid.coins,
          unpaidSalaryDebt: repaid.unpaidSalaryDebt,
          level: lvRes.level,
          exp: lvRes.exp,
          zingStars: s.zingStars + gainedStars,
          popularity: Math.min(100, s.popularity + 1 + wellingtonStars),
          customersServedCount: nextServedCount,
          wellingtonPlatesCounter: nextWellingtonCounter,
          recipeMastery: nextMastery,
          hardTrackers: nextTrackers,
          stats: {
            ...s.stats,
            totalPlatesSold: s.stats.totalPlatesSold + plateCount,
            totalCoinsEarned: s.stats.totalCoinsEarned + bill.totalCoins,
          },
          furniture: tableUid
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
            : s.furniture,
        },
        true
      );

      if (repaid.repaidDebt > 0) {
        showToast(`Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`);
      }
      if (gainedStars > 0) {
        pushFloatingText(gx, gy, `⭐ +${gainedStars} Sao & +${bill.totalCoins} Xu!`, '#CA8A04');
      } else if (bill.koiBonus > 0) {
        pushFloatingText(gx, gy, `🧧 Lộc Cá Koi +${bill.totalCoins} Xu!`, '#DC2626');
      } else if (bill.tipAmount > 0) {
        pushFloatingText(gx, gy, `+${bill.totalCoins} Xu (+${bill.tipAmount} Tip)`, '#D97706');
      } else if (bill.autoCleaned) {
        pushFloatingText(gx, gy, `+${bill.totalCoins} Xu ✨Tự sạch`, '#9333EA');
      } else {
        const label = plateCount > 1 ? `+${bill.totalCoins} Xu (${plateCount} món)` : `+${bill.totalCoins} Xu`;
        pushFloatingText(gx, gy, label, '#F59E0B');
      }
    },
  };
}
