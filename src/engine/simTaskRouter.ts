import { CATALOG_MAP, getDoorSpan } from '../constants/starterData';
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
  collectFairFreeChairs,
  computeChairFacingTowardTable,
  findAdjacentTable,
  rollCustomerWantedDishCount,
} from './diningHelpers';
import { findPathAStar, findPathToFurnitureInteraction, type NavigationGrid } from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';
import {
  applyEatDurationWithTablePassive,
  findAvailableCounterForRecipe,
  findAvailableCountersForRecipe,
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
  if (!navGrid) {
    agent.state = 'leaving';
    return;
  }
  const door = getDoorSpan(gridSize);
  const nearDoorGx =
    Math.abs(agent.gx - door.leftGx) <= Math.abs(agent.gx - door.rightGx)
      ? door.leftGx
      : door.rightGx;
  const altDoorGx = nearDoorGx === door.leftGx ? door.rightGx : door.leftGx;
  const exitCandidates = [
    { gx: nearDoorGx, gy: gridSize + 2 },
    { gx: altDoorGx, gy: gridSize + 2 },
    { gx: nearDoorGx, gy: gridSize - 1 },
  ];

  for (const exit of exitCandidates) {
    const res = findPathAStar(
      navGrid,
      Math.round(agent.gx),
      Math.round(agent.gy),
      exit.gx,
      exit.gy,
      true
    );
    if (!res.blocked) {
      agent.path = res.path;
      agent.pathIndex = 0;
      agent.targetGx = exit.gx;
      agent.targetGy = exit.gy;
      agent.state = 'leaving';
      return;
    }
  }
  agent.bubble = 'blocked';
  agent.bubbleTimer = 2.5;
  agent.state = 'idle';
  agent.waitTimer = 1.5;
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
  const doorGx = getDoorSpan(gridSize).leftGx;

  if (agent.kind === 'customer') {
    const freeChairs = collectFairFreeChairs(allAgents, furniture, gridSize);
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
      if (dirtyTables.length > 0) {
        routeStaffToFurnitureList(navGrid, agent, dirtyTables);
        return;
      }
    }
  }

  if (agent.kind === 'waiter') {
    if (tryAssignServeCustomerTask(navGrid, agent, allAgents, furniture, cb, tutorialStep)) return;
    if (tutorialStep !== 3) {
      const dirtyTables = furniture.filter((f) => (f.dirtyPlates ?? 0) > 0);
      if (dirtyTables.length > 0) {
        routeStaffToFurnitureList(navGrid, agent, dirtyTables);
        return;
      }
    }
    const countersAndTables = furniture.filter((f) => {
      const cat = CATALOG_MAP.get(f.itemId)?.category;
      return cat === 'counter' || cat === 'table';
    });
    routeStaffToFurnitureList(navGrid, agent, countersAndTables);
    return;
  }

  if (agent.kind === 'chef') {
    const claimedStoves = new Set(
      allAgents
        .filter((a) => a.id !== agent.id && a.platingStoveUid)
        .map((a) => a.platingStoveUid!)
    );
    // Quét TOÀN BỘ bếp chín & bếp còn đĩa dư chờ bưng (gần nhất trước), tuyệt đối không dừng kẹt ở bếp đầu tiên!
    const readyStoves = furniture
      .filter(
        (f) =>
          CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
          (f.stoveState?.status === 'ready' || f.stoveState?.status === 'leftover') &&
          (f.stoveState.servingsReady ?? 0) > 0 &&
          Boolean(f.stoveState.recipeId) &&
          !claimedStoves.has(f.uid)
      )
      .sort(
        (a, b) =>
          Math.abs(a.gx - agent.gx) +
          Math.abs(a.gy - agent.gy) -
          (Math.abs(b.gx - agent.gx) + Math.abs(b.gy - agent.gy))
      );

    let anyHasAvailableCounter = false;
    for (const stove of readyStoves) {
      const recId = stove.stoveState!.recipeId!;
      const counters = findAvailableCountersForRecipe(furniture, recId);
      if (counters.length === 0) continue;
      anyHasAvailableCounter = true;
      const stoveMeta = CATALOG_MAP.get(stove.itemId);
      if (!stoveMeta) continue;
      const toStove = findPathToFurnitureInteraction(
        navGrid,
        Math.round(agent.gx),
        Math.round(agent.gy),
        stove,
        stoveMeta.width,
        stoveMeta.depth
      );
      if (toStove.blocked) continue;
      const stoveStand = toStove.path[toStove.path.length - 1] ?? {
        gx: Math.round(agent.gx),
        gy: Math.round(agent.gy),
      };
      // Đảm bảo có ít nhất 1 quầy khả dụng tìm được đường đi từ bếp tới quầy
      const reachableCounter = counters.find((c) => {
        const cm = CATALOG_MAP.get(c.itemId);
        if (!cm) return false;
        return !findPathToFurnitureInteraction(navGrid, stoveStand.gx, stoveStand.gy, c, cm.width, cm.depth)
          .blocked;
      });
      if (!reachableCounter) continue;

      agent.platingStoveUid = stove.uid;
      agent.platingCounterUid = reachableCounter.uid;
      agent.platingPhase = 'to_stove';
      agent.targetFurnitureUid = stove.uid;
      agent.targetGx = stoveStand.gx;
      agent.targetGy = stoveStand.gy;
      agent.path = toStove.path;
      agent.pathIndex = 0;
      agent.state = 'walking';
      agent.bubble = null;
      return;
    }

    // Chỉ hiện icon (!) khi có bếp chín mà 100% quầy thực sự kín (hoặc không có đường tới bất kỳ cặp bếp-quầy nào)
    if (readyStoves.length > 0 && !anyHasAvailableCounter) {
      agent.bubble = 'blocked';
      agent.bubbleTimer = 2.0;
      agent.state = 'idle';
      agent.waitTimer = 1.0;
      return;
    }

    agent.bubble = null;
    const targets = furniture.filter((f) => {
      const cat = CATALOG_MAP.get(f.itemId)?.category;
      return cat === 'stove' || cat === 'counter';
    });
    routeStaffToFurnitureList(navGrid, agent, targets, false);
    return;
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
