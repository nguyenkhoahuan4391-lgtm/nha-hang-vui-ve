import type { CuisineId, RecipeDef, RecipeMastery } from '../../types/game';
import { CHINESE_RECIPES } from './chinese';
import { DESSERTS_RECIPES } from './desserts';
import { DRINKS_AND_LEGENDARY_RECIPES } from './drinks_legendary';
import { JAPANESE_RECIPES } from './japanese';
import { KOREAN_RECIPES } from './korean';
import { SEAFOOD_BBQ_RECIPES } from './seafood_bbq';
import { VIETNAMESE_RECIPES } from './vietnamese';
import { WESTERN_RECIPES } from './western';

// ============================================================================
// TỔNG HỢP KHO DỮ LIỆU ĐỦ 200 MÓN ĂN TỪ 8 NỀN ẨM THỰC ĐỘC LẬP
// ============================================================================

export const CUISINE_TABS: readonly { id: CuisineId | 'all'; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'Tất cả (200)', shortLabel: 'Tất cả' },
  { id: 'vietnamese', label: 'Việt Nam (34)', shortLabel: 'Việt Nam' },
  { id: 'chinese', label: 'Trung Hoa (26)', shortLabel: 'Trung Hoa' },
  { id: 'japanese', label: 'Nhật Bản (24)', shortLabel: 'Nhật Bản' },
  { id: 'korean', label: 'Hàn Quốc (22)', shortLabel: 'Hàn Quốc' },
  { id: 'western', label: 'Âu – Mỹ (26)', shortLabel: 'Âu – Mỹ' },
  { id: 'seafood_bbq', label: 'Hải sản & Lẩu (24)', shortLabel: 'Hải sản' },
  { id: 'desserts', label: 'Tráng miệng (22)', shortLabel: 'Bánh ngọt' },
  { id: 'drinks_legendary', label: 'Đồ uống & Bí truyền (22)', shortLabel: 'Bí truyền' },
] as const;

export const ALL_RECIPES: readonly RecipeDef[] = [
  ...VIETNAMESE_RECIPES,
  ...CHINESE_RECIPES,
  ...JAPANESE_RECIPES,
  ...KOREAN_RECIPES,
  ...WESTERN_RECIPES,
  ...SEAFOOD_BBQ_RECIPES,
  ...DESSERTS_RECIPES,
  ...DRINKS_AND_LEGENDARY_RECIPES,
];

export const RECIPE_MAP: ReadonlyMap<string, RecipeDef> = new Map(
  ALL_RECIPES.map((r) => [r.id, r])
);

export interface RecipeUnlockCheck {
  unlocked: boolean;
  reason: string | null;
}

export function checkRecipeUnlocked(
  recipe: RecipeDef,
  playerLevel: number,
  masteryMap: Record<string, RecipeMastery>
): RecipeUnlockCheck {
  if (playerLevel < recipe.unlockLevel) {
    return {
      unlocked: false,
      reason: `Mở ở Cấp ${recipe.unlockLevel}`,
    };
  }

  if (recipe.prerequisiteRecipeId && recipe.prerequisiteStar) {
    const preRecipe = RECIPE_MAP.get(recipe.prerequisiteRecipeId);
    const preMastery = masteryMap[recipe.prerequisiteRecipeId];
    const currentStar = (preMastery?.cooksCompleted ?? 0) > 0 ? (preMastery?.starLevel ?? 1) : 0;
    if (currentStar < recipe.prerequisiteStar) {
      return {
        unlocked: false,
        reason: `Cần ${preRecipe?.name ?? recipe.prerequisiteRecipeId} đạt ${recipe.prerequisiteStar}★`,
      };
    }
  }

  return { unlocked: true, reason: null };
}
