import type { ConsumableItem, FurnitureCatalogItem, ThemeId } from '../types/game';
import { SHOP_THEMES_ASIA } from './shopThemesAsia';
import { SHOP_THEMES_ROYAL_EURO } from './shopThemesRoyalEuro';
import { SHOP_THEMES_SEA_FESTIVE } from './shopThemesSeaFestive';
import { SHOP_TIER5_ITEMS } from './shopItemsTier5';
import { SHOP_TIERED_HIGH_ITEMS } from './shopItemsTiered';

// ============================================================================
// ĐẠI SIÊU THỊ NỘI THẤT 146 VẬT PHẨM (6 BỘ CHỦ ĐỀ + CAO CẤP PHÂN TẦNG 1–5) + 4 TIÊU HAO
// ============================================================================

export const THEME_TABS: readonly { id: ThemeId | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả (146)' },
  { id: 'vietnam', label: 'Việt Nam Cổ Truyền' },
  { id: 'sakura', label: 'Nhật Bản Sakura' },
  { id: 'royal_china', label: 'Cung Đình Trung Hoa' },
  { id: 'classic_euro', label: 'Châu Âu Cổ Điển' },
  { id: 'tropical_sea', label: 'Quán Biển Nhiệt Đới' },
  { id: 'festive', label: 'Lễ Hội Noel & Tết' },
] as const;

export const SHOP_ITEMS: readonly FurnitureCatalogItem[] = [
  ...SHOP_THEMES_ASIA,
  ...SHOP_THEMES_ROYAL_EURO,
  ...SHOP_THEMES_SEA_FESTIVE,
  ...SHOP_TIERED_HIGH_ITEMS,
  ...SHOP_TIER5_ITEMS,
];

export const SHOP_ITEM_MAP: ReadonlyMap<string, FurnitureCatalogItem> = new Map(
  SHOP_ITEMS.map((item) => [item.id, item])
);

export const CONSUMABLE_ITEMS: readonly ConsumableItem[] = [
  {
    id: 'spice_speed',
    name: 'Gia Vị Tăng Tốc Bí Truyền',
    priceCoins: 240,
    description: 'Rắc vào bếp đang nấu giúp rút ngắn ngay 35% thời gian món (tối thiểu giảm 15 phút).',
    effectLabel: '-35% Thời gian nấu',
    accentColor: '#EA580C',
  },
  {
    id: 'rush_ticket',
    name: 'Vé Gọi Khách Đông x2',
    priceCoins: 280,
    priceStars: 1,
    description: 'Phát tờ rơi khuyến mãi giúp gấp đôi tốc độ thực khách ghé quán trong 3 phút.',
    effectLabel: 'x2 Khách vào (3p)',
    accentColor: '#EAB308',
  },
  {
    id: 'energy_drink',
    name: 'Nước Tăng Lực Chanh Muối',
    priceCoins: 140,
    description: 'Giải khát tức thì cho 1 nhân viên đang mệt hoặc ngủ gục, hồi ngay +45% Thể lực.',
    effectLabel: '+45% Thể lực NV',
    accentColor: '#0EA5E9',
  },
  {
    id: 'feast_meal',
    name: 'Suất Ăn Đại Bổ Đầu Bếp',
    priceCoins: 360,
    description: 'Bữa ăn thịnh soạn giúp toàn bộ nhân viên trong quán hồi đầy 100% Thể lực ngay lập tức.',
    effectLabel: '100% Thể lực cả đội',
    accentColor: '#16A34A',
  },
] as const;
