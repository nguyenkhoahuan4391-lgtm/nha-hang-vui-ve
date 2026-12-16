import {
  calculateStarServings,
  CHEF_COOK_SPEED_BONUS_EACH,
  getExpRequiredForLevel,
  MAX_PLAYER_LEVEL,
  MIN_OFFLINE_REPORT_SEC,
  STAFF_REST_RECOVERY_PER_MIN,
  STAFF_STAMINA_DRAIN_PER_MIN,
} from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type {
  DishAwakeningBranch,
  OfflineReport,
  PlacedFurniture,
  RecipeDef,
  RecipeMastery,
  StaffMember,
} from '../types/game';
import { applyAwakeningCookTimeMs, applyAwakeningServings } from './dishAwakening';

// ============================================================================
// ENGINE ĐỒNG HỒ THỰC TẾ V2.0.2 (DATE.NOW): MÓN CHÍN CHỜ VĨNH VIỄN, 0 THIU/CHÁY
// ============================================================================

export function computeEffectiveCookTimeMs(
  recipe: RecipeDef,
  stoveItemId: string,
  staff: readonly StaffMember[],
  awakenedDishes?: Readonly<Record<string, DishAwakeningBranch>>,
  hasVeniceAmp = false
): number {
  const stoveMeta = CATALOG_MAP.get(stoveItemId);
  const isDragonStove = stoveMeta?.passiveId === 'dragon_stove_40';
  const stoveBonus = isDragonStove ? 0.4 : (stoveMeta?.cookSpeedBonus ?? 0);
  const activeChefs = staff.filter(
    (s) => s.hired && !s.isReserve && !s.isResting && s.role === 'chef' && s.stamina > 0
  ).length;
  const chefBonus = Math.min(0.24, activeChefs * CHEF_COOK_SPEED_BONUS_EACH);
  const maxCap = stoveBonus >= 0.4 ? 0.72 : 0.55;
  const totalSpeedUp = Math.min(maxCap, stoveBonus + chefBonus);
  let ms = Math.max(12_000, Math.round(recipe.cookTimeSec * 1000 * (1 - totalSpeedUp)));

  // Hào quang Tổng Quản Bạch Kim Arthur: +15% tốc độ nấu toàn Nhà bếp khi đứng sàn
  const hasArthurOnFloor = staff.some(
    (s) =>
      s.hired &&
      !s.isReserve &&
      !s.isResting &&
      s.stamina > 0 &&
      s.exclusiveSkillId === 'arthur_platinum_aura'
  );
  if (hasArthurOnFloor) {
    ms = Math.max(10_000, Math.round(ms * 0.85));
  }

  return applyAwakeningCookTimeMs(ms, awakenedDishes?.[recipe.id], hasVeniceAmp);
}

export function computeBatchServings(
  recipe: RecipeDef,
  masteryMap: Record<string, RecipeMastery>,
  awakenedDishes?: Readonly<Record<string, DishAwakeningBranch>>,
  stoveItemId?: string,
  hasVeniceAmp = false,
  hasCelestialStarSeal = false
): number {
  const star = masteryMap[recipe.id]?.starLevel ?? 1;
  let total = calculateStarServings(recipe.baseServings, star);
  // Phở Bò Tái Lăn Đá Nóng: +40% số đĩa mỗi mẻ
  if (recipe.exclusivePassive === 'pho_hot_stone') {
    total = Math.round(total * 1.4);
  }
  // Chảo Gang Lửa Lớn Bangkok: món ngắn (<= 5 phút) +15% đĩa thành phẩm
  const stoveMeta = stoveItemId ? CATALOG_MAP.get(stoveItemId) : undefined;
  if (stoveMeta?.passiveId === 'bangkok_fast_wok' && recipe.cookTimeSec <= 300) {
    total = Math.round(total * 1.15);
  }
  total = applyAwakeningServings(total, awakenedDishes?.[recipe.id], hasVeniceAmp);
  // Ấn Tinh Tú (Thiên Văn Bếp Trưởng Orion): +20% số đĩa thành phẩm không tăng vốn
  return hasCelestialStarSeal ? Math.round(total * 1.2) : total;
}

export function applyExpAndLevelUp(
  currentLevel: number,
  currentExp: number,
  gainedExp: number
): { level: number; exp: number; leveledUp: boolean } {
  let lv = currentLevel;
  let xp = currentExp + gainedExp;
  let leveledUp = false;

  while (lv < MAX_PLAYER_LEVEL) {
    const needed = Math.max(100, getExpRequiredForLevel(lv + 1));
    if (xp >= needed) {
      xp -= needed;
      lv += 1;
      leveledUp = true;
    } else {
      break;
    }
  }
  return { level: lv, exp: xp, leveledUp };
}

// Cập nhật trạng thái toàn bộ bếp theo Date.now(): chín -> ready vĩnh viễn (không bao giờ thiu/cháy)
export function tickStovesByClock(
  furniture: readonly PlacedFurniture[],
  nowMs: number
): { furniture: PlacedFurniture[]; newlyFinished: number; finishedStoveUids: string[]; changed: boolean } {
  let changed = false;
  let newlyFinished = 0;
  const finishedStoveUids: string[] = [];

  const updated = furniture.map((item) => {
    const st = item.stoveState;
    if (!st || !st.recipeId) return item;

    const recipe = RECIPE_MAP.get(st.recipeId);
    if (!recipe) return item;

    const rawStatus = st.status as string;
    if (rawStatus === 'spoiled' || rawStatus === 'burnt') {
      changed = true;
      return {
        ...item,
        stoveState: {
          recipeId: st.recipeId,
          startedAt: st.startedAt,
          finishAt: st.finishAt,
          servingsReady: st.servingsReady || recipe.baseServings,
          status: 'ready' as const,
        },
      };
    }

    if (st.status === 'cooking' && st.finishAt !== null && nowMs >= st.finishAt) {
      newlyFinished++;
      finishedStoveUids.push(item.uid);
      changed = true;
      return {
        ...item,
        stoveState: {
          ...st,
          recipeId: st.recipeId,
          startedAt: st.startedAt,
          finishAt: st.finishAt,
          servingsReady: st.servingsReady,
          status: 'ready' as const,
        },
      };
    }

    return item;
  });

  return {
    furniture: changed ? updated : (furniture as PlacedFurniture[]),
    newlyFinished,
    finishedStoveUids,
    changed,
  };
}

// Cập nhật thể lực nhân viên theo khoảng thời gian trôi qua (giây), giữ nguyên ref mảng nếu không đổi
export function tickStaffStamina(
  staff: readonly StaffMember[],
  elapsedSec: number,
  hasStaminaShield = false,
  zeroStaminaDrain = false
): StaffMember[] {
  const mins = elapsedSec / 60;
  if (mins <= 0) return staff as StaffMember[];
  // +50% thời gian làm việc liên tục <=> tiêu hao = 2/3 tốc độ gốc
  const shieldFactor = hasStaminaShield ? 2 / 3 : 1;
  let anyChanged = false;

  const updated = staff.map((member) => {
    if (!member.hired || member.isReserve) return member;
    const drainMult = (member.staminaDrainFactor ?? 1) * shieldFactor;
    const delta = member.isResting
      ? STAFF_REST_RECOVERY_PER_MIN * mins
      : zeroStaminaDrain
        ? 0
        : -STAFF_STAMINA_DRAIN_PER_MIN * drainMult * mins;
    const nextStamina = Math.min(100, Math.max(0, Number((member.stamina + delta).toFixed(2))));
    if (nextStamina === member.stamina) return member;
    anyChanged = true;
    return { ...member, stamina: nextStamina };
  });
  return anyChanged ? updated : (staff as StaffMember[]);
}

// Mô phỏng ngoại tuyến khi người chơi tắt tab / đóng trình duyệt và quay lại (0 món cháy/thiu)
export function simulateOfflineProgress(
  furnitureInput: readonly PlacedFurniture[],
  staffInput: readonly StaffMember[],
  popularity: number,
  level: number,
  exp: number,
  coins: number,
  lastSavedAt: number,
  nowMs: number
): {
  furniture: PlacedFurniture[];
  staff: StaffMember[];
  level: number;
  exp: number;
  coins: number;
  report: OfflineReport | null;
} {
  const awaySeconds = Math.max(0, Math.floor((nowMs - lastSavedAt) / 1000));
  if (awaySeconds < MIN_OFFLINE_REPORT_SEC) {
    const quick = tickStovesByClock(furnitureInput, nowMs);
    return {
      furniture: quick.furniture,
      staff: [...staffInput],
      level,
      exp,
      coins,
      report: null,
    };
  }

  // 1. Tính tiếp mọi bếp đang nấu -> chín ready vĩnh viễn
  const stoveRes = tickStovesByClock(furnitureInput, nowMs);
  let nextFurniture = stoveRes.furniture;

  // 2. Tính lượng khách ăn đĩa trên các Quầy phân bổ đều khi vắng mặt
  const chairCount = nextFurniture.filter(
    (f) => CATALOG_MAP.get(f.itemId)?.category === 'chair'
  ).length;
  const activeWaiters = staffInput.filter(
    (s) => s.hired && !s.isResting && s.role === 'waiter' && s.stamina > 5
  ).length;

  const platesPerMin =
    chairCount > 0
      ? Math.max(0.5, Math.min(chairCount * 1.4, (0.6 + activeWaiters * 1.1) * (0.4 + popularity / 100)))
      : 0;
  let maxPlatesCanSell = Math.floor((awaySeconds / 60) * platesPerMin);

  let platesSold = 0;
  let coinsEarned = 0;

  if (maxPlatesCanSell > 0) {
    nextFurniture = nextFurniture.map((item) => ({
      ...item,
      counterState: item.counterState ? { ...item.counterState } : undefined,
    }));
    const stockedCounters = nextFurniture.filter(
      (f) => f.counterState?.recipeId && f.counterState.servingsRemaining > 0
    );
    // Chia đều lượt tiêu thụ luân phiên qua tất cả các quầy đang có món
    let cursor = 0;
    while (maxPlatesCanSell > 0 && stockedCounters.length > 0) {
      const idx = cursor % stockedCounters.length;
      const cs = stockedCounters[idx].counterState!;
      cs.servingsRemaining -= 1;
      platesSold += 1;
      const safeUnitPrice =
        Number.isFinite(cs.unitPrice) && cs.unitPrice > 0
          ? cs.unitPrice
          : (cs.recipeId ? (RECIPE_MAP.get(cs.recipeId)?.basePricePerPlate ?? 15) : 15);
      coinsEarned += safeUnitPrice;
      maxPlatesCanSell -= 1;
      if (cs.servingsRemaining <= 0) {
        cs.recipeId = null;
        stockedCounters.splice(idx, 1);
      } else {
        cursor++;
      }
    }
  }

  const expEarned = platesSold * 2;
  const nextStaff = tickStaffStamina(staffInput, Math.min(awaySeconds, 4 * 3600));
  const lvRes = applyExpAndLevelUp(level, exp, expEarned);

  const hasMeaningfulNews = awaySeconds >= 60 || stoveRes.newlyFinished > 0 || platesSold > 0;

  return {
    furniture: nextFurniture,
    staff: nextStaff,
    level: lvRes.level,
    exp: lvRes.exp,
    coins: coins + coinsEarned,
    report: hasMeaningfulNews
      ? {
          awaySeconds,
          dishesFinished: stoveRes.newlyFinished,
          platesSold,
          coinsEarned,
          expEarned,
        }
      : null,
  };
}
