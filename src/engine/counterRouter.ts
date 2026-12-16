import { CATALOG_MAP } from '../constants/starterData';
import type { FurnitureCatalogItem, PlacedFurniture } from '../types/game';

// ============================================================================
// TRÍ THÔNG MINH CHỌN QUẦY LINE 2 CHIỀU (SMART COUNTER ROUTER — V2.2.3)
// Áp dụng đồng nhất cho mọi NPC bưng món (Shop/Hòm/Bạch Kim) & Chủ quán bưng tay:
// 1) Ưu tiên Quầy cùng món còn chỗ (chứa gọn cả mẻ trước -> không thì chỗ trống lớn nhất)
// 2) Quầy trống:
//    - Mẻ lớn (> minCap quầy trống hoặc >= 65 đĩa): ưu tiên sức chứa CAO NHẤT (DESC)
//    - Mẻ nhỏ/vừa (<= minCap và < 65 đĩa): ưu tiên quầy nhỏ/vừa đủ chứa (ASC) để giữ quầy lớn
// ============================================================================

export const LARGE_BATCH_THRESHOLD = 65;

export function getCounterSafeCapacity(meta: FurnitureCatalogItem | undefined): number {
  const cap = meta?.counterCapacity;
  return typeof cap === 'number' && cap > 0 ? cap : 30;
}

export function getPlacedCounterCapacity(counter: PlacedFurniture): number {
  return getCounterSafeCapacity(CATALOG_MAP.get(counter.itemId));
}

export function getCounterFreeSpace(counter: PlacedFurniture): number {
  const cap = getPlacedCounterCapacity(counter);
  const used = counter.counterState?.servingsRemaining ?? 0;
  return Math.max(0, cap - used);
}

function manhattanDist(aGx: number, aGy: number, bGx: number, bGy: number): number {
  return Math.abs(aGx - bGx) + Math.abs(aGy - bGy);
}

export function selectOptimalCountersForBatch(
  furniture: readonly PlacedFurniture[],
  recipeId: string,
  portionsToPlate: number,
  fromGx?: number,
  fromGy?: number
): PlacedFurniture[] {
  const batch = Math.max(1, Math.floor(portionsToPlate));
  const originGx = fromGx ?? 0;
  const originGy = fromGy ?? 0;
  const useDist = fromGx !== undefined && fromGy !== undefined;

  const counters = furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter');
  if (counters.length === 0) return [];

  const distOf = (c: PlacedFurniture): number =>
    useDist ? manhattanDist(originGx, originGy, c.gx, c.gy) : 0;

  // BƯỚC 1: Ghép Quầy cùng món còn chỗ trống
  const sameFitsAll: PlacedFurniture[] = [];
  const samePartial: PlacedFurniture[] = [];
  const emptyCounters: PlacedFurniture[] = [];

  for (const c of counters) {
    const cs = c.counterState;
    const used = cs?.servingsRemaining ?? 0;
    const cap = getPlacedCounterCapacity(c);
    if (!cs?.recipeId || used <= 0) {
      emptyCounters.push(c);
    } else if (cs.recipeId === recipeId && used < cap) {
      const free = cap - used;
      if (free >= batch) {
        sameFitsAll.push(c);
      } else {
        samePartial.push(c);
      }
    }
  }

  sameFitsAll.sort((a, b) => {
    const dDiff = distOf(a) - distOf(b);
    if (dDiff !== 0) return dDiff;
    return getCounterFreeSpace(a) - getCounterFreeSpace(b);
  });

  samePartial.sort((a, b) => {
    const fDiff = getCounterFreeSpace(b) - getCounterFreeSpace(a);
    if (fDiff !== 0) return fDiff;
    return distOf(a) - distOf(b);
  });

  // BƯỚC 2: Ghép thông minh 2 chiều trên danh sách Quầy trống
  let orderedEmpty: PlacedFurniture[] = [];
  if (emptyCounters.length > 0) {
    let minCap = Number.POSITIVE_INFINITY;
    for (const c of emptyCounters) {
      const cap = getPlacedCounterCapacity(c);
      if (cap < minCap) minCap = cap;
    }

    const isLargeBatch = batch > minCap || batch >= LARGE_BATCH_THRESHOLD;

    if (isLargeBatch) {
      // Món nhiều phần ăn -> ưu tiên tuyệt đối Quầy sức chứa lớn nhất (DESC), cùng sức chứa chọn gần nhất
      orderedEmpty = [...emptyCounters].sort((a, b) => {
        const capDiff = getPlacedCounterCapacity(b) - getPlacedCounterCapacity(a);
        if (capDiff !== 0) return capDiff;
        return distOf(a) - distOf(b);
      });
    } else {
      // Món ít / vừa phần ăn -> ưu tiên Quầy nhỏ/vừa đủ chứa gọn mẻ đó trước (ASC) để giữ quầy 72–78 đĩa
      const fitsEmpty = emptyCounters
        .filter((c) => getPlacedCounterCapacity(c) >= batch)
        .sort((a, b) => {
          const capDiff = getPlacedCounterCapacity(a) - getPlacedCounterCapacity(b);
          if (capDiff !== 0) return capDiff;
          return distOf(a) - distOf(b);
        });
      const fallbackSmall = emptyCounters
        .filter((c) => getPlacedCounterCapacity(c) < batch)
        .sort((a, b) => {
          const capDiff = getPlacedCounterCapacity(b) - getPlacedCounterCapacity(a);
          if (capDiff !== 0) return capDiff;
          return distOf(a) - distOf(b);
        });
      orderedEmpty = [...fitsEmpty, ...fallbackSmall];
    }
  }

  return [...sameFitsAll, ...samePartial, ...orderedEmpty];
}

export function selectOptimalCounterForBatch(
  furniture: readonly PlacedFurniture[],
  recipeId: string,
  portionsToPlate: number,
  fromGx?: number,
  fromGy?: number
): PlacedFurniture | null {
  return selectOptimalCountersForBatch(furniture, recipeId, portionsToPlate, fromGx, fromGy)[0] ?? null;
}
