import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type {
  FloorHazard,
  GridSize,
  PlacedFurniture,
  SceneAgent,
  TutorialStep,
} from '../types/game';
import { pickRandomWalkableTile } from './agentFactory';
import {
  computeChairFacingTowardTable,
  countActiveDinersAtTable,
  findAdjacentTable,
  getTableMaxSeats,
  rollCustomerWantedDishCount,
} from './diningHelpers';
import { findPathAStar, type NavigationGrid } from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';
import {
  applyEatDurationWithTablePassive,
  findAvailableCounterForRecipe,
  handleStaffArrivalAtTarget,
  routeStaffToFurnitureList,
} from './simStaffActions';

export {
  applyEatDurationWithTablePassive,
  computeChairFacingTowardTable,
  findAdjacentTable,
  findAvailableCounterForRecipe,
  handleStaffArrivalAtTarget,
  rollCustomerWantedDishCount,
};

// ============================================================================
// ĐIỀU PHỐI AI TASK V2.1: GIỚI HẠN GHẾ BÀN, ĐẦU BẾP TỰ BƯNG & MÂM ĐÔI ANH TƯ
// ============================================================================

export function sendCustomerToExit(
  navGrid: NavigationGrid | null,
  agent: SceneAgent,
  gridSize: GridSize
): void {
  agent.seatedChairUid = undefined;
  agent.diningTableUid = undefined;
  agent.orderedDishes = undefined;
  const doorGx = getDoorGx(gridSize);
  if (!navGrid) {
    agent.state = 'leaving';
    return;
  }
  const res = findPathAStar(
    navGrid,
    Math.round(agent.gx),
    Math.round(agent.gy),
    doorGx,
    gridSize - 1,
    true
  );
  if (res.blocked) {
    agent.bubble = 'blocked';
    agent.bubbleTimer = 2.5;
    agent.state = 'idle';
    agent.waitTimer = 1.5;
    return;
  }
  agent.path = res.path;
  agent.pathIndex = 0;
  agent.targetGx = doorGx;
  agent.targetGy = gridSize - 1;
  agent.state = 'leaving';
}

function tryAssignServeCustomerTask(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  cb: SimulationCallbacks,
  tutorialStep: TutorialStep
): boolean {
  if (agent.carryingDishes && agent.carryingDishes.length > 0) return false;
  const alreadyTargeted = new Set<string>();
  for (const a of allAgents) {
    if (a.targetCustomerAgentId) alreadyTargeted.add(a.targetCustomerAgentId);
    if (a.carryingBatch2?.customerId) alreadyTargeted.add(a.carryingBatch2.customerId);
  }
  const waitingList = allAgents.filter(
    (a) =>
      a.kind === 'customer' &&
      a.state === 'sitting' &&
      (!a.orderedDishes || a.orderedDishes.length === 0) &&
      !alreadyTargeted.has(a.id)
  );
  const hasAnyStock = furniture.some(
    (f) =>
      CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
      (f.counterState?.servingsRemaining ?? 0) > 0
  );
  if (waitingList.length === 0 || !hasAnyStock) return false;

  const hasComboArch = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'combo_boost_25');
  const firstCust = waitingList[0];
  const chair1 = furniture.find((f) => f.uid === firstCust.seatedChairUid);
  if (!chair1) return false;

  const wanted1 = rollCustomerWantedDishCount(tutorialStep, hasComboArch, Boolean(firstCust.isNobleCustomer));
  const dishes1 = cb.onConsumeCustomerOrder(wanted1, Boolean(firstCust.isNobleCustomer));
  if (dishes1.length === 0) return false;

  agent.carryingDishes = dishes1;
  agent.carryingColor = RECIPE_MAP.get(dishes1[0].recipeId)?.visual.baseColor ?? '#EA580C';
  agent.targetCustomerAgentId = firstCust.id;
  agent.bubble = 'serving';
  agent.bubbleTimer = 3.5;
  firstCust.waitTimer = 11.0;

  if (agent.exclusiveSkillId === 'dual_tray_carry') {
    for (const wc of waitingList) {
      wc.waitTimer = Math.max(wc.waitTimer, 12.0);
      wc.bubble = 'heart';
      wc.bubbleTimer = 1.4;
    }
    const secondCust = waitingList[1];
    const chair2 = secondCust ? furniture.find((f) => f.uid === secondCust.seatedChairUid) : undefined;
    if (secondCust && chair2) {
      const wanted2 = rollCustomerWantedDishCount(tutorialStep, hasComboArch, Boolean(secondCust.isNobleCustomer));
      const dishes2 = cb.onConsumeCustomerOrder(wanted2, Boolean(secondCust.isNobleCustomer));
      if (dishes2.length > 0) {
        agent.carryingBatch2 = { customerId: secondCust.id, chairUid: chair2.uid, dishes: dishes2 };
      }
    }
  }

  routeStaffToFurnitureList(navGrid, agent, [chair1]);
  return true;
}

export function assignAgentNextTask(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  hazards: readonly FloorHazard[],
  cb: SimulationCallbacks,
  toRemove: Set<string>,
  tutorialStep: TutorialStep
): void {
  const doorGx = getDoorGx(gridSize);

  if (agent.kind === 'customer') {
    const takenChairs = new Set(
      allAgents.map((a) => a.seatedChairUid).filter((id): id is string => Boolean(id))
    );
    const freeChairs = furniture.filter((f) => {
      if (CATALOG_MAP.get(f.itemId)?.category !== 'chair' || takenChairs.has(f.uid)) return false;
      const adjTable = findAdjacentTable(furniture, f.gx, f.gy);
      if (adjTable) {
        const maxSeats = getTableMaxSeats(CATALOG_MAP.get(adjTable.itemId));
        if (countActiveDinersAtTable(allAgents, furniture, adjTable.uid) >= maxSeats) return false;
      }
      return true;
    });

    if (freeChairs.length === 0) {
      agent.bubble = 'angry';
      cb.onPopularityDelta(-1);
      toRemove.add(agent.id);
      return;
    }

    for (const chair of freeChairs) {
      const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), chair.gx, chair.gy, true);
      if (!res.blocked) {
        agent.seatedChairUid = chair.uid;
        agent.targetGx = chair.gx;
        agent.targetGy = chair.gy;
        agent.facing = chair.rotation;
        agent.path = res.path;
        agent.pathIndex = 0;
        agent.state = 'walking';
        agent.bubble = null;
        return;
      }
    }
    agent.bubble = 'blocked';
    agent.bubbleTimer = 3.0;
    agent.waitTimer = 1.8;
    return;
  }

  if (agent.kind === 'janitor') {
    if (hazards.length > 0) {
      const hz = hazards[0];
      const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), hz.gx, hz.gy, true);
      if (!res.blocked) {
        agent.path = res.path;
        agent.pathIndex = 0;
        agent.targetGx = hz.gx;
        agent.targetGy = hz.gy;
        agent.state = 'walking';
        agent.bubble = null;
        return;
      }
    }
    if (tutorialStep !== 3) {
      const dirtyTables = furniture.filter((f) => (f.dirtyPlates ?? 0) > 0);
      if (dirtyTables.length > 0) return routeStaffToFurnitureList(navGrid, agent, dirtyTables);
    }
  }

  if (agent.kind === 'waiter') {
    if (tryAssignServeCustomerTask(navGrid, agent, allAgents, furniture, cb, tutorialStep)) return;
    if (tutorialStep !== 3) {
      const dirtyTables = furniture.filter((f) => (f.dirtyPlates ?? 0) > 0);
      if (dirtyTables.length > 0) return routeStaffToFurnitureList(navGrid, agent, dirtyTables);
    }
    const countersAndTables = furniture.filter((f) => {
      const cat = CATALOG_MAP.get(f.itemId)?.category;
      return cat === 'counter' || cat === 'table';
    });
    return routeStaffToFurnitureList(navGrid, agent, countersAndTables);
  }

  if (agent.kind === 'chef') {
    const claimedStoves = new Set(
      allAgents.map((a) => a.platingStoveUid).filter((id): id is string => Boolean(id))
    );
    const readyStove = furniture.find(
      (f) =>
        CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
        f.stoveState?.status === 'ready' &&
        Boolean(f.stoveState.recipeId) &&
        !claimedStoves.has(f.uid) &&
        findAvailableCounterForRecipe(furniture, f.stoveState.recipeId!) !== null
    );
    if (readyStove && readyStove.stoveState?.recipeId) {
      const counter = findAvailableCounterForRecipe(furniture, readyStove.stoveState.recipeId);
      if (counter) {
        agent.platingStoveUid = readyStove.uid;
        agent.platingCounterUid = counter.uid;
        return routeStaffToFurnitureList(navGrid, agent, [readyStove]);
      }
    }
    const targets = furniture.filter((f) => {
      const cat = CATALOG_MAP.get(f.itemId)?.category;
      return cat === 'stove' || cat === 'counter';
    });
    return routeStaffToFurnitureList(navGrid, agent, targets);
  }

  if (agent.kind === 'owner') {
    if (tryAssignServeCustomerTask(navGrid, agent, allAgents, furniture, cb, tutorialStep)) return;
    if (tutorialStep !== 'done') {
      agent.state = 'idle';
      agent.waitTimer = 0.35;
      return;
    }
  }

  const patrol = pickRandomWalkableTile(navGrid, gridSize, doorGx);
  const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), patrol.gx, patrol.gy, false);
  if (res.blocked) {
    agent.bubble = 'blocked';
    agent.bubbleTimer = 2.5;
    agent.waitTimer = 1.5;
  } else {
    agent.path = res.path;
    agent.pathIndex = 0;
    agent.targetGx = patrol.gx;
    agent.targetGy = patrol.gy;
    agent.state = 'walking';
    agent.bubble = null;
  }
}
