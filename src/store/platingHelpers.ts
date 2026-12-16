import {
  calculateStarUnitPrice,
  evaluateMasteryProgress,
  FIRST_COOK_EXP_MULTIPLIER,
  FIRST_COOK_ZING_STAR_REWARD,
  FIVE_STAR_ZING_STAR_REWARD,
} from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { applyAwakeningUnitPrice } from '../engine/dishAwakening';
import { computeNordicFjordAgingMult, getMateoOverflowAllowance } from '../engine/v224Mechanics';
import { hasVeniceChandelier } from '../engine/veniceMechanics';
import type {
  CounterSlotState,
  DishAwakeningBranch,
  PlacedFurniture,
  RecipeDef,
  RecipeMastery,
  StaffMember,
  StoveSlotState,
} from '../types/game';

// ============================================================================
// HỖ TRỢ BƯNG CHIA MẺ ĐĨA DƯ (LEFTOVER) & SKILL ĐẦU BẾP ĐỘC QUYỀN V2.1.5
// ============================================================================

export function isStovePlatableStatus(status: StoveSlotState['status'] | undefined): boolean {
  return status === 'ready' || status === 'leftover';
}

export interface ChefPlatingEffectResult {
  platedServings: number;
  doubledByChef: boolean;
  goldenStamped: boolean;
  fireBoostedStoveUid: string | null;
}

export function resolveChefPlatingSkillEffects(
  baseServings: number,
  sourceStove: PlacedFurniture,
  furniture: readonly PlacedFurniture[],
  staff: readonly StaffMember[],
  byStaffId?: string
): ChefPlatingEffectResult {
  const chefMember = byStaffId ? staff.find((m) => m.id === byStaffId) : undefined;
  const skillId = chefMember?.exclusiveSkillId;

  let platedServings = baseServings;
  let doubledByChef = false;
  let goldenStamped = false;
  let fireBoostedStoveUid: string | null = null;

  if (skillId === 'double_plate_fire') {
    if (Math.random() < 0.25) {
      platedServings *= 2;
      doubledByChef = true;
    }
    const cookingOthers = furniture
      .filter(
        (f) =>
          f.uid !== sourceStove.uid &&
          f.stoveState?.status === 'cooking' &&
          f.stoveState.finishAt !== null
      )
      .sort(
        (a, b) =>
          Math.hypot(a.gx - sourceStove.gx, a.gy - sourceStove.gy) -
          Math.hypot(b.gx - sourceStove.gx, b.gy - sourceStove.gy)
      );
    if (cookingOthers.length > 0) fireBoostedStoveUid = cookingOthers[0].uid;
  } else if (skillId === 'imperial_gold_plate') {
    if (Math.random() < 0.5) {
      platedServings *= 2;
      doubledByChef = true;
    }
    goldenStamped = true;
  }

  return { platedServings, doubledByChef, goldenStamped, fireBoostedStoveUid };
}

export interface SplitBatchPlatingPlan {
  isInitialServe: boolean;
  movedNow: number;
  leftover: number;
  doubledByChef: boolean;
  goldenStamped: boolean;
  fireBoostedStoveUid: string | null;
  gainedExp: number;
  gainedStars: number;
  isFirstCook: boolean;
  hitFiveStarFirstTime: boolean;
  nextMastery: RecipeMastery;
  nextStoveState: StoveSlotState;
  nextCounterState: CounterSlotState;
}

export function computeSplitBatchPlatingPlan(
  stove: PlacedFurniture,
  targetCounter: PlacedFurniture,
  recipe: RecipeDef,
  furniture: readonly PlacedFurniture[],
  staff: readonly StaffMember[],
  recipeMastery: Readonly<Record<string, RecipeMastery>>,
  byStaffId?: string,
  awakenedDishes?: Readonly<Record<string, DishAwakeningBranch>>
): SplitBatchPlatingPlan | null {
  const st = stove.stoveState;
  if (!st || !isStovePlatableStatus(st.status) || st.servingsReady <= 0) return null;

  const counterMeta = CATALOG_MAP.get(targetCounter.itemId);
  const maxCap = counterMeta?.counterCapacity ?? 30;
  const currentCount =
    targetCounter.counterState?.recipeId === recipe.id
      ? targetCounter.counterState.servingsRemaining
      : 0;
  const freeSpace = Math.max(0, maxCap - currentCount);
  if (freeSpace <= 0) return null;

  const isInitialServe = st.status === 'ready';
  const prevMastery = recipeMastery[recipe.id];
  const prevCooks = prevMastery?.cooksCompleted ?? 0;

  let totalAvailable = st.servingsReady;
  let doubledByChef = false;
  let goldenStamped = Boolean(st.goldenStamped);
  let fireBoostedStoveUid: string | null = null;
  let isFirstCook = false;
  let hitFiveStarFirstTime = false;
  let gainedExp = 0;
  let gainedStars = 0;
  let nextMastery: RecipeMastery = prevMastery ?? { cooksCompleted: 0, starLevel: 1, hasCrown: false };

  if (isInitialServe) {
    const skill = resolveChefPlatingSkillEffects(st.servingsReady, stove, furniture, staff, byStaffId);
    totalAvailable = skill.platedServings;
    doubledByChef = skill.doubledByChef;
    goldenStamped = skill.goldenStamped;
    fireBoostedStoveUid = skill.fireBoostedStoveUid;

    isFirstCook = prevCooks === 0;
    const stovePassive = CATALOG_MAP.get(stove.itemId)?.passiveId;
    const eternalBonus = stovePassive === 'ach_eternal_flame_star' ? 1 : 0;
    const masteryDelta = (recipe.exclusivePassive === 'pho_hot_stone' ? 1.5 : 1) + eternalBonus;
    nextMastery = evaluateMasteryProgress(recipe.cookTimeSec, prevCooks + masteryDelta);
    hitFiveStarFirstTime = (prevMastery?.starLevel ?? 1) < 5 && nextMastery.starLevel === 5;
    gainedExp = isFirstCook ? recipe.expReward * FIRST_COOK_EXP_MULTIPLIER : recipe.expReward;
    gainedStars =
      (isFirstCook ? FIRST_COOK_ZING_STAR_REWARD : 0) +
      (hitFiveStarFirstTime ? FIVE_STAR_ZING_STAR_REWARD : 0);
  }

  // Đầu Bếp Mateo Fiesta: nén vượt trần tối đa +6 đĩa để dọn sạch bếp về idle ngay
  const mateoBonus = getMateoOverflowAllowance(byStaffId, staff);
  const compressedByMateo =
    mateoBonus > 0 && totalAvailable > freeSpace && totalAvailable - freeSpace <= mateoBonus;
  const movedNow = compressedByMateo ? totalAvailable : Math.min(freeSpace, totalAvailable);
  const leftover = totalAvailable - movedNow;

  const baseUnitPrice = applyAwakeningUnitPrice(
    calculateStarUnitPrice(recipe.basePricePerPlate, nextMastery.starLevel),
    awakenedDishes?.[recipe.id],
    hasVeniceChandelier(furniture)
  );
  const fjordMult = computeNordicFjordAgingMult(stove, Date.now());
  const agedBasePrice = Math.round(baseUnitPrice * fjordMult);
  const unitPrice =
    counterMeta?.passiveId === 'coral_counter_20'
      ? Math.round(agedBasePrice * 1.2)
      : agedBasePrice;
  const tagineSlowBonus =
    recipe.exclusivePassive === 'morocco_lamb_tagine_slow12' &&
    (st.cookedInSlowMode || recipe.cookTimeSec > 300)
      ? Math.max(1, Math.round((unitPrice - recipe.ingredientCost / Math.max(1, recipe.baseServings)) * 0.12))
      : 0;
  const keepCounterGolden =
    goldenStamped ||
    (targetCounter.counterState?.recipeId === recipe.id &&
      Boolean(targetCounter.counterState.goldenStamped));

  const chefMember = byStaffId ? staff.find((m) => m.id === byStaffId) : undefined;
  const isKenjiPrep = chefMember?.exclusiveSkillId === 'kenji_dual_prep';
  const isOrionSeal = chefMember?.exclusiveSkillId === 'orion_orbital_kitchen_balance';
  const isPhoenixStove = CATALOG_MAP.get(stove.itemId)?.passiveId === 'phoenix_free_4th_batch';
  const nextPhoenixCounter = isPhoenixStove
    ? Math.min(3, (st.phoenixBatchCounter ?? 0) + (isInitialServe ? 1 : 0))
    : 0;

  const nextStoveState: StoveSlotState =
    leftover > 0
      ? {
          recipeId: recipe.id,
          startedAt: null,
          finishAt: null,
          servingsReady: leftover,
          status: 'leftover',
          goldenStamped,
          prepDiscountReady: false,
          queuedRecipeId: st.queuedRecipeId ?? null,
          phoenixBatchCounter: nextPhoenixCounter,
          leftoverSince: st.leftoverSince ?? Date.now(),
        }
      : {
          recipeId: null,
          startedAt: null,
          finishAt: null,
          servingsReady: 0,
          status: 'idle',
          goldenStamped: false,
          prepDiscountReady: isKenjiPrep,
          queuedRecipeId: st.queuedRecipeId ?? null,
          phoenixBatchCounter: nextPhoenixCounter,
          leftoverSince: null,
          comalStreakCount: st.comalStreakCount ?? 0,
          comalLastIdleAt: Date.now(),
          celestialStarSeal: isOrionSeal,
        };

  const nextCounterState: CounterSlotState = {
    recipeId: recipe.id,
    servingsRemaining: currentCount + movedNow,
    maxServings: maxCap,
    starLevel: nextMastery.starLevel,
    unitPrice,
    goldenStamped: keepCounterGolden,
    risottoMarks: targetCounter.counterState?.risottoMarks ?? 0,
    royalBuffUntil: targetCounter.counterState?.royalBuffUntil,
    diamondSoldCounter: targetCounter.counterState?.diamondSoldCounter ?? 0,
    marrakechChargeReadyAt: targetCounter.counterState?.marrakechChargeReadyAt,
    tagineSlowBonus: tagineSlowBonus || targetCounter.counterState?.tagineSlowBonus || 0,
  };

  return {
    isInitialServe,
    movedNow,
    leftover,
    doubledByChef,
    goldenStamped,
    fireBoostedStoveUid,
    gainedExp,
    gainedStars,
    isFirstCook,
    hitFiveStarFirstTime,
    nextMastery,
    nextStoveState,
    nextCounterState,
  };
}
