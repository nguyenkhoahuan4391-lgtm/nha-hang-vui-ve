import { computeCustomerEatDurationSec } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { FloorHazard, FurnitureCatalogItem, PlacedFurniture, SceneAgent, TutorialStep } from '../types/game';
import {
  findNearestWalkableTile,
  findPathAStar,
  findPathToFurnitureInteraction,
  type NavigationGrid,
} from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';

// ============================================================================
// TÁC VỤ ĐẾN ĐÍCH CỦA NHÂN VIÊN V2.1.2 (ĐẦU BẾP BƯNG 2 CHẶNG BẾP -> QUẦY, 0 KẸT !)
// ============================================================================

export function repathAllWalkingAgents(navGrid: NavigationGrid, agents: readonly SceneAgent[]): void {
  for (const agent of agents) {
    if (agent.kind === 'pedestrian') continue;
    const safe = findNearestWalkableTile(navGrid, agent.gx, agent.gy);
    if (
      safe &&
      (Math.round(agent.gx) !== safe.gx || Math.round(agent.gy) !== safe.gy) &&
      agent.state !== 'sitting' &&
      agent.state !== 'eating'
    ) {
      agent.gx = safe.gx;
      agent.gy = safe.gy;
    }
    if (agent.state !== 'walking') continue;
    const allowGoal = agent.kind === 'customer' && Boolean(agent.seatedChairUid);
    const repath = findPathAStar(
      navGrid,
      Math.round(agent.gx),
      Math.round(agent.gy),
      agent.targetGx,
      agent.targetGy,
      allowGoal
    );
    if (repath.blocked) {
      agent.path = [];
      agent.pathIndex = 0;
      agent.platingStoveUid = undefined;
      agent.platingCounterUid = undefined;
      agent.platingPhase = undefined;
      agent.carryingColor = undefined;
      agent.state = 'idle';
      agent.bubble = null;
      agent.waitTimer = 0.4;
    } else {
      agent.path = repath.path;
      agent.pathIndex = 0;
      if (agent.bubble === 'blocked') agent.bubble = null;
    }
  }
}

export function getCounterSafeCapacity(meta: FurnitureCatalogItem | undefined): number {
  const cap = meta?.counterCapacity;
  return typeof cap === 'number' && cap > 0 ? cap : 30;
}

export function findAvailableCountersForRecipe(
  furniture: readonly PlacedFurniture[],
  recipeId: string
): PlacedFurniture[] {
  const counters = furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter');
  const matching = counters.filter((c) => {
    const cap = getCounterSafeCapacity(CATALOG_MAP.get(c.itemId));
    return c.counterState?.recipeId === recipeId && (c.counterState.servingsRemaining ?? 0) < cap;
  });
  const empty = counters.filter(
    (c) => !c.counterState?.recipeId || (c.counterState.servingsRemaining ?? 0) <= 0
  );
  return [...matching, ...empty];
}

export function findAvailableCounterForRecipe(
  furniture: readonly PlacedFurniture[],
  recipeId: string
): PlacedFurniture | null {
  return findAvailableCountersForRecipe(furniture, recipeId)[0] ?? null;
}

export function applyEatDurationWithTablePassive(
  dishCount: number,
  tutorialStep: TutorialStep,
  tableUid: string | undefined,
  furniture: readonly PlacedFurniture[]
): number {
  const base = computeCustomerEatDurationSec(dishCount, tutorialStep === 3);
  if (!tableUid || tutorialStep === 3) return base;
  const tbl = furniture.find((f) => f.uid === tableUid);
  const meta = tbl ? CATALOG_MAP.get(tbl.itemId) : undefined;
  if (meta?.passiveId === 'fast_eat_25') {
    return Number(Math.max(3, base * 0.75).toFixed(1));
  }
  return base;
}

export function routeStaffToFurnitureList(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  targets: readonly PlacedFurniture[],
  markBlockedOnFail = false
): boolean {
  if (targets.length === 0) {
    agent.waitTimer = 0.9;
    return false;
  }
  const pool = targets.filter((t) => t.uid !== agent.targetFurnitureUid);
  const ordered = pool.length > 0 ? [...pool, ...targets.filter((t) => t.uid === agent.targetFurnitureUid)] : [...targets];
  // Thử lần lượt từng mục tiêu khả dụng thay vì dừng ngay nếu 1 đồ sát góc bị chặn
  for (const chosen of ordered) {
    const meta = CATALOG_MAP.get(chosen.itemId);
    if (!meta) continue;
    const res = findPathToFurnitureInteraction(
      navGrid,
      Math.round(agent.gx),
      Math.round(agent.gy),
      chosen,
      meta.width,
      meta.depth
    );
    if (!res.blocked) {
      agent.targetFurnitureUid = chosen.uid;
      const last = res.path[res.path.length - 1] ?? {
        gx: Math.round(agent.gx),
        gy: Math.round(agent.gy),
      };
      agent.targetGx = last.gx;
      agent.targetGy = last.gy;
      agent.path = res.path;
      agent.pathIndex = 0;
      agent.state = 'walking';
      agent.bubble =
        agent.platingPhase === 'to_counter' || (agent.carryingDishes && agent.carryingDishes.length > 0)
          ? 'serving'
          : null;
      return true;
    }
  }

  agent.platingStoveUid = undefined;
  agent.platingCounterUid = undefined;
  agent.platingPhase = undefined;
  agent.carryingColor = undefined;
  agent.bubble = markBlockedOnFail ? 'blocked' : null;
  agent.bubbleTimer = markBlockedOnFail ? 2.2 : 0;
  agent.waitTimer = 0.9;
  agent.state = 'idle';
  return false;
}

export function handleStaffArrivalAtTarget(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  hazards: readonly FloorHazard[],
  cb: SimulationCallbacks,
  tutorialStep: TutorialStep
): void {
  if (agent.kind === 'chef' && agent.platingStoveUid) {
    const stoveUid = agent.platingStoveUid;
    const stove = furniture.find((f) => f.uid === stoveUid);
    const isPlatable =
      stove?.stoveState?.status === 'ready' || stove?.stoveState?.status === 'leftover';
    const recipeId = isPlatable && (stove?.stoveState?.servingsReady ?? 0) > 0 ? stove!.stoveState!.recipeId : null;

    if (!stove || !recipeId) {
      agent.platingStoveUid = undefined;
      agent.platingCounterUid = undefined;
      agent.platingPhase = undefined;
      agent.carryingColor = undefined;
      agent.bubble = null;
      agent.state = 'idle';
      agent.waitTimer = 0.25;
      return;
    }

    // Chặng 1 -> Chặng 2: Đã tới bếp chín -> cầm đĩa món và đi sang quầy line khả dụng
    if (agent.platingPhase !== 'to_counter') {
      const candidates = findAvailableCountersForRecipe(furniture, recipeId);
      const preferred = agent.platingCounterUid
        ? candidates.find((c) => c.uid === agent.platingCounterUid)
        : undefined;
      const orderedCounters = preferred
        ? [preferred, ...candidates.filter((c) => c.uid !== preferred.uid)]
        : candidates;

      for (const counter of orderedCounters) {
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
          agent.platingPhase = 'to_counter';
          agent.carryingColor = RECIPE_MAP.get(recipeId)?.visual.baseColor ?? '#EA580C';
          agent.targetFurnitureUid = counter.uid;
          const last = res.path[res.path.length - 1] ?? { gx: Math.round(agent.gx), gy: Math.round(agent.gy) };
          agent.targetGx = last.gx;
          agent.targetGy = last.gy;
          agent.path = res.path;
          agent.pathIndex = 0;
          agent.state = 'walking';
          agent.bubble = 'serving';
          agent.bubbleTimer = 3.0;
          return;
        }
      }

      // 100% quầy thực sự đã kín hoặc bị khóa đường -> giải phóng chỗ & báo !
      agent.platingStoveUid = undefined;
      agent.platingCounterUid = undefined;
      agent.platingPhase = undefined;
      agent.carryingColor = undefined;
      agent.bubble = 'blocked';
      agent.bubbleTimer = 2.0;
      agent.state = 'idle';
      agent.waitTimer = 1.1;
      return;
    }

    // Chặng 2 hoàn tất: Đã tới quầy line -> đặt món lên quầy & giải phóng bếp về trống!
    const chosenCounterUid = agent.platingCounterUid;
    agent.platingStoveUid = undefined;
    agent.platingCounterUid = undefined;
    agent.platingPhase = undefined;
    agent.carryingColor = undefined;
    const validCounters = findAvailableCountersForRecipe(furniture, recipeId);
    const finalCounter =
      (chosenCounterUid ? validCounters.find((c) => c.uid === chosenCounterUid) : undefined) ??
      validCounters[0];
    if (finalCounter) {
      cb.onChefAutoServeStove(stoveUid, agent.staffId, finalCounter.uid);
      agent.bubble = null;
      agent.state = 'working';
      agent.waitTimer = 0.45;
      return;
    }
    agent.bubble = 'blocked';
    agent.bubbleTimer = 2.0;
    agent.state = 'idle';
    agent.waitTimer = 1.0;
    return;
  }

  if (agent.kind === 'janitor') {
    const nearHazard = hazards.find(
      (h) => Math.abs(h.gx - Math.round(agent.gx)) + Math.abs(h.gy - Math.round(agent.gy)) <= 1
    );
    if (nearHazard) {
      cb.onCleanFloorHazard(nearHazard.id);
      agent.bubble = 'cleaning';
      agent.bubbleTimer = 1.0;
      agent.state = 'working';
      agent.waitTimer = 0.65;
      return;
    }
  }

  const targetFurn = agent.targetFurnitureUid
    ? furniture.find((f) => f.uid === agent.targetFurnitureUid)
    : undefined;

  if (
    tutorialStep !== 3 &&
    targetFurn &&
    (targetFurn.dirtyPlates ?? 0) > 0 &&
    (agent.kind === 'janitor' || agent.kind === 'waiter')
  ) {
    cb.onCleanTablePlates(targetFurn.uid, targetFurn.gx, targetFurn.gy, agent.staffId);
    agent.bubble = 'cleaning';
    agent.bubbleTimer = 1.0;
    agent.state = 'working';
    agent.waitTimer = agent.kind === 'janitor' ? 0.55 : 1.0;
    return;
  }

  if (agent.targetCustomerAgentId && agent.carryingDishes && agent.carryingDishes.length > 0) {
    const cust = allAgents.find((c) => c.id === agent.targetCustomerAgentId);
    if (cust && cust.state === 'sitting') {
      const dishes = agent.carryingDishes;
      const eatDur = applyEatDurationWithTablePassive(
        dishes.length,
        tutorialStep,
        cust.diningTableUid,
        furniture
      );
      cust.orderedDishes = dishes;
      cust.state = 'eating';
      cust.waitTimer = eatDur;
      cust.eatDurationSec = eatDur;
      cust.bubble = 'heart';
      cust.bubbleTimer = 1.6;
      if (cust.diningTableUid) cb.onSetTableActiveDishes(cust.diningTableUid, dishes);
    }

    if (agent.carryingBatch2) {
      const b2 = agent.carryingBatch2;
      agent.carryingBatch2 = undefined;
      const chair2 = furniture.find((f) => f.uid === b2.chairUid);
      if (chair2) {
        agent.carryingDishes = b2.dishes;
        agent.carryingColor = RECIPE_MAP.get(b2.dishes[0].recipeId)?.visual.baseColor ?? '#9333EA';
        agent.targetCustomerAgentId = b2.customerId;
        routeStaffToFurnitureList(navGrid, agent, [chair2]);
        return;
      }
    }

    agent.carryingDishes = undefined;
    agent.carryingColor = undefined;
    agent.targetCustomerAgentId = undefined;
    agent.bubble = null;
  }

  agent.state = 'working';
  agent.waitTimer = 0.7;
}
