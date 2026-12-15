import { computeCustomerEatDurationSec } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { FloorHazard, PlacedFurniture, SceneAgent, TutorialStep } from '../types/game';
import { findPathToFurnitureInteraction, type NavigationGrid } from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';

// ============================================================================
// TÁC VỤ ĐẾN ĐÍCH CỦA NHÂN VIÊN V2.1 (ĐẦU BẾP TỰ BƯNG, MÂM ĐÔI ANH TƯ & DỌN BÀN)
// ============================================================================

export function findAvailableCounterForRecipe(
  furniture: readonly PlacedFurniture[],
  recipeId: string
): PlacedFurniture | null {
  const counters = furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter');
  const matching = counters.find((c) => {
    const cap = CATALOG_MAP.get(c.itemId)?.counterCapacity ?? 30;
    return c.counterState?.recipeId === recipeId && (c.counterState.servingsRemaining ?? 0) < cap;
  });
  if (matching) return matching;
  return (
    counters.find((c) => !c.counterState?.recipeId || c.counterState.servingsRemaining <= 0) ?? null
  );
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
  targets: readonly PlacedFurniture[]
): void {
  if (targets.length === 0) {
    agent.waitTimer = 1.2;
    return;
  }
  const pool = targets.filter((t) => t.uid !== agent.targetFurnitureUid);
  const list = pool.length > 0 ? pool : targets;
  const chosen = list[Math.floor(Math.random() * list.length)];
  const meta = CATALOG_MAP.get(chosen.itemId);
  if (!meta) return;

  const res = findPathToFurnitureInteraction(
    navGrid,
    Math.round(agent.gx),
    Math.round(agent.gy),
    chosen,
    meta.width,
    meta.depth
  );
  if (res.blocked) {
    agent.platingStoveUid = undefined;
    agent.platingCounterUid = undefined;
    agent.bubble = 'blocked';
    agent.bubbleTimer = 3.0;
    agent.waitTimer = 1.4;
    agent.state = 'idle';
    return;
  }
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
  agent.bubble = agent.carryingDishes && agent.carryingDishes.length > 0 ? 'serving' : null;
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
    agent.platingStoveUid = undefined;
    agent.platingCounterUid = undefined;
    const stove = furniture.find((f) => f.uid === stoveUid);
    if (stove?.stoveState?.status === 'ready' && stove.stoveState.recipeId) {
      const counter = findAvailableCounterForRecipe(furniture, stove.stoveState.recipeId);
      if (counter) {
        cb.onChefAutoServeStove(stoveUid, agent.staffId);
        agent.bubble = 'serving';
        agent.bubbleTimer = 1.3;
        agent.state = 'working';
        agent.waitTimer = 0.6;
        return;
      }
    }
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
