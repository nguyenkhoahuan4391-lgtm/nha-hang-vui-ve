import {
  calculateStarUnitPrice,
  evaluateMasteryProgress,
  FIRST_COOK_EXP_MULTIPLIER,
  FIRST_COOK_ZING_STAR_REWARD,
  FIVE_STAR_ZING_STAR_REWARD,
  MAX_DEBT_COINS,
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
import { findAvailableCounterForRecipe } from '../engine/simTaskRouter';
import { findAvailableCountersForRecipe } from '../engine/simStaffActions';
import type { FloatingText } from '../types/game';
import { canAffordCookingIngredient } from './financeAndPayroll';
import { resolveChefPlatingSkillEffects } from './platingHelpers';
import { createStaffAndConsumableActions } from './staffActions';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS BẾP NẤU V2.1: HẠN MỨC NỢ -500, ĐẦU BẾP TỰ BƯNG, BẾP RỒNG & VUA BẾP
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
          (f) => CATALOG_MAP.get(f.itemId)?.category === 'stove' && (!f.stoveState || f.stoveState.status === 'idle')
        )?.uid ??
        null;
      setState({ selectedStoveUid: targetUid, inspectedFurnitureUid: null, activeModal: 'cookbook' });
    },

    handleStoveTap(stoveUid: string): void {
      const s = getState();
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      if (!stove) return;
      const st = stove.stoveState;
      if (!st || st.status === 'idle') return this.openCookbookForStove(stoveUid);
      if (st.status === 'ready') return this.serveStoveToCounter(stoveUid);
      setState({ selectedStoveUid: s.selectedStoveUid === stoveUid ? null : stoveUid, inspectedFurnitureUid: null }, true);
    },

    startCookingOnStove(recipeId: string, explicitStoveUid?: string | null): void {
      const s = getState();
      const recipe = RECIPE_MAP.get(recipeId);
      if (!recipe) return;

      // KHÓA CỨNG Preview-only & Hòm độc quyền: dùng đúng ngày thực (không mở trái mùa khi Xem trước)
      const unlock = checkRecipeUnlocked(recipe, s.level, s.recipeMastery, s.ownedGachaRecipes);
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

      // Lẩu Gà Lá É: tiết kiệm 50% tiền vốn nguyên liệu
      const baseCost =
        recipe.exclusivePassive === 'chicken_hotpot_50cost'
          ? Math.max(1, Math.round(recipe.ingredientCost * 0.5))
          : recipe.ingredientCost;

      // Bếp Lò Rồng Đỏ: hoàn lại ngay 25% tiền vốn mỗi lần bật bếp
      const isDragonStove = CATALOG_MAP.get(stove.itemId)?.passiveId === 'dragon_stove_40';
      const dragonRefund = isDragonStove ? Math.round(baseCost * 0.25) : 0;
      const netCost = Math.max(1, baseCost - dragonRefund);

      // Cho phép âm tối đa -500 Xu riêng cho tiền vốn nguyên liệu nấu món
      if (!canAffordCookingIngredient(s.coins, netCost)) {
        showToast(
          `Vượt hạn mức nợ tối đa ${MAX_DEBT_COINS} Xu! Hãy chờ thu thêm Xu trước khi đặt nấu.`
        );
        return;
      }

      const now = Date.now();
      const isTutorialFirstBatch = s.tutorialStep === 1 && s.stats.totalBatchesCooked === 0;
      const cookMs = isTutorialFirstBatch
        ? 5_000
        : computeEffectiveCookTimeMs(recipe, stove.itemId, s.staff);
      const servings = computeBatchServings(recipe, s.recipeMastery);

      setState({
        coins: s.coins - netCost,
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
                  servingsReady: servings,
                  status: 'cooking',
                },
              }
            : f
        ),
      });
      soundEngine.playSfx('cook_start');
      pushFloatingText(
        stove.gx,
        stove.gy,
        dragonRefund > 0 ? `-${netCost} Xu (Hoàn 25%)` : `-${netCost} Xu`,
        '#EA580C'
      );
      showToast(
        isTutorialFirstBatch
          ? `⚡ Tăng tốc hướng dẫn! ${recipe.name} sẽ chín sau 5 giây!`
          : dragonRefund > 0
            ? `🐉 Long Hỏa Cấp Tốc! Đang nấu ${recipe.name} (-40% giờ, hoàn ${dragonRefund} Xu)!`
            : `Đang nấu ${recipe.name} (${servings} đĩa)!`
      );
    },

    serveStoveToCounter(stoveUid: string, byStaffId?: string, preferredCounterUid?: string): void {
      const s = getState();
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      const st = stove?.stoveState;
      if (!stove || !st || st.status !== 'ready' || !st.recipeId) return;
      const recipe = RECIPE_MAP.get(st.recipeId);
      if (!recipe) return;

      const availableCounters = findAvailableCountersForRecipe(s.furniture, recipe.id);
      const targetCounter =
        (preferredCounterUid
          ? availableCounters.find((c) => c.uid === preferredCounterUid)
          : undefined) ?? findAvailableCounterForRecipe(s.furniture, recipe.id);
      if (!targetCounter) {
        if (!byStaffId) {
          showToast('Quầy thức ăn đã kín chỗ — Hãy chờ khách ăn bớt hoặc thêm quầy!');
        }
        return;
      }

      const { platedServings, doubledByChef, goldenStamped, fireBoostedStoveUid } =
        resolveChefPlatingSkillEffects(st.servingsReady, stove, s.furniture, s.staff, byStaffId);

      const prevMastery = s.recipeMastery[recipe.id];
      const prevCooks = prevMastery?.cooksCompleted ?? 0;
      const isFirstCook = prevCooks === 0;
      // Phở Bò Tái Lăn Đá Nóng: lên Sao nhanh x1,5
      const masteryDelta = recipe.exclusivePassive === 'pho_hot_stone' ? 1.5 : 1;
      const nextMastery = evaluateMasteryProgress(recipe.cookTimeSec, prevCooks + masteryDelta);
      const hitFiveStarFirstTime = (prevMastery?.starLevel ?? 1) < 5 && nextMastery.starLevel === 5;

      const counterMeta = CATALOG_MAP.get(targetCounter.itemId);
      const baseUnitPrice = calculateStarUnitPrice(recipe.basePricePerPlate, nextMastery.starLevel);
      // Quầy Hải Sản Kính San Hô: +20% giá bán/đĩa cho mọi món đặt trong quầy này
      const unitPrice =
        counterMeta?.passiveId === 'coral_counter_20'
          ? Math.round(baseUnitPrice * 1.2)
          : baseUnitPrice;

      const gainedExp = isFirstCook ? recipe.expReward * FIRST_COOK_EXP_MULTIPLIER : recipe.expReward;
      const gainedStars =
        (isFirstCook ? FIRST_COOK_ZING_STAR_REWARD : 0) +
        (hitFiveStarFirstTime ? FIVE_STAR_ZING_STAR_REWARD : 0);

      const lvRes = applyExpAndLevelUp(s.level, s.exp, gainedExp);
      const maxCap = counterMeta?.counterCapacity ?? 30;
      const currentCount =
        targetCounter.counterState?.recipeId === recipe.id
          ? targetCounter.counterState.servingsRemaining
          : 0;
      const nextServings = Math.min(maxCap, currentCount + platedServings);
      const keepGolden =
        goldenStamped ||
        (targetCounter.counterState?.recipeId === recipe.id &&
          Boolean(targetCounter.counterState.goldenStamped));
      const nowMs = Date.now();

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
              stoveState: { recipeId: null, startedAt: null, finishAt: null, servingsReady: 0, status: 'idle' },
            };
          }
          if (f.uid === targetCounter.uid) {
            return {
              ...f,
              counterState: {
                recipeId: recipe.id,
                servingsRemaining: nextServings,
                maxServings: maxCap,
                starLevel: nextMastery.starLevel,
                unitPrice,
                goldenStamped: keepGolden,
              },
            };
          }
          if (f.uid === fireBoostedStoveUid && f.stoveState?.finishAt) {
            const rem = Math.max(0, f.stoveState.finishAt - nowMs);
            return {
              ...f,
              stoveState: {
                ...f.stoveState,
                finishAt: Math.max(nowMs + 500, f.stoveState.finishAt - Math.round(rem * 0.2)),
              },
            };
          }
          return f;
        }),
      });

      const badge = goldenStamped
        ? '✦ Ấn Dát Vàng!'
        : doubledByChef
          ? `x2 (${platedServings} đĩa)!`
          : `+${gainedExp} EXP`;
      pushFloatingText(targetCounter.gx, targetCounter.gy, badge, goldenStamped ? '#D97706' : '#16A34A');
      if (isFirstCook) {
        showToast(`Món mới mở sổ: ${recipe.name}! Nhận x2 EXP (+${gainedExp}) & +1 Zing Sao!`);
      } else if (hitFiveStarFirstTime) {
        showToast(`Tuyệt đỉnh! ${recipe.name} chạm mốc 5★ (+${FIVE_STAR_ZING_STAR_REWARD} Zing Sao)!`);
      } else if (lvRes.leveledUp) {
        showToast(`Chúc mừng lên Cấp ${lvRes.level}! Nhiều món ngon mới đã mở khóa!`);
      } else if (!byStaffId) {
        showToast(`Đã bưng ${platedServings} đĩa ${recipe.name} ra Quầy!`);
      }
    },

    clearCounterDish(counterUid: string): void {
      const s = getState();
      const counter = s.furniture.find((f) => f.uid === counterUid);
      const cs = counter?.counterState;
      if (!counter || !cs || !cs.recipeId || cs.servingsRemaining <= 0) return;
      const recipeName = RECIPE_MAP.get(cs.recipeId)?.name ?? 'món ăn';
      const maxCap = CATALOG_MAP.get(counter.itemId)?.counterCapacity ?? cs.maxServings ?? 30;
      soundEngine.playSfx('sweep_trash');
      setState({
        inspectedFurnitureUid: null,
        furniture: s.furniture.map((f) =>
          f.uid === counterUid
            ? { ...f, counterState: { recipeId: null, servingsRemaining: 0, maxServings: maxCap, starLevel: 1, unitPrice: 0, goldenStamped: false } }
            : f
        ),
      });
      showToast(`Đã dọn bỏ ${recipeName} khỏi Quầy thức ăn!`);
    },

    useStoveSpice(stoveUid: string): void {
      const s = getState();
      const count = s.consumables.spice_speed ?? 0;
      if (count <= 0) return showToast('Đã hết Gia vị tăng tốc! Bạn có thể mua thêm trong Cửa hàng.');
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      const st = stove?.stoveState;
      if (!stove || !st || st.status !== 'cooking' || !st.startedAt || !st.finishAt) return;
      const cutMs = Math.max(15 * 60 * 1000, Math.round((st.finishAt - st.startedAt) * SPICE_INSTANT_REDUCTION_RATIO));
      setState({
        consumables: { ...s.consumables, spice_speed: count - 1 },
        furniture: s.furniture.map((f) =>
          f.uid === stoveUid
            ? { ...f, stoveState: { ...st, finishAt: Math.max(Date.now() + 500, st.finishAt! - cutMs) } }
            : f
        ),
      });
      showToast('Đã rắc Gia vị tăng tốc! Món ăn sắp chín thơm lừng!');
    },
  };
}
