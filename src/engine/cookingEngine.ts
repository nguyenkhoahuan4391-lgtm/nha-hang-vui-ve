import {
  calculateStarServings,
  CHEF_COOK_SPEED_BONUS_EACH,
  getExpRequiredForLevel,
  getFreshnessWindowMs,
  MAX_PLAYER_LEVEL,
  MIN_OFFLINE_REPORT_SEC,
  STAFF_REST_RECOVERY_PER_MIN,
  STAFF_STAMINA_DRAIN_PER_MIN,
} from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type {
  OfflineReport,
  PlacedFurniture,
  RecipeDef,
  RecipeMastery,
  StaffMember,
} from '../types/game';

// ============================================================================
// ENGINE ĐỒNG HỒ THỰC TẾ (DATE.NOW): NẤU MÓN, ĐẾM NGƯỢC TƯƠI/CHÁY & OFFLINE CATCH-UP
// ============================================================================

export function computeEffectiveCookTimeMs(
  recipe: RecipeDef,
  stoveItemId: string,
  staff: readonly StaffMember[]
): number {
  const stoveMeta = CATALOG_MAP.get(stoveItemId);
  const stoveBonus = stoveMeta?.cookSpeedBonus ?? 0;
  const activeChefs = staff.filter(
    (s) => s.hired && !s.isResting && s.role === 'chef' && s.stamina > 0
  ).length;
  const chefBonus = Math.min(0.24, activeChefs * CHEF_COOK_SPEED_BONUS_EACH);
  const totalSpeedUp = Math.min(0.55, stoveBonus + chefBonus);
  return Math.max(15_000, Math.round(recipe.cookTimeSec * 1000 * (1 - totalSpeedUp)));
}

export function computeBatchServings(
  recipe: RecipeDef,
  masteryMap: Record<string, RecipeMastery>
): number {
  const star = masteryMap[recipe.id]?.starLevel ?? 1;
  return calculateStarServings(recipe.baseServings, star);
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

// Cập nhật trạng thái toàn bộ bếp theo Date.now() (Chuyển Đang nấu -> Chín -> Cháy/Hỏng)
export function tickStovesByClock(
  furniture: readonly PlacedFurniture[],
  nowMs: number
): { furniture: PlacedFurniture[]; newlyFinished: number; newlySpoiled: number; changed: boolean } {
  let changed = false;
  let newlyFinished = 0;
  let newlySpoiled = 0;

  const updated = furniture.map((item) => {
    const st = item.stoveState;
    if (!st || !st.recipeId) return item;

    const recipe = RECIPE_MAP.get(st.recipeId);
    if (!recipe) return item;

    let nextSt = st;
    if (nextSt.status === 'cooking' && nextSt.finishAt !== null && nowMs >= nextSt.finishAt) {
      const spoilWindow = getFreshnessWindowMs(recipe.cookTimeSec);
      nextSt = {
        ...nextSt,
        status: 'ready',
        spoilAt: nextSt.finishAt + spoilWindow,
      };
      newlyFinished++;
      changed = true;
    }

    if (
      nextSt.status === 'ready' &&
      !nextSt.antiSpoilProtected &&
      nextSt.spoilAt !== null &&
      nowMs >= nextSt.spoilAt
    ) {
      nextSt = {
        ...nextSt,
        status: 'spoiled',
      };
      newlySpoiled++;
      changed = true;
    }

    return nextSt === st ? item : { ...item, stoveState: nextSt };
  });

  return { furniture: updated, newlyFinished, newlySpoiled, changed };
}

// Cập nhật thể lực nhân viên theo khoảng thời gian trôi qua (giây)
export function tickStaffStamina(
  staff: readonly StaffMember[],
  elapsedSec: number
): StaffMember[] {
  const mins = elapsedSec / 60;
  if (mins <= 0) return [...staff];

  return staff.map((member) => {
    if (!member.hired) return member;
    const delta = member.isResting
      ? STAFF_REST_RECOVERY_PER_MIN * mins
      : -STAFF_STAMINA_DRAIN_PER_MIN * mins;
    const nextStamina = Math.min(100, Math.max(0, Number((member.stamina + delta).toFixed(2))));
    return nextStamina === member.stamina ? member : { ...member, stamina: nextStamina };
  });
}

// Mô phỏng ngoại tuyến khi người chơi tắt tab / đóng trình duyệt và quay lại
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

  // 1. Tính tiếp mọi bếp đang nấu hoặc chờ bưng
  const stoveRes = tickStovesByClock(furnitureInput, nowMs);
  let nextFurniture = stoveRes.furniture;

  // 2. Tính lượng khách ăn đĩa trên Quầy khi vắng mặt
  const chairCount = nextFurniture.filter(
    (f) => CATALOG_MAP.get(f.itemId)?.category === 'chair'
  ).length;
  const activeWaiters = staffInput.filter(
    (s) => s.hired && !s.isResting && s.role === 'waiter' && s.stamina > 5
  ).length;

  // Tốc độ tiêu thụ đĩa mỗi phút tùy theo số ghế, độ nổi tiếng và nhân viên phục vụ
  const platesPerMin =
    chairCount > 0
      ? Math.max(0.5, Math.min(chairCount * 1.4, (0.6 + activeWaiters * 1.1) * (0.4 + popularity / 100)))
      : 0;
  let maxPlatesCanSell = Math.floor((awaySeconds / 60) * platesPerMin);

  let platesSold = 0;
  let coinsEarned = 0;

  if (maxPlatesCanSell > 0) {
    nextFurniture = nextFurniture.map((item) => {
      const cs = item.counterState;
      if (!cs || !cs.recipeId || cs.servingsRemaining <= 0 || maxPlatesCanSell <= 0) {
        return item;
      }
      const soldHere = Math.min(cs.servingsRemaining, maxPlatesCanSell);
      maxPlatesCanSell -= soldHere;
      platesSold += soldHere;
      coinsEarned += soldHere * cs.unitPrice;
      const rem = cs.servingsRemaining - soldHere;
      return {
        ...item,
        counterState: {
          ...cs,
          recipeId: rem > 0 ? cs.recipeId : null,
          servingsRemaining: rem,
        },
      };
    });
  }

  const expEarned = platesSold * 2;
  const nextStaff = tickStaffStamina(staffInput, Math.min(awaySeconds, 4 * 3600));
  const lvRes = applyExpAndLevelUp(level, exp, expEarned);

  const hasMeaningfulNews =
    awaySeconds >= 60 ||
    stoveRes.newlyFinished > 0 ||
    stoveRes.newlySpoiled > 0 ||
    platesSold > 0;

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
          dishesSpoiled: stoveRes.newlySpoiled,
          platesSold,
          coinsEarned,
          expEarned,
        }
      : null,
  };
}
