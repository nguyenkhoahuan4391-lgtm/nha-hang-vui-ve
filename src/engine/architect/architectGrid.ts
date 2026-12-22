import { EXPANSION_TIERS, KITCHEN_DEPTH } from '../../constants/balance';
import { getDoorSpan, getKitchenDoorSpan } from '../../constants/starterData';
import type {
  ArchitectEdgePartition,
  ArchitectEdgeSide,
  ArchitectElevation,
  ArchitectLayout,
  ArchitectPartitionKind,
  ArchitectRiserStyle,
  ArchitectStairStyle,
  ArchitectTile,
  ArchitectTileZone,
} from '../../types/architect';
import { ARCHITECT_CAMPUS_MIN } from '../../types/architect';
import type { Direction, GridSize } from '../../types/game';
import { isBlockingPartitionKind } from './architectCreativeOps';

// ============================================================================
// HÀM TIỆN ÍCH LƯỚI KIẾN TRÚC SƯ V3.1.0 (TILE CRUD, FLOOD FILL, MIGRATION V6 -> V7)
// ============================================================================

export function archTileKey(gx: number, gy: number): string {
  return `${gx},${gy}`;
}

export function archEdgeKey(side: ArchitectEdgeSide, gx: number, gy: number): string {
  return `${side}:${gx},${gy}`;
}

export function parseArchTileKey(key: string): { gx: number; gy: number } {
  const idx = key.indexOf(',');
  return { gx: Number(key.slice(0, idx)), gy: Number(key.slice(idx + 1)) };
}

export function computeTileBudgetForGridSize(gridSize: GridSize): number {
  const tierIdx = Math.max(0, EXPANSION_TIERS.findIndex((t) => t.size === gridSize));
  const legacyTiles = gridSize * gridSize + gridSize * KITCHEN_DEPTH;
  // Luôn dư tối thiểu +24 ô so với khung vuông cũ để người chơi thoải mái vẽ chữ L / U / sân vườn
  return Math.max(128, legacyTiles + 24 + tierIdx * 8);
}

export function createArchitectLayoutFromLegacySquare(
  gridSize: GridSize,
  floorId: string,
  wallId: string
): ArchitectLayout {
  const campusSize = Math.max(ARCHITECT_CAMPUS_MIN, gridSize + KITCHEN_DEPTH);
  const tiles: Record<string, ArchitectTile> = {};
  const edges: Record<string, ArchitectEdgePartition> = {};

  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = 0; gx < gridSize; gx++) {
      tiles[archTileKey(gx, gy)] = { zone: 'indoor', floorId, elevation: 0 };
    }
    for (let kx = 0; kx < KITCHEN_DEPTH; kx++) {
      const gx = gridSize + kx;
      tiles[archTileKey(gx, gy)] = {
        zone: 'kitchen',
        floorId: (gx + gy) % 2 === 1 ? 'kitchen_tile_b' : 'kitchen_tile_a',
        elevation: 0,
      };
    }
  }

  // Cửa chính 2 ô ở mặt tiền (cạnh N của hàng gy = gridSize)
  const door = getDoorSpan(gridSize);
  edges[archEdgeKey('N', door.leftGx, gridSize)] = { kind: 'door_main', wallId };
  edges[archEdgeKey('N', door.rightGx, gridSize)] = { kind: 'door_main', wallId };

  // Vách ngăn Sảnh <-> Nhà bếp dọc cạnh W của cột gx = gridSize (chừa 2 ô cửa thông)
  const kDoor = getKitchenDoorSpan(gridSize);
  for (let gy = 0; gy < gridSize; gy++) {
    if (gy >= kDoor.topGy && gy <= kDoor.bottomGy) {
      edges[archEdgeKey('W', gridSize, gy)] = { kind: 'arch', wallId };
    } else {
      edges[archEdgeKey('W', gridSize, gy)] = { kind: 'half_wall', wallId };
    }
  }

  return {
    customized: false,
    campusSize,
    tiles,
    edges,
    tileBudget: computeTileBudgetForGridSize(gridSize),
    revision: 1,
  };
}

export function cloneArchitectLayout(layout: ArchitectLayout): ArchitectLayout {
  const tiles: Record<string, ArchitectTile> = {};
  for (const [k, t] of Object.entries(layout.tiles)) tiles[k] = { ...t };
  const edges: Record<string, ArchitectEdgePartition> = {};
  for (const [k, e] of Object.entries(layout.edges)) edges[k] = { ...e };
  return {
    customized: layout.customized,
    campusSize: layout.campusSize,
    tiles,
    edges,
    tileBudget: layout.tileBudget,
    revision: layout.revision,
    paletteId: layout.paletteId,
    rugs: layout.rugs ? layout.rugs.map((r) => ({ ...r })) : [],
    wallDecors: layout.wallDecors ? layout.wallDecors.map((w) => ({ ...w })) : [],
  };
}

export function countArchitectTiles(layout: ArchitectLayout): number {
  return Object.keys(layout.tiles).length;
}

export function getTileElevation(layout: ArchitectLayout | null | undefined, gx: number, gy: number): ArchitectElevation {
  if (!layout) return 0;
  return layout.tiles[archTileKey(gx, gy)]?.elevation ?? 0;
}

export function getArchitectTile(layout: ArchitectLayout | null | undefined, gx: number, gy: number): ArchitectTile | null {
  if (!layout) return null;
  return layout.tiles[archTileKey(gx, gy)] ?? null;
}

export function paintArchitectTile(
  layout: ArchitectLayout,
  gx: number,
  gy: number,
  zone: ArchitectTileZone,
  floorId: string
): { next: ArchitectLayout; changed: boolean; error?: string } {
  if (gx < 0 || gy < 0 || gx >= layout.campusSize || gy >= layout.campusSize) {
    return { next: layout, changed: false, error: 'Ngoài phạm vi khuôn viên xây dựng!' };
  }
  const key = archTileKey(gx, gy);
  const existing = layout.tiles[key];
  if (!existing && countArchitectTiles(layout) >= layout.tileBudget) {
    return { next: layout, changed: false, error: `Đã dùng hết ${layout.tileBudget} ô ngân sách sàn! Hãy xóa bớt ô hoặc Mở rộng.` };
  }
  const tileFloor = zone === 'kitchen' ? ((gx + gy) % 2 === 1 ? 'kitchen_tile_b' : 'kitchen_tile_a') : floorId;
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  next.tiles[key] = {
    zone,
    floorId: tileFloor,
    elevation: existing?.elevation ?? 0,
    riserStyle: existing?.riserStyle,
    stairDir: existing?.stairDir,
    stairStyle: existing?.stairStyle,
    chamfer: existing?.chamfer,
    gardenFeature: existing?.gardenFeature,
  };
  return { next, changed: true };
}

// Xóa ô sàn MIỄN PHÍ 100% — tự động hoàn lại ngay +1 ô vào tileBudget
export function eraseArchitectTile(layout: ArchitectLayout, gx: number, gy: number): ArchitectLayout {
  const key = archTileKey(gx, gy);
  if (!layout.tiles[key]) return layout;
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  delete next.tiles[key];
  delete next.edges[archEdgeKey('N', gx, gy)];
  delete next.edges[archEdgeKey('W', gx, gy)];
  return next;
}

export function setArchitectTileElevation(
  layout: ArchitectLayout,
  gx: number,
  gy: number,
  elevation: ArchitectElevation,
  riserStyle: ArchitectRiserStyle = 'stone'
): ArchitectLayout {
  const key = archTileKey(gx, gy);
  const cur = layout.tiles[key];
  if (!cur) return layout;
  if (cur.elevation === elevation && (!elevation || cur.riserStyle === riserStyle) && cur.stairDir === undefined) {
    return layout;
  }
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  next.tiles[key] = {
    ...cur,
    elevation,
    riserStyle: elevation === 1 ? riserStyle : undefined,
    stairDir: undefined,
    stairStyle: undefined,
  };
  return next;
}

export function placeArchitectStair(
  layout: ArchitectLayout,
  gx: number,
  gy: number,
  dir: Direction,
  style: ArchitectStairStyle = 'wood'
): ArchitectLayout {
  const key = archTileKey(gx, gy);
  const cur = layout.tiles[key];
  if (!cur) return layout;
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  next.tiles[key] = {
    ...cur,
    elevation: 0,
    stairDir: dir,
    stairStyle: style,
  };
  return next;
}

export function setArchitectEdgePartition(
  layout: ArchitectLayout,
  side: ArchitectEdgeSide,
  gx: number,
  gy: number,
  kind: ArchitectPartitionKind | null,
  wallId?: string
): ArchitectLayout {
  const key = archEdgeKey(side, gx, gy);
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  if (kind === null) {
    delete next.edges[key];
  } else {
    next.edges[key] = { kind, wallId };
  }
  return next;
}

// Đổ vùng (Flood-Fill Paint Bucket) vật liệu sàn cho cả khu vực liền kề cùng vật liệu & phân khu
export function floodFillArchitectFloor(
  layout: ArchitectLayout,
  startGx: number,
  startGy: number,
  newFloorId: string
): ArchitectLayout {
  const startKey = archTileKey(startGx, startGy);
  const startTile = layout.tiles[startKey];
  if (!startTile || startTile.floorId === newFloorId) return layout;

  const targetFloor = startTile.floorId;
  const targetZone = startTile.zone;
  const next = cloneArchitectLayout(layout);
  const visited = new Set<string>([startKey]);
  const queue: [number, number][] = [[startGx, startGy]];
  const dirs: readonly [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  let head = 0;
  let filled = 0;
  while (head < queue.length && filled < 1024) {
    const [cx, cy] = queue[head++];
    const ck = archTileKey(cx, cy);
    const tile = next.tiles[ck];
    if (!tile) continue;
    tile.floorId = newFloorId;
    filled += 1;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const nk = archTileKey(nx, ny);
      if (visited.has(nk)) continue;
      const nt = next.tiles[nk];
      if (!nt || nt.floorId !== targetFloor || nt.zone !== targetZone) continue;
      visited.add(nk);
      queue.push([nx, ny]);
    }
  }
  next.customized = true;
  next.revision += 1;
  return next;
}

export function isArchitectEdgeBlocking(
  layout: ArchitectLayout,
  ax: number,
  ay: number,
  bx: number,
  by: number
): boolean {
  let edge: ArchitectEdgePartition | undefined;
  if (ax === bx && Math.abs(ay - by) === 1) {
    edge = layout.edges[archEdgeKey('N', ax, Math.max(ay, by))];
  } else if (ay === by && Math.abs(ax - bx) === 1) {
    edge = layout.edges[archEdgeKey('W', Math.max(ax, bx), ay)];
  }
  if (!edge) return false;
  return isBlockingPartitionKind(edge.kind);
}

export function getMainDoorAnchorTiles(layout: ArchitectLayout, fallbackGridSize: GridSize): { gx: number; gy: number }[] {
  const doors: { gx: number; gy: number }[] = [];
  for (const [key, edge] of Object.entries(layout.edges)) {
    if (edge.kind !== 'door_main') continue;
    const side = key[0] as ArchitectEdgeSide;
    const { gx, gy } = parseArchTileKey(key.slice(2));
    if (side === 'N') {
      if (layout.tiles[archTileKey(gx, gy - 1)]) doors.push({ gx, gy: gy - 1 });
      else if (layout.tiles[archTileKey(gx, gy)]) doors.push({ gx, gy });
    } else {
      if (layout.tiles[archTileKey(gx - 1, gy)]) doors.push({ gx: gx - 1, gy });
      else if (layout.tiles[archTileKey(gx, gy)]) doors.push({ gx, gy });
    }
  }
  if (doors.length === 0 && !layout.customized) {
    const span = getDoorSpan(fallbackGridSize);
    doors.push({ gx: span.leftGx, gy: fallbackGridSize - 1 }, { gx: span.rightGx, gy: fallbackGridSize - 1 });
  }
  return doors;
}
