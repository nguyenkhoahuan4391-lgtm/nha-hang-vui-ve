import { SIDEWALK_DINING_ROWS, SIDEWALK_TOTAL_ROWS } from '../constants/balance';
import {
  CATALOG_MAP,
  getFixedSidewalkLampTiles,
  isDoorGx,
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
// KIỂM TRA VỊ TRÍ ĐẶT NỘI THẤT V2.1.3 (SÀN TRONG + PHÂN VÙNG 4 Ô VỈA HÈ + CỬA 2 Ô)
// ============================================================================

export type PlacementZone = 'indoor' | 'patio_dining' | 'patio_decor' | 'out';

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

export function computeLuxuryScore(s: GameStoreState): number {
  let score = 0;
  for (const placed of s.furniture) score += CATALOG_MAP.get(placed.itemId)?.luxury ?? 0;
  score += CATALOG_MAP.get(s.floorId)?.luxury ?? 0;
  score += CATALOG_MAP.get(s.wallId)?.luxury ?? 0;
  return score;
}

export function getSidewalkZone(gridSize: GridSize, gy: number): PlacementZone {
  if (gy < 0) return 'out';
  if (gy < gridSize) return 'indoor';
  if (gy < gridSize + SIDEWALK_DINING_ROWS) return 'patio_dining';
  if (gy < gridSize + SIDEWALK_TOTAL_ROWS) return 'patio_decor';
  return 'out';
}

export function isOutdoorAllowedCategory(category: FurnitureCatalogItem['category']): boolean {
  return category === 'decor' || category === 'table' || category === 'chair';
}

export function isTileInPlaceableBounds(gridSize: GridSize, gx: number, gy: number): boolean {
  return gx >= 0 && gx < gridSize && gy >= 0 && gy < gridSize + SIDEWALK_TOTAL_ROWS;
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
  const maxGy = gridSize + SIDEWALK_TOTAL_ROWS;
  if (gx < 0 || gy < 0 || gx + spanX > gridSize || gy + spanY > maxGy) {
    return 'Vị trí này nằm ngoài phạm vi mặt bằng quán!';
  }

  const startZone = getSidewalkZone(gridSize, gy);
  const endZone = getSidewalkZone(gridSize, gy + spanY - 1);
  if (startZone !== endZone) {
    return startZone === 'indoor'
      ? 'Không thể đặt vật phẩm vắt ngang qua tường mặt tiền!'
      : 'Không thể đặt vật phẩm vắt ngang giữa 2 vùng vỉa hè!';
  }

  if (startZone === 'indoor') {
    const touchesDoorThreshold = gy + spanY - 1 === gridSize - 1;
    if (touchesDoorThreshold) {
      for (let dx = 0; dx < spanX; dx++) {
        if (isDoorGx(gridSize, gx + dx)) {
          return 'Không thể đặt đồ chắn ngay lối cửa chính 2 ô!';
        }
      }
    }
  } else if (startZone === 'patio_dining') {
    if (catalog.category !== 'table' && catalog.category !== 'chair') {
      return '2 ô vỉa hè sát quán chỉ cho phép đặt Bàn & Ghế!';
    }
    for (let dx = 0; dx < spanX; dx++) {
      if (isDoorGx(gridSize, gx + dx)) {
        return 'Không thể đặt đồ chắn hành lang cửa chính 2 ô!';
      }
    }
  } else if (startZone === 'patio_decor') {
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
  const maxGy = gridSize + SIDEWALK_TOTAL_ROWS;

  for (const item of furniture) {
    const meta = CATALOG_MAP.get(item.itemId);
    if (!meta) {
      kept.push(item);
      continue;
    }
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
    const outOfBounds =
      item.gx < 0 || item.gy < 0 || item.gx + spanX > gridSize || item.gy + spanY > maxGy;
    let blocksDoorwayOrLamp = false;
    for (let dx = 0; dx < spanX; dx++) {
      const tx = item.gx + dx;
      for (let dy = 0; dy < spanY; dy++) {
        const ty = item.gy + dy;
        if (ty >= gridSize - 1 && isDoorGx(gridSize, tx)) {
          blocksDoorwayOrLamp = true;
        }
        if (ty === gridSize + 3 && lampCols.includes(tx)) {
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
  const shifted: PlacedFurniture[] = furniture.map((item) =>
    item.gy >= oldSize ? { ...item, gy: item.gy + delta } : item
  );
  return rescueDoorwayBlockedFurniture(newSize, shifted, inventory);
}

export function findInitialPlacementTile(
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  meta: FurnitureCatalogItem,
  rotation: Direction
): GridPos {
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
