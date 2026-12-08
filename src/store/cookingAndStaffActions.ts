import {
  calculateStarUnitPrice,
  evaluateMasteryProgress,
  FIRST_COOK_EXP_MULTIPLIER,
  FIRST_COOK_ZING_STAR_REWARD,
  FIVE_STAR_ZING_STAR_REWARD,
  SPICE_INSTANT_REDUCTION_RATIO,
} from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { checkRecipeUnlocked, RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import {
  applyExpAndLevelUp,
  computeBatchServings,
  computeEffectiveCookTimeMs,
} from '../engine/cookingEngine';
import type { FloatingText } from '../types/game';
import { createStaffAndConsumableActions } from './staffActions';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS CHU TRÌNH BẾP NẤU, NÂNG SAO, FIRST-COOK BONUS & BƯNG RA QUẦY
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createCookingAndStaffActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void
) {
  const staffPart = createStaffAndConsumableActions(getState, setState, showToast);

  function pushFloatingText(gx: number, gy: number, text: string, color: string): void {
    const now = Date.now();
    const item: FloatingText = {
      id: `ft_${now}_${Math.random().toString(36).slice(2, 6)}`,
      gx,
      gy,
      text,
      color,
      bornAt: now,
    };
    const s = getState();
    const alive = s.floatingTexts.filter((f) => now - f.bornAt < 1450);
    setState({ floatingTexts: [...alive.slice(-14), item] }, true);
  }

  return {
    ...staffPart,
    pushFloatingText,

    openCookbookForStove(stoveUid: string | null): void {
      const s = getState();
      const targetUid =
        stoveUid ??
        s.furniture.find(
          (f) =>
            CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
            (!f.stoveState || f.stoveState.status === 'idle')
        )?.uid ??
        null;
      setState({ selectedStoveUid: targetUid, activeModal: 'cookbook' });
    },

    handleStoveTap(stoveUid: string): void {
      const s = getState();
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      if (!stove) return;
      const st = stove.stoveState;
      if (!st || st.status === 'idle') return this.openCookbookForStove(stoveUid);
      if (st.status === 'ready') return this.serveStoveToCounter(stoveUid);
      if (st.status === 'spoiled') return this.cleanSpoiledStove(stoveUid);
      setState({ selectedStoveUid: s.selectedStoveUid === stoveUid ? null : stoveUid }, true);
    },

    startCookingOnStove(recipeId: string, explicitStoveUid?: string | null): void {
      const s = getState();
      const recipe = RECIPE_MAP.get(recipeId);
      if (!recipe) return;

      const unlock = checkRecipeUnlocked(recipe, s.level, s.recipeMastery);
      if (!unlock.unlocked) {
        showToast(unlock.reason ?? 'Món ăn chưa mở khóa!');
        return;
      }

      const targetUid =
        explicitStoveUid ??
        s.selectedStoveUid ??
        s.furniture.find(
          (f) =>
            CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
            (!f.stoveState || f.stoveState.status === 'idle')
        )?.uid;

      if (!targetUid) {
        showToast('Tất cả bếp đang bận! Hãy mua thêm Bếp hoặc chờ mẻ hiện tại chín.');
        return;
      }

      const stove = s.furniture.find((f) => f.uid === targetUid);
      if (!stove || (stove.stoveState && stove.stoveState.status !== 'idle')) {
        showToast('Bếp này đang bận, hãy chọn bếp trống khác!');
        return;
      }
      if (s.coins < recipe.ingredientCost) {
        showToast(`Chưa đủ ${recipe.ingredientCost.toLocaleString('vi-VN')} Xu mua nguyên liệu!`);
        return;
      }

      const now = Date.now();
      const isTutorialFirstBatch = s.tutorialStep === 1 && s.stats.totalBatchesCooked === 0;
      const cookMs = isTutorialFirstBatch
        ? 5_000
        : computeEffectiveCookTimeMs(recipe, stove.itemId, s.staff);
      const servings = computeBatchServings(recipe, s.recipeMastery);

      setState({
        coins: s.coins - recipe.ingredientCost,
        activeModal: 'none',
        selectedStoveUid: null,
        furniture: s.furniture.map((f) =>
          f.uid === stove.uid
            ? {
                ...f,
                stoveState: {
                  recipeId: recipe.id,
                  startedAt: now,
                  finishAt: now + cookMs,
                  spoilAt: null,
                  servingsReady: servings,
                  status: 'cooking',
                  antiSpoilProtected: false,
                },
              }
            : f
        ),
      });
      soundEngine.playSfx('cook_start');
      pushFloatingText(stove.gx, stove.gy, `-${recipe.ingredientCost} Xu`, '#EA580C');
      showToast(
        isTutorialFirstBatch
          ? `⚡ Tăng tốc hướng dẫn! ${recipe.name} sẽ chín sau 5 giây!`
          : `Đang nấu ${recipe.name} (${servings} đĩa)!`
      );
    },

    serveStoveToCounter(stoveUid: string): void {
      const s = getState();
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      const st = stove?.stoveState;
      if (!stove || !st || st.status !== 'ready' || !st.recipeId) return;
      const recipe = RECIPE_MAP.get(st.recipeId);
      if (!recipe) return;

      const counters = s.furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter');
      let targetCounter = counters.find((c) => {
        const cap = CATALOG_MAP.get(c.itemId)?.counterCapacity ?? 30;
        return c.counterState?.recipeId === recipe.id && (c.counterState.servingsRemaining ?? 0) < cap;
      });
      if (!targetCounter) {
        targetCounter = counters.find(
          (c) => !c.counterState?.recipeId || c.counterState.servingsRemaining <= 0
        );
      }
      if (!targetCounter) {
        showToast('Quầy thức ăn đã đầy! Hãy mua thêm Quầy hoặc chờ thực khách ăn bớt.');
        return;
      }

      const prevMastery = s.recipeMastery[recipe.id];
      const prevCooks = prevMastery?.cooksCompleted ?? 0;
      const isFirstCook = prevCooks === 0;
      const nextMastery = evaluateMasteryProgress(recipe.cookTimeSec, prevCooks + 1);
      const hitFiveStarFirstTime = (prevMastery?.starLevel ?? 1) < 5 && nextMastery.starLevel === 5;

      const unitPrice = calculateStarUnitPrice(recipe.basePricePerPlate, nextMastery.starLevel);
      const gainedExp = isFirstCook ? recipe.expReward * FIRST_COOK_EXP_MULTIPLIER : recipe.expReward;
      const gainedStars =
        (isFirstCook ? FIRST_COOK_ZING_STAR_REWARD : 0) +
        (hitFiveStarFirstTime ? FIVE_STAR_ZING_STAR_REWARD : 0);

      const lvRes = applyExpAndLevelUp(s.level, s.exp, gainedExp);
      const maxCap = CATALOG_MAP.get(targetCounter.itemId)?.counterCapacity ?? 30;
      const currentCount =
        targetCounter.counterState?.recipeId === recipe.id
          ? targetCounter.counterState.servingsRemaining
          : 0;
      const nextServings = Math.min(maxCap, currentCount + st.servingsReady);

      soundEngine.playSfx(
        isFirstCook || hitFiveStarFirstTime || lvRes.leveledUp ? 'fanfare' : 'dish_ready'
      );
      const nextTutorialStep =
        s.tutorialStep === 1 || s.tutorialStep === 2 ? 3 : s.tutorialStep;
      setState({
        level: lvRes.level,
        exp: lvRes.exp,
        zingStars: s.zingStars + gainedStars,
        selectedStoveUid: null,
        tutorialStep: nextTutorialStep,
        stats: {
          ...s.stats,
          totalBatchesCooked: s.stats.totalBatchesCooked + 1,
        },
        recipeMastery: { ...s.recipeMastery, [recipe.id]: nextMastery },
        furniture: s.furniture.map((f) => {
          if (f.uid === stove.uid) {
            return {
              ...f,
              stoveState: { recipeId: null, startedAt: null, finishAt: null, spoilAt: null, servingsReady: 0, status: 'idle' },
            };
          }
          if (f.uid === targetCounter!.uid) {
            return {
              ...f,
              counterState: {
                recipeId: recipe.id,
                servingsRemaining: nextServings,
                maxServings: maxCap,
                starLevel: nextMastery.starLevel,
                unitPrice,
              },
            };
          }
          return f;
        }),
      });

      pushFloatingText(targetCounter.gx, targetCounter.gy, `+${gainedExp} EXP`, '#16A34A');
      if (isFirstCook) {
        showToast(`Món mới mở sổ: ${recipe.name}! Nhận x2 EXP (+${gainedExp}) & +1 Zing Sao!`);
      } else if (hitFiveStarFirstTime) {
        showToast(`Tuyệt đỉnh! ${recipe.name} chạm mốc 5★ (+${FIVE_STAR_ZING_STAR_REWARD} Zing Sao)!`);
      } else if (lvRes.leveledUp) {
        showToast(`Chúc mừng lên Cấp ${lvRes.level}! Nhiều món ngon mới đã mở khóa!`);
      } else {
        showToast(`Đã bưng ${st.servingsReady} đĩa ${recipe.name} ra Quầy!`);
      }
    },

    cleanSpoiledStove(stoveUid: string): void {
      const s = getState();
      setState({
        selectedStoveUid: null,
        furniture: s.furniture.map((f) =>
          f.uid === stoveUid
            ? {
                ...f,
                stoveState: { recipeId: null, startedAt: null, finishAt: null, spoilAt: null, servingsReady: 0, status: 'idle' },
              }
            : f
        ),
      });
      showToast('Đã dọn sạch bếp cháy, sẵn sàng nấu mẻ mới!');
    },

    useStoveConsumable(stoveUid: string, kind: 'spice_speed' | 'anti_spoil'): void {
      const s = getState();
      const count = s.consumables[kind] ?? 0;
      if (count <= 0) {
        showToast('Đã hết vật phẩm này! Bạn có thể mua thêm trong Cửa hàng.');
        return;
      }
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      const st = stove?.stoveState;
      if (!stove || !st || !st.recipeId) return;

      if (kind === 'spice_speed' && st.status === 'cooking' && st.startedAt && st.finishAt) {
        const cutMs = Math.max(15 * 60 * 1000, Math.round((st.finishAt - st.startedAt) * SPICE_INSTANT_REDUCTION_RATIO));
        setState({
          consumables: { ...s.consumables, spice_speed: count - 1 },
          furniture: s.furniture.map((f) =>
            f.uid === stoveUid ? { ...f, stoveState: { ...st, finishAt: Math.max(Date.now() + 500, st.finishAt! - cutMs) } } : f
          ),
        });
        showToast('Đã rắc Gia vị tăng tốc! Món ăn sắp chín thơm lừng!');
      } else if (kind === 'anti_spoil' && (st.status === 'cooking' || st.status === 'ready')) {
        if (st.antiSpoilProtected) return showToast('Bếp này đã được gắn Thẻ chống thiu rồi!');
        setState({
          consumables: { ...s.consumables, anti_spoil: count - 1 },
          furniture: s.furniture.map((f) =>
            f.uid === stoveUid ? { ...f, stoveState: { ...st, antiSpoilProtected: true } } : f
          ),
        });
        showToast('Đã gắn Thẻ chống thiu! Món ăn được giữ tươi vĩnh viễn trên bếp.');
      }
    },
  };
}
