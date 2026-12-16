import {
  FIVE_STAR_ZING_STAR_REWARD,
  MAX_DEBT_COINS,
  SPICE_INSTANT_REDUCTION_RATIO,
} from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { checkRecipeUnlocked, RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import {
  computeEffectiveStoveCookCost,
  computeEffectiveStoveCookTimeWithAurasMs,
  isPhoenixFreeBatchReady,
} from '../engine/autoCookEngine';
import { applyExpAndLevelUp, computeBatchServings } from '../engine/cookingEngine';
import { computeNextComalStreak } from '../engine/v224Mechanics';
import { hasVeniceChandelier } from '../engine/veniceMechanics';
import { findAvailableCounterForRecipe } from '../engine/simTaskRouter';
import { findAvailableCountersForRecipe } from '../engine/simStaffActions';
import type { FloatingText } from '../types/game';
import { resolveHanokAutoQueueOnStoveCleared } from './awakeningAndSeoulActions';
import { canAffordCookingIngredient } from './financeAndPayroll';
import { computeSplitBatchPlatingPlan, isStovePlatableStatus } from './platingHelpers';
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
      // Giữ luồng bấm 1 chạm mượt cho Tutorial Bước 1 & 2
      if (s.tutorialStep === 1 && (!st || st.status === 'idle')) {
        return this.openCookbookForStove(stoveUid);
      }
      if (s.tutorialStep === 2 && st?.status === 'ready') {
        return this.serveStoveToCounter(stoveUid);
      }
      // Chế độ thường: bấm vào mọi trạng thái bếp đều mở bảng Inspect đầy đủ chỉ số, skill & nút hành động nhanh
      setState(
        {
          inspectedFurnitureUid: s.inspectedFurnitureUid === stoveUid ? null : stoveUid,
          selectedStoveUid: null,
        },
        true
      );
    },

    startCookingOnStove(recipeId: string, explicitStoveUid?: string | null): void {
      const s = getState();
      const recipe = RECIPE_MAP.get(recipeId);
      if (!recipe) return;

      // KHÓA CỨNG Preview-only, Hòm độc quyền & Quà Thành tựu Bạch Kim
      const unlock = checkRecipeUnlocked(
        recipe, s.level, s.recipeMastery, s.ownedGachaRecipes, new Date(), s.ownedAchievementRecipes
      );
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

      const hadPrepBuff = Boolean(stove.stoveState?.prepDiscountReady);
      const freePhoenix = isPhoenixFreeBatchReady(stove);
      const baseCost = computeEffectiveStoveCookCost(recipe, stove, s.furniture);
      const isDragonStove = CATALOG_MAP.get(stove.itemId)?.passiveId === 'dragon_stove_40';
      const dragonRefund = isDragonStove ? Math.round(baseCost * 0.25) : 0;
      const netCost = freePhoenix ? 0 : Math.max(1, baseCost - dragonRefund);

      if (netCost > 0 && !canAffordCookingIngredient(s.coins, netCost)) {
        showToast(
          `Vượt hạn mức nợ tối đa ${MAX_DEBT_COINS} Xu! Hãy chờ thu thêm Xu trước khi đặt nấu.`
        );
        return;
      }

      const now = Date.now();
      const isTutorialFirstBatch = s.tutorialStep === 1 && s.stats.totalBatchesCooked === 0;
      const cookMs = isTutorialFirstBatch
        ? 5_000
        : computeEffectiveStoveCookTimeWithAurasMs(
            recipe, stove, s.furniture, s.staff, s.awakenedDishes
          );
      const hadStarSeal = Boolean(stove.stoveState?.celestialStarSeal);
      const servings = computeBatchServings(recipe, s.recipeMastery, s.awakenedDishes, stove.itemId, hasVeniceChandelier(s.furniture), hadStarSeal);

      setState({
        coins: s.coins - netCost,
        belugaCookedInSession: s.belugaCookedInSession || recipe.id === 'gacha_diamond_dish',
        activeModal: 'none',
        selectedStoveUid: null,
        furniture: s.furniture.map((f) =>
          f.uid === stove.uid
            ? {
                ...f,
                stoveState: {
                  recipeId: recipe.id, startedAt: now, finishAt: now + cookMs, servingsReady: servings, status: 'cooking',
                  prepDiscountReady: false, queuedRecipeId: stove.stoveState?.queuedRecipeId ?? null,
                  phoenixBatchCounter: freePhoenix ? 0 : (stove.stoveState?.phoenixBatchCounter ?? 0),
                  leftoverSince: null,
                  comalStreakCount: computeNextComalStreak(stove, now),
                  comalLastIdleAt: null,
                  cookedInSlowMode: recipe.cookTimeSec > 300,
                  celestialStarSeal: false,
                },
              }
            : f
        ),
      });
      soundEngine.playSfx('cook_start');
      pushFloatingText(
        stove.gx,
        stove.gy,
        freePhoenix
          ? 'MIỄN PHÍ VỐN (Lò Phượng Hoàng!)'
          : hadPrepBuff
            ? `-${netCost} Xu (Chuẩn Bị Sẵn!)`
            : dragonRefund > 0
              ? `-${netCost} Xu (Hoàn 25%)`
              : `-${netCost} Xu`,
        freePhoenix ? '#CA8A04' : '#EA580C'
      );
      showToast(
        isTutorialFirstBatch
          ? `⚡ Tăng tốc hướng dẫn! ${recipe.name} sẽ chín sau 5 giây!`
          : freePhoenix
            ? `🔥 Mẻ thứ 4 Lò Phượng Hoàng: MIỄN PHÍ 100% vốn nguyên liệu cho ${recipe.name}!`
            : hadPrepBuff
              ? `🔪 Chuẩn Bị Sẵn! Đang nấu ${recipe.name} (-30% giờ & -30% vốn)!`
              : dragonRefund > 0
                ? `🐉 Long Hỏa Cấp Tốc! Đang nấu ${recipe.name} (-40% giờ, hoàn ${dragonRefund} Xu)!`
                : `Đang nấu ${recipe.name} (${servings} đĩa)!`
      );
    },

    serveStoveToCounter(stoveUid: string, byStaffId?: string, preferredCounterUid?: string): void {
      const s = getState();
      const stove = s.furniture.find((f) => f.uid === stoveUid);
      const st = stove?.stoveState;
      if (!stove || !st || !isStovePlatableStatus(st.status) || !st.recipeId) return;
      const recipe = RECIPE_MAP.get(st.recipeId);
      if (!recipe) return;

      const portionsToPlate = Math.max(1, st.servingsReady ?? recipe.baseServings);
      const availableCounters = findAvailableCountersForRecipe(
        s.furniture,
        recipe.id,
        portionsToPlate,
        stove.gx,
        stove.gy
      );
      const targetCounter =
        (preferredCounterUid
          ? availableCounters.find((c) => c.uid === preferredCounterUid)
          : undefined) ??
        findAvailableCounterForRecipe(s.furniture, recipe.id, portionsToPlate, stove.gx, stove.gy);
      if (!targetCounter) {
        if (!byStaffId) {
          showToast('Tất cả quầy thức ăn đã đầy kín — Hãy chờ khách ăn bớt hoặc thêm quầy!');
        }
        return;
      }

      const plan = computeSplitBatchPlatingPlan(
        stove, targetCounter, recipe, s.furniture, s.staff, s.recipeMastery, byStaffId, s.awakenedDishes
      );
      if (!plan) return;

      const lvRes =
        plan.gainedExp > 0
          ? applyExpAndLevelUp(s.level, s.exp, plan.gainedExp)
          : { level: s.level, exp: s.exp, leveledUp: false };
      const nowMs = Date.now();
      const hanokAuto = resolveHanokAutoQueueOnStoveCleared(stove, plan.nextStoveState, recipe, s, nowMs);
      const finalStoveState = hanokAuto.started ? hanokAuto.nextStoveState : plan.nextStoveState;
      const nextTutorialStep =
        s.tutorialStep === 1 || s.tutorialStep === 2 ? 3 : s.tutorialStep;

      soundEngine.playSfx(
        plan.isFirstCook || plan.hitFiveStarFirstTime || lvRes.leveledUp ? 'fanfare' : 'dish_ready'
      );

      setState({
        coins: s.coins - hanokAuto.coinCost,
        level: lvRes.level,
        exp: lvRes.exp,
        zingStars: s.zingStars + plan.gainedStars,
        selectedStoveUid: null,
        tutorialStep: nextTutorialStep,
        stats: {
          ...s.stats,
          totalBatchesCooked: s.stats.totalBatchesCooked + (plan.isInitialServe ? 1 : 0),
        },
        recipeMastery: plan.isInitialServe
          ? { ...s.recipeMastery, [recipe.id]: plan.nextMastery }
          : s.recipeMastery,
        furniture: s.furniture.map((f) => {
          if (f.uid === stove.uid) {
            return { ...f, stoveState: finalStoveState };
          }
          if (f.uid === targetCounter.uid) {
            return { ...f, counterState: plan.nextCounterState };
          }
          if (f.uid === plan.fireBoostedStoveUid && f.stoveState?.finishAt) {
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

      const badge = plan.goldenStamped
        ? '✦ Ấn Dát Vàng!'
        : plan.doubledByChef
          ? `x2 (+${plan.movedNow} đĩa)!`
          : plan.gainedExp > 0
            ? `+${plan.gainedExp} EXP`
            : `+${plan.movedNow} đĩa`;
      pushFloatingText(targetCounter.gx, targetCounter.gy, badge, plan.goldenStamped ? '#D97706' : '#16A34A');

      if (plan.isFirstCook) {
        showToast(`Món mới mở sổ: ${recipe.name}! Nhận x2 EXP (+${plan.gainedExp}) & +1 Zing Sao!`);
      } else if (plan.hitFiveStarFirstTime) {
        showToast(`Tuyệt đỉnh! ${recipe.name} chạm mốc 5★ (+${FIVE_STAR_ZING_STAR_REWARD} Zing Sao)!`);
      } else if (lvRes.leveledUp) {
        showToast(`Chúc mừng lên Cấp ${lvRes.level}! Nhiều món ngon mới đã mở khóa!`);
      } else if (!byStaffId) {
        showToast(
          plan.leftover > 0
            ? `Đã bưng ${plan.movedNow} đĩa ${recipe.name} ra Quầy (còn dư ×${plan.leftover} đĩa chờ bưng trên bếp)!`
            : `Đã bưng ${plan.movedNow} đĩa ${recipe.name} ra Quầy!`
        );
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
