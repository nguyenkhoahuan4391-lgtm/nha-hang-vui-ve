import { getSeasonDef, isSeasonalRecipeCookable } from '../../engine/seasonEngine';
import type { CuisineId, PlacedFurniture, RecipeDef, RecipeMastery } from '../../types/game';
import { ACHIEVEMENT_EXCLUSIVE_RECIPES } from '../achievementExclusives';
import { GACHA_EXCLUSIVE_RECIPES } from '../gachaExclusives';
import { SEASONAL_RECIPES } from '../seasonalRecipes';
import { CHINESE_RECIPES } from './chinese';
import { DESSERTS_RECIPES } from './desserts';
import { DRINKS_AND_LEGENDARY_RECIPES } from './drinks_legendary';
import { ENDGAME_EXPANSION_RECIPES } from './endgameExpansion';
import { JAPANESE_RECIPES } from './japanese';
import { KOREAN_RECIPES } from './korean';
import { SEAFOOD_BBQ_RECIPES } from './seafood_bbq';
import { VIETNAMESE_RECIPES } from './vietnamese';
import { WESTERN_RECIPES } from './western';

// ============================================================================
// TỔNG HỢP 230 MÓN CƠ BẢN (-25% GIỜ NẤU, +10% THÀNH PHẨM & VỐN) + 21 MÙA + 7 HÒM
// ============================================================================

export const CUISINE_TABS: readonly { id: CuisineId | 'all' | 'seasonal' | 'gacha'; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'Tất cả món (263)', shortLabel: 'Tất cả' },
  { id: 'seasonal', label: 'Lễ hội theo mùa (21)', shortLabel: 'Mùa lễ hội' },
  { id: 'gacha', label: 'Độc quyền Hòm & Bạch Kim (12)', shortLabel: 'Độc quyền' },
  { id: 'vietnamese', label: 'Việt Nam (38)', shortLabel: 'Việt Nam' },
  { id: 'chinese', label: 'Trung Hoa (30)', shortLabel: 'Trung Hoa' },
  { id: 'japanese', label: 'Nhật Bản (28)', shortLabel: 'Nhật Bản' },
  { id: 'korean', label: 'Hàn Quốc (25)', shortLabel: 'Hàn Quốc' },
  { id: 'western', label: 'Âu – Mỹ (30)', shortLabel: 'Âu – Mỹ' },
  { id: 'seafood_bbq', label: 'Hải sản & Lẩu (28)', shortLabel: 'Hải sản' },
  { id: 'desserts', label: 'Tráng miệng (26)', shortLabel: 'Bánh ngọt' },
  { id: 'drinks_legendary', label: 'Đồ uống & Bí truyền (25)', shortLabel: 'Bí truyền' },
] as const;

// 230 món ăn cơ bản (200 gốc + 30 món mở rộng endgame Lv.63–95)
export const ALL_RECIPES: readonly RecipeDef[] = [
  ...VIETNAMESE_RECIPES,
  ...CHINESE_RECIPES,
  ...JAPANESE_RECIPES,
  ...KOREAN_RECIPES,
  ...WESTERN_RECIPES,
  ...SEAFOOD_BBQ_RECIPES,
  ...DESSERTS_RECIPES,
  ...DRINKS_AND_LEGENDARY_RECIPES,
  ...ENDGAME_EXPANSION_RECIPES,
];

// Toàn bộ món trong game (230 cơ bản + 21 Signature 7 mùa + 11 Độc quyền Hòm + 1 Quà Thành tựu = 263 món)
export const ALL_EXTENDED_RECIPES: readonly RecipeDef[] = [
  ...ALL_RECIPES,
  ...SEASONAL_RECIPES,
  ...GACHA_EXCLUSIVE_RECIPES,
  ...ACHIEVEMENT_EXCLUSIVE_RECIPES,
];

export const RECIPE_MAP: ReadonlyMap<string, RecipeDef> = new Map(
  ALL_EXTENDED_RECIPES.map((r) => [r.id, r])
);

export interface RecipeUnlockCheck {
  unlocked: boolean;
  reason: string | null;
}

export function checkRecipeUnlocked(
  recipe: RecipeDef,
  playerLevel: number,
  masteryMap: Record<string, RecipeMastery>,
  ownedGachaRecipeIds: readonly string[] = [],
  nowDate: Date = new Date(),
  ownedAchievementRecipeIds: readonly string[] = []
): RecipeUnlockCheck {
  // 1. Món Signature theo mùa: CHỈ nấu được khi đúng mùa lễ hội thật đang diễn ra (Preview-only bị khóa cứng!)
  if (recipe.seasonId) {
    if (!isSeasonalRecipeCookable(recipe.seasonId, nowDate)) {
      const sDef = getSeasonDef(recipe.seasonId);
      return {
        unlocked: false,
        reason: `Chỉ mở trong mùa ${sDef?.shortName ?? 'Lễ hội'} (${sDef?.dateRangeLabel ?? ''})`,
      };
    }
    return { unlocked: true, reason: null };
  }

  // 2. Món Quà Thành tựu Bạch Kim: chỉ mở khi nhận thưởng Thành tựu tương ứng
  if (recipe.isAchievementExclusive) {
    if (!ownedAchievementRecipeIds.includes(recipe.id)) {
      return {
        unlocked: false,
        reason: 'Quà Thành tựu Bách Khoa Ẩm Thực',
      };
    }
    return { unlocked: true, reason: null };
  }

  // 3. Món Độc quyền Hòm báu: chỉ mở khi quay trúng Hòm tương ứng
  if (recipe.gachaRarity) {
    if (!ownedGachaRecipeIds.includes(recipe.id)) {
      return {
        unlocked: false,
        reason: 'Độc quyền Quay Hòm Kho Báu',
      };
    }
    return { unlocked: true, reason: null };
  }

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

export interface ActiveDishPresence {
  onStoveIds: ReadonlySet<string>;
  onCounterIds: ReadonlySet<string>;
  activeDishIds: ReadonlySet<string>;
}

// Tập hợp toàn bộ dishId đang nấu trên bếp, đã chín trên bếp hoặc còn >= 1 đĩa trên quầy line
export function collectActiveStoveAndCounterDishes(
  furniture: readonly PlacedFurniture[]
): ActiveDishPresence {
  const onStoveIds = new Set<string>();
  const onCounterIds = new Set<string>();
  const activeDishIds = new Set<string>();

  for (const f of furniture) {
    const st = f.stoveState;
    if (st?.recipeId && (st.status === 'cooking' || st.status === 'ready' || st.status === 'leftover')) {
      onStoveIds.add(st.recipeId);
      activeDishIds.add(st.recipeId);
    }
    const cs = f.counterState;
    if (cs?.recipeId && cs.servingsRemaining > 0) {
      onCounterIds.add(cs.recipeId);
      activeDishIds.add(cs.recipeId);
    }
  }

  return { onStoveIds, onCounterIds, activeDishIds };
}

// Điều kiện lọc "Chưa có trên bếp & quầy": ĐÃ MỞ KHÓA hợp lệ lúc này VÀ vắng mặt ở mọi bếp + quầy line
export function isRecipeReadyForNewCook(
  recipe: RecipeDef,
  playerLevel: number,
  masteryMap: Record<string, RecipeMastery>,
  ownedGachaRecipeIds: readonly string[],
  activeDishIds: ReadonlySet<string>,
  nowDate: Date = new Date(),
  ownedAchievementRecipeIds: readonly string[] = []
): boolean {
  if (activeDishIds.has(recipe.id)) return false;
  return checkRecipeUnlocked(
    recipe,
    playerLevel,
    masteryMap,
    ownedGachaRecipeIds,
    nowDate,
    ownedAchievementRecipeIds
  ).unlocked;
}
