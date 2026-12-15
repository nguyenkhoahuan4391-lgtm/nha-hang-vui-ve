import { GACHA_EXCLUSIVE_FURNITURE } from '../data/gachaExclusives';
import { SEASONAL_DECOR_ITEMS } from '../data/seasonalEvents';
import { SHOP_ITEMS } from '../data/shopItems';
import type { FurnitureCatalogItem, GridSize, PlacedFurniture } from '../types/game';

// Kết nối toàn bộ 126 vật phẩm Shop + 14 Đồ trang trí 7 mùa + 10 Nội thất Độc quyền Hòm báu
export const STARTER_CATALOG: readonly FurnitureCatalogItem[] = SHOP_ITEMS;
export const ALL_FURNITURE_ITEMS: readonly FurnitureCatalogItem[] = [
  ...SHOP_ITEMS,
  ...SEASONAL_DECOR_ITEMS,
  ...GACHA_EXCLUSIVE_FURNITURE,
];
export const CATALOG_MAP: ReadonlyMap<string, FurnitureCatalogItem> = new Map(
  ALL_FURNITURE_ITEMS.map((item) => [item.id, item])
);

export function getDoorGx(gridSize: GridSize): number {
  return Math.floor(gridSize / 2);
}

// Khởi đầu chuẩn Level 1 từ con số 0: 1 Bếp cơ bản (trống), 1 Quầy thức ăn (trống), 2 Bàn ăn + 2 Ghế
export function createInitialFurniture(): PlacedFurniture[] {
  return [
    {
      uid: 'init_stove_1',
      itemId: 'stove_vn_clay',
      gx: 1,
      gy: 0,
      rotation: 0,
      stoveState: {
        recipeId: null,
        startedAt: null,
        finishAt: null,
        servingsReady: 0,
        status: 'idle',
      },
    },
    {
      uid: 'init_counter_1',
      itemId: 'counter_vn_bamboo',
      gx: 4,
      gy: 0,
      rotation: 0,
      counterState: {
        recipeId: null,
        servingsRemaining: 0,
        maxServings: 30,
        starLevel: 1,
        unitPrice: 0,
      },
    },
    {
      uid: 'init_table_1',
      itemId: 'table_vn_wood',
      gx: 2,
      gy: 3,
      rotation: 0,
      dirtyPlates: 0,
    },
    {
      uid: 'init_chair_1',
      itemId: 'chair_vn_wood',
      gx: 1,
      gy: 3,
      rotation: 0,
    },
    {
      uid: 'init_table_2',
      itemId: 'table_vn_wood',
      gx: 5,
      gy: 3,
      rotation: 0,
      dirtyPlates: 0,
    },
    {
      uid: 'init_chair_2',
      itemId: 'chair_vn_wood',
      gx: 4,
      gy: 3,
      rotation: 0,
    },
  ];
}
