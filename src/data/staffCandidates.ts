import type { ChibiAppearance, OwnerProfile, StaffMember, StaffRole } from '../types/game';

// ============================================================================
// HỒ SƠ CHỦ QUÁN & 20 NHÂN VIÊN SHOP V2.2.6 (MỞ KHÓA DẦN TỚI LV.95, 20 MỐC SÀN)
// Bậc cơ bản: 15–25 Xu | Bậc trung: 30–50 Xu | Bậc cao: 58–110 Xu / 15 phút
// ============================================================================

export const DEFAULT_OWNER_PROFILE: OwnerProfile = {
  name: 'Chủ Quán Vui Vẻ',
  appearance: {
    skinColor: '#FDE2C4',
    hairStyle: 'short',
    hairColor: '#4A2E1B',
    outfitColor: '#DC2626',
    accentColor: '#FDE047',
  },
};

function makeShopStaff(
  id: string,
  name: string,
  role: StaffRole,
  unlockLevel: number,
  hireCostCoins: number,
  salaryPerCycle: number,
  speedMultiplier: number,
  staminaDrainFactor: number,
  workEfficiency: number,
  bio: string,
  appearance: ChibiAppearance
): StaffMember {
  return {
    id,
    name,
    role,
    stamina: 100,
    isResting: false,
    unlockLevel,
    hireCostCoins,
    salaryPerCycle,
    speedMultiplier,
    staminaDrainFactor,
    workEfficiency,
    hired: false,
    bio,
    appearance,
  };
}

export function createInitialStaffRoster(): StaffMember[] {
  return [
    makeShopStaff(
      'staff_01', 'Bếp Trưởng Tèo', 'chef', 2, 350, 15, 1.0, 1.0, 1.0,
      'Bạn thân từ thời Zing Me 2009, tự bưng món chín ra quầy gọn gàng.',
      { skinColor: '#FAD5B0', hairStyle: 'short', hairColor: '#3B2314', outfitColor: '#EA580C', accentColor: '#FFFFFF' }
    ),
    makeShopStaff(
      'staff_02', 'Phục Vụ Mai', 'waiter', 2, 380, 20, 1.05, 0.95, 1.05,
      'Nhanh nhẹn hay cười, bưng khay lách qua bàn đông khách cực khéo.',
      { skinColor: '#FFE5CC', hairStyle: 'ponytail', hairColor: '#5C3A21', outfitColor: '#D97706', accentColor: '#FFFBEB' }
    ),
    makeShopStaff(
      'staff_03', 'Lao Công Bi', 'janitor', 3, 420, 25, 1.09, 0.9, 1.1,
      'Chuyên gia giữ bàn ghế trong nhà lẫn ngoài vỉa hè sạch bóng.',
      { skinColor: '#F6CCA2', hairStyle: 'bun', hairColor: '#4A2E1B', outfitColor: '#16A34A', accentColor: '#FEF08A' }
    ),
    makeShopStaff(
      'staff_04', 'Út Lan Khéo Tay', 'chef', 5, 950, 30, 1.14, 0.85, 1.16,
      'Mê làm bánh và nấu chè, tăng tốc bếp và bưng món chín thoăn thoắt.',
      { skinColor: '#FFE5CC', hairStyle: 'bob', hairColor: '#6D3B1E', outfitColor: '#EC4899', accentColor: '#FFF1F2' }
    ),
    makeShopStaff(
      'staff_05', 'Minh Chạy Bàn', 'waiter', 10, 2_400, 35, 1.18, 0.8, 1.22,
      'Đôi chân siêu tốc phục vụ liên tục cả trong nhà lẫn vỉa hè.',
      { skinColor: '#FAD5B0', hairStyle: 'spiky', hairColor: '#3B2314', outfitColor: '#0284C7', accentColor: '#E0F2FE' }
    ),
    makeShopStaff(
      'staff_06', 'Chị Tư Ngăn Nắp', 'janitor', 16, 5_200, 40, 1.22, 0.76, 1.26,
      'Dọn bàn siêu tốc, bền sức giúp xoay vòng ghế trống không ngớt.',
      { skinColor: '#FDE2C4', hairStyle: 'bun', hairColor: '#4A2E1B', outfitColor: '#059669', accentColor: '#DCFCE7' }
    ),
    makeShopStaff(
      'staff_07', 'Hùng Lửa Đỏ', 'chef', 24, 11_500, 45, 1.26, 0.72, 1.3,
      'Chuyên trị dàn bếp lớn, thao tác mạnh mẽ bền bỉ cả ca dài.',
      { skinColor: '#F6CCA2', hairStyle: 'spiky', hairColor: '#57331D', outfitColor: '#B91C1C', accentColor: '#FDE047' }
    ),
    makeShopStaff(
      'staff_08', 'Linh Tiếp Tân', 'waiter', 34, 24_000, 50, 1.3, 0.68, 1.35,
      'Tác phong 5 sao, di chuyển cực nhanh và giữ thể lực ổn định.',
      { skinColor: '#FFE5CC', hairStyle: 'ponytail', hairColor: '#452715', outfitColor: '#9333EA', accentColor: '#FAF5FF' }
    ),
    makeShopStaff(
      'staff_09', 'Khôi Bếp Phó', 'chef', 46, 48_000, 58, 1.34, 0.65, 1.4,
      'Tu nghiệp ẩm thực Á – Âu, vận hành dàn bếp hiệu suất cao nhất.',
      { skinColor: '#FAD5B0', hairStyle: 'short', hairColor: '#292524', outfitColor: '#D97706', accentColor: '#FFFBEB' }
    ),
    makeShopStaff(
      'staff_10', 'Quản Gia Bảo', 'waiter', 52, 72_000, 62, 1.37, 0.63, 1.44,
      'Quản gia kỳ cựu bền sức cho đại sảnh đông khách giờ cao điểm.',
      { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#4A2E1B', outfitColor: '#1E293B', accentColor: '#FACC15' }
    ),
    makeShopStaff(
      'staff_11', 'Cô Sáu Khéo Dọn', 'janitor', 56, 86_000, 65, 1.39, 0.61, 1.47,
      'Mắt tinh tay lẹ, quét sạch mọi dãy bàn 6 chỗ chỉ trong chớp mắt.',
      { skinColor: '#FFE5CC', hairStyle: 'bun', hairColor: '#5C3A21', outfitColor: '#0D9488', accentColor: '#CCFBF1' }
    ),
    makeShopStaff(
      'staff_12', 'Tuấn Bếp Chảo', 'chef', 60, 108_000, 68, 1.41, 0.6, 1.5,
      'Xóc chảo điêu luyện, luân chuyển hàng chục bếp nóng không mỏi mệt.',
      { skinColor: '#FAD5B0', hairStyle: 'spiky', hairColor: '#3B2314', outfitColor: '#DC2626', accentColor: '#FEF08A' }
    ),
    makeShopStaff(
      'staff_13', 'Ngọc Duyên Dáng', 'waiter', 64, 132_000, 72, 1.43, 0.59, 1.52,
      'Chuyên phục vụ đại tiệc doanh nhân, giữ bước chạy đều như nước chảy.',
      { skinColor: '#FFE5CC', hairStyle: 'bob', hairColor: '#6D3B1E', outfitColor: '#DB2777', accentColor: '#FCE7F3' }
    ),
    makeShopStaff(
      'staff_14', 'Bác Hai Tận Tụy', 'janitor', 68, 160_000, 76, 1.45, 0.58, 1.55,
      'Gắn bó với phố ẩm thực suốt 20 năm, không bỏ sót bất kỳ vết bẩn nào.',
      { skinColor: '#F6CCA2', hairStyle: 'short', hairColor: '#57534E', outfitColor: '#15803D', accentColor: '#FEF9C3' }
    ),
    makeShopStaff(
      'staff_15', 'Phúc Hỏa Hầu', 'chef', 72, 195_000, 80, 1.47, 0.57, 1.58,
      'Nổi danh với nhịp bưng món cực chuẩn cho gian bếp lớn trên 20 bếp.',
      { skinColor: '#FAD5B0', hairStyle: 'short', hairColor: '#292524', outfitColor: '#C2410C', accentColor: '#FED7AA' }
    ),
    makeShopStaff(
      'staff_16', 'Thảo Vy Chuyên Nghiệp', 'waiter', 76, 235_000, 84, 1.49, 0.56, 1.61,
      'Điều phối sảnh tiệc rộng thênh thang, xử lý đơn bàn dài gọn gàng.',
      { skinColor: '#FFE5CC', hairStyle: 'ponytail', hairColor: '#4A2E1B', outfitColor: '#4F46E5', accentColor: '#E0E7FF' }
    ),
    makeShopStaff(
      'staff_17', 'An Nhiên Sạch Sẽ', 'janitor', 80, 285_000, 88, 1.51, 0.55, 1.64,
      'Duy trì chuẩn vệ sinh năm sao từ sảnh chính tới khu bàn ngoài trời.',
      { skinColor: '#FDE2C4', hairStyle: 'bob', hairColor: '#3B2314', outfitColor: '#047857', accentColor: '#A7F3D0' }
    ),
    makeShopStaff(
      'staff_18', 'Đức Bếp Trưởng Vàng', 'chef', 85, 345_000, 94, 1.53, 0.54, 1.67,
      'Dẫn dắt dây chuyền bếp công suất cao của đế chế ẩm thực 42×42.',
      { skinColor: '#FAD5B0', hairStyle: 'short', hairColor: '#451A03', outfitColor: '#B45309', accentColor: '#FEF08A' }
    ),
    makeShopStaff(
      'staff_19', 'Khánh Huyền Thượng Hạng', 'waiter', 90, 420_000, 102, 1.55, 0.53, 1.7,
      'Chuyên viên phục vụ thượng hạng với thể lực bền bỉ bậc nhất.',
      { skinColor: '#FFE5CC', hairStyle: 'ponytail', hairColor: '#3B2314', outfitColor: '#7E22CE', accentColor: '#F3E8FF' }
    ),
    makeShopStaff(
      'staff_20', 'Tổng Quản Hoàng Minh', 'waiter', 95, 520_000, 110, 1.58, 0.52, 1.74,
      'Cánh tay phải tối thượng điều hành trọn vẹn đại sảnh 46×46 cùng 20 nhân sự.',
      { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#1E293B', outfitColor: '#0F172A', accentColor: '#FACC15' }
    ),
  ];
}
