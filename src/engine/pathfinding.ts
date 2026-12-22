import { KITCHEN_DEPTH, SIDEWALK_TOTAL_ROWS } from '../constants/balance';
import { CATALOG_MAP, getDoorSpan, getKitchenDoorSpan } from '../constants/starterData';
import type { ArchitectLayout } from '../types/architect';
import type { Direction, FurnitureCatalogItem, GridPos, GridSize, PlacedFurniture } from '../types/game';
import { buildArchitectNavLayers } from './architect/architectNavBuilder';
import { runZeroGcAStar } from './astarKernel';
import { getRotatedSpan } from './isoMath';

// ============================================================================
// PATHFINDING A* V2.2.1: CACHED NAV GRID, CLUSTER REACH NHÀ BẾP & ZERO-GC A*
// ============================================================================

export interface PathResult {
  path: GridPos[];
  blocked: boolean;
}

export interface NavigationGrid {
  size: GridSize;
  cols: number; // gridSize + KITCHEN_DEPTH (5 ô Nhà bếp bên phải)
  rows: number; // gridSize + SIDEWALK_TOTAL_ROWS (4 hàng vỉa hè)
  doorGx: number;
  doorLeft: number;
  doorRight: number;
  kitchenDoorTop: number;
  kitchenDoorBottom: number;
  version: number;
  cells: Uint8Array; // 0 = đi được, 1 = vật cản cứng / góc ngoài Nhà bếp, 2 = ghế ngồi
  elevations?: Uint8Array;
  stairs?: Int8Array;
  blockedN?: Uint8Array;
  blockedW?: Uint8Array;
  customMask?: Uint8Array;
}

const MAX_PATH_CACHE_SIZE = 2048;
const KITCHEN_CLUSTER_REACH_RADIUS = 5;
const pathCache = new Map<string, PathResult>();
let cachedVersion = -1;

const ORTHO_DX = [1, 0, -1, 0] as const;
const ORTHO_DY = [0, 1, 0, -1] as const;

type NavRegion = 'indoor' | 'kitchen' | 'outdoor';

function getNavRegion(nav: NavigationGrid, gx: number, gy: number): NavRegion {
  if (gx >= nav.size) return 'kitchen';
  if (gy >= nav.size) return 'outdoor';
  return 'indoor';
}

export function buildNavigationGrid(
  size: GridSize,
  furniture: readonly PlacedFurniture[],
  version: number,
  catalogLookup: (itemId: string) => FurnitureCatalogItem | undefined = (id) => CATALOG_MAP.get(id),
  architectLayout?: ArchitectLayout | null
): NavigationGrid {
  const layers = architectLayout?.customized ? buildArchitectNavLayers(size, architectLayout) : null;
  const cols = layers ? layers.cols : size + KITCHEN_DEPTH;
  const rows = layers ? layers.rows : size + SIDEWALK_TOTAL_ROWS;
  const cells = new Uint8Array(cols * rows);

  if (!layers) {
    for (let gy = size; gy < rows; gy++) {
      for (let gx = size; gx < cols; gx++) cells[gy * cols + gx] = 1;
    }
  }

  for (const item of furniture) {
    const meta = catalogLookup(item.itemId);
    if (!meta || meta.category === 'floor' || meta.category === 'wall') continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
    const code = meta.category === 'chair' ? 2 : 1;
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        const tx = item.gx + dx;
        const ty = item.gy + dy;
        if (tx >= 0 && tx < cols && ty >= 0 && ty < rows) cells[ty * cols + tx] = code;
      }
    }
  }

  const door = getDoorSpan(size);
  const kDoor = getKitchenDoorSpan(size);
  return {
    size, cols, rows, doorGx: door.leftGx, doorLeft: door.leftGx, doorRight: door.rightGx,
    kitchenDoorTop: kDoor.topGy, kitchenDoorBottom: kDoor.bottomGy, version, cells,
    elevations: layers?.elevations, stairs: layers?.stairs,
    blockedN: layers?.blockedN, blockedW: layers?.blockedW, customMask: layers?.customMask,
  };
}

export function isInsideNav(nav: NavigationGrid, gx: number, gy: number): boolean {
  if (gx < 0 || gx >= nav.cols || gy < 0 || gy >= nav.rows) return false;
  if (nav.customMask) return nav.customMask[gy * nav.cols + gx] === 1;
  if (gx >= nav.size && gy >= nav.size) return false;
  return true;
}

export function isInsideGrid(size: number, gx: number, gy: number): boolean {
  return gx >= 0 && gx < size && gy >= 0 && gy < size;
}

export function isWalkableCell(nav: NavigationGrid, gx: number, gy: number): boolean {
  if (!isInsideNav(nav, gx, gy)) return false;
  return nav.cells[gy * nav.cols + gx] === 0;
}

export function isPassableCell(nav: NavigationGrid, gx: number, gy: number): boolean {
  if (!isInsideNav(nav, gx, gy)) return false;
  const v = nav.cells[gy * nav.cols + gx];
  return v === 0 || v === 2;
}

export function findNearestWalkableTile(nav: NavigationGrid, gx: number, gy: number): GridPos | null {
  const sx = Math.round(gx);
  const sy = Math.round(gy);
  const wantRegion = getNavRegion(nav, sx, sy);
  if (isPassableCell(nav, sx, sy)) return { gx: sx, gy: sy };
  for (let r = 1; r <= 4; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const nx = sx + dx;
        const ny = sy + dy;
        if (!isPassableCell(nav, nx, ny)) continue;
        if (getNavRegion(nav, nx, ny) !== wantRegion) continue;
        return { gx: nx, gy: ny };
      }
    }
  }
  return null;
}

export function findPathAStar(
  nav: NavigationGrid,
  startGx: number,
  startGy: number,
  goalGx: number,
  goalGy: number,
  allowGoalOccupied = false
): PathResult {
  const sx = Math.round(startGx);
  const sy = Math.round(startGy);
  const tx = Math.round(goalGx);
  const ty = Math.round(goalGy);

  if (!isInsideNav(nav, sx, sy) || !isInsideNav(nav, tx, ty)) return { path: [], blocked: true };
  if (sx === tx && sy === ty) return { path: [], blocked: false };

  if (cachedVersion !== nav.version) {
    pathCache.clear();
    cachedVersion = nav.version;
  }

  const cacheKey = `${sx},${sy}->${tx},${ty}:${allowGoalOccupied ? 1 : 0}`;
  const hit = pathCache.get(cacheKey);
  if (hit) return hit;

  if (!allowGoalOccupied && nav.cells[ty * nav.cols + tx] === 1) {
    const blockedRes: PathResult = { path: [], blocked: true };
    storeCache(cacheKey, blockedRes);
    return blockedRes;
  }

  const res = runZeroGcAStar(nav, sx, sy, tx, ty, allowGoalOccupied);
  storeCache(cacheKey, res);
  return res;
}

// Tìm ô sàn đi bộ gần nhất cùng vùng (Nhà bếp: r<=5, Bàn trong quán/vỉa hè bị kẹp ghế-tường: r<=3)
function findClusterRangedStandingTiles(
  nav: NavigationGrid,
  target: PlacedFurniture,
  spanX: number,
  spanY: number,
  startGx: number,
  startGy: number,
  targetRegion: NavRegion,
  maxRadius: number
): GridPos[] {
  const visited = new Set<number>();
  const queue: { gx: number; gy: number; dist: number }[] = [];
  const nearEdge: { gx: number; gy: number; dist: number; isChair: number }[] = [];
  const farEdge: { gx: number; gy: number; dist: number; isChair: number }[] = [];

  for (let dx = 0; dx < spanX; dx++) {
    for (let dy = 0; dy < spanY; dy++) {
      const gx = target.gx + dx;
      const gy = target.gy + dy;
      visited.add(gy * nav.cols + gx);
      queue.push({ gx, gy, dist: 0 });
    }
  }

  let head = 0;
  let expanded = 0;
  while (head < queue.length && expanded < 180) {
    const cur = queue[head++];
    expanded += 1;
    if (cur.dist >= maxRadius + 2) continue;
    for (let d = 0; d < 4; d++) {
      const nx = cur.gx + ORTHO_DX[d];
      const ny = cur.gy + ORTHO_DY[d];
      if (!isInsideNav(nav, nx, ny) || getNavRegion(nav, nx, ny) !== targetRegion) continue;
      const nIdx = ny * nav.cols + nx;
      if (visited.has(nIdx)) continue;
      visited.add(nIdx);
      const nextDist = cur.dist + 1;
      const cellVal = nav.cells[nIdx];
      if (cellVal === 0 || (targetRegion !== 'kitchen' && cellVal === 2)) {
        const entry = { gx: nx, gy: ny, dist: nextDist, isChair: cellVal === 2 ? 1 : 0 };
        if (nextDist <= maxRadius) nearEdge.push(entry);
        else farEdge.push(entry);
        if (cellVal === 2) queue.push({ gx: nx, gy: ny, dist: nextDist });
      } else if (cellVal === 1) {
        queue.push({ gx: nx, gy: ny, dist: nextDist });
      }
    }
  }

  const chosen = nearEdge.length > 0 ? nearEdge : farEdge;
  chosen.sort((a, b) => {
    if (a.isChair !== b.isChair) return a.isChair - b.isChair;
    if (a.dist !== b.dist) return a.dist - b.dist;
    return (
      Math.abs(a.gx - startGx) + Math.abs(a.gy - startGy) -
      (Math.abs(b.gx - startGx) + Math.abs(b.gy - startGy))
    );
  });
  return chosen.map((c) => ({ gx: c.gx, gy: c.gy }));
}

export function findPathToFurnitureInteraction(
  nav: NavigationGrid,
  startGx: number,
  startGy: number,
  target: PlacedFurniture,
  width: number,
  depth: number,
  avoidTileKeys?: ReadonlySet<number>
): PathResult {
  const { spanX, spanY } = getRotatedSpan(width, depth, target.rotation);
  const orthoCandidates: GridPos[] = [];
  const diagCandidates: GridPos[] = [
    { gx: target.gx - 1, gy: target.gy - 1 },
    { gx: target.gx + spanX, gy: target.gy - 1 },
    { gx: target.gx - 1, gy: target.gy + spanY },
    { gx: target.gx + spanX, gy: target.gy + spanY },
  ];
  const frontVec = directionToVector(target.rotation);
  const targetRegion = getNavRegion(nav, target.gx, target.gy);

  for (let dx = 0; dx < spanX; dx++) {
    orthoCandidates.push({ gx: target.gx + dx, gy: target.gy - 1 });
    orthoCandidates.push({ gx: target.gx + dx, gy: target.gy + spanY });
  }
  for (let dy = 0; dy < spanY; dy++) {
    orthoCandidates.push({ gx: target.gx - 1, gy: target.gy + dy });
    orthoCandidates.push({ gx: target.gx + spanX, gy: target.gy + dy });
  }

  const centerFx = target.gx + spanX * 0.5;
  const centerFy = target.gy + spanY * 0.5;
  const filterSide = (c: GridPos, allowChair: boolean) => {
    if (allowChair ? !isPassableCell(nav, c.gx, c.gy) : !isWalkableCell(nav, c.gx, c.gy)) return false;
    return getNavRegion(nav, c.gx, c.gy) === targetRegion;
  };
  const sortCands = (list: GridPos[]) =>
    list.sort((a, b) => {
      if (avoidTileKeys && avoidTileKeys.size > 0) {
        const aBusy = avoidTileKeys.has(a.gy * nav.cols + a.gx) ? 1 : 0;
        const bBusy = avoidTileKeys.has(b.gy * nav.cols + b.gx) ? 1 : 0;
        if (aBusy !== bBusy) return aBusy - bBusy;
      }
      const aFront = (a.gx + 0.5 - centerFx) * frontVec.gx + (a.gy + 0.5 - centerFy) * frontVec.gy;
      const bFront = (b.gx + 0.5 - centerFx) * frontVec.gx + (b.gy + 0.5 - centerFy) * frontVec.gy;
      if (Math.abs(bFront - aFront) > 0.25) return bFront - aFront;
      return (
        Math.abs(a.gx - startGx) + Math.abs(a.gy - startGy) -
        (Math.abs(b.gx - startGx) + Math.abs(b.gy - startGy))
      );
    });

  const tiers: GridPos[][] = [
    sortCands(orthoCandidates.filter((c) => filterSide(c, false))),
    sortCands(diagCandidates.filter((c) => filterSide(c, false))),
    sortCands(orthoCandidates.filter((c) => filterSide(c, true) && !isWalkableCell(nav, c.gx, c.gy))),
    sortCands(diagCandidates.filter((c) => filterSide(c, true) && !isWalkableCell(nav, c.gx, c.gy))),
  ];

  const effStart = findNearestWalkableTile(nav, startGx, startGy) ?? {
    gx: Math.round(startGx),
    gy: Math.round(startGy),
  };

  for (const tier of tiers) {
    for (const goal of tier) {
      const res = findPathAStar(nav, effStart.gx, effStart.gy, goal.gx, goal.gy, false);
      if (!res.blocked) return res;
    }
  }

  // Cluster / Ranged Reach: áp dụng cho CẢ cụm bếp Nhà bếp (r<=5) lẫn bàn đa ô / vỉa hè kẹp ghế-tường (r<=3)
  const rangedRadius = targetRegion === 'kitchen' ? KITCHEN_CLUSTER_REACH_RADIUS : 3;
  const clusterEdges = findClusterRangedStandingTiles(
    nav, target, spanX, spanY, effStart.gx, effStart.gy, targetRegion, rangedRadius
  );
  for (const goal of clusterEdges) {
    const res = findPathAStar(nav, effStart.gx, effStart.gy, goal.gx, goal.gy, false);
    if (!res.blocked) return res;
  }
  return { path: [], blocked: true };
}

export function directionToVector(dir: Direction): GridPos {
  switch (dir) {
    case 0: return { gx: 1, gy: 0 };
    case 1: return { gx: 0, gy: 1 };
    case 2: return { gx: -1, gy: 0 };
    case 3: return { gx: 0, gy: -1 };
  }
}

export function vectorToDirection(dx: number, dy: number, fallback: Direction = 0): Direction {
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > 0.01) return 0;
    if (dx < -0.01) return 2;
  } else {
    if (dy > 0.01) return 1;
    if (dy < -0.01) return 3;
  }
  return fallback;
}

function storeCache(key: string, value: PathResult): void {
  if (pathCache.size >= MAX_PATH_CACHE_SIZE) {
    const firstKey = pathCache.keys().next().value;
    if (firstKey) pathCache.delete(firstKey);
  }
  pathCache.set(key, value);
}
