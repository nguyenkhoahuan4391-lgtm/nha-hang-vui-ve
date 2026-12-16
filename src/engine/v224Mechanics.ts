import { evaluateMasteryProgress } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type {
  PlacedFurniture,
  RecipeMastery,
  SceneAgent,
  StaffMember,
} from '../types/game';

// ============================================================================
// CƠ CHẾ ĐỘC BẢN V2.2.4: DỌN BÀN ƯU TIÊN, MEKONG, FIESTA, MA-RỐC, BẮC ÂU & KIM CƯƠNG
// ============================================================================

export function sortDirtyTablesByPriority(
  furniture: readonly PlacedFurniture[],
  agentGx: number,
  agentGy: number
): PlacedFurniture[] {
  return furniture
    .filter((f) => (f.dirtyPlates ?? 0) > 0)
    .sort((a, b) => {
      const diff = (b.dirtyPlates ?? 0) - (a.dirtyPlates ?? 0);
      if (diff !== 0) return diff;
      const distA = Math.abs(a.gx - agentGx) + Math.abs(a.gy - agentGy);
      const distB = Math.abs(b.gx - agentGx) + Math.abs(b.gy - agentGy);
      return distA - distB;
    });
}

export function findUtHauNextDirtyTable(
  furniture: readonly PlacedFurniture[],
  cleanedTable: PlacedFurniture
): PlacedFurniture | null {
  const near = furniture
    .filter(
      (f) =>
        f.uid !== cleanedTable.uid &&
        (f.dirtyPlates ?? 0) > 0 &&
        Math.hypot(f.gx - cleanedTable.gx, f.gy - cleanedTable.gy) <= 5
    )
    .sort((a, b) => {
      const diff = (b.dirtyPlates ?? 0) - (a.dirtyPlates ?? 0);
      if (diff !== 0) return diff;
      return (
        Math.hypot(a.gx - cleanedTable.gx, a.gy - cleanedTable.gy) -
        Math.hypot(b.gx - cleanedTable.gx, b.gy - cleanedTable.gy)
      );
    });
  return near[0] ?? null;
}

// Quầy Xuồng Ba Lá Mekong: bày món Việt hoặc Hải sản -> +20s thời gian chờ món thèm (30s -> 50s)
export function getMekongCravingWaitBonusSec(furniture: readonly PlacedFurniture[]): number {
  const active = furniture.some((f) => {
    if (CATALOG_MAP.get(f.itemId)?.passiveId !== 'mekong_sampan_craving20') return false;
    const rid = f.counterState?.recipeId;
    if (!rid || (f.counterState?.servingsRemaining ?? 0) <= 0) return false;
    const cuisine = RECIPE_MAP.get(rid)?.cuisine;
    return cuisine === 'vietnamese' || cuisine === 'seafood_bbq';
  });
  return active ? 20 : 0;
}

// Quầy Đồng Khảm Kính Marrakech: cứ mỗi 60s (tối đa 1 lượt) thỏa mãn mọi sở thích nền ẩm thực
export function findReadyMarrakechCounterUid(
  furniture: readonly PlacedFurniture[],
  nowMs: number
): string | null {
  const c = furniture.find(
    (f) =>
      CATALOG_MAP.get(f.itemId)?.passiveId === 'morocco_marrakech_counter' &&
      (f.counterState?.servingsRemaining ?? 0) > 0 &&
      (f.counterState?.marrakechChargeReadyAt ?? 0) <= nowMs
  );
  return c?.uid ?? null;
}

// Lò Đất Sét Comal Fiesta: nấu liên tiếp không trống quá 15s -> tối đa 5 tầng (+4%/tầng)
export function getComalStreakSpeedBonus(stove: PlacedFurniture | undefined, nowMs: number): number {
  if (!stove || CATALOG_MAP.get(stove.itemId)?.passiveId !== 'fiesta_comal_streak') return 0;
  const st = stove.stoveState;
  if (!st) return 0;
  if (st.comalLastIdleAt && nowMs - st.comalLastIdleAt > 15_000) return 0;
  return Math.min(5, Math.max(0, st.comalStreakCount ?? 0)) * 0.04;
}

export function computeNextComalStreak(stove: PlacedFurniture, nowMs: number): number {
  if (CATALOG_MAP.get(stove.itemId)?.passiveId !== 'fiesta_comal_streak') return 0;
  const st = stove.stoveState;
  const prevCount = st?.comalStreakCount ?? 0;
  const lastIdle = st?.comalLastIdleAt ?? null;
  if (lastIdle !== null && nowMs - lastIdle > 15_000) return 1;
  return Math.min(5, prevCount + 1);
}

// Bếp Củi Gỗ Thông Fjord: ủ món chín trên bếp mỗi 30s tăng +3% giá (tối đa +9% sau 90s)
export function computeNordicFjordAgingMult(stove: PlacedFurniture, nowMs: number): number {
  if (CATALOG_MAP.get(stove.itemId)?.passiveId !== 'nordic_fjord_stove') return 1;
  const readyAt = stove.stoveState?.finishAt ?? stove.stoveState?.leftoverSince ?? null;
  if (!readyAt || nowMs <= readyAt) return 1;
  const steps = Math.min(3, Math.floor((nowMs - readyAt) / 30_000));
  return 1 + steps * 0.03;
}

// Đầu Bếp Mateo Fiesta: nén vượt trần tối đa +6 đĩa để dọn sạch bếp về idle ngay
export function getMateoOverflowAllowance(
  byStaffId: string | undefined,
  staff: readonly StaffMember[]
): number {
  if (!byStaffId) return 0;
  const m = staff.find((s) => s.id === byStaffId);
  return m?.exclusiveSkillId === 'mateo_compress_overflow6' ? 6 : 0;
}

// Quầy Kim Cương Lăng Kính (80 đĩa): cứ 10 đĩa bán ra nhân bản +2 đĩa miễn phí (trần 80)
export function recordDiamondCounterSaleReplication(counter: PlacedFurniture): boolean {
  if (CATALOG_MAP.get(counter.itemId)?.passiveId !== 'diamond_prism_counter') return false;
  const cs = counter.counterState;
  if (!cs || !cs.recipeId) return false;
  const nextCount = (cs.diamondSoldCounter ?? 0) + 1;
  if (nextCount >= 10) {
    cs.diamondSoldCounter = 0;
    const cap = CATALOG_MAP.get(counter.itemId)?.counterCapacity ?? 80;
    if (cs.servingsRemaining < cap) {
      cs.servingsRemaining = Math.min(cap, cs.servingsRemaining + 2);
      return true;
    }
  } else {
    cs.diamondSoldCounter = nextCount;
  }
  return false;
}

export interface PinataRewardResult {
  exploded: boolean;
  bonusCoins: number;
  bonusExp: number;
  healedStaffNames: string[];
  nextStaff: StaffMember[];
  nextFurniture: PlacedFurniture[];
}

// Trụ Đèn Piñata Fiesta (tối đa 1 trụ kích hoạt): combo >= 2 tích +1 điểm, đủ 15 điểm nổ quà
export function applyPinataComboProgress(
  furniture: readonly PlacedFurniture[],
  staff: readonly StaffMember[],
  distinctDishCount: number,
  roll = Math.random()
): PinataRewardResult {
  if (distinctDishCount < 2) {
    return {
      exploded: false, bonusCoins: 0, bonusExp: 0, healedStaffNames: [],
      nextStaff: staff as StaffMember[], nextFurniture: furniture as PlacedFurniture[],
    };
  }
  const pinata = furniture.find((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'fiesta_pinata_lamp');
  if (!pinata) {
    return {
      exploded: false, bonusCoins: 0, bonusExp: 0, healedStaffNames: [],
      nextStaff: staff as StaffMember[], nextFurniture: furniture as PlacedFurniture[],
    };
  }
  const nextPts = (pinata.pinataPoints ?? 0) + 1;
  if (nextPts < 15) {
    return {
      exploded: false, bonusCoins: 0, bonusExp: 0, healedStaffNames: [],
      nextStaff: staff as StaffMember[],
      nextFurniture: furniture.map((f) => (f.uid === pinata.uid ? { ...f, pinataPoints: nextPts } : f)),
    };
  }

  const nextFurniture = furniture.map((f) => (f.uid === pinata.uid ? { ...f, pinataPoints: 0 } : f));
  if (roll < 1 / 3) {
    return {
      exploded: true, bonusCoins: 350, bonusExp: 0, healedStaffNames: [],
      nextStaff: staff as StaffMember[], nextFurniture,
    };
  }
  if (roll < 2 / 3) {
    return {
      exploded: true, bonusCoins: 0, bonusExp: 120, healedStaffNames: [],
      nextStaff: staff as StaffMember[], nextFurniture,
    };
  }
  const tired = staff
    .filter((s) => s.hired && !s.isReserve)
    .sort((a, b) => a.stamina - b.stamina)
    .slice(0, 2);
  const tiredIds = new Set(tired.map((s) => s.id));
  const nextStaff = staff.map((s) =>
    tiredIds.has(s.id) ? { ...s, stamina: Math.min(100, s.stamina + 30), isResting: false } : s
  );
  return {
    exploded: true, bonusCoins: 0, bonusExp: 0,
    healedStaffNames: tired.map((s) => s.name),
    nextStaff, nextFurniture,
  };
}

// Bàn Tiệc Kim Cương: miễn nhiễm 2★ & cứ 6 khách thanh toán hoàn 25% lương kỳ gần nhất của 1 NV
export function applyDiamondTablePayrollRefund(
  furniture: readonly PlacedFurniture[],
  tableUid: string | null,
  staff: readonly StaffMember[],
  roll = Math.random()
): { nextFurniture: PlacedFurniture[]; refundCoins: number; refundedStaffName: string | null } {
  if (!tableUid) return { nextFurniture: furniture as PlacedFurniture[], refundCoins: 0, refundedStaffName: null };
  const tbl = furniture.find((f) => f.uid === tableUid);
  if (!tbl || CATALOG_MAP.get(tbl.itemId)?.passiveId !== 'diamond_ice_table') {
    return { nextFurniture: furniture as PlacedFurniture[], refundCoins: 0, refundedStaffName: null };
  }
  const nextCount = (tbl.diamondPaidCounter ?? 0) + 1;
  if (nextCount < 6) {
    return {
      nextFurniture: furniture.map((f) => (f.uid === tableUid ? { ...f, diamondPaidCounter: nextCount } : f)),
      refundCoins: 0, refundedStaffName: null,
    };
  }
  const hired = staff.filter((s) => s.hired && !s.isReserve);
  const picked = hired.length > 0 ? hired[Math.floor(roll * hired.length) % hired.length] : null;
  const refundCoins = picked ? Math.max(10, Math.round(picked.salaryPerCycle * 0.25)) : 0;
  return {
    nextFurniture: furniture.map((f) => (f.uid === tableUid ? { ...f, diamondPaidCounter: 0 } : f)),
    refundCoins,
    refundedStaffName: picked?.name ?? null,
  };
}

// Trứng Cá Beluga & Wagyu Băng Tuyết: mỗi đĩa bán cộng +2 tiến độ Sao cho 1 món khác đang trên quầy
export function applyBelugaCounterMasteryBoost(
  furniture: readonly PlacedFurniture[],
  recipeMastery: Record<string, RecipeMastery>,
  belugaPlatesSold: number,
  roll = Math.random()
): { nextMastery: Record<string, RecipeMastery>; boostedRecipeName: string | null } {
  if (belugaPlatesSold <= 0) return { nextMastery: recipeMastery, boostedRecipeName: null };
  const otherStocked = Array.from(
    new Set(
      furniture
        .filter(
          (f) =>
            CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
            (f.counterState?.servingsRemaining ?? 0) > 0 &&
            f.counterState?.recipeId &&
            f.counterState.recipeId !== 'gacha_diamond_dish'
        )
        .map((f) => f.counterState!.recipeId!)
    )
  );
  if (otherStocked.length === 0) return { nextMastery: recipeMastery, boostedRecipeName: null };
  const nextMastery = { ...recipeMastery };
  let lastBoosted: string | null = null;
  for (let i = 0; i < belugaPlatesSold; i++) {
    const rid = otherStocked[Math.floor(((roll + i * 0.37) % 1) * otherStocked.length) % otherStocked.length];
    const rec = RECIPE_MAP.get(rid);
    if (!rec) continue;
    const prev = nextMastery[rid]?.cooksCompleted ?? 0;
    nextMastery[rid] = evaluateMasteryProgress(rec.cookTimeSec, prev + 2);
    lastBoosted = rec.name;
  }
  return { nextMastery, boostedRecipeName: lastBoosted };
}

// Nữ Công Tước Celestine: Lướt Dịch Chuyển Prism Blink khi mục tiêu > 6 ô (cooldown 12s)
export function tryCelestinePrismBlink(
  agent: SceneAgent,
  goalGx: number,
  goalGy: number,
  nowMs: number
): boolean {
  if (agent.exclusiveSkillId !== 'celestine_prism_butler') return false;
  if ((agent.prismBlinkReadyAt ?? 0) > nowMs) return false;
  if (Math.hypot(goalGx - agent.gx, goalGy - agent.gy) <= 6) return false;
  agent.gx = goalGx;
  agent.gy = goalGy;
  agent.targetGx = goalGx;
  agent.targetGy = goalGy;
  agent.path = [];
  agent.pathIndex = 0;
  agent.prismBlinkReadyAt = nowMs + 12_000;
  agent.emoteKind = 'skill_flash';
  agent.emoteUntil = nowMs + 1800;
  return true;
}

// Nữ Công Tước Celestine: đi ngang đồng đội Độc quyền trong bán kính 3 ô -> buff +25% tốc độ hành động
export function applyCelestineExclusiveAllyAura(
  agents: readonly SceneAgent[],
  nowMs: number
): void {
  const celestine = agents.find(
    (a) => a.exclusiveSkillId === 'celestine_prism_butler' && a.stamina > 0
  );
  if (!celestine) return;
  for (const ally of agents) {
    if (ally.id === celestine.id || !ally.staffId || ally.stamina <= 0) continue;
    if (!ally.gachaRarity && !ally.isAchievementExclusive) continue;
    if (Math.hypot(ally.gx - celestine.gx, ally.gy - celestine.gy) <= 3) {
      ally.exclusiveSpeedBoostUntil = Math.max(ally.exclusiveSpeedBoostUntil ?? 0, nowMs + 4000);
    }
  }
}

// Hải Đăng Cảng Bắc Âu: khi số bàn trống > 50% -> kéo tốp 3 khách cùng lúc (cooldown 40s)
export function isNordicLighthouseRushEligible(
  furniture: readonly PlacedFurniture[],
  agents: readonly SceneAgent[]
): boolean {
  const hasLighthouse = furniture.some(
    (f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'nordic_lighthouse_lure'
  );
  if (!hasLighthouse) return false;
  const tables = furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'table');
  if (tables.length === 0) return false;
  const busyTableUids = new Set(
    agents
      .filter((a) => a.kind === 'customer' && a.state !== 'leaving' && a.diningTableUid)
      .map((a) => a.diningTableUid!)
  );
  const emptyTables = tables.length - busyTableUids.size;
  return emptyTables / tables.length > 0.5;
}
