import type { FurnitureCatalogItem, RecipeDef, StaffMember } from '../types/game';
import { GACHA_V22_FURNITURE, GACHA_V22_RECIPES, GACHA_V22_STAFF } from './gachaExclusivesV22';
import { GACHA_V222A_FURNITURE, GACHA_V222A_RECIPES, GACHA_V222A_STAFF } from './gachaExclusivesV222A';
import { GACHA_V222B_FURNITURE, GACHA_V222B_RECIPES, GACHA_V222B_STAFF } from './gachaExclusivesV222B';
import { GACHA_V224A_FURNITURE, GACHA_V224A_RECIPES, GACHA_V224A_STAFF } from './gachaExclusivesV224A';
import { GACHA_V224B_FURNITURE, GACHA_V224B_RECIPES, GACHA_V224B_STAFF } from './gachaExclusivesV224B';
import { GACHA_V225_FURNITURE, GACHA_V225_RECIPES, GACHA_V225_STAFF } from './gachaExclusivesV225';
import { GACHA_VENICE_FURNITURE, GACHA_VENICE_RECIPES, GACHA_VENICE_STAFF } from './gachaExclusivesVenice';

// ============================================================================
// 72 VẬT PHẨM ĐỘC QUYỀN TỪ 18 HÒM KHO BÁU CS2 (KHÔNG BÁN Ở SHOP THƯỜNG)
// 36 Nội thất (Tím/Đỏ/Vàng/Xanh Lam) + 18 Món Ăn Độc Quyền + 18 Nhân Viên Huyền Thoại
// ============================================================================

const CORE_GACHA_FURNITURE: readonly FurnitureCatalogItem[] = [
  // ---- HÒM PHỐ QUEN (KHUNG TÍM) ----
  {
    id: 'gacha_p1_arch', name: 'Cổng Vòm Đèn Lồng Phố Cổ', category: 'decor', theme: 'vietnam',
    gachaRarity: 'purple', priceCoins: 1800, unlockLevel: 1, luxury: 28, width: 1, depth: 1,
    visualVariant: 'gacha_arch_lantern', primaryColor: '#9333EA', secondaryColor: '#6B21A8', accentColor: '#FDE047',
    passiveId: 'combo_boost_25', passiveTitle: 'Hương Thơm Quán Xưa',
    passiveDescription: 'Tăng +25% tỷ lệ thực khách gọi combo 3–4 món.',
    description: 'Mái ngói cong cổ kính treo dây đèn lồng ánh tím lung linh.',
  },
  {
    id: 'gacha_p1_table', name: 'Bàn Gạch Bông Khảm Xà Cừ', category: 'table', theme: 'vietnam',
    gachaRarity: 'purple', priceCoins: 1600, unlockLevel: 1, luxury: 24, width: 1, depth: 1, maxSeats: 4,
    visualVariant: 'gacha_table_mosaic', primaryColor: '#7E22CE', secondaryColor: '#4C1D95', accentColor: '#E9D5FF',
    passiveId: 'fast_eat_25', passiveTitle: 'Ăn Nhanh Quen Miệng',
    passiveDescription: 'Giảm -25% thời gian ăn cho khách ngồi tại bàn này.',
    description: 'Mặt bàn gạch bông xưa khảm xà cừ viền ánh tím sang trọng.',
  },

  // ---- HÒM VƯỜN XANH (KHUNG TÍM) ----
  {
    id: 'gacha_p2_trellis', name: 'Giàn Hoa Giấy Tím Vỉa Hè', category: 'decor', theme: 'vietnam',
    gachaRarity: 'purple', priceCoins: 2200, unlockLevel: 1, luxury: 30, width: 1, depth: 1,
    visualVariant: 'gacha_trellis_bougainvillea', primaryColor: '#A855F7', secondaryColor: '#581C87', accentColor: '#4ADE80',
    passiveId: 'stamina_shield_50', passiveTitle: 'Bóng Mát Bền Sức',
    passiveDescription: 'Giảm hao thể lực thao tác, tăng +50% thời gian làm việc liên tục của nhân viên.',
    description: 'Vòm giàn hoa giấy tím lãng mạn tỏa bóng mát rượi trước quán.',
  },
  {
    id: 'gacha_p2_table', name: 'Bàn Mây Đan Dù Vải Sân Vườn', category: 'table', theme: 'tropical_sea',
    gachaRarity: 'purple', priceCoins: 2000, unlockLevel: 1, luxury: 26, width: 1, depth: 1, maxSeats: 4,
    visualVariant: 'gacha_table_parasol', primaryColor: '#9333EA', secondaryColor: '#7C3AED', accentColor: '#F5F3FF',
    passiveId: 'auto_clean_60', passiveTitle: 'Bàn Sạch Tự Động',
    passiveDescription: '60% khách ăn xong tại bàn này tự thu gọn sạch đĩa ngay lập tức.',
    description: 'Bàn mây đan có dù vải tím che nắng tuyệt đẹp đặt trong nhà hoặc vỉa hè.',
  },

  // ---- HÒM Á ĐÔNG (KHUNG ĐỎ) ----
  {
    id: 'gacha_r1_koi', name: 'Hòn Non Bộ Cá Koi Mini', category: 'decor', theme: 'royal_china',
    gachaRarity: 'red', priceCoins: 4800, unlockLevel: 1, luxury: 42, width: 1, depth: 1,
    visualVariant: 'gacha_koi_rockery', primaryColor: '#DC2626', secondaryColor: '#7F1D1D', accentColor: '#38BDF8',
    passiveId: 'koi_tenth_bonus', passiveTitle: 'Lộc Cá Chép',
    passiveDescription: 'Cứ mỗi 10 khách ăn xong rời quán tự nổ Bao Lì Xì thưởng +150% hóa đơn khách thứ 10.',
    description: 'Tiểu cảnh hồ nước trong xanh có đàn cá Koi đỏ bơi lội mang tài lộc.',
  },
  {
    id: 'gacha_r1_stove', name: 'Bếp Lò Rồng Đỏ Thượng Hạng', category: 'stove', theme: 'royal_china',
    gachaRarity: 'red', priceCoins: 5200, unlockLevel: 1, luxury: 44, width: 1, depth: 1, cookSpeedBonus: 0.4,
    visualVariant: 'gacha_stove_dragon', primaryColor: '#DC2626', secondaryColor: '#991B1B', accentColor: '#FACC15',
    passiveId: 'dragon_stove_40', passiveTitle: 'Long Hỏa Cấp Tốc',
    passiveDescription: 'Giảm 40% thời gian nấu + hoàn lại ngay 25% tiền vốn nguyên liệu mỗi lần bật bếp.',
    description: 'Lò bếp sơn son chạm đầu rồng đỏ hừng hực ngọn lửa thần tốc.',
  },

  // ---- HÒM ĐẠI DƯƠNG (KHUNG ĐỎ) ----
  {
    id: 'gacha_r2_counter', name: 'Quầy Hải Sản Kính San Hô', category: 'counter', theme: 'tropical_sea',
    gachaRarity: 'red', priceCoins: 6200, unlockLevel: 1, luxury: 46, width: 1, depth: 1, counterCapacity: 72,
    visualVariant: 'gacha_counter_coral', primaryColor: '#E11D48', secondaryColor: '#0E7490', accentColor: '#67E8F9',
    passiveId: 'coral_counter_20', passiveTitle: 'Tươi Ngon Hảo Hạng',
    passiveDescription: 'Sức chứa 72 đĩa + mọi món đặt trong quầy này tăng +20% giá bán/đĩa.',
    description: 'Tủ kính 2 tầng ánh xanh ngọc viền san hô đỏ giữ trọn vị tươi ngon.',
  },
  {
    id: 'gacha_r2_table', name: 'Bàn Pha Lê Vỏ Sò Đại Dương', category: 'table', theme: 'tropical_sea',
    gachaRarity: 'red', priceCoins: 5800, unlockLevel: 1, luxury: 45, width: 2, depth: 1, maxSeats: 6,
    visualVariant: 'gacha_table_crystal', primaryColor: '#0284C7', secondaryColor: '#BE123C', accentColor: '#E0F2FE',
    passiveId: 'ocean_table_x2exp', passiveTitle: 'Sóng Ngọc Tăng Cấp',
    passiveDescription: 'Mọi hóa đơn tại bàn này x2 EXP lên cấp quán và tiến độ Sao món ăn.',
    description: 'Bàn đại tiệc mặt pha lê xanh ánh ngọc trai viền san hô đỏ sức chứa 6 khách.',
  },

  // ---- HÒM HOÀNG KIM (KHUNG VÀNG) ----
  {
    id: 'gacha_g1_fountain', name: 'Đài Phun Nước Sư Tử Vàng', category: 'decor', theme: 'classic_euro',
    gachaRarity: 'gold', priceCoins: 12000, unlockLevel: 1, luxury: 68, width: 1, depth: 1,
    visualVariant: 'gacha_fountain_lion', primaryColor: '#FACC15', secondaryColor: '#B45309', accentColor: '#FEF9C3',
    passiveId: 'golden_fountain_hour', passiveTitle: 'Lễ Hội Hoàng Kim',
    passiveDescription: 'Tối đa 1 đài kích hoạt: mỗi 3 phút mở game tự bật 30s Giờ Vàng (x2 khách, +20% tốc NV, +20% Xu & +30% EXP).',
    description: 'Tượng sư tử hoàng kim phun dòng nước pha lê lấp lánh đẳng cấp vương giả.',
  },
  {
    id: 'gacha_g1_table', name: 'Bàn Yến Tiệc Hoàng Gia 24K', category: 'table', theme: 'classic_euro',
    gachaRarity: 'gold', priceCoins: 11500, unlockLevel: 1, luxury: 64, width: 2, depth: 1, maxSeats: 6,
    visualVariant: 'gacha_table_imperial', primaryColor: '#F59E0B', secondaryColor: '#991B1B', accentColor: '#FEF08A',
    passiveId: 'royal_table_payroll', passiveTitle: 'Quỹ Bảo Trợ Hoàng Gia',
    passiveDescription: 'Mỗi bàn giảm -15% tổng quỹ lương định kỳ (tối đa -45%) + khách ngồi bàn thưởng +30% Xu.',
    description: 'Bàn đại yến phủ nhung đỏ viền chỉ vàng 24K sức chứa 6 thực khách thượng lưu.',
  },
];

export const GACHA_EXCLUSIVE_FURNITURE: readonly FurnitureCatalogItem[] = [
  ...CORE_GACHA_FURNITURE,
  ...GACHA_V22_FURNITURE,
  ...GACHA_V222A_FURNITURE,
  ...GACHA_V222B_FURNITURE,
  ...GACHA_VENICE_FURNITURE,
  ...GACHA_V224A_FURNITURE,
  ...GACHA_V224B_FURNITURE,
  ...GACHA_V225_FURNITURE,
];

const CORE_GACHA_RECIPES: readonly RecipeDef[] = [
  {
    id: 'gacha_p1_dish', name: 'Phở Bò Tái Lăn Đá Nóng', cuisine: 'vietnamese', unlockLevel: 1,
    gachaRarity: 'purple', exclusivePassive: 'pho_hot_stone',
    exclusivePassiveDesc: 'Mỗi mẻ +40% số đĩa, giá bán vượt trần Shop & lên Sao nhanh x1,5.',
    cookTimeSec: 360, ingredientCost: 164, basePricePerPlate: 38, baseServings: 33, expReward: 78,
    description: 'Bát đá nóng sôi sùng sục giữ trọn hương thơm bò tái lăn và nước dùng xương ống.',
    visual: { vessel: 'clay_pot', baseColor: '#7C2D12', secondaryColor: '#F59E0B', sauceColor: '#A855F7', mainStyle: 'noodle_soup', garnishes: ['scallions', 'chili_slices', 'herbs_lime'], steamLevel: 3, isLegendaryGlow: true },
  },
  {
    id: 'gacha_p2_dish', name: 'Lẩu Gà Lá É Nồi Đất Cổ', cuisine: 'vietnamese', unlockLevel: 1,
    gachaRarity: 'purple', exclusivePassive: 'chicken_hotpot_50cost',
    exclusivePassiveDesc: 'Tiết kiệm 50% tiền vốn nguyên liệu khi đặt nấu, giá bán vượt trần Shop.',
    cookTimeSec: 420, ingredientCost: 194, basePricePerPlate: 42, baseServings: 30, expReward: 84,
    description: 'Nồi lẩu gà ta nấu lá é the mát chuẩn vị Đà Lạt thơm lừng cả góc phố.',
    visual: { vessel: 'hotpot_twin', baseColor: '#16A34A', secondaryColor: '#FDE047', sauceColor: '#D97706', mainStyle: 'curry_stew', garnishes: ['herbs_lime', 'chili_slices'], steamLevel: 3, isLegendaryGlow: true },
  },
  {
    id: 'gacha_r1_dish', name: 'Vịt Quay Bắc Kinh Da Giòn Ngũ Vị', cuisine: 'chinese', unlockLevel: 1,
    gachaRarity: 'red', exclusivePassive: 'peking_duck_plus1',
    exclusivePassiveDesc: 'Khi bày trên quầy, khách gọi món này tự gọi kèm thêm +1 món phụ khác (tối đa 4 món).',
    cookTimeSec: 540, ingredientCost: 327, basePricePerPlate: 64, baseServings: 33, expReward: 135,
    description: 'Vịt quay da nâu đỏ giòn tan óng mật ăn kèm bánh tráng cuốn và sốt tương ngọt.',
    visual: { vessel: 'golden_banquet', baseColor: '#991B1B', secondaryColor: '#EA580C', sauceColor: '#DC2626', mainStyle: 'whole_poultry', garnishes: ['scallions', 'gold_leaf'], steamLevel: 3, isLegendaryGlow: true },
  },
  {
    id: 'gacha_r2_dish', name: 'Tôm Hùm Alaska Đút Lò Phô Mai', cuisine: 'seafood_bbq', unlockLevel: 1,
    gachaRarity: 'red', exclusivePassive: 'alaska_lobster_feast',
    exclusivePassiveDesc: 'Mỹ vị đại dương thượng hạng: giá bán cao vượt trần Shop & thưởng thêm +25% EXP khi thực khách dùng món.',
    cookTimeSec: 600, ingredientCost: 416, basePricePerPlate: 78, baseServings: 33, expReward: 165,
    description: 'Tôm hùm Alaska nguyên con phủ phô mai bơ tỏi nướng vàng rực thơm nức mũi.',
    visual: { vessel: 'golden_banquet', baseColor: '#DC2626', secondaryColor: '#FACC15', sauceColor: '#FEF08A', mainStyle: 'seafood_crab', garnishes: ['herbs_lime', 'gold_leaf'], steamLevel: 3, isLegendaryGlow: true },
  },
  {
    id: 'gacha_g1_dish', name: 'Bào Ngư Vi Cá Dát Vàng Cung Đình', cuisine: 'drinks_legendary', unlockLevel: 1,
    gachaRarity: 'gold', isLegendary: true, exclusivePassive: 'abalone_gold_tip',
    exclusivePassiveDesc: 'Giá & EXP cao nhất toàn game; khi khách ăn món này, mọi bàn xung quanh thưởng thêm +10% Tip.',
    cookTimeSec: 720, ingredientCost: 624, basePricePerPlate: 138, baseServings: 35, expReward: 290,
    description: 'Tuyệt phẩm ngự thiện thượng hạng phủ vảy vàng 24K lấp lánh đỉnh cao ẩm thực.',
    visual: { vessel: 'golden_banquet', baseColor: '#D97706', secondaryColor: '#FACC15', sauceColor: '#FEF08A', mainStyle: 'imperial_feast', garnishes: ['gold_leaf', 'herbs_lime', 'scallions'], steamLevel: 3, isLegendaryGlow: true },
  },
];

export const GACHA_EXCLUSIVE_RECIPES: readonly RecipeDef[] = [
  ...CORE_GACHA_RECIPES,
  ...GACHA_V22_RECIPES,
  ...GACHA_V222A_RECIPES,
  ...GACHA_V222B_RECIPES,
  ...GACHA_VENICE_RECIPES,
  ...GACHA_V224A_RECIPES,
  ...GACHA_V224B_RECIPES,
  ...GACHA_V225_RECIPES,
];

const CORE_GACHA_STAFF: readonly StaffMember[] = [
  {
    id: 'gacha_p1_staff', name: 'Anh Tư Phố Cổ', role: 'waiter', stamina: 100, isResting: false,
    unlockLevel: 1, hireCostCoins: 0, salaryPerCycle: 45, speedMultiplier: 1.25, staminaDrainFactor: 0.78, workEfficiency: 1.3,
    gachaRarity: 'purple', exclusiveSkillId: 'dual_tray_carry', exclusiveSkillName: 'Mâm Đồng Chở Đầy',
    exclusiveSkillDesc: 'Bưng cùng lúc đơn cho 2 bàn trong 1 lượt di chuyển & giữ khách chờ luôn vui vẻ.',
    hired: false,
    bio: 'Nghệ nhân phục vụ phố cổ mặc áo bà ba viền tím, quàng khăn rằn cầm mâm đồng.',
    appearance: { skinColor: '#F6CCA2', hairStyle: 'short', hairColor: '#3B2314', outfitColor: '#7E22CE', accentColor: '#FDE047' },
  },
  {
    id: 'gacha_p2_staff', name: 'Cô Ba Vườn Xanh', role: 'janitor', stamina: 100, isResting: false,
    unlockLevel: 1, hireCostCoins: 0, salaryPerCycle: 50, speedMultiplier: 1.28, staminaDrainFactor: 0.74, workEfficiency: 1.35,
    gachaRarity: 'purple', exclusiveSkillId: 'radius_clean_tip', exclusiveSkillName: 'Cơn Gió Sạch Bong',
    exclusiveSkillDesc: 'Mỗi khi dọn 1 bàn bẩn quét sạch toàn bộ bàn bẩn trong bán kính 4 ô + nhặt thêm +15% tiền Tip.',
    hired: false,
    bio: 'Tạp vụ sân vườn đội nón cói, mặc tạp dề xanh viền hoa tím cực nhanh nhẹn.',
    appearance: { skinColor: '#FFE5CC', hairStyle: 'bun', hairColor: '#4A2E1B', outfitColor: '#16A34A', accentColor: '#C084FC' },
  },
  {
    id: 'gacha_r1_staff', name: 'Sư Phụ Hỏa Long', role: 'chef', stamina: 100, isResting: false,
    unlockLevel: 1, hireCostCoins: 0, salaryPerCycle: 70, speedMultiplier: 1.32, staminaDrainFactor: 0.68, workEfficiency: 1.4,
    gachaRarity: 'red', exclusiveSkillId: 'double_plate_fire', exclusiveSkillName: 'Song Hỏa Chiêu Tài',
    exclusiveSkillDesc: '25% nhân đôi số đĩa (x2) khi tự bưng ra quầy + Truyền Lửa giảm -20% thời gian nấu 1 bếp gần nhất.',
    hired: false,
    bio: 'Cao thủ võ bếp mặc võ phục đỏ đeo băng đô rồng, bước chân tỏa vầng lửa.',
    appearance: { skinColor: '#FAD5B0', hairStyle: 'spiky', hairColor: '#292524', outfitColor: '#DC2626', accentColor: '#FACC15' },
  },
  {
    id: 'gacha_r2_staff', name: 'Hải Vương Thủy Thủ', role: 'waiter', stamina: 100, isResting: false,
    unlockLevel: 1, hireCostCoins: 0, salaryPerCycle: 80, speedMultiplier: 1.44, staminaDrainFactor: 0.65, workEfficiency: 1.45,
    gachaRarity: 'red', exclusiveSkillId: 'wave_noble_summon', exclusiveSkillName: 'Lướt Sóng Triệu Hồi',
    exclusiveSkillDesc: 'Lướt sóng siêu tốc + định kỳ triệu hồi Khách Quý Tộc Đại Dương gọi 4 món đắt nhất (+25% EXP, giữ giá gốc).',
    hired: false,
    bio: 'Thuyền trưởng đồng phục trắng–đỏ viền vàng đội mũ hải quân lướt sóng phục vụ.',
    appearance: { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#4A2E1B', outfitColor: '#F8FAFC', accentColor: '#DC2626' },
  },
  {
    id: 'gacha_g1_staff', name: 'Vua Bếp Hoàng Kim', role: 'chef', stamina: 100, isResting: false,
    unlockLevel: 1, hireCostCoins: 0, salaryPerCycle: 110, speedMultiplier: 1.42, staminaDrainFactor: 0.58, workEfficiency: 1.55,
    gachaRarity: 'gold', exclusiveSkillId: 'imperial_gold_plate', exclusiveSkillName: 'Mỹ Vị Đế Vương',
    exclusiveSkillDesc: '50% nhân đôi số đĩa (x2) khi tự bưng ra quầy + Ấn Dát Vàng ✦ giúp đĩa bán ra tăng +35% Xu & +35% EXP.',
    hired: false,
    bio: 'Đệ nhất ngự trù khoác áo bếp trắng viền vàng 24K đội vương miện phát hào quang.',
    appearance: { skinColor: '#FFE5CC', hairStyle: 'short', hairColor: '#5C3A21', outfitColor: '#FFFDF8', accentColor: '#FACC15' },
  },
];

export const GACHA_EXCLUSIVE_STAFF: readonly StaffMember[] = [
  ...CORE_GACHA_STAFF,
  ...GACHA_V22_STAFF,
  ...GACHA_V222A_STAFF,
  ...GACHA_V222B_STAFF,
  ...GACHA_VENICE_STAFF,
  ...GACHA_V224A_STAFF,
  ...GACHA_V224B_STAFF,
  ...GACHA_V225_STAFF,
];

export const GACHA_EXCLUSIVE_STAFF_MAP: ReadonlyMap<string, StaffMember> = new Map(
  GACHA_EXCLUSIVE_STAFF.map((s) => [s.id, s])
);
