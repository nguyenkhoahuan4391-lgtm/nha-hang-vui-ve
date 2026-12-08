import { CUSTOMER_EAT_DURATION_SEC } from '../constants/balance';
import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { FloorHazard, GridSize, PlacedFurniture, SceneAgent } from '../types/game';
import { pickRandomWalkableTile } from './agentFactory';
import { getRotatedSpan } from './isoMath';
import {
  findPathAStar,
  findPathToFurnitureInteraction,
  type NavigationGrid,
} from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';

// ============================================================================
// ĐIỀU PHỐI AI TASK CHO NHÂN VIÊN (ĐẦU BẾP / PHỤC VỤ / LAO CÔNG) & THỰC KHÁCH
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

export function sendCustomerToExit(
  navGrid: NavigationGrid | null,
  agent: SceneAgent,
  gridSize: GridSize
): void {
  agent.seatedChairUid = undefined;
  const doorGx = getDoorGx(gridSize);
  if (!navGrid) {
    agent.state = 'leaving';
    return;
  }
  const res = findPathAStar(navGrid, Math.round(agent.gx), Math.round(agent.gy), doorGx, gridSize - 1, true);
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

export function handleStaffArrivalAtTarget(
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  hazards: readonly FloorHazard[],
  cb: SimulationCallbacks
): void {
  if (agent.kind === 'janitor') {
    const nearHazard = hazards.find(
      (h) => Math.abs(h.gx - Math.round(agent.gx)) + Math.abs(h.gy - Math.round(agent.gy)) <= 1
    );
    if (nearHazard) {
      cb.onCleanFloorHazard(nearHazard.id);
      agent.bubble = 'cleaning';
      agent.bubbleTimer = 1.0;
      agent.state = 'working';
      agent.waitTimer = 0.7;
      return;
    }
  }
  const targetFurn = agent.targetFurnitureUid
    ? furniture.find((f) => f.uid === agent.targetFurnitureUid)
    : undefined;

  if (targetFurn && (targetFurn.dirtyPlates ?? 0) > 0 && (agent.kind === 'janitor' || agent.kind === 'waiter')) {
    cb.onCleanTablePlates(targetFurn.uid, targetFurn.gx, targetFurn.gy);
    agent.bubble = 'cleaning';
    agent.bubbleTimer = 1.0;
    agent.state = 'working';
    agent.waitTimer = agent.kind === 'janitor' ? 0.65 : 1.1;
    return;
  }

  if (agent.targetCustomerAgentId && agent.carryingRecipeId) {
    const cust = allAgents.find((c) => c.id === agent.targetCustomerAgentId);
    if (cust && cust.state === 'sitting') {
      cust.orderedRecipeId = agent.carryingRecipeId;
      cust.orderedUnitPrice = agent.orderedUnitPrice ?? 12;
      cust.state = 'eating';
      cust.waitTimer = CUSTOMER_EAT_DURATION_SEC;
      cust.bubble = 'heart';
      cust.bubbleTimer = 1.4;
      if (cust.diningTableUid) cb.onSetTableActiveDish(cust.diningTableUid, agent.carryingRecipeId);
    }
    agent.carryingRecipeId = undefined;
    agent.carryingColor = undefined;
    agent.targetCustomerAgentId = undefined;
  }

  agent.state = 'working';
  agent.waitTimer = 1.2;
}

export function assignAgentNextTask(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  hazards: readonly FloorHazard[],
  cb: SimulationCallbacks,
  toRemove: Set<string>
): void {
  const doorGx = getDoorGx(gridSize);

  if (agent.kind === 'customer') {
    const takenChairs = new Set(
      allAgents.map((a) => a.seatedChairUid).filter((id): id is string => Boolean(id))
    );
    const freeChairs = furniture.filter(
      (f) => CATALOG_MAP.get(f.itemId)?.category === 'chair' && !takenChairs.has(f.uid)
    );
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
    const dirtyTables = furniture.filter((f) => (f.dirtyPlates ?? 0) > 0);
    if (dirtyTables.length > 0) {
      routeStaffToFurnitureList(navGrid, agent, dirtyTables);
      return;
    }
  }

  if (agent.kind === 'waiter') {
    const waitingCust = allAgents.find((a) => a.kind === 'customer' && a.state === 'sitting' && !a.orderedRecipeId);
    const stockedCounter = furniture.find(
      (f) => CATALOG_MAP.get(f.itemId)?.category === 'counter' && (f.counterState?.servingsRemaining ?? 0) > 0
    );
    if (waitingCust && stockedCounter && !agent.carryingRecipeId) {
      const plate = cb.onConsumeCounterPlate(stockedCounter.uid);
      if (plate) {
        agent.carryingRecipeId = plate.recipeId;
        agent.orderedUnitPrice = plate.unitPrice;
        agent.carryingColor = RECIPE_MAP.get(plate.recipeId)?.visual.baseColor ?? '#EA580C';
        agent.targetCustomerAgentId = waitingCust.id;
        waitingCust.waitTimer = 8.0;
        const chairFurn = furniture.find((f) => f.uid === waitingCust.seatedChairUid);
        if (chairFurn) {
          routeStaffToFurnitureList(navGrid, agent, [chairFurn]);
          return;
        }
      }
    }
    const dirtyTables = furniture.filter((f) => (f.dirtyPlates ?? 0) > 0);
    if (dirtyTables.length > 0) {
      routeStaffToFurnitureList(navGrid, agent, dirtyTables);
      return;
    }
    const countersAndTables = furniture.filter((f) => {
      const cat = CATALOG_MAP.get(f.itemId)?.category;
      return cat === 'counter' || cat === 'table';
    });
    routeStaffToFurnitureList(navGrid, agent, countersAndTables);
    return;
  }

  if (agent.kind === 'chef') {
    const targets = furniture.filter((f) => {
      const cat = CATALOG_MAP.get(f.itemId)?.category;
      return cat === 'stove' || cat === 'counter';
    });
    routeStaffToFurnitureList(navGrid, agent, targets);
    return;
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

function routeStaffToFurnitureList(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  targets: readonly PlacedFurniture[]
): void {
  if (targets.length === 0) {
    agent.waitTimer = 1.4;
    return;
  }
  const pool = targets.filter((t) => t.uid !== agent.targetFurnitureUid);
  const list = pool.length > 0 ? pool : targets;
  const chosen = list[Math.floor(Math.random() * list.length)];
  const meta = CATALOG_MAP.get(chosen.itemId);
  if (!meta) return;

  const res = findPathToFurnitureInteraction(navGrid, Math.round(agent.gx), Math.round(agent.gy), chosen, meta.width, meta.depth);
  if (res.blocked) {
    agent.bubble = 'blocked';
    agent.bubbleTimer = 3.0;
    agent.waitTimer = 1.4;
    agent.state = 'idle';
    return;
  }
  agent.targetFurnitureUid = chosen.uid;
  const last = res.path[res.path.length - 1] ?? { gx: Math.round(agent.gx), gy: Math.round(agent.gy) };
  agent.targetGx = last.gx;
  agent.targetGy = last.gy;
  agent.path = res.path;
  agent.pathIndex = 0;
  agent.state = 'walking';
  agent.bubble = null;
}
