import { SHOP_ITEM_MAP, SHOP_ITEMS } from '../data/shopItems';
import type { FurnitureCatalogItem, GridSize, PlacedFurniture } from '../types/game';

// Kết nối trực tiếp toàn bộ 126 vật phẩm của 6 Bộ Chủ Đề cho toàn bộ Engine & UI
export const STARTER_CATALOG: readonly FurnitureCatalogItem[] = SHOP_ITEMS;
export const CATALOG_MAP: ReadonlyMap<string, FurnitureCatalogItem> = SHOP_ITEM_MAP;

export function getDoorGx(gridSize: GridSize): number {
  return Math.floor(gridSize / 2);
}

// Bố trí quán khởi đầu 8x8 kèm 2 khay món nóng hổi trên Quầy để khách vào ăn ngay từ giây đầu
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
        spoilAt: null,
        servingsReady: 0,
        status: 'idle',
      },
    },
    {
      uid: 'init_stove_2',
      itemId: 'stove_vn_clay',
      gx: 2,
      gy: 0,
      rotation: 0,
      stoveState: {
        recipeId: null,
        startedAt: null,
        finishAt: null,
        spoilAt: null,
        servingsReady: 0,
        status: 'idle',
      },
    },
    {
      uid: 'init_counter_1',
      itemId: 'counter_vn_bamboo',
      gx: 4,
      gy: 1,
      rotation: 0,
      counterState: {
        recipeId: 'vn_01',
        servingsRemaining: 8,
        maxServings: 30,
        starLevel: 1,
        unitPrice: 8,
      },
    },
    {
      uid: 'init_counter_2',
      itemId: 'counter_vn_bamboo',
      gx: 5,
      gy: 1,
      rotation: 0,
      counterState: {
        recipeId: 'vn_02',
        servingsRemaining: 6,
        maxServings: 30,
        starLevel: 1,
        unitPrice: 11,
      },
    },
    { uid: 'init_table_1', itemId: 'table_vn_wood', gx: 2, gy: 3, rotation: 0, dirtyPlates: 0 },
    { uid: 'init_chair_1a', itemId: 'chair_vn_wood', gx: 1, gy: 3, rotation: 0 },
    { uid: 'init_chair_1b', itemId: 'chair_vn_wood', gx: 3, gy: 3, rotation: 2 },
    { uid: 'init_table_2', itemId: 'table_vn_wood', gx: 5, gy: 4, rotation: 0, dirtyPlates: 0 },
    { uid: 'init_chair_2a', itemId: 'chair_vn_wood', gx: 4, gy: 4, rotation: 0 },
    { uid: 'init_chair_2b', itemId: 'chair_vn_wood', gx: 6, gy: 4, rotation: 2 },
    { uid: 'init_table_3', itemId: 'table_sakura_round', gx: 2, gy: 5, rotation: 0, dirtyPlates: 0 },
    { uid: 'init_chair_3a', itemId: 'chair_vn_wood', gx: 1, gy: 5, rotation: 0 },
    { uid: 'init_decor_1', itemId: 'decor_bonsai', gx: 0, gy: 0, rotation: 0 },
    { uid: 'init_decor_2', itemId: 'decor_lantern', gx: 0, gy: 6, rotation: 0 },
    { uid: 'init_decor_3', itemId: 'decor_lucky_cat', gx: 6, gy: 0, rotation: 1 },
    { uid: 'init_wc_1', itemId: 'wc_cozy_wood', gx: 7, gy: 1, rotation: 1 },
  ];
}
