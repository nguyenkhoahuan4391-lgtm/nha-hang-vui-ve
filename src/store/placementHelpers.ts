import { SIDEWALK_OUTDOOR_ROWS } from '../constants/balance';
import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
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
// KIỂM TRA VỊ TRÍ ĐẶT NỘI THẤT V2.1 (TRONG QUÁN + 2 Ô VỈA HÈ SÁT QUÁN + KHÓA CỬA)
// ============================================================================

export function sanitizeFurnitureState(furniture: readonly PlacedFurniture[]): PlacedFurniture[] {
  return furniture.map((item) => {
    const rawItem = item as PlacedFurniture & { activeDishId?: string | null };
    let next = item;
    if (item.stoveState) {
      const rawStatus = item.stoveState.status as string;
      const safeStatus: 'idle' | 'cooking' | 'ready' =
        rawStatus === 'spoiled' || rawStatus === 'burnt'
          ? 'ready'
          : rawStatus === 'cooking' || rawStatus === 'ready'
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

export function isOutdoorAllowedCategory(category: FurnitureCatalogItem['category']): boolean {
  return category === 'decor' || category === 'table' || category === 'chair';
}

export function isTileInPlaceableBounds(gridSize: GridSize, gx: number, gy: number): boolean {
  return gx >= 0 && gx < gridSize && gy >= 0 && gy < gridSize + SIDEWALK_OUTDOOR_ROWS;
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
  const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, rotation);
  const maxGy = gridSize + SIDEWALK_OUTDOOR_ROWS;
  if (gx < 0 || gy < 0 || gx + spanX > gridSize || gy + spanY > maxGy) return false;

  const touchesIndoor = gy < gridSize;
  const touchesOutdoor = gy + spanY > gridSize;

  // Cấm đặt vật phẩm nằm vắt ngang qua tường mặt tiền giữa sàn quán và vỉa hè
  if (touchesIndoor && touchesOutdoor) return false;

  if (touchesOutdoor) {
    // Chỉ cho đặt Đồ trang trí, Bàn ăn & Ghế ngồi ngoài 2 ô vỉa hè sát quán (Ô 1 & Ô 2)
    if (!isOutdoorAllowedCategory(catalog.category)) return false;
    // Khóa trống 2 ô ngay trước cửa ra vào chính để không bao giờ bít lối khách & nhân viên
    const doorGx = getDoorGx(gridSize);
    for (let dx = 0; dx < spanX; dx++) {
      if (gx + dx === doorGx) return false;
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
      return false;
    }
  }
  return true;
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
  for (let r = 1; r < gridSize + SIDEWALK_OUTDOOR_ROWS; r++) {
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
