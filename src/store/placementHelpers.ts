import { KITCHEN_DEPTH, SIDEWALK_DINING_ROWS, SIDEWALK_TOTAL_ROWS } from '../constants/balance';
import {
  CATALOG_MAP,
  getFixedSidewalkLampTiles,
  isDoorGx,
  isKitchenDoorGy,
  isKitchenTile,
} from '../constants/starterData';
import { getRotatedSpan } from '../engine/isoMath';
import type {
  Direction,
  FurnitureCatalogItem,
  GridPos,
  GridSize,
  OrderedDishItem,
  PlacedFurniture,
} from '../types/game';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// KIỂM TRA VỊ TRÍ ĐẶT NỘI THẤT V2.2 (SẢNH CHÍNH + NHÀ BẾP 5 Ô + VỈA HÈ 4 Ô)
// ============================================================================

export type PlacementZone = 'indoor' | 'kitchen' | 'patio_dining' | 'patio_decor' | 'out';

export function sanitizeFurnitureState(furniture: readonly PlacedFurniture[]): PlacedFurniture[] {
  return furniture.map((item) => {
    const rawItem = item as PlacedFurniture & { activeDishId?: string | null };
    let next = item;
    if (item.stoveState) {
      const rawStatus = item.stoveState.status as string;
      const safeStatus: 'idle' | 'cooking' | 'ready' | 'leftover' =
        rawStatus === 'spoiled' || rawStatus === 'burnt'
          ? 'ready'
          : rawStatus === 'cooking' || rawStatus === 'ready' || rawStatus === 'leftover'
            ? rawStatus
            : 'idle';
      next = {
        ...next,
        stoveState: {
          recipeId: item.stoveState.recipeId,
          startedAt: item.stoveState.startedAt,
          finishAt: item.stoveState.finishAt,
          servingsReady: item.stoveState.servingsReady,
          status: safeStatus,
          goldenStamped: Boolean(item.stoveState.goldenStamped),
          prepDiscountReady: Boolean(item.stoveState.prepDiscountReady),
          queuedRecipeId: item.stoveState.queuedRecipeId ?? null,
          phoenixBatchCounter:
            typeof item.stoveState.phoenixBatchCounter === 'number'
              ? Math.max(0, Math.floor(item.stoveState.phoenixBatchCounter))
              : 0,
          leftoverSince:
            typeof item.stoveState.leftoverSince === 'number'
              ? item.stoveState.leftoverSince
              : null,
        },
      };
    }
    if (rawItem.activeDishId && (!next.activeDishes || next.activeDishes.length === 0)) {
      const fallbackDish: OrderedDishItem = {
        recipeId: rawItem.activeDishId,
        unitPrice: 12,
        starLevel: 1,
      };
      next = { ...next, activeDishes: [fallbackDish] };
    }
    return next;
  });
}

let lastLuxFurn: readonly PlacedFurniture[] | null = null;
let lastLuxFloor = '';
let lastLuxWall = '';
let lastLuxScore = 0;

export function computeLuxuryScore(s: GameStoreState): number {
  if (lastLuxFurn === s.furniture && lastLuxFloor === s.floorId && lastLuxWall === s.wallId) {
    return lastLuxScore;
  }
  let score = 0;
  for (let i = 0; i < s.furniture.length; i++) {
    score += CATALOG_MAP.get(s.furniture[i].itemId)?.luxury ?? 0;
  }
  score += CATALOG_MAP.get(s.floorId)?.luxury ?? 0;
  score += CATALOG_MAP.get(s.wallId)?.luxury ?? 0;
  lastLuxFurn = s.furniture;
  lastLuxFloor = s.floorId;
  lastLuxWall = s.wallId;
  lastLuxScore = score;
  return score;
}

export function getPlacementZone(gridSize: GridSize, gx: number, gy: number): PlacementZone {
  if (gx < 0 || gy < 0) return 'out';
  if (gx >= gridSize) {
    return isKitchenTile(gridSize, gx, gy) ? 'kitchen' : 'out';
  }
  if (gy < gridSize) return 'indoor';
  if (gy < gridSize + SIDEWALK_DINING_ROWS) return 'patio_dining';
  if (gy < gridSize + SIDEWALK_TOTAL_ROWS) return 'patio_decor';
  return 'out';
}

export function getSidewalkZone(gridSize: GridSize, gy: number): PlacementZone {
  return getPlacementZone(gridSize, 0, gy);
}

export function isOutdoorAllowedCategory(category: FurnitureCatalogItem['category']): boolean {
  return category === 'decor' || category === 'table' || category === 'chair';
}

export function isTileInPlaceableBounds(gridSize: GridSize, gx: number, gy: number): boolean {
  return getPlacementZone(gridSize, gx, gy) !== 'out';
}

export function getPlacementValidationError(
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  catalog: FurnitureCatalogItem,
  gx: number,
  gy: number,
  rotation: Direction,
  ignoreUid: string | null = null
): string | null {
  const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, rotation);
  const firstZone = getPlacementZone(gridSize, gx, gy);
  if (firstZone === 'out') return 'Vị trí này nằm ngoài phạm vi mặt bằng quán!';

  for (let dx = 0; dx < spanX; dx++) {
    for (let dy = 0; dy < spanY; dy++) {
      const z = getPlacementZone(gridSize, gx + dx, gy + dy);
      if (z === 'out') return 'Vị trí này nằm ngoài phạm vi mặt bằng quán!';
      if (z !== firstZone) {
        return firstZone === 'kitchen' || z === 'kitchen'
          ? 'Không thể đặt vật phẩm vắt ngang qua tường ngăn Nhà bếp!'
          : 'Không thể đặt vật phẩm vắt ngang giữa 2 khu vực!';
      }
    }
  }

  // Luật cứng v2.2.0: 100% Bếp chỉ đặt trong Nhà bếp; mọi đồ khác cấm đặt trong Nhà bếp
  if (catalog.category === 'stove') {
    if (firstZone !== 'kitchen') {
      return 'Bếp chỉ được đặt bên trong khu Nhà bếp!';
    }
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        if (gx + dx === gridSize && isKitchenDoorGy(gridSize, gy + dy)) {
          return 'Không thể đặt bếp chắn ngay cửa thông 2 ô Nhà bếp!';
        }
      }
    }
  } else if (firstZone === 'kitchen') {
    return 'Khu Nhà bếp chỉ cho phép đặt Bếp nấu!';
  }

  if (firstZone === 'indoor') {
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        const tx = gx + dx;
        const ty = gy + dy;
        if (ty === gridSize - 1 && isDoorGx(gridSize, tx)) {
          return 'Không thể đặt đồ chắn ngay lối cửa chính 2 ô!';
        }
        if (tx === gridSize - 1 && isKitchenDoorGy(gridSize, ty)) {
          return 'Không thể đặt đồ chắn ngay cửa thông 2 ô Nhà bếp!';
        }
      }
    }
  } else if (firstZone === 'patio_dining') {
    if (catalog.category !== 'table' && catalog.category !== 'chair') {
      return '2 ô vỉa hè sát quán chỉ cho phép đặt Bàn & Ghế!';
    }
    for (let dx = 0; dx < spanX; dx++) {
      if (isDoorGx(gridSize, gx + dx)) {
        return 'Không thể đặt đồ chắn hành lang cửa chính 2 ô!';
      }
    }
  } else if (firstZone === 'patio_decor') {
    if (catalog.category !== 'decor') {
      return '2 ô vỉa hè ngoài chỉ cho phép đặt Đồ trang trí!';
    }
    for (let dx = 0; dx < spanX; dx++) {
      if (isDoorGx(gridSize, gx + dx)) {
        return 'Không thể đặt đồ chắn hành lang cửa chính 2 ô!';
      }
    }
    const touchesLampRow = gy <= gridSize + 3 && gy + spanY - 1 >= gridSize + 3;
    if (touchesLampRow) {
      const lampCols = getFixedSidewalkLampTiles(gridSize);
      for (let dx = 0; dx < spanX; dx++) {
        if (lampCols.includes(gx + dx)) {
          return 'Ô này đã có cột đèn đường cố định!';
        }
      }
    }
  }

  for (const other of furniture) {
    if (other.uid === ignoreUid) continue;
    const otherMeta = CATALOG_MAP.get(other.itemId);
    if (!otherMeta) continue;
    const otherSpan = getRotatedSpan(otherMeta.width, otherMeta.depth, other.rotation);
    if (
      gx < other.gx + otherSpan.spanX &&
      gx + spanX > other.gx &&
      gy < other.gy + otherSpan.spanY &&
      gy + spanY > other.gy
    ) {
      return 'Ô này đã vướng vật phẩm khác!';
    }
  }
  return null;
}

export function canPlaceFurnitureAt(
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  catalog: FurnitureCatalogItem,
  gx: number,
  gy: number,
  rotation: Direction,
  ignoreUid: string | null = null
): boolean {
  return getPlacementValidationError(gridSize, furniture, catalog, gx, gy, rotation, ignoreUid) === null;
}

export function rescueDoorwayBlockedFurniture(
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  inventory: Readonly<Record<string, number>>
): { furniture: PlacedFurniture[]; inventory: Record<string, number>; rescuedCount: number } {
  const kept: PlacedFurniture[] = [];
  const nextInventory: Record<string, number> = { ...inventory };
  let rescuedCount = 0;
  const lampCols = getFixedSidewalkLampTiles(gridSize);

  for (const item of furniture) {
    const meta = CATALOG_MAP.get(item.itemId);
    if (!meta) {
      kept.push(item);
      continue;
    }
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
    let outOfBounds = false;
    let blocksDoorwayOrLamp = false;

    for (let dx = 0; dx < spanX; dx++) {
      const tx = item.gx + dx;
      for (let dy = 0; dy < spanY; dy++) {
        const ty = item.gy + dy;
        const z = getPlacementZone(gridSize, tx, ty);
        if (z === 'out') outOfBounds = true;
        if (z !== 'kitchen' && ty >= gridSize - 1 && isDoorGx(gridSize, tx)) {
          blocksDoorwayOrLamp = true;
        }
        if (z === 'indoor' && tx === gridSize - 1 && isKitchenDoorGy(gridSize, ty)) {
          blocksDoorwayOrLamp = true;
        }
        if (z === 'kitchen' && tx === gridSize && isKitchenDoorGy(gridSize, ty)) {
          blocksDoorwayOrLamp = true;
        }
        if (z === 'patio_decor' && ty === gridSize + 3 && lampCols.includes(tx)) {
          blocksDoorwayOrLamp = true;
        }
      }
    }

    if (outOfBounds || blocksDoorwayOrLamp) {
      nextInventory[item.itemId] = (nextInventory[item.itemId] ?? 0) + 1;
      rescuedCount += 1;
    } else {
      kept.push(item);
    }
  }
  return { furniture: kept, inventory: nextInventory, rescuedCount };
}

export function shiftSidewalkFurnitureOnResize(
  oldSize: GridSize,
  newSize: GridSize,
  furniture: readonly PlacedFurniture[],
  inventory: Readonly<Record<string, number>>
): { furniture: PlacedFurniture[]; inventory: Record<string, number>; rescuedCount: number } {
  const delta = newSize - oldSize;
  const shifted: PlacedFurniture[] = furniture.map((item) => {
    if (item.gy >= oldSize) return { ...item, gy: item.gy + delta };
    if (item.gx >= oldSize) return { ...item, gx: item.gx + delta };
    return item;
  });
  return rescueDoorwayBlockedFurniture(newSize, shifted, inventory);
}

export function findInitialPlacementTile(
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  meta: FurnitureCatalogItem,
  rotation: Direction
): GridPos {
  if (meta.category === 'stove') {
    for (let gy = 0; gy < gridSize; gy++) {
      for (let dx = 1; dx < KITCHEN_DEPTH; dx++) {
        const tx = gridSize + dx;
        if (canPlaceFurnitureAt(gridSize, furniture, meta, tx, gy, rotation)) {
          return { gx: tx, gy };
        }
      }
      if (canPlaceFurnitureAt(gridSize, furniture, meta, gridSize, gy, rotation)) {
        return { gx: gridSize, gy };
      }
    }
    return { gx: gridSize + 1, gy: 1 };
  }

  const cx = Math.floor(gridSize * 0.5);
  const cy = Math.floor(gridSize * 0.5);
  if (canPlaceFurnitureAt(gridSize, furniture, meta, cx, cy, rotation)) {
    return { gx: cx, gy: cy };
  }
  for (let r = 1; r < gridSize + SIDEWALK_TOTAL_ROWS; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        const tx = cx + dx;
        const ty = cy + dy;
        if (canPlaceFurnitureAt(gridSize, furniture, meta, tx, ty, rotation)) {
          return { gx: tx, gy: ty };
        }
      }
    }
  }
  return { gx: cx, gy: cy };
}
