import { CATALOG_MAP, getDoorSpan } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { ArchitectLayout } from '../types/architect';
import type { FloorHazard, GridSize, PlacedFurniture, SceneAgent, TutorialStep } from '../types/game';
import { pickRandomWalkableTile } from './agentFactory';
import { getArchitectTile } from './architect/architectGrid';
import { getStockedCuisineSet } from './customerReviews';
import {
  collectFairFreeChairs, computeChairFacingTowardTable,
  findAdjacentTable, rollCustomerWantedDishCount,
} from './diningHelpers';
import { findPathAStar, type NavigationGrid } from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';
import { assignChefOrHenriPlatingTask, getTableAdjustedWantedCount } from './simExclusiveHelpers';
import { sortDirtyTablesByPriority } from './v224Mechanics';
import {
  applyEatDurationWithTablePassive, findAvailableCounterForRecipe,
  handleStaffArrivalAtTarget, routeStaffToFurnitureList,
} from './simStaffActions';
import { evaluateWeatherAt } from './weather/weatherSystem';

export {
  applyEatDurationWithTablePassive, computeChairFacingTowardTable,
  findAdjacentTable, findAvailableCounterForRecipe,
  handleStaffArrivalAtTarget, rollCustomerWantedDishCount,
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
    const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), exit.gx, exit.gy, true);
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
    if (a.carryingTableBatch) {
      for (const tb of a.carryingTableBatch) alreadyTargeted.add(tb.customerId);
    }
  }
  const stockedCuisines = getStockedCuisineSet(furniture);
  const waitingList = allAgents.filter((a) => {
    if (a.kind !== 'customer' || a.state !== 'sitting') return false;
    if (a.orderedDishes && a.orderedDishes.length > 0) return false;
    if (alreadyTargeted.has(a.id)) return false;
    if (a.cravingCuisineId && (a.cravingWaitRemainingSec ?? 0) > 0 && !stockedCuisines.has(a.cravingCuisineId)) {
      return false;
    }
    return true;
  });
  const hasAnyStock = furniture.some(
    (f) =>
      CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
      (f.counterState?.servingsRemaining ?? 0) > 0
  );
  if (waitingList.length === 0 || !hasAnyStock) return false;

  const hasComboArch = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'combo_boost_25');
  // Yasmin Marrakech: ưu tiên nhảy cóc chạy nhanh +35% cứu khách chờ món thèm hoặc chờ quá 15s
  let firstCust = waitingList[0];
  agent.urgentSprintBonus = false;
  if (agent.exclusiveSkillId === 'yasmin_urgent_rescue') {
    const urgent = waitingList.find(
      (c) =>
        (c.cravingCuisineId && stockedCuisines.has(c.cravingCuisineId)) ||
        (c.waitingSeatedSec ?? 0) >= 15
    );
    if (urgent) {
      firstCust = urgent;
      agent.urgentSprintBonus = true;
      urgent.satisfactionPct = Math.min(100, (urgent.satisfactionPct ?? 80) + 20);
      urgent.waitTimer = Math.max(urgent.waitTimer, 14.0);
      agent.emoteKind = 'skill_flash';
      agent.emoteUntil = Date.now() + 1800;
    }
  }
  const chair1 = furniture.find((f) => f.uid === firstCust.seatedChairUid);
  if (!chair1) return false;

  const baseWanted1 = rollCustomerWantedDishCount(tutorialStep, hasComboArch, Boolean(firstCust.isNobleCustomer));
  const wanted1 = getTableAdjustedWantedCount(baseWanted1, firstCust.diningTableUid, furniture);
  const dishes1 = cb.onConsumeCustomerOrder(wanted1, Boolean(firstCust.isNobleCustomer), firstCust.cravingCuisineId);
  if (dishes1.length === 0) return false;

  agent.carryingDishes = dishes1;
  agent.carryingColor = RECIPE_MAP.get(dishes1[0].recipeId)?.visual.baseColor ?? '#EA580C';
  agent.targetCustomerAgentId = firstCust.id;
  agent.bubble = 'serving';
  agent.bubbleTimer = 3.5;
  firstCust.waitTimer = 11.0;

  if (agent.exclusiveSkillId === 'lorenzo_table_serenade' && firstCust.diningTableUid) {
    // Nhạc Công Lorenzo Venice: gom & bưng trọn cả bàn (tối đa 6 chỗ) chỉ trong 1 chuyến!
    const sameTableMates = waitingList.filter(
      (wc) => wc.id !== firstCust.id && wc.diningTableUid === firstCust.diningTableUid
    );
    const tableBatch: { customerId: string; chairUid: string; dishes: typeof dishes1 }[] = [];
    for (const mate of sameTableMates.slice(0, 5)) {
      const mChair = mate.seatedChairUid ? furniture.find((f) => f.uid === mate.seatedChairUid) : undefined;
      if (!mChair) continue;
      const wM = getTableAdjustedWantedCount(
        rollCustomerWantedDishCount(tutorialStep, hasComboArch, Boolean(mate.isNobleCustomer)),
        mate.diningTableUid,
        furniture
      );
      const dM = cb.onConsumeCustomerOrder(wM, Boolean(mate.isNobleCustomer), mate.cravingCuisineId);
      if (dM.length > 0) {
        mate.waitTimer = 11.0;
        tableBatch.push({ customerId: mate.id, chairUid: mChair.uid, dishes: dM });
      }
    }
    if (tableBatch.length > 0) {
      agent.carryingTableBatch = tableBatch;
      agent.emoteKind = 'skill_flash';
      agent.emoteUntil = Date.now() + 1800;
    }
  } else if (agent.exclusiveSkillId === 'dual_tray_carry') {
    for (const wc of waitingList) {
      wc.waitTimer = Math.max(wc.waitTimer, 12.0);
      wc.bubble = 'heart';
      wc.bubbleTimer = 1.4;
    }
    const secondCust = waitingList[1];
    const chair2 = secondCust ? furniture.find((f) => f.uid === secondCust.seatedChairUid) : undefined;
    if (secondCust && chair2) {
      const baseWanted2 = rollCustomerWantedDishCount(tutorialStep, hasComboArch, Boolean(secondCust.isNobleCustomer));
      const wanted2 = getTableAdjustedWantedCount(baseWanted2, secondCust.diningTableUid, furniture);
      const dishes2 = cb.onConsumeCustomerOrder(wanted2, Boolean(secondCust.isNobleCustomer), secondCust.cravingCuisineId);
      if (dishes2.length > 0) {
        agent.carryingBatch2 = { customerId: secondCust.id, chairUid: chair2.uid, dishes: dishes2 };
      }
    }
  }

  routeStaffToFurnitureList(navGrid, agent, [chair1], false, true);
  return true;
}

function pickUnclaimedDirty(dirty: readonly PlacedFurniture[], agent: SceneAgent, all: readonly SceneAgent[]): PlacedFurniture[] {
  if (dirty.length <= 1) return [...dirty];
  const claimed = new Set<string>();
  for (const o of all) {
    if (o.id !== agent.id && o.kind !== 'customer' && o.kind !== 'pedestrian' && o.targetFurnitureUid && !o.platingStoveUid && !o.carryingDishes?.length) {
      claimed.add(o.targetFurnitureUid);
    }
  }
  const free = dirty.filter((t) => !claimed.has(t.uid));
  return free.length > 0 ? [...free, ...dirty.filter((t) => claimed.has(t.uid))] : [...dirty];
}

export function assignAgentNextTask(
  navGrid: NavigationGrid, agent: SceneAgent, allAgents: readonly SceneAgent[], gridSize: GridSize,
  furniture: readonly PlacedFurniture[], hazards: readonly FloorHazard[], cb: SimulationCallbacks,
  toRemove: Set<string>, tutorialStep: TutorialStep, architectLayout?: ArchitectLayout | null
): void {
  const doorGx = getDoorSpan(gridSize).leftGx;

  if (agent.kind === 'customer') {
    let freeChairs = collectFairFreeChairs(allAgents, furniture, gridSize);
    // Khi trời đang Mưa (pha 25%): ưu tiên ghế trong nhà (có mái) thay vì sân vườn / vỉa hè ngoài trời
    if (freeChairs.length > 1 && evaluateWeatherAt(Date.now()).isRaining) {
      const isCovered = (c: PlacedFurniture) => {
        if (architectLayout?.customized) {
          return getArchitectTile(architectLayout, c.gx, c.gy)?.zone === 'indoor';
        }
        return c.gy < gridSize;
      };
      const indoorChairs = freeChairs.filter(isCovered);
      if (indoorChairs.length > 0) {
        freeChairs = [...indoorChairs, ...freeChairs.filter((c) => !isCovered(c))];
      }
    }
    if (agent.preferredTableUid && freeChairs.length > 1) {
      const prefChairs = freeChairs.filter((c) => findAdjacentTable(furniture, c.gx, c.gy, gridSize)?.uid === agent.preferredTableUid);
      if (prefChairs.length > 0) freeChairs = [...prefChairs, ...freeChairs.filter((c) => !prefChairs.includes(c))];
    }
    if (freeChairs.length === 0) {
      agent.bubble = 'angry';
      cb.onPopularityDelta(-1);
      toRemove.add(agent.id);
      return;
    }
    for (const chair of freeChairs) {
      const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), chair.gx, chair.gy, true);
      if (!res.blocked) {
        agent.seatedChairUid = chair.uid; agent.targetGx = chair.gx; agent.targetGy = chair.gy;
        agent.facing = chair.rotation; agent.path = res.path; agent.pathIndex = 0;
        agent.state = 'walking'; agent.bubble = null;
        return;
      }
    }
    agent.bubble = 'blocked'; agent.bubbleTimer = 3.0; agent.waitTimer = 1.8;
    return;
  }

  if (agent.kind === 'janitor') {
    if (hazards.length > 0) {
      const hz = hazards[0];
      const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), hz.gx, hz.gy, true);
      if (!res.blocked) {
        agent.path = res.path; agent.pathIndex = 0; agent.targetGx = hz.gx; agent.targetGy = hz.gy;
        agent.state = 'walking'; agent.bubble = null;
        return;
      }
    }
    if (tutorialStep !== 3) {
      const dirtyTables = pickUnclaimedDirty(sortDirtyTablesByPriority(furniture, agent.gx, agent.gy), agent, allAgents);
      if (dirtyTables.length > 0) { routeStaffToFurnitureList(navGrid, agent, dirtyTables, false, true, allAgents); return; }
    }
  }

  if (agent.exclusiveSkillId === 'henri_multitask_heal' || agent.exclusiveSkillId === 'celestine_prism_butler') {
    if (tutorialStep !== 3) {
      const dirtyTables = pickUnclaimedDirty(sortDirtyTablesByPriority(furniture, agent.gx, agent.gy), agent, allAgents);
      if (dirtyTables.length > 0 && routeStaffToFurnitureList(navGrid, agent, dirtyTables, false, true, allAgents)) return;
    }
    if (tryAssignServeCustomerTask(navGrid, agent, allAgents, furniture, cb, tutorialStep)) return;
    if (assignChefOrHenriPlatingTask(navGrid, agent, allAgents, furniture, false)) return;
    const countersAndTables = furniture.filter((f) => { const c = CATALOG_MAP.get(f.itemId)?.category; return c === 'counter' || c === 'table'; });
    routeStaffToFurnitureList(navGrid, agent, countersAndTables, false, false, allAgents);
    return;
  }

  if (agent.kind === 'waiter') {
    if (tryAssignServeCustomerTask(navGrid, agent, allAgents, furniture, cb, tutorialStep)) return;
    if (tutorialStep !== 3) {
      const dirtyTables = pickUnclaimedDirty(sortDirtyTablesByPriority(furniture, agent.gx, agent.gy), agent, allAgents);
      if (dirtyTables.length > 0) { routeStaffToFurnitureList(navGrid, agent, dirtyTables, false, true, allAgents); return; }
    }
    const countersAndTables = furniture.filter((f) => { const c = CATALOG_MAP.get(f.itemId)?.category; return c === 'counter' || c === 'table'; });
    routeStaffToFurnitureList(navGrid, agent, countersAndTables, false, false, allAgents);
    return;
  }

  if (agent.kind === 'chef') {
    if (assignChefOrHenriPlatingTask(navGrid, agent, allAgents, furniture, true)) return;
    agent.bubble = null;
    const targets = furniture.filter((f) => { const c = CATALOG_MAP.get(f.itemId)?.category; return c === 'stove' || c === 'counter'; });
    routeStaffToFurnitureList(navGrid, agent, targets, false, false, allAgents);
    return;
  }

  if (agent.kind === 'owner') {
    if (tryAssignServeCustomerTask(navGrid, agent, allAgents, furniture, cb, tutorialStep)) return;
    if (tutorialStep !== 'done') { agent.state = 'idle'; agent.waitTimer = 0.35; return; }
  }

  const patrol = pickRandomWalkableTile(navGrid, gridSize, doorGx);
  const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), patrol.gx, patrol.gy, false);
  if (res.blocked) {
    agent.bubble = 'blocked'; agent.bubbleTimer = 2.5; agent.waitTimer = 1.5;
  } else {
    agent.path = res.path; agent.pathIndex = 0; agent.targetGx = patrol.gx; agent.targetGy = patrol.gy;
    agent.state = 'walking'; agent.bubble = null;
  }
}
