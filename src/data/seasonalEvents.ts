import type { FurnitureCatalogItem, SeasonDef, SeasonId } from '../types/game';

// ============================================================================
// 7 MÙA LỄ HỘI TỰ ĐỘNG (DƯƠNG LỊCH + BẢNG ÂM LỊCH 2025–2035) & 14 ĐỒ TRANG TRÍ MÙA
// ============================================================================

export interface DateSpanMMDD {
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

// Bảng quy đổi ngày Dương lịch chính xác cho 23 Tháng Chạp -> Mùng 10 Tết Nguyên Đán (2025–2035)
export const LUNAR_TET_WINDOWS: Readonly<Record<number, DateSpanMMDD>> = {
  2025: { startMonth: 1, startDay: 22, endMonth: 2, endDay: 7 },
  2026: { startMonth: 2, startDay: 10, endMonth: 2, endDay: 26 },
  2027: { startMonth: 1, startDay: 30, endMonth: 2, endDay: 15 },
  2028: { startMonth: 1, startDay: 19, endMonth: 2, endDay: 4 },
  2029: { startMonth: 2, startDay: 6, endMonth: 2, endDay: 22 },
  2030: { startMonth: 1, startDay: 26, endMonth: 2, endDay: 11 },
  2031: { startMonth: 1, startDay: 16, endMonth: 2, endDay: 1 },
  2032: { startMonth: 2, startDay: 4, endMonth: 2, endDay: 20 },
  2033: { startMonth: 1, startDay: 23, endMonth: 2, endDay: 9 },
  2034: { startMonth: 2, startDay: 11, endMonth: 2, endDay: 28 },
  2035: { startMonth: 2, startDay: 1, endMonth: 2, endDay: 17 },
};

// Bảng quy đổi ngày Dương lịch chính xác cho 01/08 -> 17/08 Âm lịch (Trung Thu 2025–2035)
export const LUNAR_MID_AUTUMN_WINDOWS: Readonly<Record<number, DateSpanMMDD>> = {
  2025: { startMonth: 9, startDay: 22, endMonth: 10, endDay: 8 },
  2026: { startMonth: 9, startDay: 11, endMonth: 9, endDay: 27 },
  2027: { startMonth: 9, startDay: 1, endMonth: 9, endDay: 17 },
  2028: { startMonth: 9, startDay: 19, endMonth: 10, endDay: 5 },
  2029: { startMonth: 9, startDay: 8, endMonth: 9, endDay: 24 },
  2030: { startMonth: 8, startDay: 28, endMonth: 9, endDay: 13 },
  2031: { startMonth: 9, startDay: 16, endMonth: 10, endDay: 2 },
  2032: { startMonth: 9, startDay: 5, endMonth: 9, endDay: 21 },
  2033: { startMonth: 8, startDay: 25, endMonth: 9, endDay: 10 },
  2034: { startMonth: 9, startDay: 13, endMonth: 9, endDay: 29 },
  2035: { startMonth: 9, startDay: 2, endMonth: 9, endDay: 18 },
};

export const SEASON_LIST: readonly SeasonDef[] = [
  {
    id: 'christmas',
    name: 'Giáng Sinh (Noel)',
    shortName: 'Noel',
    emoji: '🎄',
    dateRangeLabel: '01/12 – 26/12',
    bannerBg: 'from-[#B91C1C] to-[#15803D]',
    bannerBorder: '#FDE047',
    accentColor: '#DC2626',
    overlayTint: 'rgba(186, 230, 253, 0.14)',
    skyTop: '#CFE8F7',
    skyMid: '#9BC7B8',
    skyBottom: '#74A389',
    particleKind: 'snow',
    description: 'Tuyết trắng rơi êm, dây đèn lấp lánh, giai điệu Noel ấm cúng & tiệc Gà tây quay.',
    signatureRecipeIds: ['sea_xmas_01', 'sea_xmas_02', 'sea_xmas_03'],
    decorItemIds: ['sdec_xmas_tree', 'sdec_xmas_snowman'],
  },
  {
    id: 'new_year',
    name: 'Tết Tây (Năm Mới)',
    shortName: 'Năm Mới',
    emoji: '🎆',
    dateRangeLabel: '27/12 – 05/01',
    bannerBg: 'from-[#1D4ED8] to-[#D97706]',
    bannerBorder: '#FEF08A',
    accentColor: '#2563EB',
    overlayTint: 'rgba(254, 240, 138, 0.12)',
    skyTop: '#DDE9FF',
    skyMid: '#A9C4E4',
    skyBottom: '#7CA38E',
    particleKind: 'firework',
    description: 'Pháo hoa rực sáng đón giao thừa dương lịch, bánh kem đếm ngược & cocktail lễ hội.',
    signatureRecipeIds: ['sea_ny_01', 'sea_ny_02', 'sea_ny_03'],
    decorItemIds: ['sdec_ny_clock', 'sdec_ny_firework'],
  },
  {
    id: 'tet',
    name: 'Tết Nguyên Đán',
    shortName: 'Tết Cổ Truyền',
    emoji: '🧧',
    dateRangeLabel: '23 Tháng Chạp – Mùng 10 Âm lịch',
    isLunar: true,
    bannerBg: 'from-[#DC2626] to-[#EA580C]',
    bannerBorder: '#FACC15',
    accentColor: '#E11D48',
    overlayTint: 'rgba(253, 224, 71, 0.14)',
    skyTop: '#FFE9B5',
    skyMid: '#D9DF8A',
    skyBottom: '#98BE61',
    particleKind: 'blossom',
    description: 'Mai vàng đào thắm, câu đối đỏ rực rỡ, nhạc xuân quê hương & mâm cỗ Bánh chưng.',
    signatureRecipeIds: ['sea_tet_01', 'sea_tet_02', 'sea_tet_03'],
    decorItemIds: ['sdec_tet_blossom', 'sdec_tet_couplet'],
  },
  {
    id: 'valentine',
    name: 'Lễ Tình Nhân Valentine',
    shortName: 'Valentine',
    emoji: '💝',
    dateRangeLabel: '10/02 – 16/02',
    bannerBg: 'from-[#DB2777] to-[#E11D48]',
    bannerBorder: '#FBCFE8',
    accentColor: '#EC4899',
    overlayTint: 'rgba(251, 207, 232, 0.16)',
    skyTop: '#FCE1EE',
    skyMid: '#D9C7BE',
    skyBottom: '#9EC07C',
    particleKind: 'petal',
    description: 'Cánh hoa hồng bay lãng mạn, giai điệu Waltz ngọt ngào cùng Socola trái tim.',
    signatureRecipeIds: ['sea_val_01', 'sea_val_02', 'sea_val_03'],
    decorItemIds: ['sdec_val_arch', 'sdec_val_candle'],
  },
  {
    id: 'reunification',
    name: 'Đại lễ 30/4 – 1/5',
    shortName: 'Đại lễ 30/4',
    emoji: '🇻🇳',
    dateRangeLabel: '25/04 – 04/05',
    bannerBg: 'from-[#DC2626] to-[#B91C1C]',
    bannerBorder: '#FACC15',
    accentColor: '#DC2626',
    overlayTint: 'rgba(254, 243, 199, 0.14)',
    skyTop: '#FFF0C2',
    skyMid: '#B9DC86',
    skyBottom: '#86B858',
    particleKind: 'star_flag',
    description: 'Rợp bóng cờ đỏ sao vàng, băng rôn kỷ niệm thống nhất đất nước & đặc sản ba miền.',
    signatureRecipeIds: ['sea_304_01', 'sea_304_02', 'sea_304_03'],
    decorItemIds: ['sdec_304_flag', 'sdec_304_lotus'],
  },
  {
    id: 'mid_autumn',
    name: 'Tết Trung Thu',
    shortName: 'Trung Thu',
    emoji: '🏮',
    dateRangeLabel: '01/08 – 17/08 Âm lịch',
    isLunar: true,
    bannerBg: 'from-[#D97706] to-[#B45309]',
    bannerBorder: '#FEF08A',
    accentColor: '#F59E0B',
    overlayTint: 'rgba(253, 230, 138, 0.16)',
    skyTop: '#FDE8B3',
    skyMid: '#C7CA88',
    skyBottom: '#8BA863',
    particleKind: 'lantern',
    description: 'Đèn ông sao rước cỗ trăng rằm, sáo trúc êm đềm cùng Bánh trung thu & Trà sen.',
    signatureRecipeIds: ['sea_ma_01', 'sea_ma_02', 'sea_ma_03'],
    decorItemIds: ['sdec_ma_lantern', 'sdec_ma_moon'],
  },
  {
    id: 'halloween',
    name: 'Lễ Hội Halloween',
    shortName: 'Halloween',
    emoji: '🎃',
    dateRangeLabel: '20/10 – 02/11',
    bannerBg: 'from-[#6D28D9] to-[#EA580C]',
    bannerBorder: '#FB923C',
    accentColor: '#7C3AED',
    overlayTint: 'rgba(139, 92, 246, 0.15)',
    skyTop: '#D8C7EE',
    skyMid: '#A6A49B',
    skyBottom: '#78965E',
    particleKind: 'bat',
    description: 'Bí ngô phát sáng, mạng nhện tinh nghịch, nhạc huyền bí & Súp bí đỏ kem tươi.',
    signatureRecipeIds: ['sea_hal_01', 'sea_hal_02', 'sea_hal_03'],
    decorItemIds: ['sdec_hal_pumpkin', 'sdec_hal_lamp'],
  },
];

export const SEASON_MAP: ReadonlyMap<SeasonId, SeasonDef> = new Map(
  SEASON_LIST.map((s) => [s.id, s])
);

// 14 Đồ trang trí bán theo mùa trong Shop (mua xong giữ vĩnh viễn; hết mùa khóa mua mới)
export const SEASONAL_DECOR_ITEMS: readonly FurnitureCatalogItem[] = [
  { id: 'sdec_xmas_tree', name: 'Cây Thông Noel Rực Rỡ (Mùa)', category: 'decor', theme: 'festive', seasonId: 'christmas', priceCoins: 950, unlockLevel: 1, luxury: 18, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#15803D', secondaryColor: '#14532D', accentColor: '#FACC15', description: 'Cây thông Noel độc bản mùa Giáng Sinh, giữ dùng vĩnh viễn sau khi mua.' },
  { id: 'sdec_xmas_snowman', name: 'Người Tuyết Quàng Khăn Đỏ (Mùa)', category: 'decor', theme: 'festive', seasonId: 'christmas', priceCoins: 780, unlockLevel: 1, luxury: 15, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#FFFFFF', secondaryColor: '#E2E8F0', accentColor: '#DC2626', description: 'Người tuyết đáng yêu đặt trong quán hoặc ngoài vỉa hè mùa Noel.' },

  { id: 'sdec_ny_clock', name: 'Cột Đồng Hồ Đếm Ngược (Mùa)', category: 'decor', theme: 'festive', seasonId: 'new_year', priceCoins: 980, unlockLevel: 1, luxury: 19, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#1D4ED8', secondaryColor: '#1E3A8A', accentColor: '#FACC15', description: 'Đồng hồ mừng khoảnh khắc giao thừa Tết Tây rực rỡ.' },
  { id: 'sdec_ny_firework', name: 'Bệ Pháo Hoa Hoàng Kim (Mùa)', category: 'decor', theme: 'festive', seasonId: 'new_year', priceCoins: 820, unlockLevel: 1, luxury: 16, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#F59E0B', secondaryColor: '#B45309', accentColor: '#FEF08A', description: 'Cụm pháo bông ánh kim chào đón năm mới phát tài.' },

  { id: 'sdec_tet_blossom', name: 'Chậu Mai Đào Khai Xuân (Mùa)', category: 'decor', theme: 'festive', seasonId: 'tet', priceCoins: 990, unlockLevel: 1, luxury: 20, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#FACC15', secondaryColor: '#F43F5E', accentColor: '#DC2626', description: 'Cây mai vàng ghép đào phai treo bao lì xì đỏ ngày Tết.' },
  { id: 'sdec_tet_couplet', name: 'Cổng Câu Đối Đỏ Chúc Xuân (Mùa)', category: 'decor', theme: 'festive', seasonId: 'tet', priceCoins: 840, unlockLevel: 1, luxury: 17, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#DC2626', secondaryColor: '#991B1B', accentColor: '#FDE047', description: 'Giá treo câu đối đỏ chúc An Khang Thịnh Vượng.' },

  { id: 'sdec_val_arch', name: 'Vòm Hoa Hồng Trái Tim (Mùa)', category: 'decor', theme: 'festive', seasonId: 'valentine', priceCoins: 920, unlockLevel: 1, luxury: 18, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#EC4899', secondaryColor: '#BE185D', accentColor: '#FFF1F2', description: 'Khung tim kết hoa hồng lãng mạn cho các cặp đôi.' },
  { id: 'sdec_val_candle', name: 'Chân Nến Pha Lê Tình Yêu (Mùa)', category: 'decor', theme: 'festive', seasonId: 'valentine', priceCoins: 760, unlockLevel: 1, luxury: 15, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#F43F5E', secondaryColor: '#9F1239', accentColor: '#FDE68A', description: 'Cụm đèn nến ấm áp tăng nét thơ mộng cho sàn quán.' },

  { id: 'sdec_304_flag', name: 'Cột Cờ Đại Lễ Sao Vàng (Mùa)', category: 'decor', theme: 'festive', seasonId: 'reunification', priceCoins: 960, unlockLevel: 1, luxury: 20, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#DC2626', secondaryColor: '#991B1B', accentColor: '#FACC15', description: 'Cột cờ trang trọng chào mừng Đại lễ 30/4 – 1/5.' },
  { id: 'sdec_304_lotus', name: 'Đài Hoa Sen Hòa Bình (Mùa)', category: 'decor', theme: 'festive', seasonId: 'reunification', priceCoins: 820, unlockLevel: 1, luxury: 17, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#EC4899', secondaryColor: '#16A34A', accentColor: '#FEF08A', description: 'Bồn sen hồng nở rộ biểu trưng hòa bình và thịnh vượng.' },

  { id: 'sdec_ma_lantern', name: 'Giá Đèn Ông Sao Trung Thu (Mùa)', category: 'decor', theme: 'festive', seasonId: 'mid_autumn', priceCoins: 900, unlockLevel: 1, luxury: 18, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#EA580C', secondaryColor: '#B45309', accentColor: '#FDE047', description: 'Cụm đèn ông sao giấy kiếng năm cánh lung linh đêm rằm.' },
  { id: 'sdec_ma_moon', name: 'Bệ Trăng Rằm Chú Cuội (Mùa)', category: 'decor', theme: 'festive', seasonId: 'mid_autumn', priceCoins: 790, unlockLevel: 1, luxury: 16, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#FACC15', secondaryColor: '#D97706', accentColor: '#FFFBEB', description: 'Vầng trăng tròn vàng rực điểm bóng cây đa cổ tích.' },

  { id: 'sdec_hal_pumpkin', name: 'Cụm Bí Ngô Jack-o-Lantern (Mùa)', category: 'decor', theme: 'festive', seasonId: 'halloween', priceCoins: 920, unlockLevel: 1, luxury: 18, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#EA580C', secondaryColor: '#9A3412', accentColor: '#FDE047', description: 'Bộ 3 quả bí ngô khắc mặt cười phát sáng rực rỡ.' },
  { id: 'sdec_hal_lamp', name: 'Cột Đèn Phù Thủy Tím (Mùa)', category: 'decor', theme: 'festive', seasonId: 'halloween', priceCoins: 810, unlockLevel: 1, luxury: 16, width: 1, depth: 1, visualVariant: 'seasonal_decor', primaryColor: '#7C3AED', secondaryColor: '#4C1D95', accentColor: '#FB923C', description: 'Trụ đèn ma mị treo mũ phù thủy đậm chất Halloween.' },
];
