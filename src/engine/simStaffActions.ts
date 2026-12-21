import { computeCustomerEatDurationSec } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { FloorHazard, FurnitureCatalogItem, OrderedDishItem, PlacedFurniture, SceneAgent, TutorialStep } from '../types/game';
import {
  getCounterSafeCapacity as getSafeCapFromRouter,
  selectOptimalCountersForBatch,
} from './counterRouter';
import {
  findNearestWalkableTile,
  findPathAStar,
  findPathToFurnitureInteraction,
  type NavigationGrid,
} from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';
import {
  applyElenaCombo3TableBuff,
  applyGalbiTableSharing,
  clearMinJaeDirectPhase,
} from './seoulMechanics';
import { handleChefOrKenjiPlatingArrival } from './simExclusiveHelpers';
import { findUtHauNextDirtyTable, tryCelestinePrismBlink } from './v224Mechanics';

// ============================================================================
// TÁC VỤ ĐẾN ĐÍCH CỦA NHÂN VIÊN V2.1.2 (ĐẦU BẾP BƯNG 2 CHẶNG BẾP -> QUẦY, 0 KẸT !)
// ============================================================================

export function repathAllWalkingAgents(navGrid: NavigationGrid, agents: readonly SceneAgent[]): void {
  let staggerIdx = 0;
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
    const hasPriorityTask =
      agent.kind === 'customer' ||
      Boolean(agent.carryingDishes?.length) ||
      Boolean(agent.platingStoveUid);
    // Phân bổ repath cho nhân viên đang đi tuần/không mang món để tránh spike A* khi xếp đồ với 20 NV
    if (!hasPriorityTask) {
      agent.path = [];
      agent.pathIndex = 0;
      agent.state = 'idle';
      agent.waitTimer = 0.05 + (staggerIdx++ % 8) * 0.05;
      continue;
    }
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
      agent.waitTimer = 0.35 + (staggerIdx++ % 6) * 0.06;
    } else {
      agent.path = repath.path;
      agent.pathIndex = 0;
      if (agent.bubble === 'blocked') agent.bubble = null;
    }
  }
}

export function getCounterSafeCapacity(meta: FurnitureCatalogItem | undefined): number {
  return getSafeCapFromRouter(meta);
}

export function findAvailableCountersForRecipe(
  furniture: readonly PlacedFurniture[],
  recipeId: string,
  portionsToPlate = 30,
  fromGx?: number,
  fromGy?: number
): PlacedFurniture[] {
  return selectOptimalCountersForBatch(furniture, recipeId, portionsToPlate, fromGx, fromGy);
}

export function findAvailableCounterForRecipe(
  furniture: readonly PlacedFurniture[],
  recipeId: string,
  portionsToPlate = 30,
  fromGx?: number,
  fromGy?: number
): PlacedFurniture | null {
  return selectOptimalCountersForBatch(furniture, recipeId, portionsToPlate, fromGx, fromGy)[0] ?? null;
}

export function applyEatDurationWithTablePassive(
  dishCountOrDishes: number | readonly OrderedDishItem[],
  tutorialStep: TutorialStep,
  tableUid: string | undefined,
  furniture: readonly PlacedFurniture[]
): number {
  const dishCount = typeof dishCountOrDishes === 'number' ? dishCountOrDishes : dishCountOrDishes.length;
  const base = computeCustomerEatDurationSec(dishCount, tutorialStep === 3);
  if (tutorialStep === 3) return base;
  let dur = base;
  if (tableUid) {
    const tbl = furniture.find((f) => f.uid === tableUid);
    const meta = tbl ? CATALOG_MAP.get(tbl.itemId) : undefined;
    if (meta?.passiveId === 'fast_eat_25') dur *= 0.75;
    if (tbl?.minhChauFastEatNext) dur *= 0.7;
  }
  if (
    typeof dishCountOrDishes !== 'number' &&
    dishCountOrDishes.some((d) => d.recipeId === 'gacha_bkk_dish')
  ) {
    dur *= 0.8;
  }
  return Number(Math.max(2.5, dur).toFixed(1));
}

export function routeStaffToFurnitureList(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  targets: readonly PlacedFurniture[],
  markBlockedOnFail = false,
  preserveOrder = false,
  allAgents?: readonly SceneAgent[]
): boolean {
  if (targets.length === 0) {
    agent.waitTimer = 0.9;
    return false;
  }
  const avoidTiles = allAgents ? new Set<number>() : undefined;
  if (avoidTiles && allAgents) {
    for (const o of allAgents) {
      if (o.id === agent.id || o.kind === 'pedestrian' || o.kind === 'customer') continue;
      const gx = Math.round(o.state === 'walking' ? o.targetGx : o.gx);
      const gy = Math.round(o.state === 'walking' ? o.targetGy : o.gy);
      if (gx >= 0 && gx < navGrid.cols && gy >= 0 && gy < navGrid.rows) {
        avoidTiles.add(gy * navGrid.cols + gx);
      }
    }
  }
  const pool = preserveOrder ? targets : targets.filter((t) => t.uid !== agent.targetFurnitureUid);
  const ordered =
    preserveOrder
      ? [...targets]
      : pool.length > 0
        ? [...pool, ...targets.filter((t) => t.uid === agent.targetFurnitureUid)]
        : [...targets];
  // Giới hạn tối đa 6 mục tiêu thử A* mỗi lần điều phối để tránh spike CPU khi quán 46×46 có 20 NV
  const maxTry = Math.min(ordered.length, 6);
  for (let idx = 0; idx < maxTry; idx++) {
    const chosen = ordered[idx];
    const meta = CATALOG_MAP.get(chosen.itemId);
    if (!meta) continue;
    const res = findPathToFurnitureInteraction(
      navGrid,
      Math.round(agent.gx),
      Math.round(agent.gy),
      chosen,
      meta.width,
      meta.depth,
      avoidTiles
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
      tryCelestinePrismBlink(agent, last.gx, last.gy, Date.now());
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
  if (
    (agent.kind === 'chef' ||
      agent.exclusiveSkillId === 'henri_multitask_heal' ||
      agent.exclusiveSkillId === 'celestine_prism_butler') &&
    agent.platingStoveUid &&
    agent.platingPhase !== 'to_direct_table'
  ) {
    handleChefOrKenjiPlatingArrival(navGrid, agent, allAgents, furniture, cb);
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
    (agent.kind === 'janitor' ||
      agent.kind === 'waiter' ||
      agent.exclusiveSkillId === 'henri_multitask_heal' ||
      agent.exclusiveSkillId === 'celestine_prism_butler')
  ) {
    cb.onCleanTablePlates(targetFurn.uid, targetFurn.gx, targetFurn.gy, agent.staffId);
    if (agent.exclusiveSkillId === 'henri_multitask_heal' && agent.staffId) {
      cb.onHenriHealStaff?.(agent.staffId, agent.gx, agent.gy);
    }
    // Út Hậu Ghe Bầu: nối chuyến dọn liền bàn bẩn thứ 2 trong bán kính 5 ô không cần quay đầu nghỉ
    if (agent.exclusiveSkillId === 'ut_hau_chain_recycle' && !agent.chainCleanUsed) {
      const nextDirty = findUtHauNextDirtyTable(furniture, targetFurn);
      if (nextDirty && routeStaffToFurnitureList(navGrid, agent, [nextDirty], false, true)) {
        agent.chainCleanUsed = true;
        agent.bubble = 'cleaning';
        agent.bubbleTimer = 1.4;
        return;
      }
    }
    agent.chainCleanUsed = false;
    agent.bubble = 'cleaning';
    agent.bubbleTimer = 1.0;
    agent.state = 'working';
    agent.waitTimer = agent.kind === 'janitor' ? 0.5 : 0.9;
    return;
  }

  if (agent.targetCustomerAgentId && agent.carryingDishes && agent.carryingDishes.length > 0) {
    const deliverToCustomer = (targetId: string, dishes: OrderedDishItem[]) => {
      const cust = allAgents.find((c) => c.id === targetId);
      if (!cust || cust.state !== 'sitting') return;
      const eatDur = applyEatDurationWithTablePassive(dishes, tutorialStep, cust.diningTableUid, furniture);
      cust.orderedDishes = dishes;
      cust.state = 'eating';
      cust.waitTimer = eatDur;
      cust.eatDurationSec = eatDur;
      cust.bubble = cust.reluctantFallback ? null : 'heart';
      cust.bubbleTimer = cust.reluctantFallback ? 0 : 1.6;
      if (!cust.reluctantFallback) {
        cust.emoteKind = 'heart_yummy';
        cust.emoteUntil = Date.now() + 1800;
      }
      if (cust.diningTableUid) {
        cb.onSetTableActiveDishes(cust.diningTableUid, dishes);
        cb.onConsumeMinhChauFastEat?.(cust.diningTableUid);
      }
      applyGalbiTableSharing(cust, dishes, allAgents, cb);
      applyElenaCombo3TableBuff(agent, cust, dishes.length, allAgents);
    };

    deliverToCustomer(agent.targetCustomerAgentId, agent.carryingDishes);
    if (agent.carryingTableBatch && agent.carryingTableBatch.length > 0) {
      for (const extra of agent.carryingTableBatch) {
        deliverToCustomer(extra.customerId, extra.dishes);
      }
      agent.carryingTableBatch = undefined;
    }
    if (agent.exclusiveSkillId === 'henri_multitask_heal' && agent.staffId) {
      cb.onHenriHealStaff?.(agent.staffId, agent.gx, agent.gy);
    }

    if (agent.platingPhase === 'to_direct_table') {
      clearMinJaeDirectPhase(agent);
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
    agent.urgentSprintBonus = false;
    agent.bubble = null;
  }

  agent.state = 'working';
  agent.waitTimer = 0.7;
}
