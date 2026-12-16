import { KITCHEN_DEPTH } from '../constants/balance';
import {
  CATALOG_MAP,
  isKitchenDoorGy,
  isKitchenTile,
} from '../constants/starterData';
import { getRotatedSpan } from '../engine/isoMath';
import type { GridSize, PlacedFurniture } from '../types/game';
import { canPlaceFurnitureAt, rescueDoorwayBlockedFurniture } from './placementHelpers';

// ============================================================================
// TỰ ĐỘNG DI CHUYỂN BẾP TỪ SAVE CŨ SANG PHÒNG NHÀ BẾP & TỊNH TIẾN KHI MỞ RỘNG
// ============================================================================

export interface KitchenMigrationResult {
  furniture: PlacedFurniture[];
  inventory: Record<string, number>;
  movedCount: number;
  rescuedCount: number;
}

function getStovePriority(item: PlacedFurniture): number {
  const st = item.stoveState?.status;
  if (st === 'cooking') return 0;
  if (st === 'ready') return 1;
  if (st === 'leftover') return 2;
  return 3;
}

function isStoveValidInKitchen(
  gridSize: GridSize,
  occupied: readonly PlacedFurniture[],
  item: PlacedFurniture
): boolean {
  const meta = CATALOG_MAP.get(item.itemId);
  if (!meta || meta.category !== 'stove') return false;
  const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
  for (let dx = 0; dx < spanX; dx++) {
    for (let dy = 0; dy < spanY; dy++) {
      const tx = item.gx + dx;
      const ty = item.gy + dy;
      if (!isKitchenTile(gridSize, tx, ty)) return false;
      if (tx === gridSize && isKitchenDoorGy(gridSize, ty)) return false;
    }
  }
  return canPlaceFurnitureAt(gridSize, occupied, meta, item.gx, item.gy, item.rotation, item.uid);
}

export function migrateLegacyStovesToKitchen(
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  inventory: Readonly<Record<string, number>>
): KitchenMigrationResult {
  const nextInventory: Record<string, number> = { ...inventory };
  const nonStoves: PlacedFurniture[] = [];
  const validKitchenStoves: PlacedFurniture[] = [];
  const needsMoveStoves: PlacedFurniture[] = [];

  for (const item of furniture) {
    const meta = CATALOG_MAP.get(item.itemId);
    if (meta?.category !== 'stove') {
      nonStoves.push(item);
      continue;
    }
    if (isStoveValidInKitchen(gridSize, validKitchenStoves, item)) {
      validKitchenStoves.push(item);
    } else {
      needsMoveStoves.push(item);
    }
  }

  if (needsMoveStoves.length === 0) {
    return {
      furniture: [...nonStoves, ...validKitchenStoves],
      inventory: nextInventory,
      movedCount: 0,
      rescuedCount: 0,
    };
  }

  // Ưu tiên dời bếp đang có món (cooking -> ready -> leftover) trước bếp trống để bảo toàn 100% tiến độ
  needsMoveStoves.sort((a, b) => getStovePriority(a) - getStovePriority(b));

  const placedAll: PlacedFurniture[] = [...nonStoves, ...validKitchenStoves];
  let movedCount = 0;
  let rescuedCount = 0;

  for (const stove of needsMoveStoves) {
    const meta = CATALOG_MAP.get(stove.itemId);
    if (!meta) continue;
    let foundPos: { gx: number; gy: number } | null = null;

    // Xếp thành dãy đôi có lối đi thoáng ở giữa (cột 4 & 2 trước -> cột 0 & 1 -> cột 3 khi đầy), chừa 2 ô cửa thông
    const colOrder = [
      KITCHEN_DEPTH - 1,
      Math.max(0, KITCHEN_DEPTH - 3),
      0,
      1,
      Math.max(0, KITCHEN_DEPTH - 2),
    ];
    for (const colOffset of colOrder) {
      if (foundPos) break;
      const tx = gridSize + colOffset;
      for (let gy = 0; gy < gridSize && !foundPos; gy++) {
        if (tx === gridSize && isKitchenDoorGy(gridSize, gy)) continue;
        if (canPlaceFurnitureAt(gridSize, placedAll, meta, tx, gy, stove.rotation)) {
          foundPos = { gx: tx, gy };
        }
      }
    }

    if (foundPos) {
      placedAll.push({ ...stove, gx: foundPos.gx, gy: foundPos.gy });
      movedCount += 1;
    } else {
      nextInventory[stove.itemId] = (nextInventory[stove.itemId] ?? 0) + 1;
      rescuedCount += 1;
    }
  }

  return {
    furniture: placedAll,
    inventory: nextInventory,
    movedCount,
    rescuedCount,
  };
}

export function shiftKitchenAndSidewalkOnResize(
  oldSize: GridSize,
  newSize: GridSize,
  furniture: readonly PlacedFurniture[],
  inventory: Readonly<Record<string, number>>
): KitchenMigrationResult {
  const delta = newSize - oldSize;
  const shifted: PlacedFurniture[] = furniture.map((item) => {
    if (item.gy >= oldSize) return { ...item, gy: item.gy + delta };
    if (item.gx >= oldSize) return { ...item, gx: item.gx + delta };
    return item;
  });

  const rescued = rescueDoorwayBlockedFurniture(newSize, shifted, inventory);
  const kitchenMigrated = migrateLegacyStovesToKitchen(newSize, rescued.furniture, rescued.inventory);

  return {
    furniture: kitchenMigrated.furniture,
    inventory: kitchenMigrated.inventory,
    movedCount: kitchenMigrated.movedCount,
    rescuedCount: rescued.rescuedCount + kitchenMigrated.rescuedCount,
  };
}
