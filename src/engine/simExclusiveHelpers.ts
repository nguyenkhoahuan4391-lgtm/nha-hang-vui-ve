import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { PlacedFurniture, SceneAgent } from '../types/game';
import { findPathToFurnitureInteraction, type NavigationGrid } from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';
import {
  assignMinJaeDirectTableTask,
  tryDispatchMinJaeDirectFromStove,
} from './seoulMechanics';
import { findAvailableCountersForRecipe } from './simStaffActions';
import { tryCelestinePrismBlink } from './v224Mechanics';
import { collectWaitingCravingCuisinesFromAgents } from './v225CelestialMechanics';

// ============================================================================
// HÀM HỖ TRỢ SKILL HÒM V2.2: QUẢN GIA HENRI, NGHỆ NHÂN KENJI (2 BẾP), PARIS & KYOTO
// ============================================================================

export function hasParisCounterStocked(furniture: readonly PlacedFurniture[]): boolean {
  return furniture.some(
    (f) =>
      CATALOG_MAP.get(f.itemId)?.passiveId === 'paris_counter_aroma' &&
      (f.counterState?.servingsRemaining ?? 0) > 0
  );
}

export function hasKyotoMoonLantern(furniture: readonly PlacedFurniture[]): boolean {
  return furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'kyoto_moon_patience');
}

export function getTableAdjustedWantedCount(
  baseWanted: number,
  tableUid: string | undefined,
  furniture: readonly PlacedFurniture[]
): number {
  if (!tableUid) return baseWanted;
  const tbl = furniture.find((f) => f.uid === tableUid);
  if (tbl && CATALOG_MAP.get(tbl.itemId)?.passiveId === 'kyoto_omakase_tip') {
    return Math.max(2, baseWanted);
  }
  return baseWanted;
}

function isPlatableStove(f: PlacedFurniture): boolean {
  return (
    CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
    (f.stoveState?.status === 'ready' || f.stoveState?.status === 'leftover') &&
    (f.stoveState.servingsReady ?? 0) > 0 &&
    Boolean(f.stoveState.recipeId)
  );
}

// Gán nhiệm vụ bưng món từ Nhà bếp -> Quầy cho Đầu bếp thường, Kenji (gom 2 bếp) & Henri (đa nhiệm)
export function assignChefOrHenriPlatingTask(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  showBlockedOnFull: boolean
): boolean {
  // Bếp Trưởng Min-Jae Seoul: ưu tiên bưng thẳng đĩa nóng tới bàn khách đang chờ (chạy tốt kể cả khi 100% Quầy đầy!)
  if (agent.exclusiveSkillId === 'minjae_direct_table') {
    if (assignMinJaeDirectTableTask(navGrid, agent, allAgents, furniture)) return true;
  }

  const claimedStoves = new Set<string>();
  for (const a of allAgents) {
    if (a.id === agent.id) continue;
    if (a.platingStoveUid) claimedStoves.add(a.platingStoveUid);
    if (a.platingSecondStoveUid) claimedStoves.add(a.platingSecondStoveUid);
  }

  // Ưu tiên FIFO theo thời gian chín lâu nhất trước (không bao giờ bỏ quên bếp nằm sâu phía trong)
  const readyStoves = furniture
    .filter((f) => isPlatableStove(f) && !claimedStoves.has(f.uid))
    .sort((a, b) => {
      const aTime = a.stoveState?.finishAt ?? a.stoveState?.startedAt ?? 0;
      const bTime = b.stoveState?.finishAt ?? b.stoveState?.startedAt ?? 0;
      if (aTime !== bTime) return aTime - bTime;
      const aLeft = a.stoveState?.status === 'leftover' ? 0 : 1;
      const bLeft = b.stoveState?.status === 'leftover' ? 0 : 1;
      if (aLeft !== bLeft) return aLeft - bLeft;
      return Math.abs(a.gx - agent.gx) + Math.abs(a.gy - agent.gy) - (Math.abs(b.gx - agent.gx) + Math.abs(b.gy - agent.gy));
    });

  let anyHasAvailableCounter = false;
  let stovesChecked = 0;
  for (const stove of readyStoves) {
    if (stovesChecked >= 4) break;
    stovesChecked += 1;
    const recId = stove.stoveState!.recipeId!;
    const portionsToPlate = Math.max(1, stove.stoveState?.servingsReady ?? 1);
    const counters = findAvailableCountersForRecipe(furniture, recId, portionsToPlate, stove.gx, stove.gy);
    if (counters.length === 0) continue;
    anyHasAvailableCounter = true;
    const stoveMeta = CATALOG_MAP.get(stove.itemId);
    if (!stoveMeta) continue;
    const toStove = findPathToFurnitureInteraction(navGrid, Math.round(agent.gx), Math.round(agent.gy), stove, stoveMeta.width, stoveMeta.depth);
    if (toStove.blocked) continue;

    const stoveStand = toStove.path[toStove.path.length - 1] ?? {
      gx: Math.round(agent.gx),
      gy: Math.round(agent.gy),
    };
    const reachableCounter = counters.slice(0, 4).find((c) => {
      const cm = CATALOG_MAP.get(c.itemId);
      if (!cm) return false;
      return !findPathToFurnitureInteraction(navGrid, stoveStand.gx, stoveStand.gy, c, cm.width, cm.depth).blocked;
    });
    if (!reachableCounter) continue;

    // Nghệ Nhân Kenji Kyoto: gom tối đa 2 bếp chín/chờ bưng trong cùng 1 chuyến ra Quầy line
    let secondStoveUid: string | undefined;
    if (agent.exclusiveSkillId === 'kenji_dual_prep') {
      const second = readyStoves.find(
        (s2) =>
          s2.uid !== stove.uid &&
          findAvailableCountersForRecipe(
            furniture,
            s2.stoveState!.recipeId!,
            Math.max(1, s2.stoveState?.servingsReady ?? 1),
            s2.gx,
            s2.gy
          ).length > 0
      );
      if (second) secondStoveUid = second.uid;
    }

    agent.platingStoveUid = stove.uid;
    agent.platingSecondStoveUid = secondStoveUid;
    agent.platingCounterUid = reachableCounter.uid;
    agent.platingPhase = 'to_stove';
    agent.targetFurnitureUid = stove.uid;
    agent.targetGx = stoveStand.gx;
    agent.targetGy = stoveStand.gy;
    agent.path = toStove.path;
    agent.pathIndex = 0;
    tryCelestinePrismBlink(agent, stoveStand.gx, stoveStand.gy, Date.now());
    agent.state = 'walking';
    agent.bubble = null;
    return true;
  }

  if (showBlockedOnFull && readyStoves.length > 0 && !anyHasAvailableCounter) {
    agent.bubble = 'blocked';
    agent.bubbleTimer = 2.0;
    agent.state = 'idle';
    agent.waitTimer = 1.0;
    return true;
  }
  return false;
}

function clearPlatingState(agent: SceneAgent, blocked = false): void {
  agent.platingStoveUid = undefined;
  agent.platingSecondStoveUid = undefined;
  agent.platingCounterUid = undefined;
  agent.platingPhase = undefined;
  agent.carryingColor = undefined;
  agent.bubble = blocked ? 'blocked' : null;
  agent.bubbleTimer = blocked ? 2.0 : 0;
  agent.state = 'idle';
  agent.waitTimer = blocked ? 1.0 : 0.25;
}

function routeToCounterForStove(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  furniture: readonly PlacedFurniture[],
  recipeId: string,
  portionsToPlate: number,
  phase: 'to_counter' | 'to_counter_2'
): boolean {
  const candidates = findAvailableCountersForRecipe(
    furniture,
    recipeId,
    portionsToPlate,
    agent.gx,
    agent.gy
  );
  const preferred = agent.platingCounterUid
    ? candidates.find((c) => c.uid === agent.platingCounterUid)
    : undefined;
  // Giữ thứ tự tối ưu 2 chiều: chỉ ưu tiên quầy đã định tuyến trước nếu nó vẫn là lựa chọn tối ưu nhất hoặc cùng nhóm
  const ordered =
    preferred && candidates[0]?.uid === preferred.uid
      ? candidates
      : preferred
        ? [...candidates.filter((c) => c.uid !== preferred.uid), preferred]
        : candidates;

  for (const counter of ordered) {
    const meta = CATALOG_MAP.get(counter.itemId);
    if (!meta) continue;
    const res = findPathToFurnitureInteraction(
      navGrid,
      Math.round(agent.gx),
      Math.round(agent.gy),
      counter,
      meta.width,
      meta.depth
    );
    if (!res.blocked) {
      agent.platingCounterUid = counter.uid;
      agent.platingPhase = phase;
      agent.carryingColor = RECIPE_MAP.get(recipeId)?.visual.baseColor ?? '#EA580C';
      agent.targetFurnitureUid = counter.uid;
      const last = res.path[res.path.length - 1] ?? { gx: Math.round(agent.gx), gy: Math.round(agent.gy) };
      agent.targetGx = last.gx;
      agent.targetGy = last.gy;
      agent.path = res.path;
      agent.pathIndex = 0;
      tryCelestinePrismBlink(agent, last.gx, last.gy, Date.now());
      agent.state = 'walking';
      agent.bubble = 'serving';
      agent.bubbleTimer = 3.0;
      return true;
    }
  }
  return false;
}

export function handleChefOrKenjiPlatingArrival(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  cb: SimulationCallbacks
): void {
  const stoveUid = agent.platingStoveUid;
  const stove = stoveUid ? furniture.find((f) => f.uid === stoveUid) : undefined;
  const recipeId = stove && isPlatableStove(stove) ? stove.stoveState!.recipeId! : null;

  if (!stove || !recipeId) {
    clearPlatingState(agent, false);
    return;
  }

  // Min-Jae Seoul vừa tới bếp -> nếu có khách ngồi bàn đang chờ & chưa giao quá 2 đĩa, bưng thẳng bàn!
  if (agent.platingPhase === 'to_stove' && agent.exclusiveSkillId === 'minjae_direct_table') {
    if (tryDispatchMinJaeDirectFromStove(navGrid, agent, allAgents, furniture, stove, cb)) {
      return;
    }
  }

  // Chặng 1 -> Chặng 1b (nếu là Kenji gom bếp 2 trong cùng 1 chuyến)
  if (agent.platingPhase === 'to_stove' && agent.platingSecondStoveUid) {
    const s2 = furniture.find((f) => f.uid === agent.platingSecondStoveUid);
    const m2 = s2 ? CATALOG_MAP.get(s2.itemId) : undefined;
    if (s2 && m2 && isPlatableStove(s2)) {
      const toS2 = findPathToFurnitureInteraction(
        navGrid,
        Math.round(agent.gx),
        Math.round(agent.gy),
        s2,
        m2.width,
        m2.depth
      );
      if (!toS2.blocked) {
        agent.platingPhase = 'to_stove_2';
        agent.carryingColor = RECIPE_MAP.get(recipeId)?.visual.baseColor ?? '#EA580C';
        agent.targetFurnitureUid = s2.uid;
        const last = toS2.path[toS2.path.length - 1] ?? { gx: Math.round(agent.gx), gy: Math.round(agent.gy) };
        agent.targetGx = last.gx;
        agent.targetGy = last.gy;
        agent.path = toS2.path;
        agent.pathIndex = 0;
        agent.state = 'walking';
        agent.bubble = 'serving';
        agent.bubbleTimer = 3.0;
        return;
      }
    }
    agent.platingSecondStoveUid = undefined;
  }

  const portions1 = Math.max(1, stove.stoveState?.servingsReady ?? 1);
  // Đã gom xong bếp -> di chuyển ra Quầy line 1
  if (agent.platingPhase === 'to_stove' || agent.platingPhase === 'to_stove_2') {
    if (!routeToCounterForStove(navGrid, agent, furniture, recipeId, portions1, 'to_counter')) {
      clearPlatingState(agent, true);
    }
    return;
  }

  // Đã tới Quầy line 1 -> bưng bếp 1 lên quầy; nếu Kenji đang cầm thêm bếp 2 -> bưng tiếp bếp 2!
  const chosenCounterUid = agent.platingCounterUid;
  const secondUid = agent.platingSecondStoveUid;
  const validCounters = findAvailableCountersForRecipe(
    furniture,
    recipeId,
    portions1,
    agent.gx,
    agent.gy
  );
  const finalCounter =
    (chosenCounterUid ? validCounters.find((c) => c.uid === chosenCounterUid) : undefined) ??
    validCounters[0];

  if (finalCounter) {
    cb.onChefAutoServeStove(stove.uid, agent.staffId, finalCounter.uid);
    if (agent.exclusiveSkillId === 'orion_orbital_kitchen_balance') {
      const waitingCuisines = collectWaitingCravingCuisinesFromAgents(allAgents);
      if (waitingCuisines.length > 0) cb.onOrionCravingRescue?.(waitingCuisines, agent.gx, agent.gy);
    }
    if (agent.exclusiveSkillId === 'henri_multitask_heal' && agent.staffId) {
      cb.onHenriHealStaff?.(agent.staffId, agent.gx, agent.gy);
    }
    // Bếp Trưởng Bjorn Bắc Âu: đổ nối chuyến đĩa dư sang quầy trống kế cận ngay trong 1 lượt đi!
    if (agent.exclusiveSkillId === 'bjorn_chain_pour_counter') {
      const latestFurn = cb.getLatestFurniture?.() ?? furniture;
      const updatedStove = latestFurn.find((f) => f.uid === stove.uid);
      const rem = updatedStove?.stoveState?.servingsReady ?? 0;
      if (updatedStove?.stoveState?.status === 'leftover' && rem > 0) {
        agent.platingCounterUid = undefined;
        if (routeToCounterForStove(navGrid, agent, latestFurn, recipeId, rem, 'to_counter_2')) {
          agent.emoteKind = 'skill_flash';
          agent.emoteUntil = Date.now() + 1600;
          return;
        }
      }
    }
    if (secondUid) {
      const s2 = furniture.find((f) => f.uid === secondUid);
      if (s2 && isPlatableStove(s2)) {
        const rec2 = s2.stoveState!.recipeId!;
        const portions2 = Math.max(1, s2.stoveState?.servingsReady ?? 1);
        agent.platingStoveUid = secondUid;
        agent.platingSecondStoveUid = undefined;
        agent.platingCounterUid = undefined;
        if (routeToCounterForStove(navGrid, agent, furniture, rec2, portions2, 'to_counter_2')) {
          return;
        }
      }
    }
    clearPlatingState(agent, false);
    agent.state = 'working';
    agent.waitTimer = 0.4;
    return;
  }

  clearPlatingState(agent, true);
}
