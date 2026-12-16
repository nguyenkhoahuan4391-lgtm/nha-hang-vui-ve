import { CATALOG_MAP, isKitchenTile } from '../constants/starterData';
import {
  ALL_EXTENDED_RECIPES,
  collectActiveStoveAndCounterDishes,
  isRecipeReadyForNewCook,
} from '../data/recipes';
import { canAffordCookingIngredient } from '../store/financeAndPayroll';
import type { GameStoreState } from '../store/useGameStore';
import type {
  AutoCookFilterMode,
  PlacedFurniture,
  RecipeDef,
  StaffMember,
} from '../types/game';
import { computeBatchServings, computeEffectiveCookTimeMs } from './cookingEngine';

// ============================================================================
// TỰ ĐỘNG NẤU THÔNG MINH 4 BỘ LỌC + HÀO QUANG LÒ PHÁP CHỮ THẬP + CHUẨN BỊ SẴN
// ============================================================================

export function computeParisClockAdjacentAura(
  stove: PlacedFurniture,
  furniture: readonly PlacedFurniture[]
): number {
  for (const other of furniture) {
    if (other.uid === stove.uid) continue;
    const meta = CATALOG_MAP.get(other.itemId);
    if (meta?.passiveId !== 'paris_clock_cross_aura') continue;
    const manhattan = Math.abs(other.gx - stove.gx) + Math.abs(other.gy - stove.gy);
    if (manhattan === 1) return 0.2;
  }
  return 0;
}

export function computeEffectiveStoveCookCost(
  recipe: RecipeDef,
  stove: PlacedFurniture
): number {
  let cost = recipe.ingredientCost;
  if (recipe.exclusivePassive === 'chicken_hotpot_50cost') {
    cost = Math.max(1, Math.round(cost * 0.5));
  }
  if (stove.stoveState?.prepDiscountReady) {
    cost = Math.max(1, Math.round(cost * 0.7));
  }
  return cost;
}

export function computeEffectiveStoveCookTimeWithAurasMs(
  recipe: RecipeDef,
  stove: PlacedFurniture,
  furniture: readonly PlacedFurniture[],
  staff: readonly StaffMember[]
): number {
  let ms = computeEffectiveCookTimeMs(recipe, stove.itemId, staff);
  const adjacentBonus = computeParisClockAdjacentAura(stove, furniture);
  if (adjacentBonus > 0) {
    ms = Math.round(ms * (1 - adjacentBonus));
  }
  if (stove.stoveState?.prepDiscountReady) {
    ms = Math.round(ms * 0.7);
  }
  return Math.max(10_000, ms);
}

export function listAutoCookEligibleRecipes(
  mode: AutoCookFilterMode,
  state: Pick<GameStoreState, 'furniture' | 'level' | 'recipeMastery' | 'ownedGachaRecipes'>,
  extraExcludedIds: ReadonlySet<string> = new Set(),
  nowDate: Date = new Date()
): RecipeDef[] {
  const { activeDishIds } = collectActiveStoveAndCounterDishes(state.furniture);
  const combinedExcluded = new Set<string>(activeDishIds);
  for (const id of extraExcludedIds) combinedExcluded.add(id);

  const baseEligible = ALL_EXTENDED_RECIPES.filter((rec) =>
    isRecipeReadyForNewCook(
      rec,
      state.level,
      state.recipeMastery,
      state.ownedGachaRecipes,
      combinedExcluded,
      nowDate
    )
  );

  if (mode === 'fast_only') {
    return baseEligible.filter((r) => r.cookTimeSec <= 300);
  }
  if (mode === 'slow_only') {
    return baseEligible.filter((r) => r.cookTimeSec > 300);
  }
  if (mode === 'high_profit') {
    return [...baseEligible].sort((a, b) => {
      const profA = a.baseServings * a.basePricePerPlate - a.ingredientCost;
      const profB = b.baseServings * b.basePricePerPlate - b.ingredientCost;
      if (profB !== profA) return profB - profA;
      return b.unlockLevel - a.unlockLevel;
    });
  }
  return baseEligible;
}

export function pickNextAutoCookRecipe(
  mode: AutoCookFilterMode,
  state: Pick<GameStoreState, 'furniture' | 'level' | 'recipeMastery' | 'ownedGachaRecipes'>,
  extraExcludedIds: ReadonlySet<string> = new Set(),
  nowDate: Date = new Date()
): RecipeDef | null {
  const candidates = listAutoCookEligibleRecipes(mode, state, extraExcludedIds, nowDate);
  if (candidates.length === 0) return null;
  if (mode === 'high_profit') return candidates[0];
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export interface AutoCookCycleResult {
  changed: boolean;
  furniture: PlacedFurniture[];
  coins: number;
  startedCount: number;
  pausedByDebt: boolean;
}

export function runAutoCookCycle(
  state: GameStoreState,
  nowMs: number = Date.now()
): AutoCookCycleResult {
  if (!state.autoCookEnabled || state.tutorialStep !== 'done') {
    return { changed: false, furniture: state.furniture, coins: state.coins, startedCount: 0, pausedByDebt: false };
  }

  const nextFurniture = state.furniture.map((f) => ({
    ...f,
    stoveState: f.stoveState ? { ...f.stoveState } : undefined,
  }));

  let runningCoins = state.coins;
  let startedCount = 0;
  let pausedByDebt = false;
  const pickedThisTick = new Set<string>();
  const nowDate = new Date(nowMs);

  for (let i = 0; i < nextFurniture.length; i++) {
    const stove = nextFurniture[i];
    const meta = CATALOG_MAP.get(stove.itemId);
    if (meta?.category !== 'stove') continue;
    if (!isKitchenTile(state.gridSize, stove.gx, stove.gy)) continue;
    if (stove.stoveState && stove.stoveState.status !== 'idle') continue;

    const chosen = pickNextAutoCookRecipe(
      state.autoCookFilter,
      {
        furniture: nextFurniture,
        level: state.level,
        recipeMastery: state.recipeMastery,
        ownedGachaRecipes: state.ownedGachaRecipes,
      },
      pickedThisTick,
      nowDate
    );
    if (!chosen) break;

    const effectiveCost = computeEffectiveStoveCookCost(chosen, stove);
    if (!canAffordCookingIngredient(runningCoins, effectiveCost)) {
      pausedByDebt = true;
      continue;
    }

    const isDragon = meta.passiveId === 'dragon_stove_40';
    const refund = isDragon ? Math.round(effectiveCost * 0.25) : 0;
    runningCoins = runningCoins - effectiveCost + refund;

    const cookMs = computeEffectiveStoveCookTimeWithAurasMs(
      chosen,
      stove,
      nextFurniture,
      state.staff
    );
    const servings = computeBatchServings(chosen, state.recipeMastery);

    nextFurniture[i] = {
      ...stove,
      stoveState: {
        recipeId: chosen.id,
        startedAt: nowMs,
        finishAt: nowMs + cookMs,
        servingsReady: servings,
        status: 'cooking',
        goldenStamped: false,
        prepDiscountReady: false,
      },
    };
    pickedThisTick.add(chosen.id);
    startedCount += 1;
  }

  return {
    changed: startedCount > 0,
    furniture: startedCount > 0 ? nextFurniture : state.furniture,
    coins: runningCoins,
    startedCount,
    pausedByDebt,
  };
}
