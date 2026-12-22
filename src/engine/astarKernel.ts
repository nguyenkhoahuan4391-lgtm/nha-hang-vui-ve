import type { GridPos } from '../types/game';

// ============================================================================
// NHÂN A* BINARY MIN-HEAP ZERO-GC & GIỚI HẠN BƯỚC DUYỆT (MAX_ASTAR_ITERATIONS)
// ============================================================================

export interface AStarGridLike {
  size: number;
  cols: number;
  rows: number;
  doorLeft: number;
  doorRight: number;
  kitchenDoorTop: number;
  kitchenDoorBottom: number;
  cells: Uint8Array;
  elevations?: Uint8Array;
  stairs?: Int8Array;
  blockedN?: Uint8Array;
  blockedW?: Uint8Array;
  customMask?: Uint8Array;
}

const MAX_ASTAR_ITERATIONS = 3200;
const ORTHO_DX = [1, 0, -1, 0] as const;
const ORTHO_DY = [0, 1, 0, -1] as const;

let bufCap = 0;
let gScoreBuf = new Float32Array(0);
let fScoreBuf = new Float32Array(0);
let cameFromBuf = new Int32Array(0);
let closedGenBuf = new Uint32Array(0);
let openGenBuf = new Uint32Array(0);
let heapNodes = new Int32Array(0);
let heapPosBuf = new Int32Array(0);
let searchGen = 1;

function ensureBuffers(total: number): void {
  if (total <= bufCap) return;
  const nextCap = Math.max(total, bufCap * 2, 512);
  gScoreBuf = new Float32Array(nextCap);
  fScoreBuf = new Float32Array(nextCap);
  cameFromBuf = new Int32Array(nextCap);
  closedGenBuf = new Uint32Array(nextCap);
  openGenBuf = new Uint32Array(nextCap);
  heapNodes = new Int32Array(nextCap);
  heapPosBuf = new Int32Array(nextCap);
  bufCap = nextCap;
  searchGen = 1;
}

function nextGeneration(): number {
  searchGen += 1;
  if (searchGen >= 0x7fffffff) {
    closedGenBuf.fill(0);
    openGenBuf.fill(0);
    searchGen = 1;
  }
  return searchGen;
}

function heapSiftUp(pos: number): void {
  const node = heapNodes[pos];
  const nodeF = fScoreBuf[node];
  let i = pos;
  while (i > 0) {
    const parent = (i - 1) >> 1;
    const pNode = heapNodes[parent];
    if (nodeF >= fScoreBuf[pNode]) break;
    heapNodes[i] = pNode;
    heapPosBuf[pNode] = i;
    i = parent;
  }
  heapNodes[i] = node;
  heapPosBuf[node] = i;
}

function heapPopMin(size: number): number {
  const minNode = heapNodes[0];
  const lastNode = heapNodes[size - 1];
  if (size <= 1) return minNode;
  const lastF = fScoreBuf[lastNode];
  const newSize = size - 1;
  let i = 0;
  while (true) {
    const left = (i << 1) + 1;
    if (left >= newSize) break;
    let smallest = left;
    const right = left + 1;
    if (right < newSize && fScoreBuf[heapNodes[right]] < fScoreBuf[heapNodes[left]]) {
      smallest = right;
    }
    const sNode = heapNodes[smallest];
    if (lastF <= fScoreBuf[sNode]) break;
    heapNodes[i] = sNode;
    heapPosBuf[sNode] = i;
    i = smallest;
  }
  heapNodes[i] = lastNode;
  heapPosBuf[lastNode] = i;
  return minNode;
}

function canCrossWalls(nav: AStarGridLike, cx: number, cy: number, nx: number, ny: number): boolean {
  const cIdx = cy * nav.cols + cx;
  const nIdx = ny * nav.cols + nx;

  if (nav.customMask) {
    if (nav.customMask[nIdx] === 0) return false;
    // Kiểm tra vách ngăn trên cạnh chung giữa (cx,cy) và (nx,ny)
    if (cx === nx) {
      const southIdx = Math.max(cy, ny) * nav.cols + cx;
      if (nav.blockedN && nav.blockedN[southIdx] === 1) return false;
    } else if (cy === ny) {
      const eastIdx = cy * nav.cols + Math.max(cx, nx);
      if (nav.blockedW && nav.blockedW[eastIdx] === 1) return false;
    }
  } else {
    if ((cy === nav.size - 1 && ny === nav.size) || (cy === nav.size && ny === nav.size - 1)) {
      if (cx !== nav.doorLeft && cx !== nav.doorRight) return false;
    }
    if ((cx === nav.size - 1 && nx === nav.size) || (cx === nav.size && nx === nav.size - 1)) {
      if (cy !== nav.kitchenDoorTop && cy !== nav.kitchenDoorBottom) return false;
    }
  }

  // Luật cao độ nền giật cấp +1: chỉ cho phép chuyển 0 <-> 1 qua ô cầu thang!
  if (nav.elevations && nav.stairs) {
    const eCur = nav.elevations[cIdx];
    const eNext = nav.elevations[nIdx];
    if (eCur !== eNext && nav.stairs[cIdx] < 0 && nav.stairs[nIdx] < 0) {
      return false;
    }
  }
  return true;
}

export function runZeroGcAStar(
  nav: AStarGridLike,
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  allowGoalOccupied: boolean
): { path: GridPos[]; blocked: boolean } {
  const cols = nav.cols;
  ensureBuffers(cols * nav.rows);
  const gen = nextGeneration();
  const startIdx = sy * cols + sx;
  const goalIdx = ty * cols + tx;

  gScoreBuf[startIdx] = 0;
  fScoreBuf[startIdx] = Math.abs(tx - sx) + Math.abs(ty - sy);
  cameFromBuf[startIdx] = -1;
  openGenBuf[startIdx] = gen;
  heapNodes[0] = startIdx;
  heapPosBuf[startIdx] = 0;
  let heapSize = 1;
  let iterations = 0;

  while (heapSize > 0 && iterations < MAX_ASTAR_ITERATIONS) {
    iterations += 1;
    const currentIdx = heapPopMin(heapSize);
    heapSize -= 1;

    if (currentIdx === goalIdx) {
      const path: GridPos[] = [];
      let cur = goalIdx;
      while (cur !== startIdx && cur !== -1) {
        path.push({ gx: cur % cols, gy: Math.floor(cur / cols) });
        cur = cameFromBuf[cur];
      }
      path.reverse();
      return { path, blocked: false };
    }

    closedGenBuf[currentIdx] = gen;
    const cx = currentIdx % cols;
    const cy = Math.floor(currentIdx / cols);
    const curG = gScoreBuf[currentIdx];

    for (let d = 0; d < 4; d++) {
      const nx = cx + ORTHO_DX[d];
      const ny = cy + ORTHO_DY[d];
      if (nx < 0 || nx >= cols || ny < 0 || ny >= nav.rows) continue;
      if (!nav.customMask && nx >= nav.size && ny >= nav.size) continue;
      if (!canCrossWalls(nav, cx, cy, nx, ny)) continue;

      const nIdx = ny * cols + nx;
      if (closedGenBuf[nIdx] === gen) continue;

      const isGoal = nIdx === goalIdx;
      const cellVal = nav.cells[nIdx];
      if (cellVal === 1 && !(isGoal && allowGoalOccupied)) continue;

      const tentativeG = curG + (cellVal === 2 ? 4 : 1);
      const inOpen = openGenBuf[nIdx] === gen;
      if (!inOpen || tentativeG < gScoreBuf[nIdx]) {
        cameFromBuf[nIdx] = currentIdx;
        gScoreBuf[nIdx] = tentativeG;
        fScoreBuf[nIdx] = tentativeG + Math.abs(tx - nx) + Math.abs(ty - ny);
        if (!inOpen) {
          openGenBuf[nIdx] = gen;
          heapNodes[heapSize] = nIdx;
          heapPosBuf[nIdx] = heapSize;
          heapSiftUp(heapSize);
          heapSize += 1;
        } else {
          heapSiftUp(heapPosBuf[nIdx]);
        }
      }
    }
  }

  return { path: [], blocked: true };
}
