import { CUSTOMER_EAT_DURATION_SEC } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import type {
  Direction,
  PlacedFurniture,
  SceneAgent,
  TableDiningSnapshot,
  TutorialStep,
} from '../types/game';
import { getRotatedSpan } from './isoMath';

// ============================================================================
// HÀM TIỆN ÍCH BÀN ĂN V2.0.2: TÌM BÀN KỀ GHẾ, HƯỚNG MẶT KHÁCH & INSPECT 1-4 MÓN
// ============================================================================

export function findAdjacentTable(
  furniture: readonly PlacedFurniture[],
  chairGx: number,
  chairGy: number
): PlacedFurniture | undefined {
  return furniture.find((f) => {
    const meta = CATALOG_MAP.get(f.itemId);
    if (!meta || meta.category !== 'table') return false;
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

export function rollCustomerWantedDishCount(tutorialStep: TutorialStep): number {
  if (tutorialStep === 3) return 1;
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
