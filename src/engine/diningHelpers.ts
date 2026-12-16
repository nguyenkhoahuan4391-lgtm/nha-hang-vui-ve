import { CUSTOMER_EAT_DURATION_SEC } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import type {
  Direction,
  FurnitureCatalogItem,
  PlacedFurniture,
  SceneAgent,
  TableDiningSnapshot,
  TutorialStep,
} from '../types/game';
import { getRotatedSpan } from './isoMath';

// ============================================================================
// HÀM TIỆN ÍCH BÀN ĂN V2.1: SỨC CHỨA MAX SEATS, ĐẾM GHẾ KÊ, HƯỚNG MẶT & COMBO 1-4
// ============================================================================

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function collectFairFreeChairs(
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  gridSize: number
): PlacedFurniture[] {
  const takenChairs = new Set(
    allAgents.map((a) => a.seatedChairUid).filter((id): id is string => Boolean(id))
  );
  const paired: PlacedFurniture[] = [];
  const unpaired: PlacedFurniture[] = [];
  for (const f of furniture) {
    if (CATALOG_MAP.get(f.itemId)?.category !== 'chair' || takenChairs.has(f.uid)) continue;
    const adjTable = findAdjacentTable(furniture, f.gx, f.gy, gridSize);
    if (adjTable) {
      const maxSeats = getTableMaxSeats(CATALOG_MAP.get(adjTable.itemId));
      if (countActiveDinersAtTable(allAgents, furniture, adjTable.uid) >= maxSeats) continue;
      paired.push(f);
    } else {
      unpaired.push(f);
    }
  }
  const hasBangkokCart = furniture.some(
    (f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'bangkok_night_cart'
  );
  if (hasBangkokCart) {
    const outdoor = shuffleArray(paired.filter((f) => f.gy >= gridSize));
    const indoor = shuffleArray(paired.filter((f) => f.gy < gridSize));
    if (outdoor.length > 0 && indoor.length > 0) {
      const outdoorShare = outdoor.length / (outdoor.length + indoor.length);
      const preferOutdoor = Math.random() < Math.min(0.95, outdoorShare + 0.2);
      return preferOutdoor
        ? [...outdoor, ...indoor, ...shuffleArray(unpaired)]
        : [...indoor, ...outdoor, ...shuffleArray(unpaired)];
    }
  }
  return [...shuffleArray(paired), ...shuffleArray(unpaired)];
}

export function getTableMaxSeats(meta: FurnitureCatalogItem | undefined): number {
  if (!meta) return 4;
  if (typeof meta.maxSeats === 'number') return meta.maxSeats;
  return meta.width > 1 || meta.depth > 1 ? 6 : 4;
}

export function findAdjacentTable(
  furniture: readonly PlacedFurniture[],
  chairGx: number,
  chairGy: number,
  gridSize?: number
): PlacedFurniture | undefined {
  return furniture.find((f) => {
    const meta = CATALOG_MAP.get(f.itemId);
    if (!meta || meta.category !== 'table') return false;
    if (gridSize !== undefined && (f.gy < gridSize) !== (chairGy < gridSize)) return false;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, f.rotation);
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        if (Math.abs(f.gx + dx - chairGx) + Math.abs(f.gy + dy - chairGy) === 1) {
          return true;
        }
      }
    }
    return false;
  });
}

export function countChairsAdjacentToTable(
  furniture: readonly PlacedFurniture[],
  table: PlacedFurniture,
  gridSize?: number
): number {
  const meta = CATALOG_MAP.get(table.itemId);
  if (!meta || meta.category !== 'table') return 0;
  const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, table.rotation);
  let count = 0;
  for (const f of furniture) {
    if (CATALOG_MAP.get(f.itemId)?.category !== 'chair') continue;
    if (gridSize !== undefined && (f.gy < gridSize) !== (table.gy < gridSize)) continue;
    let touches = false;
    for (let dx = 0; dx < spanX && !touches; dx++) {
      for (let dy = 0; dy < spanY && !touches; dy++) {
        if (Math.abs(table.gx + dx - f.gx) + Math.abs(table.gy + dy - f.gy) === 1) {
          touches = true;
        }
      }
    }
    if (touches) count++;
  }
  return count;
}

export function countActiveDinersAtTable(
  agents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  tableUid: string
): number {
  let count = 0;
  for (const a of agents) {
    if (a.kind !== 'customer' || a.state === 'leaving') continue;
    if (a.diningTableUid === tableUid) {
      count++;
      continue;
    }
    if (a.seatedChairUid) {
      const chair = furniture.find((f) => f.uid === a.seatedChairUid);
      if (chair) {
        const adj = findAdjacentTable(furniture, chair.gx, chair.gy);
        if (adj?.uid === tableUid) count++;
      }
    }
  }
  return count;
}

export function computeChairFacingTowardTable(
  chairGx: number,
  chairGy: number,
  table: PlacedFurniture | undefined,
  fallbackRot: Direction
): Direction {
  if (!table) return fallbackRot;
  const meta = CATALOG_MAP.get(table.itemId);
  const { spanX, spanY } = meta
    ? getRotatedSpan(meta.width, meta.depth, table.rotation)
    : { spanX: 1, spanY: 1 };
  const tCx = table.gx + (spanX - 1) * 0.5;
  const tCy = table.gy + (spanY - 1) * 0.5;
  const dx = tCx - chairGx;
  const dy = tCy - chairGy;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 0 : 2;
  }
  return dy >= 0 ? 1 : 3;
}

// Random đều 1–4 món (tăng +25% tỷ lệ gọi combo 3–4 món khi có Cổng Vòm Đèn Lồng Phố Cổ)
export function rollCustomerWantedDishCount(
  tutorialStep: TutorialStep,
  hasComboBoostPassive = false,
  isNobleCustomer = false
): number {
  if (tutorialStep === 3) return 1;
  if (isNobleCustomer) return 4;
  if (hasComboBoostPassive) {
    // Mặc định 3-4 món = 50% -> tăng +25% thành 75% gọi combo 3-4 món
    return Math.random() < 0.75 ? (Math.random() < 0.5 ? 3 : 4) : Math.random() < 0.5 ? 1 : 2;
  }
  return 1 + Math.floor(Math.random() * 4);
}

export function computeTableDiningSnapshot(
  agents: readonly SceneAgent[],
  tableUid: string,
  furniture: readonly PlacedFurniture[]
): TableDiningSnapshot {
  const table = furniture.find((f) => f.uid === tableUid);
  const diner = agents.find((a) => {
    if (a.kind !== 'customer' || (a.state !== 'sitting' && a.state !== 'eating')) return false;
    if (a.diningTableUid === tableUid) return true;
    if (!a.seatedChairUid) return false;
    const adj = findAdjacentTable(furniture, Math.round(a.gx), Math.round(a.gy));
    return adj?.uid === tableUid;
  });

  if (diner && diner.state === 'eating') {
    const dishes = diner.orderedDishes ?? table?.activeDishes ?? [];
    const total = Math.max(1, diner.eatDurationSec ?? CUSTOMER_EAT_DURATION_SEC);
    const rem = Math.max(0, diner.waitTimer);
    const totalCoins = dishes.reduce((s, d) => s + d.unitPrice, 0);
    return {
      status: 'eating',
      customerName: diner.name,
      dishes,
      totalCoins,
      totalExp: Math.max(2, dishes.length * 2),
      remainingSec: Math.ceil(rem),
      totalSec: Math.round(total),
      progressRatio: Math.min(1, Math.max(0, 1 - rem / total)),
    };
  }

  if (diner && diner.state === 'sitting') {
    return {
      status: 'waiting_food',
      customerName: diner.name,
      dishes: [],
      totalCoins: 0,
      totalExp: 0,
      remainingSec: 0,
      totalSec: 0,
      progressRatio: 0,
    };
  }

  if ((table?.dirtyPlates ?? 0) > 0) {
    return {
      status: 'dirty',
      customerName: null,
      dishes: [],
      totalCoins: 0,
      totalExp: 0,
      remainingSec: 0,
      totalSec: 0,
      progressRatio: 1,
    };
  }

  return {
    status: 'empty',
    customerName: null,
    dishes: [],
    totalCoins: 0,
    totalExp: 0,
    remainingSec: 0,
    totalSec: 0,
    progressRatio: 0,
  };
}
