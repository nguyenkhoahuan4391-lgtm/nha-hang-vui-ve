import { CATALOG_MAP } from '../constants/starterData';
import { countChairsAdjacentToTable } from '../engine/diningHelpers';
import type {
  AchievementDef, AchievementMetric, CuisineId, GridSize,
  HardAchievementTrackers, PlacedFurniture, PlayerStats, RecipeMastery, StaffMember,
} from '../types/game';
import { GACHA_BOXES } from './gachaBoxes';
import { ALL_EXTENDED_RECIPES } from './recipes';

export const MAJOR_HARD_ACHIEVEMENT_IDS = [
  'ach_hard_01', 'ach_hard_02', 'ach_hard_03', 'ach_hard_04', 'ach_hard_05',
] as const;

const EIGHT_CUISINES: readonly CuisineId[] = [
  'vietnamese', 'chinese', 'japanese', 'korean',
  'western', 'seafood_bbq', 'desserts', 'drinks_legendary',
];

export function createDefaultHardTrackers(): HardAchievementTrackers {
  return {
    twentyDishHoldSec: 0, twentyDishBestSec: 0,
    debtFreePayrollStreak: 0, debtFreeBestStreak: 0,
    happyCustomerStreak: 0, happyCustomerBestStreak: 0,
    outdoorDinersServed: 0, fullCombo4Orders: 0, seasonalDishesSold: 0,
    sessionTippedCustomers: 0, sessionTippedBest: 0,
  };
}

export const HARD_ACHIEVEMENTS: readonly AchievementDef[] = [
  // ---- 6 THÀNH TỰU KHÓ CHÍNH (QUÀ ĐỘC QUYỀN BẠCH KIM — KHÓA BÁN) ----
  {
    id: 'ach_hard_01',
    category: 'chef',
    title: 'Bàn Tiệc Ngũ Châu',
    description: 'Bày đồng thời 20 loại món khác nhau trên Quầy line và giữ không món nào hết đĩa liên tục trong 5 phút mở game.',
    metric: 'hard_five_continents_hold',
    target: 300,
    rewardCoins: 8000,
    rewardExp: 2000,
    rewardStars: 10,
    isHard: true,
    exclusiveReward: {
      kind: 'furniture',
      targetId: 'ach_platinum_counter',
      label: '[Quầy] Quầy Pha Lê Bạch Kim (75 đĩa)',
      summary: 'Nội tại Tự Động Châm Hàng: tụt dưới 10 đĩa tự gắn cờ ưu tiên cao nhất cho Tự động nấu.',
    },
  },
  {
    id: 'ach_hard_02',
    category: 'manager',
    title: 'Bếp Trưởng Không Nợ',
    description: 'Vận hành đủ 10/10 nhân viên liên tục qua 12 kỳ lương (3 giờ mở game) mà không 1 lần âm Xu và không bếp nào ứ Chờ bưng quá 3 phút.',
    metric: 'hard_debt_free_payroll',
    target: 12,
    rewardCoins: 10000,
    rewardExp: 2600,
    rewardStars: 12,
    isHard: true,
    exclusiveReward: {
      kind: 'furniture',
      targetId: 'ach_eternal_stove',
      label: '[Bếp] Bếp Lửa Vĩnh Cửu Huyền Thoại (+40%)',
      summary: 'Nội tại Hỏa Hồn Truyền Thừa: mỗi mẻ nấu xong tự cộng thêm +1 tiến độ Sao món ăn.',
    },
  },
  {
    id: 'ach_hard_03',
    category: 'manager',
    title: 'Trăm Khách Không Phàn Nàn',
    description: 'Phục vụ liên tiếp 100 vị khách rời quán có độ hài lòng ≥ 80% và 0 khách bỏ về giữa chừng (đứt chuỗi reset về 0).',
    metric: 'hard_happy_streak_100',
    target: 100,
    rewardCoins: 9000,
    rewardExp: 2400,
    rewardStars: 12,
    isHard: true,
    exclusiveReward: {
      kind: 'furniture',
      targetId: 'ach_michelin_trophy',
      label: '[Trang trí] Cúp Sao Michelin Bạch Kim',
      summary: 'Hào Quang Danh Vọng: +15% hài lòng khởi điểm cho khách vào quán & +10% tỷ lệ boa Tip toàn quán.',
    },
  },
  {
    id: 'ach_hard_04',
    category: 'interior',
    title: 'Vua Vỉa Hè Đủ Mâm',
    description: 'Phục vụ 300 khách ngồi ăn tại Bàn ngoài trời (Ô 1–2) VÀ đạt 50 lần khách gọi full combo 4 món khác nhau.',
    metric: 'hard_outdoor_and_combo4',
    target: 100,
    rewardCoins: 7500,
    rewardExp: 2000,
    rewardStars: 10,
    isHard: true,
    exclusiveReward: {
      kind: 'furniture',
      targetId: 'ach_triumph_table',
      label: '[Bàn ăn] Bàn Khải Hoàn Cẩm Thạch (6 chỗ)',
      summary: 'Nội tại Tiệc Đủ Mâm: khách gọi đủ 4 món khác nhau tại bàn này thưởng +1 Zing Sao & +20% EXP.',
    },
  },
  {
    id: 'ach_hard_05',
    category: 'encyclopedia',
    title: 'Bách Khoa Ẩm Thực',
    description: 'Đạt 5★ (tối đa) cho 32 món khác nhau với tối thiểu 4 món ở MỖI nền ẩm thực (đủ cả 8 nền ẩm thực).',
    metric: 'hard_8_cuisines_32_max',
    target: 32,
    rewardCoins: 12000,
    rewardExp: 3200,
    rewardStars: 15,
    isHard: true,
    exclusiveReward: {
      kind: 'recipe',
      targetId: 'ach_royal_seafood_tower',
      label: '[Món ăn] Tháp Hải Sản & Gan Ngỗng Hoàng Gia',
      summary: '130 Xu/đĩa • 270 EXP • 38 đĩa • Nội tại: mỗi đĩa bán ra thưởng thêm +20% EXP quán.',
    },
  },
  {
    id: 'ach_hard_06',
    category: 'prestige',
    title: 'Đại Đế Chế Ẩm Thực',
    description: 'Đạt mặt bằng ≥ 26×26, vận hành cùng lúc ≥ 25 Bếp, ≥ 20 Quầy, ≥ 25 Bàn có ghế VÀ nhận đủ cả 5 Thành tựu Khó chính phía trên.',
    metric: 'hard_grand_empire',
    target: 100,
    rewardCoins: 20000,
    rewardExp: 6000,
    rewardStars: 25,
    isHard: true,
    exclusiveReward: {
      kind: 'staff',
      targetId: 'ach_staff_arthur',
      label: '[Nhân viên] Tổng Quản Bạch Kim Arthur',
      summary: 'Lương 90 Xu/15p • Bưng món siêu tốc + tỏa hào quang +15% tốc độ nấu cho TOÀN BỘ bếp Nhà bếp.',
    },
  },

  // ---- 4 THÀNH TỰU KHÓ PHỤ (THƯỞNG XU + ZING SAO LỚN) ----
  {
    id: 'ach_hard_07',
    category: 'prestige',
    title: 'Nhà Sưu Tầm Đa Hòm',
    description: 'Sở hữu ít nhất 12 vật phẩm/món/nhân viên độc quyền đến từ tối thiểu 5 Hòm kho báu khác nhau.',
    metric: 'hard_gacha_collector',
    target: 12,
    rewardCoins: 8000,
    rewardExp: 2000,
    rewardStars: 15,
    isHard: true,
  },
  {
    id: 'ach_hard_08',
    category: 'chef',
    title: 'Vua Mùa Lễ Hội',
    description: 'Phục vụ 150 đĩa món Signature trong các mùa lễ hội thực tế đang diễn ra.',
    metric: 'hard_seasonal_150_plates',
    target: 150,
    rewardCoins: 6000,
    rewardExp: 1500,
    rewardStars: 10,
    isHard: true,
  },
  {
    id: 'ach_hard_09',
    category: 'tycoon',
    title: 'Cơn Mưa Tiền Tip',
    description: 'Đạt 100 lượt khách thanh toán có tiền Tip trong cùng một phiên chơi.',
    metric: 'hard_session_100_tips',
    target: 100,
    rewardCoins: 7000,
    rewardExp: 1800,
    rewardStars: 12,
    isHard: true,
  },
  {
    id: 'ach_hard_10',
    category: 'tycoon',
    title: 'Chủ Tịch Bất Động Sản',
    description: 'Mở khóa mốc mặt bằng tối đa Mốc 20 (46×46 ô).',
    metric: 'hard_max_grid_46',
    target: 46,
    rewardCoins: 30000,
    rewardExp: 8000,
    rewardStars: 50,
    isHard: true,
  },
];

export interface HardMetricEvalContext {
  gridSize: GridSize;
  furniture: readonly PlacedFurniture[];
  inventory?: Record<string, number>;
  staff: readonly StaffMember[];
  recipeMastery: Record<string, RecipeMastery>;
  ownedGachaRecipes?: readonly string[];
  claimedAchievements?: readonly string[];
  hardTrackers?: HardAchievementTrackers;
  stats: PlayerStats;
}

export function countGachaCollectionStats(ctx: HardMetricEvalContext): {
  totalOwned: number;
  distinctBoxes: number;
} {
  const ownedSet = new Set<string>();
  const boxIds = new Set<string>();
  const inv = ctx.inventory ?? {};
  const gachaRecipes = new Set(ctx.ownedGachaRecipes ?? []);
  const hiredStaffIds = new Set(ctx.staff.filter((s) => s.hired).map((s) => s.id));
  const placedItemIds = new Set(ctx.furniture.map((f) => f.itemId));

  for (const box of GACHA_BOXES) {
    for (const r of box.rewards) {
      if (r.rarity === 'common') continue;
      const owned =
        (r.kind === 'furniture' && ((inv[r.targetId] ?? 0) > 0 || placedItemIds.has(r.targetId))) ||
        (r.kind === 'recipe' && gachaRecipes.has(r.targetId)) ||
        (r.kind === 'staff' && hiredStaffIds.has(r.targetId));
      if (owned) {
        ownedSet.add(`${r.kind}:${r.targetId}`);
        boxIds.add(box.id);
      }
    }
  }
  return { totalOwned: ownedSet.size, distinctBoxes: boxIds.size };
}

export function countSeatedDiningTables(furniture: readonly PlacedFurniture[], gridSize?: number): number {
  let count = 0;
  for (const f of furniture) {
    if (CATALOG_MAP.get(f.itemId)?.category !== 'table') continue;
    if (countChairsAdjacentToTable(furniture, f, gridSize) > 0) count++;
  }
  return count;
}

export function evaluateHardAchievementMetric(
  metric: AchievementMetric,
  ctx: HardMetricEvalContext
): number {
  const t = ctx.hardTrackers ?? createDefaultHardTrackers();

  switch (metric) {
    case 'hard_five_continents_hold':
      return Math.max(t.twentyDishHoldSec, t.twentyDishBestSec);
    case 'hard_debt_free_payroll':
      return Math.max(t.debtFreePayrollStreak, t.debtFreeBestStreak);
    case 'hard_happy_streak_100':
      return Math.max(t.happyCustomerStreak, t.happyCustomerBestStreak);
    case 'hard_outdoor_and_combo4': {
      const p1 = Math.min(1, t.outdoorDinersServed / 300);
      const p2 = Math.min(1, t.fullCombo4Orders / 50);
      if (t.outdoorDinersServed >= 300 && t.fullCombo4Orders >= 50) return 100;
      return Math.min(99, Math.floor((p1 * 50) + (p2 * 50)));
    }
    case 'hard_8_cuisines_32_max': {
      const byCuisine = new Map<CuisineId, number>();
      for (const r of ALL_EXTENDED_RECIPES) {
        const m = ctx.recipeMastery[r.id];
        if (m && m.cooksCompleted > 0 && m.starLevel >= 5) {
          byCuisine.set(r.cuisine, (byCuisine.get(r.cuisine) ?? 0) + 1);
        }
      }
      let sum = 0;
      for (const c of EIGHT_CUISINES) {
        sum += Math.min(4, byCuisine.get(c) ?? 0);
      }
      return sum;
    }
    case 'hard_grand_empire': {
      const stoves = ctx.furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'stove').length;
      const counters = ctx.furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter').length;
      const seatedTables = countSeatedDiningTables(ctx.furniture, ctx.gridSize);
      const claimed = new Set(ctx.claimedAchievements ?? []);
      const doneMajor = MAJOR_HARD_ACHIEVEMENT_IDS.filter((id) => claimed.has(id)).length;
      const allMet =
        ctx.gridSize >= 26 && stoves >= 25 && counters >= 20 && seatedTables >= 25 && doneMajor >= 5;
      if (allMet) return 100;
      const score =
        (ctx.gridSize >= 26 ? 20 : Math.floor((ctx.gridSize / 26) * 20)) +
        Math.min(20, Math.floor((stoves / 25) * 20)) +
        Math.min(20, Math.floor((counters / 20) * 20)) +
        Math.min(20, Math.floor((seatedTables / 25) * 20)) +
        Math.min(20, doneMajor * 4);
      return Math.min(99, score);
    }
    case 'hard_gacha_collector': {
      const { totalOwned, distinctBoxes } = countGachaCollectionStats(ctx);
      if (totalOwned >= 12 && distinctBoxes >= 5) return totalOwned;
      return Math.min(11, totalOwned);
    }
    case 'hard_seasonal_150_plates':
      return t.seasonalDishesSold;
    case 'hard_session_100_tips':
      return Math.max(t.sessionTippedCustomers, t.sessionTippedBest);
    case 'hard_max_grid_46':
      return ctx.gridSize;
    default:
      return 0;
  }
}

export function getHardAchievementSubProgress(
  metric: AchievementMetric,
  ctx: HardMetricEvalContext
): string | null {
  const t = ctx.hardTrackers ?? createDefaultHardTrackers();
  switch (metric) {
    case 'hard_five_continents_hold':
      return `Đang giữ: ${Math.floor(t.twentyDishHoldSec)}s / 300s (Kỷ lục: ${Math.floor(t.twentyDishBestSec)}s)`;
    case 'hard_debt_free_payroll':
      return `Chuỗi không nợ: ${t.debtFreePayrollStreak}/12 kỳ lương (10/10 NV & không ứ bếp >3p)`;
    case 'hard_happy_streak_100':
      return `Chuỗi hiện tại: ${t.happyCustomerStreak}/100 khách (Kỷ lục: ${t.happyCustomerBestStreak})`;
    case 'hard_outdoor_and_combo4':
      return `Vỉa hè: ${t.outdoorDinersServed}/300 khách • Full 4 món: ${t.fullCombo4Orders}/50 đơn`;
    case 'hard_grand_empire': {
      const stoves = ctx.furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'stove').length;
      const counters = ctx.furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter').length;
      const tables = countSeatedDiningTables(ctx.furniture, ctx.gridSize);
      const claimed = new Set(ctx.claimedAchievements ?? []);
      const doneMajor = MAJOR_HARD_ACHIEVEMENT_IDS.filter((id) => claimed.has(id)).length;
      return `Sàn ${ctx.gridSize}/26 • Bếp ${stoves}/25 • Quầy ${counters}/20 • Bàn có ghế ${tables}/25 • Thành tựu chính ${doneMajor}/5`;
    }
    case 'hard_gacha_collector': {
      const { totalOwned, distinctBoxes } = countGachaCollectionStats(ctx);
      return `Độc quyền: ${totalOwned}/12 • Hòm khác nhau: ${distinctBoxes}/5`;
    }
    default:
      return null;
  }
}
