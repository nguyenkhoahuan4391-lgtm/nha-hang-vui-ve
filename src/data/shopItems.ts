import type { ConsumableItem, FurnitureCatalogItem, ThemeId } from '../types/game';
import { SHOP_THEMES_ASIA } from './shopThemesAsia';
import { SHOP_THEMES_ROYAL_EURO } from './shopThemesRoyalEuro';
import { SHOP_THEMES_SEA_FESTIVE } from './shopThemesSeaFestive';

// ============================================================================
// ĐẠI SIÊU THỊ NỘI THẤT 126 VẬT PHẨM (6 BỘ CHỦ ĐỀ) + 4 VẬT PHẨM TIÊU HAO ZING ME
// ============================================================================

export const THEME_TABS: readonly { id: ThemeId | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả (126)' },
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
    id: 'anti_spoil',
    name: 'Thẻ Chống Thiu Hoàng Kim',
    priceCoins: 320,
    priceStars: 1,
    description: 'Gắn lên bếp bảo vệ món ăn không bao giờ bị cháy/thiu kể cả khi để qua nhiều ngày.',
    effectLabel: 'Khóa tươi vĩnh viễn',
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
