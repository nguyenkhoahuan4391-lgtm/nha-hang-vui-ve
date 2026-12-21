import type { FurnitureCatalogItem, RecipeDef, StaffMember } from '../types/game';

// ============================================================================
// 6 QUÀ ĐỘC QUYỀN BẠCH KIM / NGỌC BÍCH TỪ 6 THÀNH TỰU KHÓ CHÍNH (V2.2.2)
// TUYỆT ĐỐI KHÔNG BÁN Ở SHOP, KHÔNG RƠI TRONG HÒM QUAY, KHÓA CỨNG KHÔNG THỂ BÁN
// ============================================================================

export const ACHIEVEMENT_EXCLUSIVE_FURNITURE: readonly FurnitureCatalogItem[] = [
  {
    id: 'ach_platinum_counter',
    name: 'Quầy Pha Lê Bạch Kim',
    category: 'counter',
    theme: 'classic_euro',
    isAchievementExclusive: true,
    unsellable: true,
    priceCoins: 15000,
    unlockLevel: 1,
    luxury: 75,
    width: 1,
    depth: 1,
    counterCapacity: 75,
    visualVariant: 'ach_counter_platinum_crystal',
    primaryColor: '#E2E8F0',
    secondaryColor: '#94A3B8',
    accentColor: '#10B981',
    passiveId: 'ach_platinum_restock',
    passiveTitle: 'Tự Động Châm Hàng',
    passiveDescription:
      'Sức chứa 75 đĩa. Khi số đĩa trong quầy tụt xuống dưới 10 đĩa, tự gắn cờ ưu tiên cao nhất cho hệ thống Tự động nấu bổ sung ngay món đó để không đứt hàng.',
    description: 'Tủ kính pha lê khung bạch kim chạm chỉ ngọc bích tinh xảo — Quà Thành tựu Bàn Tiệc Ngũ Châu.',
  },
  {
    id: 'ach_eternal_stove',
    name: 'Bếp Lửa Vĩnh Cửu Huyền Thoại',
    category: 'stove',
    theme: 'classic_euro',
    isAchievementExclusive: true,
    unsellable: true,
    priceCoins: 16000,
    unlockLevel: 1,
    luxury: 78,
    width: 1,
    depth: 1,
    cookSpeedBonus: 0.4,
    visualVariant: 'ach_stove_eternal_flame',
    primaryColor: '#1E293B',
    secondaryColor: '#0F172A',
    accentColor: '#34D399',
    passiveId: 'ach_eternal_flame_star',
    passiveTitle: 'Hỏa Hồn Truyền Thừa',
    passiveDescription:
      'Tốc độ nấu +40%. Mỗi mẻ nấu xong trên bếp này tự động cộng thêm +1 tiến độ Sao món ăn cho món vừa nấu.',
    description: 'Bếp đá hắc diện viền bạch kim cháy ngọn lửa xanh ngọc dịu mắt — Quà Thành tựu Bếp Trưởng Không Nợ.',
  },
  {
    id: 'ach_michelin_trophy',
    name: 'Cúp Sao Michelin Bạch Kim',
    category: 'decor',
    theme: 'classic_euro',
    isAchievementExclusive: true,
    unsellable: true,
    priceCoins: 14000,
    unlockLevel: 1,
    luxury: 82,
    width: 1,
    depth: 1,
    visualVariant: 'ach_decor_michelin_trophy',
    primaryColor: '#F1F5F9',
    secondaryColor: '#CBD5E1',
    accentColor: '#10B981',
    passiveId: 'ach_michelin_trophy',
    passiveTitle: 'Hào Quang Danh Vọng',
    passiveDescription:
      'Đặt được cả Sảnh chính & Vỉa hè Ô 3–4 (tối đa 1 cúp kích hoạt): tăng +15% độ hài lòng khởi điểm cho khách vào quán và +10% tỷ lệ khách boa tiền Tip toàn quán.',
    description: 'Cúp danh giá chạm sao bạch kim ánh ngọc bích — Quà Thành tựu Trăm Khách Không Phàn Nàn.',
  },
  {
    id: 'ach_triumph_table',
    name: 'Bàn Khải Hoàn Cẩm Thạch',
    category: 'table',
    theme: 'classic_euro',
    isAchievementExclusive: true,
    unsellable: true,
    priceCoins: 14500,
    unlockLevel: 1,
    luxury: 76,
    width: 2,
    depth: 1,
    maxSeats: 6,
    visualVariant: 'ach_table_triumph_marble',
    primaryColor: '#F8FAFC',
    secondaryColor: '#CBD5E1',
    accentColor: '#059669',
    passiveId: 'ach_triumph_table_4combo',
    passiveTitle: 'Tiệc Đủ Mâm',
    passiveDescription:
      'Mặt cẩm thạch trắng vân ngọc viền bạch kim (tối đa 6 khách). Mỗi khi khách ngồi bàn này gọi đủ 4 món khác nhau, thưởng thẳng +1 Zing Sao và +20% EXP.',
    description: 'Bàn đại tiệc cẩm thạch trắng vân ngọc viền bạch kim — Quà Thành tựu Vua Vỉa Hè Đủ Mâm.',
  },
];

export const ACHIEVEMENT_EXCLUSIVE_RECIPES: readonly RecipeDef[] = [
  {
    id: 'ach_royal_seafood_tower',
    name: 'Tháp Hải Sản & Gan Ngỗng Hoàng Gia',
    cuisine: 'seafood_bbq',
    unlockLevel: 1,
    isAchievementExclusive: true,
    isLegendary: true,
    exclusivePassive: 'ach_royal_tower_exp20',
    exclusivePassiveDesc:
      'Tinh Hoa Bạch Kim: mỗi đĩa bán ra thưởng thêm +20% EXP lên cấp nhà hàng.',
    cookTimeSec: 600,
    ingredientCost: 540,
    basePricePerPlate: 130,
    baseServings: 38,
    expReward: 270,
    description: 'Tháp hải sản 3 tầng khảm đá bào, gan ngỗng áp chảo và lá vàng ngọc bích — Quà Thành tựu Bách Khoa Ẩm Thực.',
    visual: {
      vessel: 'golden_banquet',
      baseColor: '#E2E8F0',
      secondaryColor: '#10B981',
      sauceColor: '#F59E0B',
      mainStyle: 'imperial_feast',
      garnishes: ['gold_leaf', 'herbs_lime'],
      steamLevel: 2,
      isLegendaryGlow: true,
    },
  },
];

export const ACHIEVEMENT_EXCLUSIVE_STAFF: readonly StaffMember[] = [
  {
    id: 'ach_staff_arthur',
    name: 'Tổng Quản Bạch Kim Arthur',
    role: 'chef',
    stamina: 100,
    isResting: false,
    unlockLevel: 1,
    hireCostCoins: 0,
    salaryPerCycle: 90,
    speedMultiplier: 1.5,
    staminaDrainFactor: 0.56,
    workEfficiency: 1.6,
    isAchievementExclusive: true,
    exclusiveSkillId: 'arthur_platinum_aura',
    exclusiveSkillName: 'Chỉ Huy Bạch Kim',
    exclusiveSkillDesc:
      'Bưng món từ Nhà bếp ra Quầy line siêu tốc + tỏa hào quang tăng +15% tốc độ nấu cho TOÀN BỘ bếp trong Nhà bếp khi đang đứng sàn.',
    hired: false,
    bio: 'Bếp Trưởng Chỉ Huy khoác áo Bạch Kim cầu vai ngọc bích — Quà tối thượng Thành tựu Đại Đế Chế Ẩm Thực.',
    appearance: {
      skinColor: '#FFE8D2',
      hairStyle: 'short',
      hairColor: '#E2E8F0',
      outfitColor: '#F1F5F9',
      accentColor: '#10B981',
    },
  },
];

export const ACHIEVEMENT_EXCLUSIVE_STAFF_MAP: ReadonlyMap<string, StaffMember> = new Map(
  ACHIEVEMENT_EXCLUSIVE_STAFF.map((s) => [s.id, s])
);
