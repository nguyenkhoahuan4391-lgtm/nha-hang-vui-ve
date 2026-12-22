import { CATALOG_MAP } from '../../constants/starterData';
import type { ArchitectLayout } from '../../types/architect';
import { ARCHITECT_CAMPUS_MIN, ELEVATION_STEP_PX } from '../../types/architect';
import type { GridSize, PlacedFurniture, SceneAgent } from '../../types/game';
import { getRotatedSpan } from '../isoMath';
import {
  archTileKey,
  computeTileBudgetForGridSize,
  getMainDoorAnchorTiles,
  getTileElevation,
  isArchitectEdgeBlocking,
  parseArchTileKey,
} from './architectGrid';
import { KITCHEN_DEPTH } from '../../constants/balance';

// ============================================================================
// ĐỒNG BỘ NỘI THẤT & NHÂN VẬT AN TOÀN KHI ÁP DỤNG BẢN VẼ KIẾN TRÚC SƯ (V3.1.1)
// Giữ đồ hợp lệ (kế thừa độ cao 0/+1), tự động cất đồ lỗi/ngoài sàn vào Kho
// ============================================================================

export function createBlankArchitectDraft(
  gridSize: GridSize,
  prevRevision: number
): ArchitectLayout {
  return {
    customized: true,
    campusSize: Math.max(ARCHITECT_CAMPUS_MIN, gridSize + KITCHEN_DEPTH),
    tiles: {},
    edges: {},
    tileBudget: computeTileBudgetForGridSize(gridSize),
    revision: prevRevision + 1,
    paletteId: 'warm_cream',
    rugs: [],
    wallDecors: [],
  };
}

export function isFurnitureValidOnArchitectLayout(
  layout: ArchitectLayout,
  item: PlacedFurniture
): boolean {
  const meta = CATALOG_MAP.get(item.itemId);
  if (!meta) return true;
  const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
  let baseElevation: 0 | 1 | null = null;

  for (let dx = 0; dx < spanX; dx++) {
    for (let dy = 0; dy < spanY; dy++) {
      const tx = item.gx + dx;
      const ty = item.gy + dy;
      const tile = layout.tiles[archTileKey(tx, ty)];
      if (!tile) return false;
      if (tile.stairDir !== undefined || tile.gardenFeature === 'garden_pond') return false;
      if (baseElevation === null) baseElevation = tile.elevation;
      else if (tile.elevation !== baseElevation) return false;

      if (meta.category === 'stove' && tile.zone !== 'kitchen') return false;
      if (meta.category !== 'stove' && meta.category !== 'decor' && tile.zone === 'kitchen') {
        return false;
      }

      if (dx + 1 < spanX && isArchitectEdgeBlocking(layout, tx, ty, tx + 1, ty)) return false;
      if (dy + 1 < spanY && isArchitectEdgeBlocking(layout, tx, ty, tx, ty + 1)) return false;
    }
  }
  return true;
}

export function reconcileFurnitureWithArchitectLayout(
  layout: ArchitectLayout,
  furniture: readonly PlacedFurniture[],
  inventory: Readonly<Record<string, number>>
): { kept: PlacedFurniture[]; inventory: Record<string, number>; stashedCount: number } {
  const kept: PlacedFurniture[] = [];
  const nextInv: Record<string, number> = { ...inventory };
  let stashedCount = 0;

  for (const item of furniture) {
    if (isFurnitureValidOnArchitectLayout(layout, item)) {
      kept.push(item);
    } else {
      nextInv[item.itemId] = (nextInv[item.itemId] ?? 0) + 1;
      stashedCount += 1;
    }
  }
  return { kept, inventory: nextInv, stashedCount };
}

export function relocateAgentsIntoArchitectLayout(
  agents: SceneAgent[],
  layout: ArchitectLayout,
  gridSize: GridSize
): void {
  const doors = getMainDoorAnchorTiles(layout, gridSize);
  let fallback = doors[0] ?? null;
  if (!fallback) {
    const firstKey = Object.keys(layout.tiles)[0];
    if (firstKey) fallback = parseArchTileKey(firstKey);
  }
  if (!fallback) return;

  const fallbackElevPx = getTileElevation(layout, fallback.gx, fallback.gy) * ELEVATION_STEP_PX;

  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (a.kind === 'pedestrian') continue;
    const tile = layout.tiles[archTileKey(Math.round(a.gx), Math.round(a.gy))];
    if (tile) {
      a.zOffset = tile.elevation * ELEVATION_STEP_PX;
      continue;
    }
    const anchor = doors.length > 0 ? doors[i % doors.length] : fallback;
    a.gx = anchor.gx;
    a.gy = anchor.gy;
    a.targetGx = anchor.gx;
    a.targetGy = anchor.gy;
    a.path = [];
    a.pathIndex = 0;
    a.zOffset = fallbackElevPx;
    if (a.kind === 'customer') {
      a.seatedChairUid = undefined;
      a.diningTableUid = undefined;
      a.state = 'idle';
      a.waitTimer = 0.25;
    } else {
      a.state = 'idle';
      a.targetFurnitureUid = undefined;
      a.waitTimer = 0.15;
    }
  }
}
