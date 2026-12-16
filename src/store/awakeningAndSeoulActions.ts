import {
  calculateStarUnitPrice,
  evaluateMasteryProgress,
  FIRST_COOK_EXP_MULTIPLIER,
  FIRST_COOK_ZING_STAR_REWARD,
  FIVE_STAR_ZING_STAR_REWARD,
} from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { checkRecipeUnlocked, RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import {
  computeEffectiveStoveCookCost,
  computeEffectiveStoveCookTimeWithAurasMs,
} from '../engine/autoCookEngine';
import { applyExpAndLevelUp, computeBatchServings } from '../engine/cookingEngine';
import {
  applyAwakeningUnitPrice,
  AWAKENING_BRANCH_META,
  getDishAwakeningCost,
  isDishEligibleForAwakening,
} from '../engine/dishAwakening';
import type {
  DishAwakeningBranch,
  OrderedDishItem,
  PlacedFurniture,
  RecipeDef,
  StoveSlotState,
} from '../types/game';
import { canAffordCookingIngredient, canAffordPositivePurchase } from './financeAndPayroll';
import { isStovePlatableStatus } from './platingHelpers';
import type { GameStoreState } from './storeTypes';

// ============================================================================
// ACTIONS V2.2.2: TINH LUYỆN 3 NHÁNH, HÀNG CHỜ BẾP HANOK & BƯNG THẲNG MIN-JAE
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export interface HanokAutoStartResult {
  started: boolean;
  nextStoveState: StoveSlotState;
  coinCost: number;
  refundCrossCuisine: number;
  queuedRecipeName: string | null;
}

export function resolveHanokAutoQueueOnStoveCleared(
  stove: PlacedFurniture,
  clearedStoveState: StoveSlotState,
  finishedRecipe: RecipeDef,
  s: GameStoreState,
  nowMs: number = Date.now()
): HanokAutoStartResult {
  const queuedId = clearedStoveState.queuedRecipeId;
  const isHanok = CATALOG_MAP.get(stove.itemId)?.passiveId === 'seoul_hanok_queue';
  if (!isHanok || clearedStoveState.status !== 'idle' || !queuedId) {
    return { started: false, nextStoveState: clearedStoveState, coinCost: 0, refundCrossCuisine: 0, queuedRecipeName: null };
  }

  const nextRecipe = RECIPE_MAP.get(queuedId);
  if (!nextRecipe) {
    return {
      started: false,
      nextStoveState: { ...clearedStoveState, queuedRecipeId: null },
      coinCost: 0,
      refundCrossCuisine: 0,
      queuedRecipeName: null,
    };
  }

  const unlock = checkRecipeUnlocked(
    nextRecipe, s.level, s.recipeMastery, s.ownedGachaRecipes, new Date(nowMs), s.ownedAchievementRecipes
  );
  if (!unlock.unlocked) {
    return {
      started: false,
      nextStoveState: { ...clearedStoveState, queuedRecipeId: null },
      coinCost: 0,
      refundCrossCuisine: 0,
      queuedRecipeName: null,
    };
  }

  const tempStove: PlacedFurniture = { ...stove, stoveState: clearedStoveState };
  const baseCost = computeEffectiveStoveCookCost(nextRecipe, tempStove, s.furniture);
  const diffCuisine = nextRecipe.cuisine !== finishedRecipe.cuisine;
  const refundCrossCuisine = diffCuisine ? Math.round(baseCost * 0.15) : 0;
  const netCost = Math.max(0, baseCost - refundCrossCuisine);

  if (netCost > 0 && !canAffordCookingIngredient(s.coins, netCost)) {
    return { started: false, nextStoveState: clearedStoveState, coinCost: 0, refundCrossCuisine: 0, queuedRecipeName: null };
  }

  const cookMs = computeEffectiveStoveCookTimeWithAurasMs(
    nextRecipe, tempStove, s.furniture, s.staff, s.awakenedDishes
  );
  const servings = computeBatchServings(nextRecipe, s.recipeMastery, s.awakenedDishes, stove.itemId);

  return {
    started: true,
    coinCost: netCost,
    refundCrossCuisine,
    queuedRecipeName: nextRecipe.name,
    nextStoveState: {
      recipeId: nextRecipe.id,
      startedAt: nowMs,
      finishAt: nowMs + cookMs,
      servingsReady: servings,
      status: 'cooking',
      goldenStamped: false,
      prepDiscountReady: false,
      queuedRecipeId: null,
      phoenixBatchCounter: clearedStoveState.phoenixBatchCounter ?? 0,
      leftoverSince: null,
    },
  };
}

export function createAwakeningAndSeoulActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void
) {
  return {
    awakenDish(recipeId: string, branch: DishAwakeningBranch): boolean {
      const s = getState();
      const recipe = RECIPE_MAP.get(recipeId);
      if (!recipe) return false;
      if (!isDishEligibleForAwakening(recipeId, s.recipeMastery, s.awakenedDishes)) {
        showToast('Món ăn cần đạt 5★ và chưa từng Tinh Luyện!');
        return false;
      }

      const cost = getDishAwakeningCost(recipe, Boolean(s.belugaCookedInSession));
      if (!canAffordPositivePurchase(s.coins, cost)) {
        showToast(
          s.coins < 0
            ? 'Không thể Tinh Luyện khi số dư Xu đang âm!'
            : `Cần ${cost.toLocaleString('vi-VN')} Xu dương để Tinh Luyện ${recipe.name}!`
        );
        return false;
      }

      const meta = AWAKENING_BRANCH_META[branch];
      soundEngine.playSfx('fanfare');
      setState({
        coins: s.coins - cost,
        awakenedDishes: { ...s.awakenedDishes, [recipeId]: branch },
      });
      showToast(`✨ Đã Tinh Luyện ${recipe.name} theo nhánh ${meta.icon} ${meta.shortLabel}!`);
      return true;
    },

    queueRecipeOnHanokStove(stoveUid: string, recipeId: string | null): void {
      const s = getState();
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      if (!stove || CATALOG_MAP.get(stove.itemId)?.passiveId !== 'seoul_hanok_queue') return;

      if (recipeId === null) {
        setState({
          furniture: s.furniture.map((f) =>
            f.uid === stoveUid && f.stoveState
              ? { ...f, stoveState: { ...f.stoveState, queuedRecipeId: null } }
              : f
          ),
        });
        showToast('Đã hủy món đang xếp hàng trên Bếp Hanok!');
        return;
      }

      const recipe = RECIPE_MAP.get(recipeId);
      if (!recipe) return;
      const unlock = checkRecipeUnlocked(
        recipe, s.level, s.recipeMastery, s.ownedGachaRecipes, new Date(), s.ownedAchievementRecipes
      );
      if (!unlock.unlocked) {
        showToast(unlock.reason ?? 'Món ăn chưa mở khóa!');
        return;
      }

      setState({
        activeModal: 'none',
        selectedStoveUid: null,
        furniture: s.furniture.map((f) =>
          f.uid === stoveUid && f.stoveState
            ? { ...f, stoveState: { ...f.stoveState, queuedRecipeId: recipe.id } }
            : f
        ),
      });
      soundEngine.playSfx('place_item');
      showToast(`🔥 Đã xếp hàng "${recipe.name}" trên Bếp Nướng Đá Hanok!`);
    },

    // Bếp Trưởng Min-Jae Seoul: bưng 1 đĩa nóng trực tiếp từ bếp ra bàn khách đang chờ
    directServeFromStoveToCustomer(stoveUid: string, byStaffId: string): OrderedDishItem | null {
      const s = getState();
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      const st = stove?.stoveState;
      if (!stove || !st || !isStovePlatableStatus(st.status) || !st.recipeId || st.servingsReady <= 0) {
        return null;
      }
      const recipe = RECIPE_MAP.get(st.recipeId);
      if (!recipe) return null;

      const isInitial = st.status === 'ready';
      const prevMastery = s.recipeMastery[recipe.id];
      const prevCooks = prevMastery?.cooksCompleted ?? 0;
      const eternalBonus = CATALOG_MAP.get(stove.itemId)?.passiveId === 'ach_eternal_flame_star' ? 1 : 0;
      const masteryDelta = (recipe.exclusivePassive === 'pho_hot_stone' ? 1.5 : 1) + eternalBonus;
      const nextMastery = isInitial
        ? evaluateMasteryProgress(recipe.cookTimeSec, prevCooks + masteryDelta)
        : (prevMastery ?? { cooksCompleted: 1, starLevel: 1, hasCrown: false });
      const isFirstCook = isInitial && prevCooks === 0;
      const hitFiveStar = isInitial && (prevMastery?.starLevel ?? 1) < 5 && nextMastery.starLevel === 5;
      const gainedExp = isInitial
        ? isFirstCook ? recipe.expReward * FIRST_COOK_EXP_MULTIPLIER : recipe.expReward
        : 0;
      const gainedStars =
        (isFirstCook ? FIRST_COOK_ZING_STAR_REWARD : 0) +
        (hitFiveStar ? FIVE_STAR_ZING_STAR_REWARD : 0);

      const remaining = st.servingsReady - 1;
      const nowMs = Date.now();
      const isPhoenix = CATALOG_MAP.get(stove.itemId)?.passiveId === 'phoenix_free_4th_batch';
      const nextPhoenix = isPhoenix
        ? Math.min(3, (st.phoenixBatchCounter ?? 0) + (isInitial ? 1 : 0))
        : 0;

      let nextStoveState: StoveSlotState =
        remaining > 0
          ? {
              ...st,
              servingsReady: remaining,
              status: 'leftover',
              phoenixBatchCounter: nextPhoenix,
              leftoverSince: st.leftoverSince ?? nowMs,
            }
          : {
              recipeId: null,
              startedAt: null,
              finishAt: null,
              servingsReady: 0,
              status: 'idle',
              goldenStamped: false,
              prepDiscountReady: false,
              queuedRecipeId: st.queuedRecipeId ?? null,
              phoenixBatchCounter: nextPhoenix,
              leftoverSince: null,
            };

      const hanokRes = resolveHanokAutoQueueOnStoveCleared(stove, nextStoveState, recipe, s, nowMs);
      if (hanokRes.started) nextStoveState = hanokRes.nextStoveState;

      const lvRes =
        gainedExp > 0
          ? applyExpAndLevelUp(s.level, s.exp, gainedExp)
          : { level: s.level, exp: s.exp, leveledUp: false };

      const unitPrice = applyAwakeningUnitPrice(
        calculateStarUnitPrice(recipe.basePricePerPlate, nextMastery.starLevel),
        s.awakenedDishes[recipe.id]
      );

      setState({
        coins: s.coins - hanokRes.coinCost,
        level: lvRes.level,
        exp: lvRes.exp,
        zingStars: s.zingStars + gainedStars,
        stats: {
          ...s.stats,
          totalBatchesCooked: s.stats.totalBatchesCooked + (isInitial ? 1 : 0),
        },
        recipeMastery: isInitial
          ? { ...s.recipeMastery, [recipe.id]: nextMastery }
          : s.recipeMastery,
        furniture: s.furniture.map((f) => (f.uid === stove.uid ? { ...f, stoveState: nextStoveState } : f)),
      });

      if (byStaffId) {
        pushFloatingText(stove.gx, stove.gy, '🔥 Bưng thẳng bàn!', '#EA580C');
      }
      return {
        recipeId: recipe.id,
        unitPrice,
        starLevel: nextMastery.starLevel,
        goldenStamped: Boolean(st.goldenStamped),
      };
    },
  };
}
