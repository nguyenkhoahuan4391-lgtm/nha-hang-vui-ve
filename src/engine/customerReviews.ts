import { CATALOG_MAP } from '../constants/starterData';
import { ALL_EXTENDED_RECIPES, checkRecipeUnlocked, RECIPE_MAP } from '../data/recipes';
import type {
  CuisineId,
  CustomerReviewEntry,
  PlacedFurniture,
  RecipeMastery,
  SceneAgent,
} from '../types/game';

// ============================================================================
// SỞ THÍCH NỀN ẨM THỰC (CHỜ 30s -> ĂN TẠM 100% XU -> 2★) & ĐÁNH GIÁ GẦN ĐÂY
// ============================================================================

export const MAX_RECENT_REVIEWS = 20;
export const CRAVING_WAIT_DURATION_SEC = 30;
export const CRAVING_SPAWN_CHANCE = 0.23;
export const MAX_CONCURRENT_MISSING_CRAVING = 2;
export const MISSING_CRAVING_COOLDOWN_MS = 45_000;
export const MIN_POPULARITY_FLOOR = 20;

export const CUISINE_CRAVING_META: Readonly<
  Record<CuisineId, { shortName: string; emoji: string }>
> = {
  vietnamese: { shortName: 'món Việt', emoji: '🍜' },
  chinese: { shortName: 'món Hoa', emoji: '🥟' },
  japanese: { shortName: 'món Nhật', emoji: '🍣' },
  korean: { shortName: 'món Hàn', emoji: '🍖' },
  western: { shortName: 'món Âu', emoji: '🥩' },
  seafood_bbq: { shortName: 'Hải sản', emoji: '🦞' },
  desserts: { shortName: 'Bánh ngọt', emoji: '🍰' },
  drinks_legendary: { shortName: 'Đồ uống', emoji: '🧋' },
};

const FIVE_STAR_COMMENTS: readonly string[] = [
  'Đồ ăn nóng hổi thơm ngon, phục vụ rất chu đáo!',
  'Hương vị vừa miệng, không gian quán ấm cúng quá!',
  'Món lên nhanh, trang trí bắt mắt, sẽ quay lại!',
  'Quán nấu rất chuẩn vị, ăn một lần là ghiền!',
];

export function getStockedCuisineSet(furniture: readonly PlacedFurniture[]): Set<CuisineId> {
  const out = new Set<CuisineId>();
  for (const f of furniture) {
    if (CATALOG_MAP.get(f.itemId)?.category !== 'counter') continue;
    const cs = f.counterState;
    if (!cs?.recipeId || cs.servingsRemaining <= 0) continue;
    const rec = RECIPE_MAP.get(cs.recipeId);
    if (rec) out.add(rec.cuisine);
  }
  return out;
}

let cachedUnlockedSig = '';
let cachedMasteryRef: Record<string, RecipeMastery> | null = null;
let cachedGachaRef: readonly string[] | null = null;
let cachedAchRef: readonly string[] | null = null;
let cachedLevelRef = -1;
let cachedUnlockedList: CuisineId[] = ['vietnamese'];

export function getUnlockedCuisineList(
  level: number,
  recipeMastery: Record<string, RecipeMastery>,
  ownedGachaRecipes: readonly string[],
  ownedAchievementRecipes: readonly string[] = []
): CuisineId[] {
  if (
    level === cachedLevelRef &&
    recipeMastery === cachedMasteryRef &&
    ownedGachaRecipes === cachedGachaRef &&
    ownedAchievementRecipes === cachedAchRef
  ) {
    return cachedUnlockedList;
  }
  const sig = `${level}:${Object.keys(recipeMastery).length}:${ownedGachaRecipes.length}:${ownedAchievementRecipes.length}`;
  cachedLevelRef = level;
  cachedMasteryRef = recipeMastery;
  cachedGachaRef = ownedGachaRecipes;
  cachedAchRef = ownedAchievementRecipes;
  if (sig === cachedUnlockedSig) return cachedUnlockedList;
  const seen = new Set<CuisineId>();
  const now = new Date();
  for (const rec of ALL_EXTENDED_RECIPES) {
    if (seen.has(rec.cuisine)) continue;
    if (
      checkRecipeUnlocked(
        rec,
        level,
        recipeMastery,
        ownedGachaRecipes,
        now,
        ownedAchievementRecipes
      ).unlocked
    ) {
      seen.add(rec.cuisine);
    }
  }
  cachedUnlockedSig = sig;
  cachedUnlockedList = Array.from(seen);
  return cachedUnlockedList;
}

export function rollCustomerCuisineCraving(
  furniture: readonly PlacedFurniture[],
  unlockedCuisines: readonly CuisineId[],
  activeMissingCount: number,
  lastMissingSpawnAt: number,
  nowMs: number,
  rollFn: () => number = Math.random
): { cuisineId: CuisineId | null; isMissing: boolean } {
  if (unlockedCuisines.length === 0 || rollFn() >= CRAVING_SPAWN_CHANCE) {
    return { cuisineId: null, isMissing: false };
  }

  const stockedSet = getStockedCuisineSet(furniture);
  const stockedUnlocked = unlockedCuisines.filter((c) => stockedSet.has(c));
  const missingUnlocked = unlockedCuisines.filter((c) => !stockedSet.has(c));
  const canSpawnMissing =
    missingUnlocked.length > 0 &&
    activeMissingCount < MAX_CONCURRENT_MISSING_CRAVING &&
    nowMs - lastMissingSpawnAt >= MISSING_CRAVING_COOLDOWN_MS;

  // Khi quán bày >= 4 nền ẩm thực, ưu tiên 65% chọn từ nhóm đang bày sẵn trên quầy
  if (stockedUnlocked.length >= 4 && rollFn() < 0.65) {
    const pick = stockedUnlocked[Math.floor(rollFn() * stockedUnlocked.length)];
    return { cuisineId: pick, isMissing: false };
  }

  const pool = canSpawnMissing ? unlockedCuisines : stockedUnlocked;
  if (pool.length === 0) return { cuisineId: null, isMissing: false };
  const chosen = pool[Math.floor(rollFn() * pool.length)];
  return { cuisineId: chosen, isMissing: !stockedSet.has(chosen) };
}

export function countActiveMissingCravingCustomers(
  agents: readonly SceneAgent[],
  stockedCuisines: ReadonlySet<CuisineId>
): number {
  let count = 0;
  for (const a of agents) {
    if (
      a.kind === 'customer' &&
      a.state === 'sitting' &&
      a.cravingCuisineId &&
      (a.cravingWaitRemainingSec ?? 0) > 0 &&
      !stockedCuisines.has(a.cravingCuisineId)
    ) {
      count += 1;
    }
  }
  return count;
}

export function createCustomerReviewEntry(
  rating: 5 | 2,
  missingCuisine?: CuisineId | null,
  walkedOutEmpty = false,
  nowMs: number = Date.now()
): CustomerReviewEntry {
  const id = `rev_${nowMs}_${Math.random().toString(36).slice(2, 6)}`;
  if (rating === 5) {
    const idx = Math.floor(Math.random() * FIVE_STAR_COMMENTS.length);
    return { id, rating: 5, comment: FIVE_STAR_COMMENTS[idx], createdAt: nowMs };
  }
  const label = missingCuisine ? CUISINE_CRAVING_META[missingCuisine].shortName : null;
  const comment = walkedOutEmpty
    ? 'Quầy hết sạch món rồi, lần sau mình ghé lại vậy.'
    : label
      ? `Chờ 30s chưa thấy ${label}, đành ăn tạm món khác.`
      : 'Quán chưa có đúng món mình thèm, ăn tạm món khác vậy.';
  return {
    id,
    rating: 2,
    comment,
    missingCuisine: label ?? undefined,
    createdAt: nowMs,
  };
}

export function appendReviewBounded(
  prev: readonly CustomerReviewEntry[],
  entry: CustomerReviewEntry
): CustomerReviewEntry[] {
  return [entry, ...prev].slice(0, MAX_RECENT_REVIEWS);
}

export function computePopularitySpawnMultiplier(popularity: number): number {
  if (popularity >= 60) return 1;
  if (popularity >= 40) return 1.15;
  return 1.25;
}

export function summarizeRecentReviews(reviews: readonly CustomerReviewEntry[]): {
  avgRating: number;
  count: number;
  topMissingCuisines: string[];
} {
  if (reviews.length === 0) {
    return { avgRating: 5.0, count: 0, topMissingCuisines: [] };
  }
  let sum = 0;
  const missingCounts = new Map<string, number>();
  for (const r of reviews) {
    sum += r.rating;
    if (r.missingCuisine) {
      missingCounts.set(r.missingCuisine, (missingCounts.get(r.missingCuisine) ?? 0) + 1);
    }
  }
  const topMissingCuisines = Array.from(missingCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label]) => label);
  return {
    avgRating: Number((sum / reviews.length).toFixed(1)),
    count: reviews.length,
    topMissingCuisines: topMissingCuisines,
  };
}

// Xử lý đếm ngược 30s chờ món yêu thích; trả về 'waiting' | 'rescued' | 'fallback' | 'empty_walkout' | 'none'
export function tickSeatedCustomerCraving(
  customer: SceneAgent,
  dt: number,
  furniture: readonly PlacedFurniture[]
): 'waiting' | 'rescued' | 'fallback' | 'empty_walkout' | 'none' {
  if (!customer.cravingCuisineId || (customer.cravingWaitRemainingSec ?? 0) <= 0) {
    return 'none';
  }
  const stockedCuisines = getStockedCuisineSet(furniture);
  if (stockedCuisines.has(customer.cravingCuisineId)) {
    customer.cravingWaitRemainingSec = 0;
    customer.waitTimer = Math.min(customer.waitTimer, 0.25);
    return 'rescued';
  }
  customer.cravingWaitRemainingSec = Math.max(0, (customer.cravingWaitRemainingSec ?? 0) - dt);
  if (customer.cravingWaitRemainingSec > 0) {
    customer.waitTimer = Math.max(customer.waitTimer, customer.cravingWaitRemainingSec + 0.5);
    return 'waiting';
  }
  // Hết 30s -> nếu trên quầy có BẤT KỲ món khác -> ăn tạm trả đủ 100% Xu & EXP (không Tip) + 2★!
  if (stockedCuisines.size > 0) {
    customer.reluctantFallback = true;
    customer.waitTimer = 0.08;
    return 'fallback';
  }
  return 'empty_walkout';
}
