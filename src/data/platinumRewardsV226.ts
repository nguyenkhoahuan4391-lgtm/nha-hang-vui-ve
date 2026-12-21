import type { FurnitureCatalogItem, OrbitalAuraPresetId } from '../types/game';

// ============================================================================
// 6 PHẦN THƯỞNG BẠCH KIM (UNSELLABLE: TRUE) & 6 PRESET HÀO QUANG "HÀNG RONG HD"
// Mở khóa độc quyền từ Tab "Thử thách Danh vọng" — Vẽ 100% Canvas 2D thuần
// ============================================================================

export interface OrbitalAuraPresetMeta {
  id: OrbitalAuraPresetId;
  name: string;
  subtitle: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  linkedRewardId: string;
  linkedAchievementId: string;
}

export const ORBITAL_AURA_PRESET_LIST: readonly OrbitalAuraPresetMeta[] = [
  {
    id: 'platinum_stars',
    name: 'Bạch Kim Tinh Tú',
    subtitle: 'Trắng ánh bạc + xanh băng nhạt, sao 4 cánh mảnh xoay quỹ đạo.',
    primaryHex: '#F8FAFC',
    secondaryHex: '#BAE6FD',
    accentHex: '#38BDF8',
    linkedRewardId: 'plat_fame_star_pedestal',
    linkedAchievementId: 'fame_04',
  },
  {
    id: 'sakura_moon',
    name: 'Anh Đào Dạ Nguyệt',
    subtitle: 'Hồng phấn trong suốt + vàng champagne, cánh hoa bo cong bay xoắn ốc.',
    primaryHex: '#FBCFE8',
    secondaryHex: '#FDE68A',
    accentHex: '#F472B6',
    linkedRewardId: 'plat_fame_sakura_arch',
    linkedAchievementId: 'fame_07',
  },
  {
    id: 'jade_celestial',
    name: 'Ngọc Bích Thiên Thanh',
    subtitle: 'Xanh ngọc lục bảo + trắng ngọc trai, dải lụa sáng và tinh thể nhỏ.',
    primaryHex: '#34D399',
    secondaryHex: '#F8FAFC',
    accentHex: '#059669',
    linkedRewardId: 'plat_fame_jade_fountain',
    linkedAchievementId: 'fame_11',
  },
  {
    id: 'imperial_gold',
    name: 'Hoàng Kim Đế Vương',
    subtitle: 'Vàng ánh kim ấm + bụi sáng li ti bay ngược lên trên đầy khí chất.',
    primaryHex: '#FBBF24',
    secondaryHex: '#FEF3C7',
    accentHex: '#D97706',
    linkedRewardId: 'plat_fame_imperial_table',
    linkedAchievementId: 'fame_14',
  },
  {
    id: 'ice_crystal_wings',
    name: 'Cánh Pha Lê Băng',
    subtitle: 'Đôi cánh pha lê trong suốt đập nhẹ sau lưng + tia sáng mảnh tinh tế.',
    primaryHex: '#E0F2FE',
    secondaryHex: '#7DD3FC',
    accentHex: '#0284C7',
    linkedRewardId: 'plat_fame_crystal_vitrine',
    linkedAchievementId: 'fame_17',
  },
  {
    id: 'phoenix_ember',
    name: 'Phượng Hoàng Lửa Nhẹ',
    subtitle: 'Cam hổ phách + đỏ rượu vang dịu, tàn sáng mảnh uốn lượn sang trọng.',
    primaryHex: '#FB923C',
    secondaryHex: '#BE123C',
    accentHex: '#FDE68A',
    linkedRewardId: 'plat_fame_phoenix_hearth',
    linkedAchievementId: 'fame_20',
  },
] as const;

export const ORBITAL_AURA_PRESET_MAP: ReadonlyMap<OrbitalAuraPresetId, OrbitalAuraPresetMeta> = new Map(
  ORBITAL_AURA_PRESET_LIST.map((p) => [p.id, p])
);

export const PLATINUM_FAME_FURNITURE: readonly FurnitureCatalogItem[] = [
  {
    id: 'plat_fame_star_pedestal',
    name: 'Đài Tinh Tú Bạch Kim',
    category: 'decor',
    theme: 'classic_euro',
    isAchievementExclusive: true,
    unsellable: true,
    linkedAuraPresetId: 'platinum_stars',
    priceCoins: 0,
    unlockLevel: 1,
    luxury: 95,
    width: 1,
    depth: 1,
    visualVariant: 'plat_fame_star_pedestal',
    primaryColor: '#F1F5F9',
    secondaryColor: '#94A3B8',
    accentColor: '#38BDF8',
    passiveId: 'fame_star_pedestal',
    passiveTitle: 'Tinh Tú Danh Vọng',
    passiveDescription:
      'Tỏa hào quang Bạch Kim Tinh Tú trên sàn quán, cộng +95 Độ sang trọng và mở khóa Hào Quang bay "Bạch Kim Tinh Tú" cho Chủ quán & Nhân viên.',
    description: 'Đài thiên văn thu nhỏ chạm bạc ánh băng — Quà Bạch Kim mốc 20 Nhân Sự.',
  },
  {
    id: 'plat_fame_sakura_arch',
    name: 'Cổng Nguyệt Anh Đào Bạch Kim',
    category: 'decor',
    theme: 'sakura',
    isAchievementExclusive: true,
    unsellable: true,
    linkedAuraPresetId: 'sakura_moon',
    priceCoins: 0,
    unlockLevel: 1,
    luxury: 105,
    width: 1,
    depth: 1,
    visualVariant: 'plat_fame_sakura_arch',
    primaryColor: '#FCE7F3',
    secondaryColor: '#F9A8D4',
    accentColor: '#F59E0B',
    passiveId: 'fame_sakura_arch',
    passiveTitle: 'Nguyệt Hoa Chào Khách',
    passiveDescription:
      'Cổng vòm cánh anh đào viền vàng champagne, tỏa hào quang Anh Đào Dạ Nguyệt (+105 Sang trọng) và mở khóa Hào Quang bay "Anh Đào Dạ Nguyệt".',
    description: 'Cổng vòm hoa anh đào bạch kim khảm trăng vàng — Quà Bạch Kim mốc 46×46.',
  },
  {
    id: 'plat_fame_jade_fountain',
    name: 'Đài Phun Ngọc Bích Thiên Thanh',
    category: 'decor',
    theme: 'royal_china',
    isAchievementExclusive: true,
    unsellable: true,
    linkedAuraPresetId: 'jade_celestial',
    priceCoins: 0,
    unlockLevel: 1,
    luxury: 115,
    width: 1,
    depth: 1,
    visualVariant: 'plat_fame_jade_fountain',
    primaryColor: '#D1FAE5',
    secondaryColor: '#059669',
    accentColor: '#F8FAFC',
    passiveId: 'fame_jade_fountain',
    passiveTitle: 'Ngọc Tuyền Thanh Khiết',
    passiveDescription:
      'Đài phun ngọc bích tầng kép chạm viền ngọc trai (+115 Sang trọng) và mở khóa Hào Quang bay "Ngọc Bích Thiên Thanh".',
    description: 'Tuyệt tác đài phun nước ngọc bích nguyên khối — Quà Bạch Kim mốc 25 Triệu Xu.',
  },
  {
    id: 'plat_fame_imperial_table',
    name: 'Bàn Ngự Thiện Hoàng Kim Bạch Kim',
    category: 'table',
    theme: 'royal_china',
    isAchievementExclusive: true,
    unsellable: true,
    linkedAuraPresetId: 'imperial_gold',
    priceCoins: 0,
    unlockLevel: 1,
    luxury: 125,
    width: 2,
    depth: 1,
    maxSeats: 6,
    visualVariant: 'plat_fame_imperial_table',
    primaryColor: '#FFFBEB',
    secondaryColor: '#B45309',
    accentColor: '#FBBF24',
    passiveId: 'fame_imperial_table',
    passiveTitle: 'Ngự Thiện Đế Vương',
    passiveDescription:
      'Bàn đại tiệc 6 chỗ phủ khăn lụa kem viền vàng ròng (+125 Sang trọng) và mở khóa Hào Quang bay "Hoàng Kim Đế Vương".',
    description: 'Bàn ngự thiện 6 chỗ chạm rồng vàng bạch kim — Quà Bạch Kim mốc 50.000 Đĩa.',
  },
  {
    id: 'plat_fame_crystal_vitrine',
    name: 'Tủ Pha Lê Cánh Băng Bạch Kim',
    category: 'counter',
    theme: 'classic_euro',
    isAchievementExclusive: true,
    unsellable: true,
    linkedAuraPresetId: 'ice_crystal_wings',
    priceCoins: 0,
    unlockLevel: 1,
    luxury: 130,
    width: 1,
    depth: 1,
    counterCapacity: 82,
    visualVariant: 'plat_fame_crystal_vitrine',
    primaryColor: '#E0F2FE',
    secondaryColor: '#0369A1',
    accentColor: '#7DD3FC',
    passiveId: 'fame_crystal_vitrine',
    passiveTitle: 'Tủ Băng Trường Tồn',
    passiveDescription:
      'Quầy line pha lê sức chứa tối thượng 82 đĩa (+130 Sang trọng) và mở khóa Hào Quang bay "Cánh Pha Lê Băng".',
    description: 'Tủ pha lê băng khảm khung bạch kim chứa 82 đĩa — Quà Bạch Kim mốc 100 Combo 4 Món.',
  },
  {
    id: 'plat_fame_phoenix_hearth',
    name: 'Lò Phượng Hoàng Bạch Kim Tối Thượng',
    category: 'stove',
    theme: 'festive',
    isAchievementExclusive: true,
    unsellable: true,
    linkedAuraPresetId: 'phoenix_ember',
    priceCoins: 0,
    unlockLevel: 1,
    luxury: 140,
    width: 1,
    depth: 1,
    cookSpeedBonus: 0.45,
    visualVariant: 'plat_fame_phoenix_hearth',
    primaryColor: '#7F1D1D',
    secondaryColor: '#450A0A',
    accentColor: '#FB923C',
    passiveId: 'fame_phoenix_hearth',
    passiveTitle: 'Phượng Hỏa Huyền Thoại',
    passiveDescription:
      'Bếp cao cấp đặt trong Nhà bếp: tốc độ nấu +45%, tỏa hào quang Phượng Hoàng Lửa Nhẹ (+140 Sang trọng) và mở khóa Hào Quang bay "Phượng Hoàng Lửa Nhẹ".',
    description: 'Lò bếp danh vọng tối thượng chạm cánh phượng hổ phách — Quà Bạch Kim mốc Huyền Thoại.',
  },
] as const;

export const PLATINUM_FAME_ITEM_MAP: ReadonlyMap<string, FurnitureCatalogItem> = new Map(
  PLATINUM_FAME_FURNITURE.map((f) => [f.id, f])
);
