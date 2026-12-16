import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { CuisineId, PlacedFurniture, RecipeDef, SceneAgent } from '../types/game';

// ============================================================================
// CƠ CHẾ ĐỘC BẢN V2.2.5: HÒM #18 ĐÀI THIÊN VĂN TINH TÚ (15.000 XU)
// 1. Lò Tinh Tú Nguyệt Thực: +48% tốc & Constellation Sync (+20% tiến độ 3 bếp khác)
// 2. Thiên Cầu Hoàng Đạo Lam Ngọc: 3 pha xoay vòng (630s/pha) Sao Mộc / Sao Kim / Sao Thủy
// 3. Tôm Hùm Xanh Brittany: +5%/nền ẩm thực (max +40%) & +2s gia hạn buff tạm
// 4. Thiên Văn Bếp Trưởng Orion: Gia Tốc Cứu Đơn (-45s, CD 25s) & Ấn Tinh Tú (+20% đĩa)
// ============================================================================

export const CELESTIAL_PHASE_DURATION_SEC = 630;
export const CELESTIAL_TOTAL_CYCLE_SEC = CELESTIAL_PHASE_DURATION_SEC * 3;
export const MERCURY_ZERO_DRAIN_WINDOW_SEC = 90;

export type CelestialPhaseId = 'jupiter' | 'venus' | 'mercury';

export interface CelestialOrbStatus {
  active: boolean;
  phase: CelestialPhaseId;
  phaseLabel: string;
  phaseEffectSummary: string;
  remainingSec: number;
  phaseElapsedSec: number;
  mercuryShieldActive: boolean;
  mercuryShieldRemainingSec: number;
}

export function hasCelestialOrb(furniture: readonly PlacedFurniture[]): boolean {
  return furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'celestial_zodiac_cycle');
}

export function getCelestialOrbStatus(
  furniture: readonly PlacedFurniture[],
  celestialCycleSec = 0
): CelestialOrbStatus {
  const active = hasCelestialOrb(furniture);
  const norm = ((Math.floor(celestialCycleSec) % CELESTIAL_TOTAL_CYCLE_SEC) + CELESTIAL_TOTAL_CYCLE_SEC) % CELESTIAL_TOTAL_CYCLE_SEC;
  const phaseIdx = Math.floor(norm / CELESTIAL_PHASE_DURATION_SEC);
  const phaseElapsedSec = norm % CELESTIAL_PHASE_DURATION_SEC;
  const remainingSec = CELESTIAL_PHASE_DURATION_SEC - phaseElapsedSec;

  if (phaseIdx === 0) {
    return {
      active,
      phase: 'jupiter',
      phaseLabel: 'Pha Sao Mộc (Thịnh Vượng)',
      phaseEffectSummary: '-18% quỹ lương kỳ này & +15% doanh thu toàn bộ món ăn cơ bản',
      remainingSec,
      phaseElapsedSec,
      mercuryShieldActive: false,
      mercuryShieldRemainingSec: 0,
    };
  }
  if (phaseIdx === 1) {
    return {
      active,
      phase: 'venus',
      phaseLabel: 'Pha Sao Kim (Thu Hút)',
      phaseEffectSummary: 'Khách gọi 1 món sẽ tự gọi thêm +1 món khác trên quầy (0 trùng)',
      remainingSec,
      phaseElapsedSec,
      mercuryShieldActive: false,
      mercuryShieldRemainingSec: 0,
    };
  }
  const mercuryShieldRemainingSec = Math.max(0, MERCURY_ZERO_DRAIN_WINDOW_SEC - phaseElapsedSec);
  return {
    active,
    phase: 'mercury',
    phaseLabel: 'Pha Sao Thủy (Thần Tốc)',
    phaseEffectSummary: 'Toàn bộ nhân viên không tụt thể lực trong 90 giây đầu pha',
    remainingSec,
    phaseElapsedSec,
    mercuryShieldActive: active && mercuryShieldRemainingSec > 0,
    mercuryShieldRemainingSec,
  };
}

// Lò Tinh Tú Nguyệt Thực: mỗi mẻ chín đẩy tiến độ nấu nhảy cóc +20% thời gian còn lại cho tối đa 3 bếp khác
export function applyEclipseConstellationSync(
  furniture: readonly PlacedFurniture[],
  newlyFinishedUids: readonly string[],
  nowMs: number
): { furniture: PlacedFurniture[]; boostedCount: number } {
  if (newlyFinishedUids.length === 0) return { furniture: furniture as PlacedFurniture[], boostedCount: 0 };
  const eclipseFinished = newlyFinishedUids.filter((uid) => {
    const f = furniture.find((item) => item.uid === uid);
    return f && CATALOG_MAP.get(f.itemId)?.passiveId === 'celestial_eclipse_sync';
  });
  if (eclipseFinished.length === 0) return { furniture: furniture as PlacedFurniture[], boostedCount: 0 };

  const finishedSet = new Set(eclipseFinished);
  let nextFurniture = [...furniture];
  let totalBoosted = 0;

  for (let pulse = 0; pulse < eclipseFinished.length; pulse++) {
    const candidates = nextFurniture
      .filter(
        (f) =>
          !finishedSet.has(f.uid) &&
          CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
          f.stoveState?.status === 'cooking' &&
          f.stoveState.finishAt !== null &&
          f.stoveState.finishAt > nowMs + 1000
      )
      .sort((a, b) => (b.stoveState!.finishAt! - nowMs) - (a.stoveState!.finishAt! - nowMs))
      .slice(0, 3);

    if (candidates.length === 0) break;
    const targetUids = new Set(candidates.map((c) => c.uid));
    totalBoosted += targetUids.size;
    nextFurniture = nextFurniture.map((f) => {
      if (!targetUids.has(f.uid) || !f.stoveState?.finishAt) return f;
      const rem = Math.max(0, f.stoveState.finishAt - nowMs);
      const cut = Math.max(1000, Math.round(rem * 0.2));
      return {
        ...f,
        stoveState: {
          ...f.stoveState,
          finishAt: Math.max(nowMs + 500, f.stoveState.finishAt - cut),
        },
      };
    });
  }

  return { furniture: nextFurniture, boostedCount: totalBoosted };
}

export function isBasicMenuRecipe(recipe: RecipeDef | undefined): boolean {
  return Boolean(recipe && !recipe.seasonId && !recipe.gachaRarity && !recipe.isAchievementExclusive);
}

// Tôm Hùm Xanh Brittany: đếm số nền ẩm thực khác nhau đang bày trên Quầy (1..8) -> +5%/nền (tối đa +40%)
export function countDistinctStockedCuisines(furniture: readonly PlacedFurniture[]): number {
  const cuisines = new Set<CuisineId>();
  for (const f of furniture) {
    if (CATALOG_MAP.get(f.itemId)?.category !== 'counter') continue;
    const rid = f.counterState?.recipeId;
    if (!rid || (f.counterState?.servingsRemaining ?? 0) <= 0) continue;
    const rec = RECIPE_MAP.get(rid);
    if (rec) cuisines.add(rec.cuisine);
  }
  return Math.min(8, cuisines.size);
}

export function getBrittanyGalaxyBonusMult(furniture: readonly PlacedFurniture[]): number {
  return 1 + countDistinctStockedCuisines(furniture) * 0.05;
}

// Tôm Hùm Xanh Brittany: mỗi đĩa bán kéo dài +2s mọi hiệu ứng tạm thời đang bật
export function extendActiveBuffsFromBrittany(
  args: {
    goldenHourUntil: number;
    seoulSpotlightUntil: number;
    celestialCycleSec: number;
    furniture: readonly PlacedFurniture[];
  },
  platesSold: number,
  nowMs: number
): {
  goldenHourUntil: number;
  seoulSpotlightUntil: number;
  celestialCycleSec: number;
  furniture: PlacedFurniture[];
} {
  if (platesSold <= 0) {
    return { ...args, furniture: args.furniture as PlacedFurniture[] };
  }
  const extraSec = platesSold * 2;
  const extraMs = extraSec * 1000;

  const nextGolden = args.goldenHourUntil > nowMs ? args.goldenHourUntil + extraMs : args.goldenHourUntil;
  const nextSpotlight =
    args.seoulSpotlightUntil > nowMs ? args.seoulSpotlightUntil + extraMs : args.seoulSpotlightUntil;

  // Kéo dài pha Thiên Cầu hiện tại thêm +2s/đĩa (lùi lại trong phạm vi pha hiện hành, không nhảy ngược pha trước)
  let nextCelestialSec = args.celestialCycleSec;
  if (hasCelestialOrb(args.furniture)) {
    const norm = ((Math.floor(args.celestialCycleSec) % CELESTIAL_TOTAL_CYCLE_SEC) + CELESTIAL_TOTAL_CYCLE_SEC) % CELESTIAL_TOTAL_CYCLE_SEC;
    const phaseStart = Math.floor(norm / CELESTIAL_PHASE_DURATION_SEC) * CELESTIAL_PHASE_DURATION_SEC;
    const phaseElapsed = norm - phaseStart;
    const nextElapsed = Math.max(0, phaseElapsed - extraSec);
    nextCelestialSec = phaseStart + nextElapsed;
  }

  let counterChanged = false;
  const nextFurniture = args.furniture.map((f) => {
    if (f.counterState?.royalBuffUntil && f.counterState.royalBuffUntil > nowMs) {
      counterChanged = true;
      return {
        ...f,
        counterState: { ...f.counterState, royalBuffUntil: f.counterState.royalBuffUntil + extraMs },
      };
    }
    return f;
  });

  return {
    goldenHourUntil: nextGolden,
    seoulSpotlightUntil: nextSpotlight,
    celestialCycleSec: nextCelestialSec,
    furniture: counterChanged ? nextFurniture : (args.furniture as PlacedFurniture[]),
  };
}

// Orion — Gia Tốc Cứu Đơn: rút ngay 45s cho 1 bếp đang nấu món thuộc nền ẩm thực khách đang chờ 30s (CD 25s)
export function applyOrionCravingStoveRescue(
  furniture: readonly PlacedFurniture[],
  waitingCravingCuisines: readonly CuisineId[],
  nowMs: number,
  cooldownUntil: number
): { furniture: PlacedFurniture[]; rescuedStoveUid: string | null; rescuedDishName: string | null; nextCooldownUntil: number } {
  if (nowMs < cooldownUntil || waitingCravingCuisines.length === 0) {
    return { furniture: furniture as PlacedFurniture[], rescuedStoveUid: null, rescuedDishName: null, nextCooldownUntil: cooldownUntil };
  }
  const wantedSet = new Set(waitingCravingCuisines);
  const target = furniture
    .filter((f) => {
      if (CATALOG_MAP.get(f.itemId)?.category !== 'stove') return false;
      const st = f.stoveState;
      if (!st || st.status !== 'cooking' || !st.recipeId || !st.finishAt || st.finishAt <= nowMs + 1000) return false;
      const rec = RECIPE_MAP.get(st.recipeId);
      return Boolean(rec && wantedSet.has(rec.cuisine));
    })
    .sort((a, b) => (a.stoveState!.finishAt! - nowMs) - (b.stoveState!.finishAt! - nowMs))[0];

  if (!target || !target.stoveState?.finishAt) {
    return { furniture: furniture as PlacedFurniture[], rescuedStoveUid: null, rescuedDishName: null, nextCooldownUntil: cooldownUntil };
  }

  const dishName = RECIPE_MAP.get(target.stoveState.recipeId!)?.name ?? 'món thèm';
  const nextFurniture = furniture.map((f) =>
    f.uid === target.uid && f.stoveState?.finishAt
      ? {
          ...f,
          stoveState: {
            ...f.stoveState,
            finishAt: Math.max(nowMs + 500, f.stoveState.finishAt - 45_000),
          },
        }
      : f
  );
  return {
    furniture: nextFurniture,
    rescuedStoveUid: target.uid,
    rescuedDishName: dishName,
    nextCooldownUntil: nowMs + 25_000,
  };
}

export function collectWaitingCravingCuisinesFromAgents(agents: readonly SceneAgent[]): CuisineId[] {
  const out = new Set<CuisineId>();
  for (const a of agents) {
    if (a.kind === 'customer' && a.state === 'sitting' && a.cravingCuisineId && (a.cravingWaitRemainingSec ?? 0) > 0) {
      out.add(a.cravingCuisineId);
    }
  }
  return Array.from(out);
}
