import { KITCHEN_DEPTH } from './balance';
import { ACHIEVEMENT_EXCLUSIVE_FURNITURE } from '../data/achievementExclusives';
import { GACHA_EXCLUSIVE_FURNITURE } from '../data/gachaExclusives';
import { PLATINUM_FAME_FURNITURE } from '../data/platinumRewardsV226';
import { SEASONAL_DECOR_ITEMS } from '../data/seasonalEvents';
import { SHOP_ITEMS } from '../data/shopItems';
import type { FurnitureCatalogItem, GridSize, PlacedFurniture } from '../types/game';

// Kết nối toàn bộ vật phẩm Shop + Đồ trang trí 7 mùa + Nội thất Độc quyền Hòm báu + Quà Bạch Kim Thành tựu
export const STARTER_CATALOG: readonly FurnitureCatalogItem[] = SHOP_ITEMS;
export const ALL_FURNITURE_ITEMS: readonly FurnitureCatalogItem[] = [
  ...SHOP_ITEMS,
  ...SEASONAL_DECOR_ITEMS,
  ...GACHA_EXCLUSIVE_FURNITURE,
  ...ACHIEVEMENT_EXCLUSIVE_FURNITURE,
  ...PLATINUM_FAME_FURNITURE,
];
export const CATALOG_MAP: ReadonlyMap<string, FurnitureCatalogItem> = new Map(
  ALL_FURNITURE_ITEMS.map((item) => [item.id, item])
);

// Cửa chính rộng đúng 2 ô chia đều 100% hai bên tường cho mọi kích thước chẵn N (8..46)
// Tường trái: 0 .. (N/2 - 2) | Cửa 2 ô: (N/2 - 1), (N/2) | Tường phải: (N/2 + 1) .. (N - 1)
export interface DoorwaySpan {
  leftGx: number;
  rightGx: number;
  width: 2;
}

export function getDoorSpan(gridSize: GridSize): DoorwaySpan {
  const half = Math.floor(gridSize / 2);
  return { leftGx: half - 1, rightGx: half, width: 2 };
}

export function getDoorGx(gridSize: GridSize): number {
  return getDoorSpan(gridSize).leftGx;
}

export function isDoorGx(gridSize: GridSize, gx: number): boolean {
  const { leftGx, rightGx } = getDoorSpan(gridSize);
  return gx === leftGx || gx === rightGx;
}

// Cửa thông rộng đúng 2 ô cân đối chính giữa tường ngăn Sảnh chính <-> Nhà bếp (gx = gridSize)
export interface KitchenDoorwaySpan {
  topGy: number;
  bottomGy: number;
  width: 2;
}

export function getKitchenDoorSpan(gridSize: GridSize): KitchenDoorwaySpan {
  const half = Math.floor(gridSize / 2);
  return { topGy: half - 1, bottomGy: half, width: 2 };
}

export function isKitchenDoorGy(gridSize: GridSize, gy: number): boolean {
  const { topGy, bottomGy } = getKitchenDoorSpan(gridSize);
  return gy === topGy || gy === bottomGy;
}

export function isKitchenTile(gridSize: GridSize, gx: number, gy: number): boolean {
  return gx >= gridSize && gx < gridSize + KITCHEN_DEPTH && gy >= 0 && gy < gridSize;
}

// Tọa độ cột đèn đường cố định trên hàng Ô 4 (gy = gridSize + 3) để khóa không cho đặt đồ đè lên cột đèn
export function getFixedSidewalkLampTiles(gridSize: GridSize): readonly number[] {
  const { leftGx, rightGx } = getDoorSpan(gridSize);
  const cols = new Set<number>();
  if (leftGx >= 2) cols.add(Math.max(0, leftGx - 2));
  if (rightGx + 2 < gridSize) cols.add(Math.min(gridSize - 1, rightGx + 2));
  for (let gx = leftGx - 8; gx >= 0; gx -= 6) cols.add(gx);
  for (let gx = rightGx + 8; gx < gridSize; gx += 6) cols.add(gx);
  return Array.from(cols).sort((a, b) => a - b);
}

// Khởi đầu chuẩn Level 1 từ con số 0: 1 Bếp trong phòng Nhà bếp (8,1), 1 Quầy thức ăn, 2 Bàn ăn + 2 Ghế
export function createInitialFurniture(): PlacedFurniture[] {
  return [
    {
      uid: 'init_stove_1',
      itemId: 'stove_vn_clay',
      gx: 8,
      gy: 1,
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
