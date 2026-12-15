import { SIDEWALK_TOTAL_ROWS } from '../constants/balance';
import { CATALOG_MAP, getDoorSpan } from '../constants/starterData';
import type { Direction, FurnitureCatalogItem, GridPos, GridSize, PlacedFurniture } from '../types/game';
import { getRotatedSpan } from './isoMath';

// ============================================================================
// PATHFINDING A* V2.1.3: NỘI THẤT <-> CỬA ĐÔI 2 Ô <-> TRỌN 4 HÀNG VỈA HÈ
// ============================================================================

export interface PathResult {
  path: GridPos[];
  blocked: boolean;
}

export interface NavigationGrid {
  size: GridSize;
  rows: number; // gridSize + 4 (sàn trong quán + trọn 4 hàng vỉa hè)
  doorGx: number;
  doorLeft: number;
  doorRight: number;
  version: number;
  cells: Uint8Array; // 0 = đi được, 1 = vật cản cứng, 2 = ghế ngồi
}

const MAX_PATH_CACHE_SIZE = 640;
const pathCache = new Map<string, PathResult>();
let cachedVersion = -1;

const ORTHO_DIRS: readonly GridPos[] = [
  { gx: 1, gy: 0 },
  { gx: 0, gy: 1 },
  { gx: -1, gy: 0 },
  { gx: 0, gy: -1 },
];

export function buildNavigationGrid(
  size: GridSize,
  furniture: readonly PlacedFurniture[],
  version: number,
  catalogLookup: (itemId: string) => FurnitureCatalogItem | undefined = (id) => CATALOG_MAP.get(id)
): NavigationGrid {
  const rows = size + SIDEWALK_TOTAL_ROWS;
  const cells = new Uint8Array(size * rows);
  for (const item of furniture) {
    const meta = catalogLookup(item.itemId);
    if (!meta || meta.category === 'floor' || meta.category === 'wall') continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
    const code = meta.category === 'chair' ? 2 : 1;
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        const tx = item.gx + dx;
        const ty = item.gy + dy;
        if (tx >= 0 && tx < size && ty >= 0 && ty < rows) {
          cells[ty * size + tx] = code;
        }
      }
    }
  }
  const door = getDoorSpan(size);
  return { size, rows, doorGx: door.leftGx, doorLeft: door.leftGx, doorRight: door.rightGx, version, cells };
}

export function isInsideNav(nav: NavigationGrid, gx: number, gy: number): boolean {
  return gx >= 0 && gx < nav.size && gy >= 0 && gy < nav.rows;
}

export function isInsideGrid(size: number, gx: number, gy: number): boolean {
  return gx >= 0 && gx < size && gy >= 0 && gy < size;
}

export function isWalkableCell(nav: NavigationGrid, gx: number, gy: number): boolean {
  if (!isInsideNav(nav, gx, gy)) return false;
  return nav.cells[gy * nav.size + gx] === 0;
}

export function isPassableCell(nav: NavigationGrid, gx: number, gy: number): boolean {
  if (!isInsideNav(nav, gx, gy)) return false;
  const v = nav.cells[gy * nav.size + gx];
  return v === 0 || v === 2;
}

export function findNearestWalkableTile(nav: NavigationGrid, gx: number, gy: number): GridPos | null {
  const sx = Math.round(gx);
  const sy = Math.round(gy);
  const wantOutdoor = sy >= nav.size;
  if (isPassableCell(nav, sx, sy)) return { gx: sx, gy: sy };
  for (let r = 1; r <= 4; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const nx = sx + dx;
        const ny = sy + dy;
        if (!isPassableCell(nav, nx, ny)) continue;
        if ((ny >= nav.size) !== wantOutdoor) continue;
        return { gx: nx, gy: ny };
      }
    }
  }
  return null;
}

function canCrossFrontWall(nav: NavigationGrid, cx: number, cy: number, ny: number): boolean {
  const crossingOut = cy === nav.size - 1 && ny === nav.size;
  const crossingIn = cy === nav.size && ny === nav.size - 1;
  if (!crossingOut && !crossingIn) return true;
  return cx === nav.doorLeft || cx === nav.doorRight;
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

  if (!isInsideNav(nav, sx, sy) || !isInsideNav(nav, tx, ty)) {
    return { path: [], blocked: true };
  }
  if (sx === tx && sy === ty) {
    return { path: [], blocked: false };
  }

  if (cachedVersion !== nav.version) {
    pathCache.clear();
    cachedVersion = nav.version;
  }

  const cacheKey = `${sx},${sy}->${tx},${ty}:${allowGoalOccupied ? 1 : 0}`;
  const hit = pathCache.get(cacheKey);
  if (hit) return hit;

  const goalCell = nav.cells[ty * nav.size + tx];
  if (!allowGoalOccupied && goalCell === 1) {
    const res: PathResult = { path: [], blocked: true };
    storeCache(cacheKey, res);
    return res;
  }

  const total = nav.size * nav.rows;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int16Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const openList: number[] = [];

  const startIdx = sy * nav.size + sx;
  const goalIdx = ty * nav.size + tx;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.abs(tx - sx) + Math.abs(ty - sy);
  openList.push(startIdx);

  while (openList.length > 0) {
    let bestPos = 0;
    let currentIdx = openList[0];
    let bestF = fScore[currentIdx];
    for (let i = 1; i < openList.length; i++) {
      const candidate = openList[i];
      if (fScore[candidate] < bestF) {
        bestF = fScore[candidate];
        currentIdx = candidate;
        bestPos = i;
      }
    }

    openList[bestPos] = openList[openList.length - 1];
    openList.pop();

    if (currentIdx === goalIdx) {
      const path: GridPos[] = [];
      let cur = goalIdx;
      while (cur !== startIdx && cur !== -1) {
        path.push({ gx: cur % nav.size, gy: Math.floor(cur / nav.size) });
        cur = cameFrom[cur];
      }
      path.reverse();
      const res: PathResult = { path, blocked: false };
      storeCache(cacheKey, res);
      return res;
    }

    closed[currentIdx] = 1;
    const cx = currentIdx % nav.size;
    const cy = Math.floor(currentIdx / nav.size);

    for (const d of ORTHO_DIRS) {
      const nx = cx + d.gx;
      const ny = cy + d.gy;
      if (!isInsideNav(nav, nx, ny)) continue;
      if (!canCrossFrontWall(nav, cx, cy, ny)) continue;

      const nIdx = ny * nav.size + nx;
      if (closed[nIdx]) continue;

      const isGoal = nIdx === goalIdx;
      const cellVal = nav.cells[nIdx];
      // Ô trống (0) chi phí 1; ghế ngồi (2) cho phép lách qua với chi phí cao hơn (+4) để không kẹt lối đi
      if (cellVal === 1 && !(isGoal && allowGoalOccupied)) continue;

      const stepCost = cellVal === 2 ? 4 : 1;
      const tentativeG = gScore[currentIdx] + stepCost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = currentIdx;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.abs(tx - nx) + Math.abs(ty - ny);
        if (!openList.includes(nIdx)) {
          openList.push(nIdx);
        }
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
  const targetIsOutdoor = target.gy >= nav.size;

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
    return (c.gy >= nav.size) === targetIsOutdoor;
  };
  const sortCands = (list: GridPos[]) =>
    list.sort((a, b) => {
      const aFront = (a.gx + 0.5 - centerFx) * frontVec.gx + (a.gy + 0.5 - centerFy) * frontVec.gy;
      const bFront = (b.gx + 0.5 - centerFx) * frontVec.gx + (b.gy + 0.5 - centerFy) * frontVec.gy;
      if (Math.abs(bFront - aFront) > 0.25) return bFront - aFront;
      return (
        Math.abs(a.gx - startGx) +
        Math.abs(a.gy - startGy) -
        (Math.abs(b.gx - startGx) + Math.abs(b.gy - startGy))
      );
    });

  // Ưu tiên 1: ô trống trực giao -> 2: ô trống góc chéo (bếp/quầy sát góc tường (0,0)) -> 3: ô có ghế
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
    case 0:
      return { gx: 1, gy: 0 };
    case 1:
      return { gx: 0, gy: 1 };
    case 2:
      return { gx: -1, gy: 0 };
    case 3:
      return { gx: 0, gy: -1 };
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
