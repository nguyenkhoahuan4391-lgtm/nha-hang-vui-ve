import { CATALOG_MAP } from '../constants/starterData';
import type { Direction, FurnitureCatalogItem, GridPos, GridSize, PlacedFurniture } from '../types/game';
import { getRotatedSpan } from './isoMath';

// ============================================================================
// PATHFINDING A* THỜI GIAN THỰC + BỘ NHỚ ĐỆM LRU THEO PHIÊN BẢN BỐ CỤC QUÁN
// Giữ vững 60 FPS ngay cả trên đại sảnh 26x26 đông nhân viên & thực khách
// ============================================================================

export interface PathResult {
  path: GridPos[];
  blocked: boolean;
}

export interface NavigationGrid {
  size: GridSize;
  version: number;
  cells: Uint8Array; // 0 = đi được, 1 = vật cản cứng, 2 = ghế ngồi
}

const MAX_PATH_CACHE_SIZE = 512;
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
  const cells = new Uint8Array(size * size);
  for (const item of furniture) {
    const meta = catalogLookup(item.itemId);
    if (!meta || meta.category === 'floor' || meta.category === 'wall') continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, item.rotation);
    const code = meta.category === 'chair' ? 2 : 1;
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        const tx = item.gx + dx;
        const ty = item.gy + dy;
        if (tx >= 0 && tx < size && ty >= 0 && ty < size) {
          cells[ty * size + tx] = code;
        }
      }
    }
  }
  return { size, version, cells };
}

export function isInsideGrid(size: number, gx: number, gy: number): boolean {
  return gx >= 0 && gx < size && gy >= 0 && gy < size;
}

export function isWalkableCell(nav: NavigationGrid, gx: number, gy: number): boolean {
  if (!isInsideGrid(nav.size, gx, gy)) return false;
  return nav.cells[gy * nav.size + gx] === 0;
}

// Tìm đường A* có cache theo layoutVersion; cho phép bước cuối đặt lên ô đích (ví dụ ghế trống)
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

  if (!isInsideGrid(nav.size, sx, sy) || !isInsideGrid(nav.size, tx, ty)) {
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
  if (!allowGoalOccupied && goalCell !== 0) {
    const res: PathResult = { path: [], blocked: true };
    storeCache(cacheKey, res);
    return res;
  }

  const total = nav.size * nav.size;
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
    // Chọn nút có fScore nhỏ nhất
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
      if (!isInsideGrid(nav.size, nx, ny)) continue;
      const nIdx = ny * nav.size + nx;
      if (closed[nIdx]) continue;

      const isGoal = nIdx === goalIdx;
      const cellVal = nav.cells[nIdx];
      if (cellVal !== 0 && !(isGoal && allowGoalOccupied)) continue;

      const tentativeG = gScore[currentIdx] + 1;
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

// Tìm đường tới ô đứng thao tác cạnh Bếp / Quầy / Bàn (ưu tiên mặt trước theo hướng xoay)
export function findPathToFurnitureInteraction(
  nav: NavigationGrid,
  startGx: number,
  startGy: number,
  target: PlacedFurniture,
  width: number,
  depth: number
): PathResult {
  const { spanX, spanY } = getRotatedSpan(width, depth, target.rotation);
  const candidates: GridPos[] = [];

  const frontVec = directionToVector(target.rotation);
  // Thu thập tất cả các ô kề 4 cạnh của nội thất
  for (let dx = 0; dx < spanX; dx++) {
    candidates.push({ gx: target.gx + dx, gy: target.gy - 1 });
    candidates.push({ gx: target.gx + dx, gy: target.gy + spanY });
  }
  for (let dy = 0; dy < spanY; dy++) {
    candidates.push({ gx: target.gx - 1, gy: target.gy + dy });
    candidates.push({ gx: target.gx + spanX, gy: target.gy + dy });
  }

  // Lọc ô hợp lệ đi được và sắp xếp ưu tiên mặt trước + gần nhân vật nhất
  const centerFx = target.gx + spanX * 0.5;
  const centerFy = target.gy + spanY * 0.5;
  const walkableCandidates = candidates
    .filter((c) => isWalkableCell(nav, c.gx, c.gy))
    .sort((a, b) => {
      const aFront = (a.gx + 0.5 - centerFx) * frontVec.gx + (a.gy + 0.5 - centerFy) * frontVec.gy;
      const bFront = (b.gx + 0.5 - centerFx) * frontVec.gx + (b.gy + 0.5 - centerFy) * frontVec.gy;
      if (Math.abs(bFront - aFront) > 0.25) return bFront - aFront;
      const distA = Math.abs(a.gx - startGx) + Math.abs(a.gy - startGy);
      const distB = Math.abs(b.gx - startGx) + Math.abs(b.gy - startGy);
      return distA - distB;
    });

  if (walkableCandidates.length === 0) {
    return { path: [], blocked: true };
  }

  for (const goal of walkableCandidates) {
    const res = findPathAStar(nav, startGx, startGy, goal.gx, goal.gy, false);
    if (!res.blocked) return res;
  }

  return { path: [], blocked: true };
}

export function directionToVector(dir: Direction): GridPos {
  switch (dir) {
    case 0:
      return { gx: 1, gy: 0 }; // Đông-Nam
    case 1:
      return { gx: 0, gy: 1 }; // Tây-Nam
    case 2:
      return { gx: -1, gy: 0 }; // Tây-Bắc
    case 3:
      return { gx: 0, gy: -1 }; // Đông-Bắc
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
