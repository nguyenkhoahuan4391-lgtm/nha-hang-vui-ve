import { CATALOG_MAP } from '../constants/starterData';
import type {
  AchievementCategory,
  AchievementDef,
  AchievementMetric,
  GridSize,
  PlacedFurniture,
  PlayerStats,
  RecipeMastery,
  StaffMember,
} from '../types/game';
import { ALL_RECIPES, checkRecipeUnlocked } from './recipes';

// ============================================================================
// ĐỦ CHÍNH XÁC 60 THÀNH TỰU DÀI HẠN (6 HẠNG MỤC × 10 MỐC = 60 THÀNH TỰU SOLO)
// ============================================================================

export const ACHIEVEMENT_TABS: readonly { id: AchievementCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả (60)' },
  { id: 'chef', label: 'Đầu Bếp Tài Hoa (10)' },
  { id: 'encyclopedia', label: 'Bách Khoa Ẩm Thực (10)' },
  { id: 'tycoon', label: 'Đại Gia Nhà Hàng (10)' },
  { id: 'manager', label: 'Quản Lý Tài Ba (10)' },
  { id: 'interior', label: 'Không Gian & Vệ Sinh (10)' },
  { id: 'vip', label: 'Chủ Tiệc VIP (10)' },
] as const;

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  // --- 1. ĐẦU BẾP TÀI HOA (10) ---
  { id: 'ach_01', category: 'chef', title: 'Đỏ Lửa Khai Trương', description: 'Hoàn thành bưng ra quầy 3 mẻ món ăn đầu tiên.', metric: 'total_batches_cooked', target: 3, rewardCoins: 300, rewardExp: 60, rewardStars: 1 },
  { id: 'ach_02', category: 'chef', title: 'Bếp Ấm Quanh Năm', description: 'Nấu hoàn thành tổng cộng 15 mẻ món ăn.', metric: 'total_batches_cooked', target: 15, rewardCoins: 850, rewardExp: 180, rewardStars: 1 },
  { id: 'ach_03', category: 'chef', title: 'Tay Chảo Điêu Luyện', description: 'Nấu hoàn thành tổng cộng 50 mẻ món ăn.', metric: 'total_batches_cooked', target: 50, rewardCoins: 2400, rewardExp: 520, rewardStars: 2 },
  { id: 'ach_04', category: 'chef', title: 'Bếp Trưởng Danh Tiếng', description: 'Nấu hoàn thành tổng cộng 150 mẻ món ăn.', metric: 'total_batches_cooked', target: 150, rewardCoins: 7500, rewardExp: 1500, rewardStars: 3 },
  { id: 'ach_05', category: 'chef', title: 'Thần Bếp Không Ngủ', description: 'Nấu hoàn thành tổng cộng 400 mẻ món ăn.', metric: 'total_batches_cooked', target: 400, rewardCoins: 22000, rewardExp: 4500, rewardStars: 5 },
  { id: 'ach_06', category: 'chef', title: 'Mở Hàng Đắt Khách', description: 'Phục vụ thực khách ăn hết 30 đĩa món.', metric: 'total_plates_sold', target: 30, rewardCoins: 400, rewardExp: 90, rewardStars: 1 },
  { id: 'ach_07', category: 'chef', title: 'Quán Ngon Đông Kín', description: 'Phục vụ thực khách ăn hết 200 đĩa món.', metric: 'total_plates_sold', target: 200, rewardCoins: 1600, rewardExp: 350, rewardStars: 1 },
  { id: 'ach_08', category: 'chef', title: 'Hương Thơm Ngập Phố', description: 'Phục vụ thực khách ăn hết 1.000 đĩa món.', metric: 'total_plates_sold', target: 1000, rewardCoins: 5500, rewardExp: 1200, rewardStars: 2 },
  { id: 'ach_09', category: 'chef', title: 'Vạn Đĩa Tận Tâm', description: 'Phục vụ thực khách ăn hết 5.000 đĩa món.', metric: 'total_plates_sold', target: 5000, rewardCoins: 18000, rewardExp: 3800, rewardStars: 4 },
  { id: 'ach_10', category: 'chef', title: 'Huyền Thoại Phục Vụ', description: 'Phục vụ thực khách ăn hết 15.000 đĩa món.', metric: 'total_plates_sold', target: 15000, rewardCoins: 50000, rewardExp: 9500, rewardStars: 6 },

  // --- 2. BÁCH KHOA ẨM THỰC (10) ---
  { id: 'ach_11', category: 'encyclopedia', title: 'Thực Đơn Đầu Tay', description: 'Mở khóa 10 món ăn trong Sổ Thực Đơn.', metric: 'unlocked_recipes', target: 10, rewardCoins: 500, rewardExp: 120, rewardStars: 1 },
  { id: 'ach_12', category: 'encyclopedia', title: 'Sổ Tay Đa Sắc', description: 'Mở khóa 35 món ăn khắp các nền ẩm thực.', metric: 'unlocked_recipes', target: 35, rewardCoins: 1800, rewardExp: 420, rewardStars: 2 },
  { id: 'ach_13', category: 'encyclopedia', title: 'Tinh Hoa Bốn Biển', description: 'Mở khóa 80 món ăn trong Sổ Thực Đơn.', metric: 'unlocked_recipes', target: 80, rewardCoins: 5200, rewardExp: 1100, rewardStars: 3 },
  { id: 'ach_14', category: 'encyclopedia', title: 'Đại Từ Điển Món Ngon', description: 'Mở khóa 140 món ăn trong Sổ Thực Đơn.', metric: 'unlocked_recipes', target: 140, rewardCoins: 15000, rewardExp: 3200, rewardStars: 4 },
  { id: 'ach_15', category: 'encyclopedia', title: 'Trọn Vẹn 200 Mỹ Vị', description: 'Mở khóa đủ toàn bộ 200 món ăn!', metric: 'unlocked_recipes', target: 200, rewardCoins: 60000, rewardExp: 12000, rewardStars: 10 },
  { id: 'ach_16', category: 'encyclopedia', title: 'Ngôi Sao Vàng Đầu Tiên', description: 'Nâng cấp 1 món ăn bất kỳ đạt chuẩn 5★.', metric: 'five_star_recipes', target: 1, rewardCoins: 1000, rewardExp: 250, rewardStars: 2 },
  { id: 'ach_17', category: 'encyclopedia', title: 'Ngũ Tinh Tuyệt Đỉnh', description: 'Đạt chuẩn 5★ cho 5 món ăn khác nhau.', metric: 'five_star_recipes', target: 5, rewardCoins: 3500, rewardExp: 800, rewardStars: 3 },
  { id: 'ach_18', category: 'encyclopedia', title: 'Bậc Thầy Luyện Bếp', description: 'Đạt chuẩn 5★ cho 20 món ăn khác nhau.', metric: 'five_star_recipes', target: 20, rewardCoins: 12000, rewardExp: 2600, rewardStars: 5 },
  { id: 'ach_19', category: 'encyclopedia', title: 'Tinh Anh Ẩm Thực Giới', description: 'Đạt chuẩn 5★ cho 60 món ăn khác nhau.', metric: 'five_star_recipes', target: 60, rewardCoins: 36000, rewardExp: 7500, rewardStars: 8 },
  { id: 'ach_20', category: 'encyclopedia', title: 'Thần Thực Vương Miện', description: 'Đạt chuẩn 5★ cho 120 món ăn trong sổ!', metric: 'five_star_recipes', target: 120, rewardCoins: 95000, rewardExp: 20000, rewardStars: 15 },

  // --- 3. ĐẠI GIA NHÀ HÀNG (10) ---
  { id: 'ach_21', category: 'tycoon', title: 'Túi Tiền Rủng Rỉnh', description: 'Tích lũy tổng doanh thu 5.000 Xu.', metric: 'total_coins_earned', target: 5000, rewardCoins: 500, rewardExp: 100, rewardStars: 1 },
  { id: 'ach_22', category: 'tycoon', title: 'Chủ Tiệm Ăn Nên Làm Ra', description: 'Tích lũy tổng doanh thu 30.000 Xu.', metric: 'total_coins_earned', target: 30000, rewardCoins: 2200, rewardExp: 450, rewardStars: 2 },
  { id: 'ach_23', category: 'tycoon', title: 'Phú Ông Phố Ẩm Thực', description: 'Tích lũy tổng doanh thu 180.000 Xu.', metric: 'total_coins_earned', target: 180000, rewardCoins: 9000, rewardExp: 1900, rewardStars: 3 },
  { id: 'ach_24', category: 'tycoon', title: 'Triệu Phú Zing Me', description: 'Tích lũy tổng doanh thu 1.000.000 Xu.', metric: 'total_coins_earned', target: 1000000, rewardCoins: 35000, rewardExp: 6500, rewardStars: 5 },
  { id: 'ach_25', category: 'tycoon', title: 'Tỷ Phú Hoàng Kim', description: 'Tích lũy tổng doanh thu 5.000.000 Xu.', metric: 'total_coins_earned', target: 5000000, rewardCoins: 120000, rewardExp: 18000, rewardStars: 10 },
  { id: 'ach_26', category: 'tycoon', title: 'Mở Rộng Gian Hàng', description: 'Nâng cấp mặt bằng quán lên mốc 10×10.', metric: 'grid_size', target: 10, rewardCoins: 1000, rewardExp: 240, rewardStars: 1 },
  { id: 'ach_27', category: 'tycoon', title: 'Sân Vườn Thoáng Đãng', description: 'Nâng cấp mặt bằng quán lên mốc 16×16.', metric: 'grid_size', target: 16, rewardCoins: 8500, rewardExp: 1800, rewardStars: 3 },
  { id: 'ach_28', category: 'tycoon', title: 'Tửu Lâu Bề Thế', description: 'Nâng cấp mặt bằng quán lên mốc 22×22.', metric: 'grid_size', target: 22, rewardCoins: 42000, rewardExp: 8000, rewardStars: 6 },
  { id: 'ach_29', category: 'tycoon', title: 'Đại Sảnh Hoàng Gia 26×26', description: 'Mở rộng mặt bằng quán đạt mốc 26×26 ô trở lên!', metric: 'grid_size', target: 26, rewardCoins: 180000, rewardExp: 25000, rewardStars: 12 },
  { id: 'ach_30', category: 'tycoon', title: 'Cung Điện Tráng Lệ', description: 'Đạt tổng điểm Độ sang trọng từ 500 trở lên.', metric: 'luxury_score', target: 500, rewardCoins: 15000, rewardExp: 3200, rewardStars: 4 },

  // --- 4. QUẢN LÝ TÀI BA (10) ---
  { id: 'ach_31', category: 'manager', title: 'Đồng Đội Mới', description: 'Sở hữu đội ngũ từ 4 nhân viên trở lên.', metric: 'hired_staff', target: 4, rewardCoins: 600, rewardExp: 140, rewardStars: 1 },
  { id: 'ach_32', category: 'manager', title: 'Biệt Đội Sáu Người', description: 'Tuyển dụng 6 nhân viên phục vụ nhà hàng.', metric: 'hired_staff', target: 6, rewardCoins: 2800, rewardExp: 600, rewardStars: 2 },
  { id: 'ach_33', category: 'manager', title: 'Đội Hình Tinh Nhuệ', description: 'Tuyển dụng 8 nhân viên chuyên nghiệp.', metric: 'hired_staff', target: 8, rewardCoins: 9500, rewardExp: 2100, rewardStars: 3 },
  { id: 'ach_34', category: 'manager', title: 'Thập Đại Danh Trù', description: 'Tuyển đủ trọn bộ 10 nhân viên đắc lực!', metric: 'hired_staff', target: 10, rewardCoins: 28000, rewardExp: 5500, rewardStars: 6 },
  { id: 'ach_35', category: 'manager', title: 'Quán Quen Đầu Phố', description: 'Đưa chỉ số Độ nổi tiếng đạt mốc 85/100.', metric: 'popularity', target: 85, rewardCoins: 900, rewardExp: 200, rewardStars: 1 },
  { id: 'ach_36', category: 'manager', title: 'Trăm Khách Hài Lòng', description: 'Đạt tuyệt đối 100/100 điểm Độ nổi tiếng!', metric: 'popularity', target: 100, rewardCoins: 3200, rewardExp: 750, rewardStars: 3 },
  { id: 'ach_37', category: 'manager', title: 'Chủ Quán Vững Tay', description: 'Đạt Cấp độ người chơi Lv.15.', metric: 'player_level', target: 15, rewardCoins: 2000, rewardExp: 450, rewardStars: 2 },
  { id: 'ach_38', category: 'manager', title: 'Danh Tiếng Vang Xa', description: 'Đạt Cấp độ người chơi Lv.35.', metric: 'player_level', target: 35, rewardCoins: 8500, rewardExp: 1800, rewardStars: 3 },
  { id: 'ach_39', category: 'manager', title: 'Đại Sư Quản Trị', description: 'Đạt Cấp độ người chơi Lv.70.', metric: 'player_level', target: 70, rewardCoins: 38000, rewardExp: 7500, rewardStars: 6 },
  { id: 'ach_40', category: 'manager', title: 'Đỉnh Cao Cấp 100', description: 'Chạm đỉnh Cấp độ tối đa Lv.100!', metric: 'player_level', target: 100, rewardCoins: 150000, rewardExp: 30000, rewardStars: 15 },

  // --- 5. KHÔNG GIAN & VỆ SINH (10) ---
  { id: 'ach_41', category: 'interior', title: 'Góc Quán Xinh Xắn', description: 'Bài trí từ 2 vật phẩm Trang trí hoặc WC trên sàn quán.', metric: 'placed_decor_count', target: 2, rewardCoins: 350, rewardExp: 80, rewardStars: 1 },
  { id: 'ach_42', category: 'interior', title: 'Không Gian Nghệ Thuật', description: 'Bài trí từ 6 vật phẩm Trang trí hoặc WC làm đẹp nhà hàng.', metric: 'placed_decor_count', target: 6, rewardCoins: 1400, rewardExp: 320, rewardStars: 1 },
  { id: 'ach_43', category: 'interior', title: 'Tuyệt Tác Sảnh Hoa', description: 'Bài trí từ 14 vật phẩm Trang trí hoặc WC khắp sảnh quán.', metric: 'placed_decor_count', target: 14, rewardCoins: 4500, rewardExp: 980, rewardStars: 2 },
  { id: 'ach_44', category: 'interior', title: 'Mở Thêm Bếp Hồng', description: 'Lắp đặt tổng cộng từ 3 Bếp nấu & Quầy thức ăn trong quán.', metric: 'stove_counter_count', target: 3, rewardCoins: 650, rewardExp: 150, rewardStars: 1 },
  { id: 'ach_45', category: 'interior', title: 'Dây Chuyền Bếp Trưởng', description: 'Lắp đặt tổng cộng từ 6 Bếp nấu & Quầy thức ăn trong quán.', metric: 'stove_counter_count', target: 6, rewardCoins: 2400, rewardExp: 520, rewardStars: 2 },
  { id: 'ach_46', category: 'interior', title: 'Đại Gian Bếp Hoàng Gia', description: 'Vận hành cùng lúc từ 10 Bếp nấu & Quầy thức ăn trên sàn.', metric: 'stove_counter_count', target: 10, rewardCoins: 8200, rewardExp: 1750, rewardStars: 3 },
  { id: 'ach_47', category: 'interior', title: 'Bàn Ăn Tinh Tươm', description: 'Dọn sạch đĩa bẩn trên bàn ăn tổng cộng 5 lần.', metric: 'tables_cleaned', target: 5, rewardCoins: 300, rewardExp: 75, rewardStars: 1 },
  { id: 'ach_48', category: 'interior', title: 'Chuẩn Vệ Sinh Năm Sao', description: 'Dọn sạch đĩa bẩn trên bàn ăn tổng cộng 40 lần.', metric: 'tables_cleaned', target: 40, rewardCoins: 1500, rewardExp: 350, rewardStars: 2 },
  { id: 'ach_49', category: 'interior', title: 'Sàn Quán Sáng Bóng', description: 'Dọn sạch đĩa bẩn trên bàn ăn tổng cộng 180 lần.', metric: 'tables_cleaned', target: 180, rewardCoins: 5800, rewardExp: 1250, rewardStars: 3 },
  { id: 'ach_50', category: 'interior', title: 'Biểu Tượng Sạch Đẹp', description: 'Dọn sạch đĩa bẩn trên bàn ăn tổng cộng 600 lần.', metric: 'tables_cleaned', target: 600, rewardCoins: 16000, rewardExp: 3400, rewardStars: 4 },

  // --- 6. CHỦ TIỆC VIP (10) ---
  { id: 'ach_51', category: 'vip', title: 'Bàn Tiệc VIP Đầu Tiên', description: 'Hoàn thành giao 1 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 1, rewardCoins: 600, rewardExp: 150, rewardStars: 1 },
  { id: 'ach_52', category: 'vip', title: 'Nhà Tổ Chức Sự Kiện', description: 'Hoàn thành giao 3 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 3, rewardCoins: 1800, rewardExp: 420, rewardStars: 2 },
  { id: 'ach_53', category: 'vip', title: 'Đối Tác Tin Cậy', description: 'Hoàn thành giao 8 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 8, rewardCoins: 4500, rewardExp: 980, rewardStars: 2 },
  { id: 'ach_54', category: 'vip', title: 'Tâm Điểm Yến Tiệc', description: 'Hoàn thành giao 15 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 15, rewardCoins: 9200, rewardExp: 2000, rewardStars: 3 },
  { id: 'ach_55', category: 'vip', title: 'Sảnh Tiệc Danh Gia', description: 'Hoàn thành giao 25 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 25, rewardCoins: 16500, rewardExp: 3500, rewardStars: 4 },
  { id: 'ach_56', category: 'vip', title: 'Ông Hoàng Tiệc Cưới', description: 'Hoàn thành giao 40 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 40, rewardCoins: 28000, rewardExp: 5800, rewardStars: 5 },
  { id: 'ach_57', category: 'vip', title: 'Thương Hiệu Thượng Lưu', description: 'Hoàn thành giao 60 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 60, rewardCoins: 45000, rewardExp: 9200, rewardStars: 6 },
  { id: 'ach_58', category: 'vip', title: 'Ngự Trù Quốc Yến', description: 'Hoàn thành giao 85 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 85, rewardCoins: 72000, rewardExp: 14500, rewardStars: 8 },
  { id: 'ach_59', category: 'vip', title: 'Bậc Thầy Đại Tiệc 5 Sao', description: 'Hoàn thành giao 120 Đơn Đặt Tiệc VIP.', metric: 'vip_completed', target: 120, rewardCoins: 110000, rewardExp: 22000, rewardStars: 10 },
  { id: 'ach_60', category: 'vip', title: 'Huyền Thoại Tiệc Hoàng Gia', description: 'Hoàn thành giao 180 Đơn Đặt Tiệc VIP!', metric: 'vip_completed', target: 180, rewardCoins: 180000, rewardExp: 36000, rewardStars: 15 },
];

export interface AchievementMetricContext {
  level: number;
  gridSize: GridSize;
  popularity: number;
  luxuryScore: number;
  furniture: readonly PlacedFurniture[];
  staff: readonly StaffMember[];
  recipeMastery: Record<string, RecipeMastery>;
  stats: PlayerStats;
}

export function getAchievementMetricValue(
  metric: AchievementMetric,
  ctx: AchievementMetricContext
): number {
  switch (metric) {
    case 'total_batches_cooked':
      return ctx.stats.totalBatchesCooked;
    case 'total_plates_sold':
      return ctx.stats.totalPlatesSold;
    case 'total_coins_earned':
      return ctx.stats.totalCoinsEarned;
    case 'tables_cleaned':
      return ctx.stats.totalTablesCleaned;
    case 'placed_decor_count':
      return ctx.furniture.filter((f) => {
        const cat = CATALOG_MAP.get(f.itemId)?.category;
        return cat === 'decor' || cat === 'wc';
      }).length;
    case 'stove_counter_count':
      return ctx.furniture.filter((f) => {
        const cat = CATALOG_MAP.get(f.itemId)?.category;
        return cat === 'stove' || cat === 'counter';
      }).length;
    case 'vip_completed':
      return ctx.stats.vipCompleted;
    case 'grid_size':
      return ctx.gridSize;
    case 'luxury_score':
      return ctx.luxuryScore;
    case 'hired_staff':
      return ctx.staff.filter((s) => s.hired).length;
    case 'popularity':
      return ctx.popularity;
    case 'player_level':
      return ctx.level;
    case 'unlocked_recipes':
      return ALL_RECIPES.filter((r) => checkRecipeUnlocked(r, ctx.level, ctx.recipeMastery).unlocked).length;
    case 'five_star_recipes':
      return Object.values(ctx.recipeMastery).filter((m) => m.cooksCompleted > 0 && m.starLevel >= 5).length;
  }
}
