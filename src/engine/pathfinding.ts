import { KITCHEN_DEPTH, SIDEWALK_TOTAL_ROWS } from '../constants/balance';
import { CATALOG_MAP, getDoorSpan, getKitchenDoorSpan } from '../constants/starterData';
import type { Direction, FurnitureCatalogItem, GridPos, GridSize, PlacedFurniture } from '../types/game';
import { getRotatedSpan } from './isoMath';

// ============================================================================
// PATHFINDING A* V2.2: SẢNH CHÍNH <-> CỬA THÔNG 2 Ô <-> NHÀ BẾP 5 Ô & VỈA HÈ 4 Ô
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
}

const MAX_PATH_CACHE_SIZE = 720;
const pathCache = new Map<string, PathResult>();
let cachedVersion = -1;

const ORTHO_DIRS: readonly GridPos[] = [
  { gx: 1, gy: 0 },
  { gx: 0, gy: 1 },
  { gx: -1, gy: 0 },
  { gx: 0, gy: -1 },
];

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
  catalogLookup: (itemId: string) => FurnitureCatalogItem | undefined = (id) => CATALOG_MAP.get(id)
): NavigationGrid {
  const cols = size + KITCHEN_DEPTH;
  const rows = size + SIDEWALK_TOTAL_ROWS;
  const cells = new Uint8Array(cols * rows);

  // Góc chết ngoài mặt trước phòng Nhà bếp (gx >= size && gy >= size) là bãi cỏ/vỉa hè không đi qua
  for (let gy = size; gy < rows; gy++) {
    for (let gx = size; gx < cols; gx++) {
      cells[gy * cols + gx] = 1;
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
        if (tx >= 0 && tx < cols && ty >= 0 && ty < rows) {
          cells[ty * cols + tx] = code;
        }
      }
    }
  }

  const door = getDoorSpan(size);
  const kDoor = getKitchenDoorSpan(size);
  return {
    size,
    cols,
    rows,
    doorGx: door.leftGx,
    doorLeft: door.leftGx,
    doorRight: door.rightGx,
    kitchenDoorTop: kDoor.topGy,
    kitchenDoorBottom: kDoor.bottomGy,
    version,
    cells,
  };
}

export function isInsideNav(nav: NavigationGrid, gx: number, gy: number): boolean {
  if (gx < 0 || gx >= nav.cols || gy < 0 || gy >= nav.rows) return false;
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

function canCrossWalls(nav: NavigationGrid, cx: number, cy: number, nx: number, ny: number): boolean {
  // 1. Cửa chính 2 ô giữa Sảnh chính (gy = size - 1) <-> Vỉa hè (gy = size)
  if ((cy === nav.size - 1 && ny === nav.size) || (cy === nav.size && ny === nav.size - 1)) {
    if (cx !== nav.doorLeft && cx !== nav.doorRight) return false;
  }
  // 2. Cửa thông 2 ô giữa Sảnh chính (gx = size - 1) <-> Nhà bếp (gx = size)
  if ((cx === nav.size - 1 && nx === nav.size) || (cx === nav.size && nx === nav.size - 1)) {
    if (cy !== nav.kitchenDoorTop && cy !== nav.kitchenDoorBottom) return false;
  }
  return true;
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

  const goalCell = nav.cells[ty * nav.cols + tx];
  if (!allowGoalOccupied && goalCell === 1) {
    const res: PathResult = { path: [], blocked: true };
    storeCache(cacheKey, res);
    return res;
  }

  const total = nav.cols * nav.rows;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const openList: number[] = [];

  const startIdx = sy * nav.cols + sx;
  const goalIdx = ty * nav.cols + tx;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.abs(tx - sx) + Math.abs(ty - sy);
  openList.push(startIdx);

  while (openList.length > 0) {
    let bestPos = 0;
    let currentIdx = openList[0];
    let bestF = fScore[currentIdx];
    for (let i = 1; i < openList.length; i++) {
      const cand = openList[i];
      if (fScore[cand] < bestF) {
        bestF = fScore[cand];
        currentIdx = cand;
        bestPos = i;
      }
    }

    openList[bestPos] = openList[openList.length - 1];
    openList.pop();

    if (currentIdx === goalIdx) {
      const path: GridPos[] = [];
      let cur = goalIdx;
      while (cur !== startIdx && cur !== -1) {
        path.push({ gx: cur % nav.cols, gy: Math.floor(cur / nav.cols) });
        cur = cameFrom[cur];
      }
      path.reverse();
      const res: PathResult = { path, blocked: false };
      storeCache(cacheKey, res);
      return res;
    }

    closed[currentIdx] = 1;
    const cx = currentIdx % nav.cols;
    const cy = Math.floor(currentIdx / nav.cols);

    for (const d of ORTHO_DIRS) {
      const nx = cx + d.gx;
      const ny = cy + d.gy;
      if (!isInsideNav(nav, nx, ny)) continue;
      if (!canCrossWalls(nav, cx, cy, nx, ny)) continue;

      const nIdx = ny * nav.cols + nx;
      if (closed[nIdx]) continue;

      const isGoal = nIdx === goalIdx;
      const cellVal = nav.cells[nIdx];
      if (cellVal === 1 && !(isGoal && allowGoalOccupied)) continue;

      const stepCost = cellVal === 2 ? 4 : 1;
      const tentativeG = gScore[currentIdx] + stepCost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = currentIdx;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.abs(tx - nx) + Math.abs(ty - ny);
        if (!openList.includes(nIdx)) openList.push(nIdx);
      }
    }
  }

  const blockedRes: PathResult = { path: [], blocked: true };
  storeCache(cacheKey, blockedRes);
  return blockedRes;
}

export function findPathToFurnitureInteraction(
  nav: NavigationGrid,
  startGx: number,
  startGy: number,
  target: PlacedFurniture,
  width: number,
  depth: number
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
