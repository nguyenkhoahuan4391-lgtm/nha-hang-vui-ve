import type { FurnitureCatalogItem, RecipeDef, StaffMember } from '../types/game';

// ============================================================================
// HÒM #12: DẠ HỘI VENICE (13.000 XU — KHUNG VÀNG | 14% VIP / 86% TẦNG 4)
// 4 Độc quyền: Quầy Thủy Tinh Murano (78 đĩa), Tháp Đèn Chùm Pha Lê Venice,
// Risotto Truffle Trắng & Tôm Scampi (152 Xu / 325 EXP), Nhạc Công Lorenzo (115 Xu/15p)
// ============================================================================

export const GACHA_VENICE_FURNITURE: readonly FurnitureCatalogItem[] = [
  {
    id: 'gacha_venice_counter',
    name: 'Quầy Thủy Tinh Murano Venice',
    category: 'counter',
    theme: 'classic_euro',
    gachaRarity: 'gold',
    priceCoins: 13_000,
    unlockLevel: 1,
    luxury: 72,
    width: 1,
    depth: 1,
    counterCapacity: 78,
    visualVariant: 'gacha_counter_venice_murano',
    primaryColor: '#1E3A8A',
    secondaryColor: '#D97706',
    accentColor: '#38BDF8',
    passiveId: 'venice_murano_mask',
    passiveTitle: 'Mặt Nạ Vận Mệnh',
    passiveDescription:
      'Sức chứa 78 đĩa. Mỗi đĩa bán từ quầy tự lật 1/3 Mặt Nạ: Vàng (+40% Xu đĩa đó), Sao (+1 Zing Sao) hoặc Tri Thức (+60% EXP đĩa đó).',
    description: 'Quầy đá xanh đêm khảm thủy tinh Murano ngũ sắc và viền đồng Venice đỉnh cao.',
  },
  {
    id: 'gacha_venice_chandelier',
    name: 'Tháp Đèn Chùm Pha Lê Venice',
    category: 'decor',
    theme: 'classic_euro',
    gachaRarity: 'gold',
    priceCoins: 13_000,
    unlockLevel: 1,
    luxury: 74,
    width: 1,
    depth: 1,
    visualVariant: 'gacha_decor_venice_chandelier',
    primaryColor: '#FEF9C3',
    secondaryColor: '#CA8A04',
    accentColor: '#7DD3FC',
    passiveId: 'venice_chandelier_awaken25',
    passiveTitle: 'Ánh Sáng Phục Hưng',
    passiveDescription:
      'Đặt Sảnh chính & Vỉa hè Ô 3–4 (tối đa 1): khuếch đại +25% mọi nhánh Món Tinh Luyện (Hỏa Tốc -25%, Sung Túc +25% đĩa, Mỹ Vị +18,75% giá & +25% Tip) và +1% tốc chạy NV mỗi 5 món Tinh Luyện (tối đa +15%).',
    description: 'Tháp đèn chùm pha lê Murano 3 tầng tỏa ánh vàng ấm rực rỡ đậm chất dạ hội Ý.',
  },
];

export const GACHA_VENICE_RECIPES: readonly RecipeDef[] = [
  {
    id: 'gacha_venice_dish',
    name: 'Risotto Truffle Trắng & Tôm Scampi',
    cuisine: 'western',
    unlockLevel: 1,
    gachaRarity: 'gold',
    isLegendary: true,
    exclusivePassive: 'venice_risotto_royal20',
    exclusivePassiveDesc:
      'Mỗi đĩa bán cộng +1 dấu ấn lên Quầy; đủ 20 đĩa biến Quầy thành Quầy Hoàng Gia trong 2 phút: mọi món từ quầy hưởng Mỹ Vị (+15% giá & +20% Tip; món đã Mỹ Vị cộng thêm +5% giá & +5% Tip).',
    cookTimeSec: 750,
    ingredientCost: 680,
    basePricePerPlate: 152,
    baseServings: 36,
    expReward: 325,
    description: 'Cơm kem Ý bào nấm Truffle trắng Alba kèm tôm Scampi áp chảo bơ tỏi đẳng cấp Venice.',
    visual: {
      vessel: 'golden_banquet',
      baseColor: '#FEF3C7',
      secondaryColor: '#F59E0B',
      sauceColor: '#EA580C',
      mainStyle: 'imperial_feast',
      garnishes: ['gold_leaf', 'herbs_lime'],
      steamLevel: 3,
      isLegendaryGlow: true,
    },
  },
];

export const GACHA_VENICE_STAFF: readonly StaffMember[] = [
  {
    id: 'gacha_venice_staff',
    name: 'Nhạc Công Phục Vụ Lorenzo Venice',
    role: 'waiter',
    stamina: 100,
    isResting: false,
    unlockLevel: 1,
    hireCostCoins: 0,
    salaryPerCycle: 115,
    speedMultiplier: 1.48,
    staminaDrainFactor: 0.56,
    workEfficiency: 1.6,
    gachaRarity: 'gold',
    exclusiveSkillId: 'lorenzo_table_serenade',
    exclusiveSkillName: 'Khúc Nhạc Toàn Bàn & Tiếng Đàn Giữ Chân',
    exclusiveSkillDesc:
      'Gom và bưng đơn cho toàn bộ khách chờ trong cùng 1 bàn (tối đa 6 chỗ) chỉ trong 1 chuyến; đi ngang bán kính 3 ô đóng băng tụt hài lòng cho khách chờ suốt 10 giây.',
    hired: false,
    bio: 'Nghệ sĩ dạ hội Venice đeo mặt nạ đỏ viền vàng, vừa dạo đàn vừa bưng trọn mâm đại tiệc.',
    appearance: {
      skinColor: '#FFE5CC',
      hairStyle: 'short',
      hairColor: '#3B2314',
      outfitColor: '#991B1B',
      accentColor: '#FACC15',
    },
  },
];
