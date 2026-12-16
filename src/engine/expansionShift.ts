import { KITCHEN_DEPTH } from '../constants/balance';
import {
  CATALOG_MAP,
  isKitchenDoorGy,
  isKitchenTile,
} from '../constants/starterData';
import { getRotatedSpan } from './isoMath';
import type { FloorHazard, GridPos, GridSize, PlacedFurniture } from '../types/game';
import { canPlaceFurnitureAt, rescueDoorwayBlockedFurniture } from '../store/placementHelpers';

// ============================================================================
// CƠ CHẾ MỞ RỘNG MẶT BẰNG LẤY CỘT 2 Ô CỬA CHÍNH LÀM TÂM (V2.2.5)
// - Trục ngang (gx — dọc tường Mặt tiền): nở đều +1 trái & +1 phải (+halfDelta)
// - Trục sâu (gy — từ tường hậu có Bảng tên ra Mặt tiền): giữ cố định tường hậu
//   (dy = 0 cho Sảnh chính & Nhà bếp), nở +2 về phía Mặt tiền & Vỉa hè 4 ô
// - Phòng Nhà bếp bên phải: dịch theo vách ngăn mới (+delta gx, +0 gy) & bảo toàn 100% bếp
// ============================================================================

export interface ExpansionShiftResult {
  furniture: PlacedFurniture[];
  inventory: Record<string, number>;
  floorHazards: FloorHazard[];
  relocatedKitchenStoves: number;
  rescuedCount: number;
}

// Tính tọa độ mới cho 1 điểm bất kỳ (đồ đạc / nhân vật / rác) theo đúng 3 vùng: Nhà bếp / Vỉa hè / Sảnh chính
export function shiftCoordinateForCenterDoorResize(
  oldSize: GridSize,
  newSize: GridSize,
  gx: number,
  gy: number
): GridPos {
  const delta = newSize - oldSize;
  const halfDelta = Math.trunc(delta / 2);

  // 1. Phòng Nhà bếp bên hông phải: bám theo vách ngăn phải mới (+delta gx), giữ cố định tường hậu (+0 gy)
  if (gx >= oldSize) {
    return { gx: gx + delta, gy };
  }
  // 2. Dải Vỉa hè 4 ô mặt tiền: giữ thẳng trục 2 ô Cửa chính (+halfDelta gx) & đẩy ra trước theo Mặt tiền (+delta gy)
  if (gy >= oldSize) {
    return { gx: gx + halfDelta, gy: gy + delta };
  }
  // 3. Sảnh chính bên trong: dịch ngang +halfDelta để giữ thẳng tâm 2 ô Cửa chính, giữ bám khít tường hậu (+0 gy)
  return { gx: gx + halfDelta, gy };
}

function findNearestValidKitchenTile(
  newSize: GridSize,
  occupied: readonly PlacedFurniture[],
  stove: PlacedFurniture
): GridPos | null {
  const meta = CATALOG_MAP.get(stove.itemId);
  if (!meta) return null;

  let best: GridPos | null = null;
  let bestDist = Infinity;

  for (let colOffset = 0; colOffset < KITCHEN_DEPTH; colOffset++) {
    const tx = newSize + colOffset;
    for (let gy = 0; gy < newSize; gy++) {
      if (tx === newSize && isKitchenDoorGy(newSize, gy)) continue;
      if (!canPlaceFurnitureAt(newSize, occupied, meta, tx, gy, stove.rotation, stove.uid)) {
        continue;
      }
      const dist = Math.abs(tx - stove.gx) + Math.abs(gy - stove.gy);
      if (dist < bestDist) {
        bestDist = dist;
        best = { gx: tx, gy };
      }
    }
  }
  return best;
}

function doesStoveTouchKitchenDoorwayOrOut(newSize: GridSize, item: PlacedFurniture): boolean {
  const meta = CATALOG_MAP.get(item.itemId);
  if (!meta || meta.category !== 'stove') return false;
  const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
  for (let dx = 0; dx < spanX; dx++) {
    for (let dy = 0; dy < spanY; dy++) {
      const tx = item.gx + dx;
      const ty = item.gy + dy;
      if (!isKitchenTile(newSize, tx, ty)) return true;
      if (tx === newSize && isKitchenDoorGy(newSize, ty)) return true;
    }
  }
  return false;
}

export function shiftRestaurantLayoutCenteredOnDoor(
  oldSize: GridSize,
  newSize: GridSize,
  furniture: readonly PlacedFurniture[],
  inventory: Readonly<Record<string, number>>,
  floorHazards: readonly FloorHazard[]
): ExpansionShiftResult {
  const shiftedRaw: PlacedFurniture[] = furniture.map((item) => {
    const nextPos = shiftCoordinateForCenterDoorResize(oldSize, newSize, item.gx, item.gy);
    return { ...item, gx: nextPos.gx, gy: nextPos.gy };
  });

  // Tách riêng các bếp trong Nhà bếp tình cờ chạm 2 ô cửa thông mới để dịch gọn sang ô trống kề cận (giữ 100% stoveState!)
  const stableItems: PlacedFurniture[] = [];
  const collidingStoves: PlacedFurniture[] = [];

  for (const item of shiftedRaw) {
    const meta = CATALOG_MAP.get(item.itemId);
    if (meta?.category === 'stove' && doesStoveTouchKitchenDoorwayOrOut(newSize, item)) {
      collidingStoves.push(item);
    } else {
      stableItems.push(item);
    }
  }

  const nextInventory: Record<string, number> = { ...inventory };
  let relocatedKitchenStoves = 0;
  let stoveRescueCount = 0;

  for (const stove of collidingStoves) {
    const spot = findNearestValidKitchenTile(newSize, stableItems, stove);
    if (spot) {
      stableItems.push({ ...stove, gx: spot.gx, gy: spot.gy });
      relocatedKitchenStoves += 1;
    } else {
      nextInventory[stove.itemId] = (nextInventory[stove.itemId] ?? 0) + 1;
      stoveRescueCount += 1;
    }
  }

  const rescued = rescueDoorwayBlockedFurniture(newSize, stableItems, nextInventory);

  const nextHazards = floorHazards
    .map((hz) => {
      const p = shiftCoordinateForCenterDoorResize(oldSize, newSize, hz.gx, hz.gy);
      return { ...hz, gx: p.gx, gy: p.gy };
    })
    .filter((hz) => hz.gx >= 0 && hz.gx < newSize && hz.gy >= 0 && hz.gy < newSize + 4);

  return {
    furniture: rescued.furniture,
    inventory: rescued.inventory,
    floorHazards: nextHazards,
    relocatedKitchenStoves,
    rescuedCount: rescued.rescuedCount + stoveRescueCount,
  };
}
