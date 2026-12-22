import { CATALOG_MAP } from '../constants/starterData';
import type {
  DishAwakeningBranch,
  OrderedDishItem,
  PlacedFurniture,
  SceneAgent,
} from '../types/game';

// ============================================================================
// 4 CƠ CHẾ ĐỘC BẢN HÒM #12 DẠ HỘI VENICE (13.000 XU — V2.2.3)
// 1. Quầy Murano (78 đĩa): lật 1/3 Mặt Nạ Vàng (+40% Xu) / Sao (+1★) / Tri Thức (+60% EXP)
// 2. Tháp Đèn Chùm Venice: khuếch đại +25% mọi nhánh Tinh Luyện & +1% tốc NV / 5 món (tối đa +15%)
// 3. Risotto Truffle & Scampi: đủ 20 đĩa biến Quầy -> Quầy Hoàng Gia trong 2 phút
// 4. Nhạc Công Lorenzo: bưng trọn cả bàn (<=6 chỗ) 1 chuyến & đóng băng tụt hài lòng 10s (R=3)
// ============================================================================

export const RISOTTO_ROYAL_THRESHOLD = 20;
export const RISOTTO_ROYAL_DURATION_MS = 120_000;
export const LORENZO_SERENADE_RADIUS = 3;
export const LORENZO_SERENADE_FREEZE_MS = 10_000;

export type MuranoMaskKind = 'gold_mask' | 'star_mask' | 'knowledge_mask';

export function hasVeniceChandelier(furniture: readonly PlacedFurniture[]): boolean {
  return furniture.some(
    (f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'venice_chandelier_awaken25'
  );
}

let cachedVeniceFurnRef: readonly PlacedFurniture[] | null = null;
let cachedVeniceAwakenedRef: Readonly<Record<string, DishAwakeningBranch>> | null = null;
let cachedVeniceMult = 1;

export function getVeniceChandelierWalkSpeedMultiplier(
  furniture: readonly PlacedFurniture[],
  awakenedDishes: Readonly<Record<string, DishAwakeningBranch>>
): number {
  if (furniture === cachedVeniceFurnRef && awakenedDishes === cachedVeniceAwakenedRef) {
    return cachedVeniceMult;
  }
  cachedVeniceFurnRef = furniture;
  cachedVeniceAwakenedRef = awakenedDishes;
  if (!hasVeniceChandelier(furniture)) {
    cachedVeniceMult = 1;
    return 1;
  }
  const awakenedCount = Object.keys(awakenedDishes).length;
  const steps = Math.floor(awakenedCount / 5);
  const bonusPct = Math.min(15, steps);
  cachedVeniceMult = 1 + bonusPct / 100;
  return cachedVeniceMult;
}

export function rollMuranoMaskEffect(roll: number = Math.random()): MuranoMaskKind {
  if (roll < 1 / 3) return 'gold_mask';
  if (roll < 2 / 3) return 'star_mask';
  return 'knowledge_mask';
}

export interface MuranoBillOutcome {
  bonusCoins: number;
  bonusStars: number;
  bonusExp: number;
  triggeredMask: MuranoMaskKind | null;
}

export function evaluateMuranoPlatesAtCheckout(
  dishes: readonly OrderedDishItem[],
  rollFn: () => number = Math.random
): MuranoBillOutcome {
  let bonusCoins = 0;
  let bonusStars = 0;
  let bonusExp = 0;
  let triggeredMask: MuranoMaskKind | null = null;

  for (const d of dishes) {
    if (!d.fromMuranoCounter) continue;
    const mask = rollMuranoMaskEffect(rollFn());
    if (!triggeredMask) triggeredMask = mask;
    if (mask === 'gold_mask') {
      bonusCoins += Math.max(1, Math.round(d.unitPrice * 0.4));
    } else if (mask === 'star_mask') {
      bonusStars += 1;
    } else {
      bonusExp += Math.max(1, Math.round(2 * 0.6));
    }
  }

  return { bonusCoins, bonusStars, bonusExp, triggeredMask };
}

export function getRoyalCounterExtraBuffForDish(
  dish: OrderedDishItem,
  awakenedBranch: DishAwakeningBranch | undefined
): { priceMult: number; tipChanceBonus: number } {
  if (!dish.fromRoyalCounter) return { priceMult: 1, tipChanceBonus: 0 };
  // Nếu món đã Tinh Luyện Mỹ Vị: cộng thêm +5% giá & +5% Tip; chưa Mỹ Vị: hưởng đủ +15% giá & +20% Tip
  if (awakenedBranch === 'luxury') {
    return { priceMult: 1.05, tipChanceBonus: 0.05 };
  }
  return { priceMult: 1.15, tipChanceBonus: 0.2 };
}

export function applyRisottoMarksOnCounters(
  furniture: readonly PlacedFurniture[],
  dishes: readonly OrderedDishItem[],
  nowMs: number = Date.now()
): { furniture: PlacedFurniture[]; activatedRoyalCount: number; updated: boolean } {
  const countsByCounter = new Map<string, number>();
  for (const d of dishes) {
    if (d.recipeId === 'gacha_venice_dish' && d.sourceCounterUid) {
      countsByCounter.set(d.sourceCounterUid, (countsByCounter.get(d.sourceCounterUid) ?? 0) + 1);
    }
  }
  if (countsByCounter.size === 0) {
    return { furniture: furniture as PlacedFurniture[], activatedRoyalCount: 0, updated: false };
  }

  let activatedRoyalCount = 0;
  let updated = false;
  const nextFurniture = furniture.map((f) => {
    const add = countsByCounter.get(f.uid);
    if (!add || !f.counterState) return f;
    updated = true;
    const rawMarks = (f.counterState.risottoMarks ?? 0) + add;
    if (rawMarks >= RISOTTO_ROYAL_THRESHOLD) {
      activatedRoyalCount += 1;
      return {
        ...f,
        counterState: {
          ...f.counterState,
          risottoMarks: rawMarks % RISOTTO_ROYAL_THRESHOLD,
          royalBuffUntil: nowMs + RISOTTO_ROYAL_DURATION_MS,
        },
      };
    }
    return {
      ...f,
      counterState: {
        ...f.counterState,
        risottoMarks: rawMarks,
      },
    };
  });

  return { furniture: nextFurniture, activatedRoyalCount, updated };
}

export function applyLorenzoSerenadeAura(
  allAgents: readonly SceneAgent[],
  nowMs: number
): boolean {
  let triggeredAny = false;
  for (const agent of allAgents) {
    if (agent.exclusiveSkillId !== 'lorenzo_table_serenade' || agent.stamina <= 0) continue;
    let serenaded = false;
    for (const other of allAgents) {
      if (other.kind !== 'customer' || other.state !== 'sitting') continue;
      if (other.orderedDishes && other.orderedDishes.length > 0) continue;
      const dist = Math.hypot(other.gx - agent.gx, other.gy - agent.gy);
      if (dist <= LORENZO_SERENADE_RADIUS) {
        other.serenadeFreezeUntil = Math.max(
          other.serenadeFreezeUntil ?? 0,
          nowMs + LORENZO_SERENADE_FREEZE_MS
        );
        serenaded = true;
      }
    }
    if (serenaded) {
      triggeredAny = true;
      if (!agent.lastEmoteAt || nowMs - agent.lastEmoteAt > 4500) {
        agent.emoteKind = 'music_note';
        agent.emoteUntil = nowMs + 1900;
        agent.lastEmoteAt = nowMs;
      }
    }
  }
  return triggeredAny;
}
