import { KITCHEN_DEPTH, SIDEWALK_TOTAL_ROWS } from '../../constants/balance';
import type { ArchitectLayout } from '../../types/architect';
import type { GridSize } from '../../types/game';
import { isBlockingPartitionKind } from './architectCreativeOps';
import { parseArchTileKey } from './architectGrid';

// ============================================================================
// XÂY DỰNG LƯỚI CAO ĐỘ +1, CẦU THANG & VÁCH NGĂN CHO A* PATHFINDING (V3.1.0)
// ============================================================================

export interface ArchitectNavLayers {
  cols: number;
  rows: number;
  elevations: Uint8Array;
  stairs: Int8Array;
  blockedN: Uint8Array;
  blockedW: Uint8Array;
  customMask: Uint8Array;
}

export function buildArchitectNavLayers(
  size: GridSize,
  architectLayout: ArchitectLayout
): ArchitectNavLayers {
  const cols = Math.max(size + KITCHEN_DEPTH, architectLayout.campusSize);
  const rows = Math.max(size + SIDEWALK_TOTAL_ROWS, architectLayout.campusSize + SIDEWALK_TOTAL_ROWS);
  const total = cols * rows;
  const elevations = new Uint8Array(total);
  const stairs = new Int8Array(total).fill(-1);
  const blockedN = new Uint8Array(total);
  const blockedW = new Uint8Array(total);
  const customMask = new Uint8Array(total);

  for (let gy = size; gy < size + SIDEWALK_TOTAL_ROWS && gy < rows; gy++) {
    for (let gx = 0; gx < size && gx < cols; gx++) {
      customMask[gy * cols + gx] = 1;
    }
  }
  for (const [k, tile] of Object.entries(architectLayout.tiles)) {
    const { gx, gy } = parseArchTileKey(k);
    if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
    const idx = gy * cols + gx;
    customMask[idx] = 1;
    elevations[idx] = tile.elevation;
    stairs[idx] = tile.stairDir !== undefined ? tile.stairDir : -1;
  }
  for (const [ek, edge] of Object.entries(architectLayout.edges)) {
    if (!isBlockingPartitionKind(edge.kind)) {
      continue;
    }
    const side = ek[0];
    const { gx, gy } = parseArchTileKey(ek.slice(2));
    if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
    const idx = gy * cols + gx;
    if (side === 'N') blockedN[idx] = 1;
    else if (side === 'W') blockedW[idx] = 1;
  }

  return { cols, rows, elevations, stairs, blockedN, blockedW, customMask };
}
