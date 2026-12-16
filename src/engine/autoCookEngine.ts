import { CATALOG_MAP, isKitchenTile } from '../constants/starterData';
import {
  ALL_EXTENDED_RECIPES,
  checkRecipeUnlocked,
  collectActiveStoveAndCounterDishes,
  isRecipeReadyForNewCook,
  RECIPE_MAP,
} from '../data/recipes';
import { canAffordCookingIngredient } from '../store/financeAndPayroll';
import type { GameStoreState } from '../store/useGameStore';
import type {
  AutoCookFilterMode,
  DishAwakeningBranch,
  PlacedFurniture,
  RecipeDef,
  StaffMember,
} from '../types/game';
import { computeBatchServings, computeEffectiveCookTimeMs } from './cookingEngine';
import { computeNextComalStreak, getComalStreakSpeedBonus } from './v224Mechanics';
import { hasVeniceChandelier } from './veniceMechanics';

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

export function hasActivePhoenixScreen(furniture: readonly PlacedFurniture[]): boolean {
  return furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'phoenix_screen_10cost');
}

export function isPhoenixFreeBatchReady(stove: PlacedFurniture): boolean {
  const meta = CATALOG_MAP.get(stove.itemId);
  return meta?.passiveId === 'phoenix_free_4th_batch' && (stove.stoveState?.phoenixBatchCounter ?? 0) >= 3;
}

export function computeEffectiveStoveCookCost(
  recipe: RecipeDef,
  stove: PlacedFurniture,
  furniture?: readonly PlacedFurniture[]
): number {
  if (isPhoenixFreeBatchReady(stove)) return 0;
  let cost = recipe.ingredientCost;
  if (recipe.exclusivePassive === 'chicken_hotpot_50cost') {
    cost = Math.max(1, Math.round(cost * 0.5));
  }
  if (stove.stoveState?.prepDiscountReady) {
    cost = Math.max(1, Math.round(cost * 0.7));
  }
  if (furniture && hasActivePhoenixScreen(furniture)) {
    cost = Math.max(1, Math.round(cost * 0.9));
  }
  return cost;
}

export function computeEffectiveStoveCookTimeWithAurasMs(
  recipe: RecipeDef,
  stove: PlacedFurniture,
  furniture: readonly PlacedFurniture[],
  staff: readonly StaffMember[],
  awakenedDishes?: Readonly<Record<string, DishAwakeningBranch>>
): number {
  let ms = computeEffectiveCookTimeMs(
    recipe,
    stove.itemId,
    staff,
    awakenedDishes,
    hasVeniceChandelier(furniture)
  );
  const adjacentBonus = computeParisClockAdjacentAura(stove, furniture);
  const comalBonus = getComalStreakSpeedBonus(stove, Date.now());
  const extraSpeed = Math.min(0.4, adjacentBonus + comalBonus);
  if (extraSpeed > 0) {
    ms = Math.round(ms * (1 - extraSpeed));
  }
  if (stove.stoveState?.prepDiscountReady) {
    ms = Math.round(ms * 0.7);
  }
  // Cá Hồi Na Uy Xông Khói: khi quầy còn <= 5 đĩa, tự động nấu được ưu đãi -15% giờ nấu
  if (
    recipe.exclusivePassive === 'nordic_smoked_salmon_restock5' &&
    furniture.some(
      (f) =>
        f.counterState?.recipeId === recipe.id &&
        f.counterState.servingsRemaining > 0 &&
        f.counterState.servingsRemaining <= 5
    )
  ) {
    ms = Math.round(ms * 0.85);
  }
  return Math.max(10_000, ms);
}

export function collectPlatinumRestockPriorityIds(
  furniture: readonly PlacedFurniture[],
  onStoveIds: ReadonlySet<string>,
  extraExcludedIds: ReadonlySet<string>
): string[] {
  const priority: string[] = [];
  for (const f of furniture) {
    const cs = f.counterState;
    if (!cs?.recipeId || cs.servingsRemaining <= 0) continue;
    const isPlatLow = CATALOG_MAP.get(f.itemId)?.passiveId === 'ach_platinum_restock' && cs.servingsRemaining < 10;
    const isSalmonLow = cs.recipeId === 'gacha_nordic_dish' && cs.servingsRemaining <= 5;
    if (!isPlatLow && !isSalmonLow) continue;
    if (onStoveIds.has(cs.recipeId) || extraExcludedIds.has(cs.recipeId)) continue;
    if (!priority.includes(cs.recipeId)) priority.push(cs.recipeId);
  }
  return priority;
}

export function listAutoCookEligibleRecipes(
  mode: AutoCookFilterMode,
  state: Pick<
    GameStoreState,
    'furniture' | 'level' | 'recipeMastery' | 'ownedGachaRecipes' | 'ownedAchievementRecipes'
  >,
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
      nowDate,
      state.ownedAchievementRecipes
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
  state: Pick<
    GameStoreState,
    'furniture' | 'level' | 'recipeMastery' | 'ownedGachaRecipes' | 'ownedAchievementRecipes'
  >,
  extraExcludedIds: ReadonlySet<string> = new Set(),
  nowDate: Date = new Date()
): RecipeDef | null {
  // Ưu tiên số 1: Quầy Pha Lê Bạch Kim (< 10 đĩa) tự gắn cờ ưu tiên nấu bổ sung ngay!
  const { onStoveIds } = collectActiveStoveAndCounterDishes(state.furniture);
  const restockIds = collectPlatinumRestockPriorityIds(state.furniture, onStoveIds, extraExcludedIds);
  for (const id of restockIds) {
    const rec = RECIPE_MAP.get(id);
    if (
      rec &&
      checkRecipeUnlocked(
        rec,
        state.level,
        state.recipeMastery,
        state.ownedGachaRecipes,
        nowDate,
        state.ownedAchievementRecipes
      ).unlocked
    ) {
      return rec;
    }
  }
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

    // Bếp Hanok đang nấu & chưa có món chờ -> Tự động xếp sẵn 1 món kế tiếp vào hàng chờ!
    if (
      meta.passiveId === 'seoul_hanok_queue' &&
      stove.stoveState?.status === 'cooking' &&
      !stove.stoveState.queuedRecipeId
    ) {
      const queuedPick = pickNextAutoCookRecipe(
        state.autoCookFilter,
        {
          furniture: nextFurniture,
          level: state.level,
          recipeMastery: state.recipeMastery,
          ownedGachaRecipes: state.ownedGachaRecipes,
          ownedAchievementRecipes: state.ownedAchievementRecipes,
        },
        pickedThisTick,
        nowDate
      );
      if (queuedPick) {
        nextFurniture[i] = {
          ...stove,
          stoveState: { ...stove.stoveState, queuedRecipeId: queuedPick.id },
        };
        pickedThisTick.add(queuedPick.id);
        startedCount += 1;
      }
      continue;
    }

    if (stove.stoveState && stove.stoveState.status !== 'idle') continue;

    const chosen = pickNextAutoCookRecipe(
      state.autoCookFilter,
      {
        furniture: nextFurniture,
        level: state.level,
        recipeMastery: state.recipeMastery,
        ownedGachaRecipes: state.ownedGachaRecipes,
        ownedAchievementRecipes: state.ownedAchievementRecipes,
      },
      pickedThisTick,
      nowDate
    );
    if (!chosen) break;

    const freePhoenix = isPhoenixFreeBatchReady(stove);
    const effectiveCost = computeEffectiveStoveCookCost(chosen, stove, nextFurniture);
    if (effectiveCost > 0 && !canAffordCookingIngredient(runningCoins, effectiveCost)) {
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
      state.staff,
      state.awakenedDishes
    );
    const servings = computeBatchServings(
      chosen,
      state.recipeMastery,
      state.awakenedDishes,
      stove.itemId,
      hasVeniceChandelier(nextFurniture),
      Boolean(stove.stoveState?.celestialStarSeal)
    );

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
        queuedRecipeId: stove.stoveState?.queuedRecipeId ?? null,
        phoenixBatchCounter: freePhoenix ? 0 : (stove.stoveState?.phoenixBatchCounter ?? 0),
        leftoverSince: null,
        comalStreakCount: computeNextComalStreak(stove, nowMs),
        comalLastIdleAt: null,
        cookedInSlowMode: state.autoCookFilter === 'slow_only' || chosen.cookTimeSec > 300,
        celestialStarSeal: false,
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
