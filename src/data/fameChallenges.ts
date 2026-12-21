import type { AchievementDef, AchievementExclusiveReward, AchievementMetric, OrbitalAuraPresetId } from '../types/game';
import type { AchievementMetricContext } from './achievements';
import { createDefaultHardTrackers } from './hardAchievements';
import { ORBITAL_AURA_PRESET_LIST } from './platinumRewardsV226';

// ============================================================================
// TAB "THỬ THÁCH DANH VỌNG" — 20 THÀNH TỰU CẤP CAO & 6 PHẦN THƯỞNG BẠCH KIM (V2.2.6)
// Bám sát: đội ngũ 20 NV, mở rộng 20 mốc, doanh thu, số đĩa, chuỗi 5★/VIP & uy tín
// ============================================================================

function makeFame(
  id: string,
  title: string,
  description: string,
  metric: AchievementMetric,
  target: number,
  rewardCoins: number,
  rewardExp: number,
  rewardStars: number,
  exclusiveReward?: AchievementExclusiveReward
): AchievementDef {
  return {
    id,
    category: 'fame',
    title,
    description,
    metric,
    target,
    rewardCoins,
    rewardExp,
    rewardStars,
    isHard: true,
    exclusiveReward,
  };
}

export const FAME_CHALLENGES: readonly AchievementDef[] = [
  // ---- NHÁNH 1: QUY MÔ ĐỘI NGŨ TỚI 20 NHÂN VIÊN (4 MỐC) ----
  makeFame('fame_01', 'Đội Ngũ 12 Tinh Nhuệ', 'Vận hành đồng thời 12 nhân viên đang làm việc trên sàn nhà hàng.', 'active_staff_floor', 12, 18_000, 3_600, 6),
  makeFame('fame_02', 'Hội Quán 15 Nhân Tài', 'Vận hành đồng thời 15 nhân viên đang làm việc trên sàn nhà hàng.', 'active_staff_floor', 15, 38_000, 7_200, 10),
  makeFame('fame_03', 'Đại Đội 18 Chuyên Gia', 'Vận hành đồng thời 18 nhân viên đang làm việc trên sàn nhà hàng.', 'active_staff_floor', 18, 75_000, 13_500, 14),
  makeFame(
    'fame_04',
    'Đế Chế 20 Nhân Sự Tối Thượng',
    'Chạm trần tối đa: vận hành đủ 20/20 nhân viên làm việc cùng lúc trên sàn!',
    'active_staff_floor',
    20,
    150_000,
    24_000,
    22,
    {
      kind: 'furniture',
      targetId: 'plat_fame_star_pedestal',
      label: '[Bạch Kim] Đài Tinh Tú Bạch Kim + Hào Quang "Bạch Kim Tinh Tú"',
      summary: 'Vật phẩm Danh vọng khóa bán (+95 Sang trọng) & mở khóa Hào Quang bay Bạch Kim Tinh Tú.',
      auraPresetId: 'platinum_stars',
    }
  ),

  // ---- NHÁNH 2: CẤP ĐỘ MỞ RỘNG MẶT BẰNG 20 MỐC (3 MỐC) ----
  makeFame('fame_05', 'Mặt Bằng Phố Lớn 20×20', 'Nâng cấp mở rộng mặt bằng nhà hàng đạt Mốc 7 (20×20 ô).', 'grid_size', 20, 24_000, 4_800, 6),
  makeFame('fame_06', 'Đại Dinh Thự 34×34', 'Nâng cấp mở rộng mặt bằng nhà hàng đạt Mốc 14 (34×34 ô).', 'grid_size', 34, 95_000, 16_000, 14),
  makeFame(
    'fame_07',
    'Kỳ Quan Đế Chế 46×46',
    'Chinh phục toàn bộ 20 mốc mở rộng diện tích quán lên 46×46 ô!',
    'grid_size',
    46,
    260_000,
    40_000,
    28,
    {
      kind: 'furniture',
      targetId: 'plat_fame_sakura_arch',
      label: '[Bạch Kim] Cổng Nguyệt Anh Đào + Hào Quang "Anh Đào Dạ Nguyệt"',
      summary: 'Vật phẩm Danh vọng khóa bán (+105 Sang trọng) & mở khóa Hào Quang bay Anh Đào Dạ Nguyệt.',
      auraPresetId: 'sakura_moon',
    }
  ),

  // ---- NHÁNH 3: DOANH THU TÍCH LŨY (4 MỐC) ----
  makeFame('fame_08', 'Doanh Thu 250.000 Xu', 'Tích lũy tổng doanh thu vận hành quán đạt 250.000 Xu.', 'total_coins_earned', 250_000, 14_000, 3_000, 5),
  makeFame('fame_09', 'Kho Bạc 1.500.000 Xu', 'Tích lũy tổng doanh thu vận hành quán đạt 1.500.000 Xu.', 'total_coins_earned', 1_500_000, 55_000, 10_000, 10),
  makeFame('fame_10', 'Gia Tài 8.000.000 Xu', 'Tích lũy tổng doanh thu vận hành quán đạt 8.000.000 Xu.', 'total_coins_earned', 8_000_000, 160_000, 26_000, 18),
  makeFame(
    'fame_11',
    'Tỷ Phú Kim Hoàng 25.000.000 Xu',
    'Tích lũy tổng doanh thu vượt mốc huyền thoại 25.000.000 Xu!',
    'total_coins_earned',
    25_000_000,
    420_000,
    55_000,
    35,
    {
      kind: 'furniture',
      targetId: 'plat_fame_jade_fountain',
      label: '[Bạch Kim] Đài Phun Ngọc Bích + Hào Quang "Ngọc Bích Thiên Thanh"',
      summary: 'Vật phẩm Danh vọng khóa bán (+115 Sang trọng) & mở khóa Hào Quang bay Ngọc Bích Thiên Thanh.',
      auraPresetId: 'jade_celestial',
    }
  ),

  // ---- NHÁNH 4: SỐ MÓN PHỤC VỤ CHUẨN (3 MỐC) ----
  makeFame('fame_12', 'Ngũ Thiên Mỹ Vị', 'Phục vụ thực khách thưởng thức chuẩn vị đủ 5.000 đĩa món ăn.', 'total_plates_sold', 5_000, 22_000, 4_500, 6),
  makeFame('fame_13', 'Hai Vạn Bàn Tiệc', 'Phục vụ thực khách thưởng thức chuẩn vị đủ 20.000 đĩa món ăn.', 'total_plates_sold', 20_000, 85_000, 15_000, 14),
  makeFame(
    'fame_14',
    'Ngũ Vạn Tinh Hoa Ẩm Thực',
    'Phục vụ thực khách thưởng thức đủ 50.000 đĩa món ăn đỉnh cao!',
    'total_plates_sold',
    50_000,
    240_000,
    38_000,
    26,
    {
      kind: 'furniture',
      targetId: 'plat_fame_imperial_table',
      label: '[Bạch Kim] Bàn Ngự Thiện 6 Chỗ + Hào Quang "Hoàng Kim Đế Vương"',
      summary: 'Bàn 6 chỗ khóa bán (+125 Sang trọng) & mở khóa Hào Quang bay Hoàng Kim Đế Vương.',
      auraPresetId: 'imperial_gold',
    }
  ),

  // ---- NHÁNH 5: CHUỖI PHỤC VỤ 5★ / QUÝ TỘC & COMBO ĐẠI YẾN (3 MỐC) ----
  makeFame('fame_15', 'Chuỗi 30 Thực Khách Hài Lòng 5★', 'Đạt chuỗi phục vụ liên tiếp 30 thực khách hài lòng cao (≥ 80%) không gián đoạn.', 'fame_vip_feast_streak', 30, 12_000, 2_600, 5),
  makeFame('fame_16', 'Chuỗi 150 Đại Yến Chuẩn VIP 5★', 'Giữ vững chuỗi phục vụ liên tiếp 150 lượt khách hài lòng chuẩn 5★ liên tục.', 'fame_vip_feast_streak', 150, 68_000, 12_500, 16),
  makeFame(
    'fame_17',
    'Bậc Thầy 100 Mâm Đại Yến 4 Món',
    'Phục vụ thành công 100 lượt khách VIP / thực khách gọi đủ full combo 4 món khác nhau.',
    'fame_combo4_total',
    100,
    145_000,
    24_000,
    22,
    {
      kind: 'furniture',
      targetId: 'plat_fame_crystal_vitrine',
      label: '[Bạch Kim] Tủ Pha Lê Cánh Băng (82 đĩa) + Hào Quang "Cánh Pha Lê Băng"',
      summary: 'Quầy 82 đĩa khóa bán (+130 Sang trọng) & mở khóa Hào Quang bay Cánh Pha Lê Băng.',
      auraPresetId: 'ice_crystal_wings',
    }
  ),

  // ---- NHÁNH 6: UY TÍN & ĐẲNG CẤP DANH VỌNG NHÀ HÀNG (3 MỐC) ----
  makeFame('fame_18', 'Thương Hiệu Phố Vàng', 'Đạt Uy tín (Độ nổi tiếng) ≥ 95/100 VÀ Độ sang trọng quán ≥ 800.', 'fame_prestige_tier1', 100, 28_000, 5_500, 8),
  makeFame('fame_19', 'Danh Gia Ẩm Thực Đỉnh Cao', 'Đạt Uy tín tuyệt đối 100/100 VÀ Độ sang trọng quán ≥ 2.500.', 'fame_prestige_tier2', 100, 110_000, 20_000, 18),
  makeFame(
    'fame_20',
    'Huyền Thoại Danh Vọng Tối Thượng',
    'Đạt Uy tín 100/100, Độ sang trọng ≥ 5.000 VÀ Cấp độ nhà hàng Lv.90+!',
    'fame_prestige_legend',
    100,
    350_000,
    60_000,
    40,
    {
      kind: 'furniture',
      targetId: 'plat_fame_phoenix_hearth',
      label: '[Bạch Kim] Lò Phượng Hoàng Tối Thượng (+45%) + Hào Quang "Phượng Hoàng Lửa Nhẹ"',
      summary: 'Bếp +45% tốc nấu khóa bán (+140 Sang trọng) & mở khóa Hào Quang bay Phượng Hoàng Lửa Nhẹ.',
      auraPresetId: 'phoenix_ember',
    }
  ),
] as const;

export function evaluateFameAchievementMetric(
  metric: AchievementMetric,
  ctx: AchievementMetricContext
): number {
  const t = ctx.hardTrackers ?? createDefaultHardTrackers();
  switch (metric) {
    case 'active_staff_floor':
      return ctx.staff.filter((s) => s.hired && !s.isReserve).length;
    case 'fame_vip_feast_streak':
      return Math.max(t.happyCustomerStreak, t.happyCustomerBestStreak);
    case 'fame_combo4_total':
      return t.fullCombo4Orders;
    case 'fame_prestige_tier1':
      return ctx.popularity >= 95 && ctx.luxuryScore >= 800
        ? 100
        : Math.min(99, Math.floor((Math.min(1, ctx.popularity / 95) + Math.min(1, ctx.luxuryScore / 800)) * 50));
    case 'fame_prestige_tier2':
      return ctx.popularity >= 100 && ctx.luxuryScore >= 2500
        ? 100
        : Math.min(99, Math.floor((Math.min(1, ctx.popularity / 100) + Math.min(1, ctx.luxuryScore / 2500)) * 50));
    case 'fame_prestige_legend': {
      if (ctx.popularity >= 100 && ctx.luxuryScore >= 5000 && ctx.level >= 90) return 100;
      const sum = Math.min(1, ctx.popularity / 100) + Math.min(1, ctx.luxuryScore / 5000) + Math.min(1, ctx.level / 90);
      return Math.min(99, Math.floor((sum / 3) * 100));
    }
    default:
      return 0;
  }
}

export function getFameAchievementSubProgress(
  metric: AchievementMetric,
  ctx: AchievementMetricContext
): string | null {
  switch (metric) {
    case 'active_staff_floor':
      return `Đang làm trên sàn: ${ctx.staff.filter((s) => s.hired && !s.isReserve).length}/20 NV`;
    case 'fame_prestige_tier1':
      return `Uy tín: ${ctx.popularity}/95 • Sang trọng: ${ctx.luxuryScore.toLocaleString('vi-VN')}/800`;
    case 'fame_prestige_tier2':
      return `Uy tín: ${ctx.popularity}/100 • Sang trọng: ${ctx.luxuryScore.toLocaleString('vi-VN')}/2.500`;
    case 'fame_prestige_legend':
      return `Uy tín: ${ctx.popularity}/100 • Sang trọng: ${ctx.luxuryScore.toLocaleString('vi-VN')}/5.000 • Cấp: Lv.${ctx.level}/90`;
    default:
      return null;
  }
}

export function collectUnlockedAurasFromClaimed(
  claimedIds: readonly string[],
  existing: readonly OrbitalAuraPresetId[] = []
): OrbitalAuraPresetId[] {
  const claimedSet = new Set(claimedIds);
  const out = new Set<OrbitalAuraPresetId>(existing);
  for (const preset of ORBITAL_AURA_PRESET_LIST) {
    if (claimedSet.has(preset.linkedAchievementId)) out.add(preset.id);
  }
  return Array.from(out);
}
