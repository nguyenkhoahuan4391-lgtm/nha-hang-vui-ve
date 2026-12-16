import { MAX_HIRED_STAFF } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import type { HardAchievementTrackers, PlacedFurniture, StaffMember } from '../types/game';

// ============================================================================
// THEO DÕI TIẾN ĐỘ & CHUỖI THỜI GIAN THỰC CHO 10 THÀNH TỰU KHÓ (V2.2.2)
// ============================================================================

const LEFTOVER_STUCK_LIMIT_MS = 180_000; // 3 phút

export function countDistinctStockedDishes(furniture: readonly PlacedFurniture[]): number {
  const ids = new Set<string>();
  for (let i = 0; i < furniture.length; i++) {
    const f = furniture[i];
    if (CATALOG_MAP.get(f.itemId)?.category !== 'counter') continue;
    const cs = f.counterState;
    if (cs?.recipeId && cs.servingsRemaining > 0) ids.add(cs.recipeId);
  }
  return ids.size;
}

export function hasAnyStoveLeftoverOverLimit(
  furniture: readonly PlacedFurniture[],
  nowMs: number
): boolean {
  for (let i = 0; i < furniture.length; i++) {
    if (CATALOG_MAP.get(furniture[i].itemId)?.passiveId === 'nordic_fjord_stove') continue;
    const st = furniture[i].stoveState;
    if (st?.status === 'leftover' && st.leftoverSince && nowMs - st.leftoverSince > LEFTOVER_STUCK_LIMIT_MS) {
      return true;
    }
  }
  return false;
}

export function tickHardAchievementTrackers(
  prev: HardAchievementTrackers,
  furniture: readonly PlacedFurniture[],
  staff: readonly StaffMember[],
  coins: number,
  payrollFired: boolean,
  nowMs: number
): HardAchievementTrackers {
  const distinctCount = countDistinctStockedDishes(furniture);
  const nextTwentySec = distinctCount >= 20 ? prev.twentyDishHoldSec + 1 : 0;
  const nextTwentyBest = Math.max(prev.twentyDishBestSec, nextTwentySec);

  const activeStaffCount = staff.filter((m) => m.hired && !m.isReserve).length;
  const stuckLeftover = hasAnyStoveLeftoverOverLimit(furniture, nowMs);
  let nextDebtStreak = prev.debtFreePayrollStreak;
  let nextDebtBest = prev.debtFreeBestStreak;

  if (coins < 0 || stuckLeftover) {
    nextDebtStreak = 0;
  } else if (payrollFired) {
    if (activeStaffCount >= MAX_HIRED_STAFF) {
      nextDebtStreak = prev.debtFreePayrollStreak + 1;
      nextDebtBest = Math.max(nextDebtBest, nextDebtStreak);
    } else {
      nextDebtStreak = 0;
    }
  }

  if (
    nextTwentySec === prev.twentyDishHoldSec &&
    nextTwentyBest === prev.twentyDishBestSec &&
    nextDebtStreak === prev.debtFreePayrollStreak &&
    nextDebtBest === prev.debtFreeBestStreak
  ) {
    return prev;
  }

  return {
    ...prev,
    twentyDishHoldSec: nextTwentySec,
    twentyDishBestSec: nextTwentyBest,
    debtFreePayrollStreak: nextDebtStreak,
    debtFreeBestStreak: nextDebtBest,
  };
}

export interface CustomerCheckoutTrackerInput {
  isOutdoor: boolean;
  distinctDishCount: number;
  seasonalPlatesCount: number;
  hadTip: boolean;
  satisfactionPct: number;
}

export function applyCustomerPaidToHardTrackers(
  prev: HardAchievementTrackers,
  input: CustomerCheckoutTrackerInput
): HardAchievementTrackers {
  const nextHappy = input.satisfactionPct >= 80 ? prev.happyCustomerStreak + 1 : 0;
  const nextHappyBest = Math.max(prev.happyCustomerBestStreak, nextHappy);
  const nextSessionTips = prev.sessionTippedCustomers + (input.hadTip ? 1 : 0);
  const nextSessionTipsBest = Math.max(prev.sessionTippedBest, nextSessionTips);

  return {
    ...prev,
    happyCustomerStreak: nextHappy,
    happyCustomerBestStreak: nextHappyBest,
    outdoorDinersServed: prev.outdoorDinersServed + (input.isOutdoor ? 1 : 0),
    fullCombo4Orders: prev.fullCombo4Orders + (input.distinctDishCount >= 4 ? 1 : 0),
    seasonalDishesSold: prev.seasonalDishesSold + input.seasonalPlatesCount,
    sessionTippedCustomers: nextSessionTips,
    sessionTippedBest: nextSessionTipsBest,
  };
}

export function resetHappyStreakOnWalkout(prev: HardAchievementTrackers): HardAchievementTrackers {
  if (prev.happyCustomerStreak === 0) return prev;
  return { ...prev, happyCustomerStreak: 0 };
}

// Biển Hiệu Neon Hẻm Nướng Seoul: tìm Quầy line có số đĩa tồn lớn nhất để bật đèn Spotlight 30s
export function pickSeoulNeonSpotlightCounter(furniture: readonly PlacedFurniture[]): string | null {
  let bestUid: string | null = null;
  let bestCount = 0;
  for (let i = 0; i < furniture.length; i++) {
    const f = furniture[i];
    if (CATALOG_MAP.get(f.itemId)?.category !== 'counter') continue;
    const rem = f.counterState?.servingsRemaining ?? 0;
    if (f.counterState?.recipeId && rem > bestCount) {
      bestCount = rem;
      bestUid = f.uid;
    }
  }
  return bestUid;
}
