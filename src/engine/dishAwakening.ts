import type { DishAwakeningBranch, RecipeDef, RecipeMastery } from '../types/game';

// ============================================================================
// HỆ THỐNG TINH LUYỆN MÓN ĂN 3 NHÁNH (DISH AWAKENING) — MỞ KHI MÓN ĐẠT 5★
// Mỗi món chọn vĩnh viễn 1 nhánh: ⚡ Hỏa Tốc / 🍲 Sung Túc / 👑 Mỹ Vị
// ============================================================================

export interface AwakeningBranchInfo {
  id: DishAwakeningBranch;
  icon: string;
  shortLabel: string;
  title: string;
  effectSummary: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const AWAKENING_BRANCHES: readonly DishAwakeningBranch[] = ['speed', 'yield', 'luxury'];

export const AWAKENING_BRANCH_META: Readonly<Record<DishAwakeningBranch, AwakeningBranchInfo>> = {
  speed: {
    id: 'speed',
    icon: '⚡',
    shortLabel: 'Hỏa Tốc',
    title: 'Nhánh Hỏa Tốc (-20% giờ nấu)',
    effectSummary: 'Giảm -20% thời gian nấu (nhân cộng dồn cùng tốc độ Bếp & Hào quang Nhân viên).',
    badgeBg: '#FEF3C7',
    badgeText: '#B45309',
    badgeBorder: '#F59E0B',
  },
  yield: {
    id: 'yield',
    icon: '🍲',
    shortLabel: 'Sung Túc',
    title: 'Nhánh Sung Túc (+20% đĩa)',
    effectSummary: 'Tăng +20% số đĩa thành phẩm mỗi mẻ mà KHÔNG tăng thêm tiền vốn nguyên liệu.',
    badgeBg: '#DCFCE7',
    badgeText: '#15803D',
    badgeBorder: '#16A34A',
  },
  luxury: {
    id: 'luxury',
    icon: '👑',
    shortLabel: 'Mỹ Vị',
    title: 'Nhánh Mỹ Vị (+15% giá & +20% Tip)',
    effectSummary: 'Tăng +15% giá bán mỗi đĩa VÀ tăng +20% tỷ lệ khách boa tiền Tip khi thưởng thức món.',
    badgeBg: '#FAF5FF',
    badgeText: '#7E22CE',
    badgeBorder: '#9333EA',
  },
};

export function getDishAwakeningCost(recipe: RecipeDef, hasBelugaDiscount = false): number {
  const base = Math.round(Math.max(1500, recipe.ingredientCost * 2.5));
  return hasBelugaDiscount && recipe.id !== 'gacha_diamond_dish' ? Math.round(base * 0.8) : base;
}

export function isDishEligibleForAwakening(
  recipeId: string,
  masteryMap: Record<string, RecipeMastery>,
  awakenedDishes: Record<string, DishAwakeningBranch>
): boolean {
  if (awakenedDishes[recipeId]) return false;
  const m = masteryMap[recipeId];
  return Boolean(m && m.cooksCompleted > 0 && m.starLevel >= 5);
}

export function applyAwakeningCookTimeMs(
  cookMs: number,
  branch: DishAwakeningBranch | undefined,
  hasVeniceAmp = false
): number {
  if (branch !== 'speed') return cookMs;
  const factor = hasVeniceAmp ? 0.75 : 0.8;
  return Math.max(12_000, Math.round(cookMs * factor));
}

export function applyAwakeningCookTimeSec(
  cookSec: number,
  branch: DishAwakeningBranch | undefined,
  hasVeniceAmp = false
): number {
  if (branch !== 'speed') return cookSec;
  const factor = hasVeniceAmp ? 0.75 : 0.8;
  return Math.max(12, Math.round(cookSec * factor));
}

export function applyAwakeningServings(
  servings: number,
  branch: DishAwakeningBranch | undefined,
  hasVeniceAmp = false
): number {
  if (branch !== 'yield') return servings;
  const mult = hasVeniceAmp ? 1.25 : 1.2;
  return Math.max(1, Math.round(servings * mult));
}

export function applyAwakeningUnitPrice(
  unitPrice: number,
  branch: DishAwakeningBranch | undefined,
  hasVeniceAmp = false
): number {
  if (branch !== 'luxury') return unitPrice;
  const mult = hasVeniceAmp ? 1.1875 : 1.15;
  return Math.max(1, Math.round(unitPrice * mult));
}

export function getAwakeningTipBonusChance(
  branch: DishAwakeningBranch | undefined,
  hasVeniceAmp = false
): number {
  if (branch !== 'luxury') return 0;
  return hasVeniceAmp ? 0.25 : 0.2;
}
