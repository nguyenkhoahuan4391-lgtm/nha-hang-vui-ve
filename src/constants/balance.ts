import type { ExpansionTier, GridSize, RecipeMastery } from '../types/game';

// ============================================================================
// HỆ SỐ CÂN BẰNG SOLO V2.0.2 (KHÔNG THIU/CHÁY + ĂN RANDOM 1-4 MÓN THEO TỶ LỆ)
// ============================================================================

// 20 mốc mở rộng mặt bằng (8×8 -> 46×46, tăng +2×2 mỗi mốc, cách đều mỗi 5 Level từ Lv.5 -> Lv.95)
// Trần nhân sự maxStaff mở khóa tăng dần từ 3 NV (Mốc 1) lên tối đa 20 NV (Mốc 20)
export const EXPANSION_TIERS: readonly ExpansionTier[] = [
  { tier: 1, size: 8, name: 'Quán Nhỏ Đầu Ngõ', requiredLevel: 1, priceCoins: 0, requiredStars: 0, requiredLuxury: 0, maxStaff: 3 },
  { tier: 2, size: 10, name: 'Tiệm Ăn Phố Cũ', requiredLevel: 5, priceCoins: 2_500, requiredStars: 3, requiredLuxury: 20, maxStaff: 4 },
  { tier: 3, size: 12, name: 'Quán Ngon Góc Phố', requiredLevel: 10, priceCoins: 7_500, requiredStars: 5, requiredLuxury: 45, maxStaff: 5 },
  { tier: 4, size: 14, name: 'Nhà Hàng Gia Đình', requiredLevel: 15, priceCoins: 16_000, requiredStars: 8, requiredLuxury: 75, maxStaff: 6 },
  { tier: 5, size: 16, name: 'Nhà Hàng Sân Vườn', requiredLevel: 20, priceCoins: 32_000, requiredStars: 11, requiredLuxury: 115, maxStaff: 7 },
  { tier: 6, size: 18, name: 'Biệt Thự Ẩm Thực', requiredLevel: 25, priceCoins: 58_000, requiredStars: 14, requiredLuxury: 165, maxStaff: 8 },
  { tier: 7, size: 20, name: 'Lầu Ngon Phố Lớn', requiredLevel: 30, priceCoins: 98_000, requiredStars: 17, requiredLuxury: 225, maxStaff: 9 },
  { tier: 8, size: 22, name: 'Tửu Lâu Danh Tiếng', requiredLevel: 35, priceCoins: 155_000, requiredStars: 20, requiredLuxury: 295, maxStaff: 10 },
  { tier: 9, size: 24, name: 'Cung Điện Mỹ Vị', requiredLevel: 40, priceCoins: 235_000, requiredStars: 23, requiredLuxury: 375, maxStaff: 11 },
  { tier: 10, size: 26, name: 'Đại Sảnh Phố Cổ', requiredLevel: 45, priceCoins: 345_000, requiredStars: 26, requiredLuxury: 465, maxStaff: 12 },
  { tier: 11, size: 28, name: 'Hội Quán Ngũ Vị', requiredLevel: 50, priceCoins: 490_000, requiredStars: 29, requiredLuxury: 565, maxStaff: 13 },
  { tier: 12, size: 30, name: 'Thương Xá Ẩm Thực', requiredLevel: 55, priceCoins: 680_000, requiredStars: 32, requiredLuxury: 675, maxStaff: 14 },
  { tier: 13, size: 32, name: 'Dinh Thự Hương Vị', requiredLevel: 60, priceCoins: 920_000, requiredStars: 35, requiredLuxury: 795, maxStaff: 15 },
  { tier: 14, size: 34, name: 'Tổ Hợp Đại Tiệc', requiredLevel: 65, priceCoins: 1_220_000, requiredStars: 38, requiredLuxury: 925, maxStaff: 16 },
  { tier: 15, size: 36, name: 'Quảng Trường Mỹ Thực', requiredLevel: 70, priceCoins: 1_600_000, requiredStars: 41, requiredLuxury: 1_065, maxStaff: 17 },
  { tier: 16, size: 38, name: 'Hoàng Thành Gia Vị', requiredLevel: 75, priceCoins: 2_080_000, requiredStars: 44, requiredLuxury: 1_215, maxStaff: 18 },
  { tier: 17, size: 40, name: 'Kinh Đô Bếp Vàng', requiredLevel: 80, priceCoins: 2_680_000, requiredStars: 47, requiredLuxury: 1_375, maxStaff: 18 },
  { tier: 18, size: 42, name: 'Thiên Đường Ẩm Thực', requiredLevel: 85, priceCoins: 3_420_000, requiredStars: 50, requiredLuxury: 1_545, maxStaff: 19 },
  { tier: 19, size: 44, name: 'Đế Chế Thực Thần', requiredLevel: 90, priceCoins: 4_320_000, requiredStars: 53, requiredLuxury: 1_725, maxStaff: 19 },
  { tier: 20, size: 46, name: 'Đại Sảnh Hoàng Gia 5★', requiredLevel: 95, priceCoins: 5_400_000, requiredStars: 56, requiredLuxury: 1_920, maxStaff: 20 },
] as const;

export const MAX_GRID_SIZE: GridSize = 46;
export const MAX_PLAYER_LEVEL = 100;
export const MAX_HIRED_STAFF = 20;

export function getMaxStaffForGridSize(gridSize: GridSize): number {
  const tier = EXPANSION_TIERS.find((t) => t.size === gridSize);
  if (tier) return tier.maxStaff;
  const idx = Math.max(0, Math.min(EXPANSION_TIERS.length - 1, Math.floor((gridSize - 8) / 2)));
  return EXPANSION_TIERS[idx]?.maxStaff ?? 3;
}
export const MAX_COOK_TIME_SEC = 24 * 3600; // Trần tối đa 24 giờ
export const SELL_REFUND_RATIO = 0.5;
export const SALARY_CYCLE_SEC = 15 * 60; // Chu kỳ trả lương 15 phút thời gian mở game thực tế
export const MAX_DEBT_COINS = -500; // Hạn mức nợ tối đa -500 Xu (chỉ cho lương & nguyên liệu nấu)
export const GOLDEN_FOUNTAIN_CYCLE_SEC = 180; // 3 phút mở game kích hoạt Giờ Vàng
export const GOLDEN_FOUNTAIN_DURATION_SEC = 30; // 30 giây Giờ Vàng
export const SIDEWALK_DINING_ROWS = 2; // Ô 1 & Ô 2 sát tường: CHỈ đặt Bàn & Ghế
export const SIDEWALK_OUTDOOR_ROWS = 4; // Tổng 4 ô vỉa hè (Ô 1-2: Bàn/Ghế, Ô 3-4: Đồ trang trí)
export const SIDEWALK_TOTAL_ROWS = 4;
export const KITCHEN_DEPTH = 5; // Phòng Nhà bếp bên hông phải sâu cố định 5 ô (dài bằng gridSize)

// Đường cong EXP Solo nhẹ hơn ~20% (15 cấp đầu lên nhanh gọn)
export function getExpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  if (level <= 15) {
    return Math.round(65 * Math.pow(level - 1, 1.48));
  }
  return Math.round(240 * Math.pow(level - 1, 1.76) * 0.8);
}

// Ngưỡng mẻ nấu lên [2★, 3★, 4★, 5★, Vương Miện] theo độ dài món
export function getStarThresholds(cookTimeSec: number): readonly [number, number, number, number, number] {
  const minutes = cookTimeSec / 60;
  if (minutes <= 30) return [3, 8, 16, 28, 45];
  if (minutes <= 180) return [2, 5, 11, 20, 32];
  if (minutes <= 600) return [1, 4, 8, 14, 22];
  return [1, 3, 6, 10, 16];
}

export function evaluateMasteryProgress(cookTimeSec: number, cooksCompleted: number): RecipeMastery {
  const [t2, t3, t4, t5, tCrown] = getStarThresholds(cookTimeSec);
  let starLevel: 1 | 2 | 3 | 4 | 5 = 1;
  if (cooksCompleted >= t5) starLevel = 5;
  else if (cooksCompleted >= t4) starLevel = 4;
  else if (cooksCompleted >= t3) starLevel = 3;
  else if (cooksCompleted >= t2) starLevel = 2;
  return {
    cooksCompleted,
    starLevel,
    hasCrown: cooksCompleted >= tCrown,
  };
}

export const STAR_PRICE_BONUS_PER_LEVEL = 0.12;
export const STAR_YIELD_BONUS_PER_LEVEL = 0.15;
export const FIRST_COOK_EXP_MULTIPLIER = 2;
export const FIRST_COOK_ZING_STAR_REWARD = 1;
export const FIVE_STAR_ZING_STAR_REWARD = 2;

export function calculateStarUnitPrice(basePrice: number, starLevel: number): number {
  return Math.max(1, Math.round(basePrice * (1 + Math.max(0, starLevel - 1) * STAR_PRICE_BONUS_PER_LEVEL)));
}

export function calculateStarServings(baseServings: number, starLevel: number): number {
  return Math.max(1, Math.round(baseServings * (1 + Math.max(0, starLevel - 1) * STAR_YIELD_BONUS_PER_LEVEL)));
}

// Thời gian ăn bản v2.0.1 = 4.2s -> v2.0.2 cộng +5s thành 9.2s cho 1 món, thêm +5s mỗi món gọi thêm (2: 14.2s, 3: 19.2s, 4: 24.2s)
export const LEGACY_V201_EAT_DURATION_SEC = 4.2;
export const EXTRA_EAT_SEC_PER_DISH = 5;
export const CUSTOMER_EAT_DURATION_SEC = LEGACY_V201_EAT_DURATION_SEC + EXTRA_EAT_SEC_PER_DISH; // 9.2s
export const CUSTOMER_WALK_SPEED_TILES_PER_SEC = 2.45;
export const RUSH_TICKET_DURATION_MS = 3 * 60 * 1000; // 3 phút x2 tốc độ khách vào

export function computeCustomerEatDurationSec(dishCount: number, isTutorialStep3: boolean): number {
  if (isTutorialStep3) return 7.4; // Tutorial Bước 3 giữ 1 món (2.4s + 5s)
  const count = Math.min(4, Math.max(1, Math.round(dishCount)));
  return Number((CUSTOMER_EAT_DURATION_SEC + (count - 1) * EXTRA_EAT_SEC_PER_DISH).toFixed(1));
}

export const STAFF_WALK_SPEED_TILES_PER_SEC = 2.85;
export const STAFF_LOW_STAMINA_THRESHOLD = 20;
export const STAFF_LOW_STAMINA_SPEED_FACTOR = 0.52;
export const STAFF_STAMINA_DRAIN_PER_MIN = 1.6;
export const STAFF_REST_RECOVERY_PER_MIN = 6.0;
export const CHEF_COOK_SPEED_BONUS_EACH = 0.04;
export const SPICE_INSTANT_REDUCTION_RATIO = 0.35;

export const AUTO_SAVE_INTERVAL_MS = 5_000;
export const MIN_OFFLINE_REPORT_SEC = 45;

export function formatDurationVi(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  if (sec < 60) return `${sec} giây`;
  const hours = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const remSec = sec % 60;
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}p` : `${hours} giờ`;
  }
  return remSec > 0 && mins < 10 ? `${mins}p ${remSec}s` : `${mins} phút`;
}
