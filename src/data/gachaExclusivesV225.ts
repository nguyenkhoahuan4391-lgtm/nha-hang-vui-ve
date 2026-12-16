import type { FurnitureCatalogItem, RecipeDef, StaffMember } from '../types/game';

// ============================================================================
// ĐỘC QUYỀN V2.2.5: HÒM #18 ĐÀI THIÊN VĂN TINH TÚ (15.000 XU — KHUNG XANH LAM)
// ============================================================================

export const GACHA_V225_FURNITURE: readonly FurnitureCatalogItem[] = [
  {
    id: 'gacha_celestial_stove',
    name: 'Lò Tinh Tú Nguyệt Thực',
    category: 'stove',
    theme: 'classic_euro',
    priceCoins: 15000,
    unlockLevel: 1,
    luxury: 94,
    width: 1,
    depth: 1,
    cookSpeedBonus: 0.48,
    gachaRarity: 'diamond',
    passiveId: 'celestial_eclipse_sync',
    passiveTitle: 'Nhịp Chòm Sao (Constellation Sync)',
    passiveDescription:
      'Tốc nấu bản thân +48% (đỉnh mới). Mỗi khi bếp nấu xong 1 mẻ, phát sóng ánh sao đẩy tiến độ nấu nhảy cóc +20% thời gian còn lại cho tối đa 3 bếp đang nấu khác trong Nhà bếp.',
    visualVariant: 'gacha_stove_celestial_eclipse',
    primaryColor: '#1E3A8A',
    secondaryColor: '#0284C7',
    accentColor: '#E0F2FE',
    description: 'Lò gốm men xanh lam đêm sao khảm chòm sao bạc và vòng nhật thực đồng mảnh.',
  },
  {
    id: 'gacha_celestial_orb',
    name: 'Thiên Cầu Hoàng Đạo Lam Ngọc',
    category: 'decor',
    theme: 'classic_euro',
    priceCoins: 15000,
    unlockLevel: 1,
    luxury: 96,
    width: 1,
    depth: 1,
    gachaRarity: 'diamond',
    passiveId: 'celestial_zodiac_cycle',
    passiveTitle: 'Chu Kỳ Tinh Tú (3 Pha 630s)',
    passiveDescription:
      'Tối đa 1 thiên cầu kích hoạt, xoay vòng 3 pha (630s/pha): Sao Mộc (-18% quỹ lương & +15% doanh thu món cơ bản), Sao Kim (khách gọi 1 món tự thêm +1 món khác), Sao Thủy (miễn tụt thể lực toàn NV trong 90s đầu pha).',
    visualVariant: 'gacha_decor_celestial_orb',
    primaryColor: '#0284C7',
    secondaryColor: '#D97706',
    accentColor: '#BAE6FD',
    description: 'Quả cầu thiên văn khung đồng thanh mảnh xoay quanh viên ngọc lam phát sáng dịu.',
  },
];

export const GACHA_V225_RECIPES: readonly RecipeDef[] = [
  {
    id: 'gacha_celestial_dish',
    name: 'Tôm Hùm Xanh Brittany Sốt Sâm Panh',
    cuisine: 'seafood_bbq',
    unlockLevel: 1,
    cookTimeSec: 900,
    ingredientCost: 1350,
    basePricePerPlate: 186,
    baseServings: 39,
    expReward: 405,
    gachaRarity: 'diamond',
    isLegendary: true,
    exclusivePassive: 'celestial_brittany_galaxy',
    exclusivePassiveDesc:
      'Dải Ngân Hà Ẩm Thực: Mỗi nền ẩm thực đang có mặt trên Quầy (tối đa 8) cộng +5% giá & +5% EXP cho món này (tối đa +40%); mỗi đĩa bán kéo dài +2 giây mọi hiệu ứng tạm đang bật.',
    description: 'Tôm hùm xanh quý hiếm vùng Brittany hấp rượu sâm panh hảo hạng trên đĩa băng pha lê ánh sao.',
    visual: {
      vessel: 'golden_banquet',
      baseColor: '#0369A1',
      secondaryColor: '#BAE6FD',
      sauceColor: '#FDE68A',
      mainStyle: 'imperial_feast',
      garnishes: ['gold_leaf', 'herbs_lime'],
      steamLevel: 3,
      isLegendaryGlow: true,
    },
  },
];

export const GACHA_V225_STAFF: readonly StaffMember[] = [
  {
    id: 'gacha_celestial_staff',
    name: 'Thiên Văn Bếp Trưởng Orion',
    role: 'chef',
    stamina: 100,
    isResting: false,
    unlockLevel: 1,
    hireCostCoins: 0,
    salaryPerCycle: 130,
    speedMultiplier: 1.66,
    staminaDrainFactor: 0.48,
    workEfficiency: 1.8,
    gachaRarity: 'diamond',
    exclusiveSkillId: 'orion_orbital_kitchen_balance',
    exclusiveSkillName: 'Cân Bằng Quỹ Đạo (Orbital Kitchen Balance)',
    exclusiveSkillDesc:
      'Khi bưng món ra quầy mà có khách chờ 30s nền ẩm thực đang nấu dở, rút ngay 45s cho bếp đó (CD 25s); mỗi lần dọn sạch bếp về trống gắn Ấn Tinh Tú tăng +20% đĩa cho mẻ kế tiếp (0 tốn thêm vốn).',
    hired: false,
    appearance: {
      skinColor: '#FCE8D5',
      hairStyle: 'short',
      hairColor: '#1E293B',
      outfitColor: '#1E3A8A',
      accentColor: '#BAE6FD',
    },
    bio: 'Bếp trưởng mặc áo xanh lam đêm sao viền bạc, đội mũ trăng lưỡi liềm điều phối quỹ đạo Nhà bếp hoàn mỹ.',
  },
];
