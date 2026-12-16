import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import type { OrderedDishItem, PlacedFurniture, SceneAgent, TutorialStep } from '../types/game';
import { findPathToFurnitureInteraction, type NavigationGrid } from './pathfinding';
import type { SimulationCallbacks } from './sceneSimulation';

// ============================================================================
// CƠ CHẾ ĐỘC BẢN SEOUL + ELENA SANTORINI:
// 1) Bếp Trưởng Min-Jae: Bưng thẳng tối đa 2 đĩa nóng từ bếp tới bàn khách chờ (kể cả khi 100% quầy đầy)
// 2) Sườn Bò Galbi: Table Sharing cho 1 khách khác cùng bàn (< 4 món, 0 trùng món)
// 3) Quý Cô Elena: Phục vụ đơn >= 3 món tặng cả bàn +15% Tip & hồi đầy hài lòng
// ============================================================================

function findWaitingSeatedCustomers(
  allAgents: readonly SceneAgent[],
  excludeCustomerId?: string
): SceneAgent[] {
  const targeted = new Set<string>();
  for (const a of allAgents) {
    if (a.targetCustomerAgentId) targeted.add(a.targetCustomerAgentId);
    if (a.carryingBatch2?.customerId) targeted.add(a.carryingBatch2.customerId);
  }
  return allAgents.filter(
    (a) =>
      a.kind === 'customer' &&
      a.state === 'sitting' &&
      a.id !== excludeCustomerId &&
      (!a.orderedDishes || a.orderedDishes.length === 0) &&
      !targeted.has(a.id)
  );
}

export function assignMinJaeDirectTableTask(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[]
): boolean {
  if (agent.exclusiveSkillId !== 'minjae_direct_table') return false;
  const waiting = findWaitingSeatedCustomers(allAgents);
  if (waiting.length === 0) return false;

  const readyStoves = furniture.filter(
    (f) =>
      CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
      (f.stoveState?.status === 'ready' || f.stoveState?.status === 'leftover') &&
      (f.stoveState.servingsReady ?? 0) > 0 &&
      Boolean(f.stoveState.recipeId)
  );
  if (readyStoves.length === 0) return false;

  for (const stove of readyStoves) {
    const meta = CATALOG_MAP.get(stove.itemId);
    if (!meta) continue;
    const toStove = findPathToFurnitureInteraction(
      navGrid,
      Math.round(agent.gx),
      Math.round(agent.gy),
      stove,
      meta.width,
      meta.depth
    );
    if (toStove.blocked) continue;

    const stand = toStove.path[toStove.path.length - 1] ?? {
      gx: Math.round(agent.gx),
      gy: Math.round(agent.gy),
    };
    agent.platingStoveUid = stove.uid;
    agent.platingPhase = 'to_stove';
    agent.directTableDeliveredCount = 0;
    agent.targetFurnitureUid = stove.uid;
    agent.targetGx = stand.gx;
    agent.targetGy = stand.gy;
    agent.path = toStove.path;
    agent.pathIndex = 0;
    agent.state = 'walking';
    agent.bubble = null;
    return true;
  }
  return false;
}

export function tryDispatchMinJaeDirectFromStove(
  navGrid: NavigationGrid,
  agent: SceneAgent,
  allAgents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  stove: PlacedFurniture,
  cb: SimulationCallbacks
): boolean {
  if (agent.exclusiveSkillId !== 'minjae_direct_table' || !agent.staffId) return false;
  const delivered = agent.directTableDeliveredCount ?? 0;
  if (delivered >= 2) return false;

  const waiting = findWaitingSeatedCustomers(allAgents);
  for (const cust of waiting) {
    const chair = cust.seatedChairUid ? furniture.find((f) => f.uid === cust.seatedChairUid) : undefined;
    const chairMeta = chair ? CATALOG_MAP.get(chair.itemId) : undefined;
    if (!chair || !chairMeta) continue;

    const toChair = findPathToFurnitureInteraction(
      navGrid,
      Math.round(agent.gx),
      Math.round(agent.gy),
      chair,
      chairMeta.width,
      chairMeta.depth
    );
    if (toChair.blocked) continue;

    const hotDish = cb.onMinJaeDirectServeStove?.(stove.uid, agent.staffId);
    if (!hotDish) return false;

    const stand = toChair.path[toChair.path.length - 1] ?? {
      gx: Math.round(agent.gx),
      gy: Math.round(agent.gy),
    };
    agent.carryingDishes = [hotDish];
    agent.carryingColor = RECIPE_MAP.get(hotDish.recipeId)?.visual.baseColor ?? '#EF4444';
    agent.targetCustomerAgentId = cust.id;
    agent.targetFurnitureUid = chair.uid;
    agent.platingPhase = 'to_direct_table';
    agent.directTableDeliveredCount = delivered + 1;
    agent.targetGx = stand.gx;
    agent.targetGy = stand.gy;
    agent.path = toChair.path;
    agent.pathIndex = 0;
    agent.state = 'walking';
    agent.bubble = 'serving';
    agent.bubbleTimer = 3.5;
    cust.waitTimer = 11.0;
    return true;
  }
  return false;
}

export function applyGalbiTableSharing(
  sourceCustomer: SceneAgent,
  dishes: readonly OrderedDishItem[],
  allAgents: readonly SceneAgent[],
  cb: SimulationCallbacks
): boolean {
  if (!sourceCustomer.diningTableUid) return false;
  if (!dishes.some((d) => d.recipeId === 'gacha_seoul_dish')) return false;

  // Tìm tối đa 1 khách khác đang ngồi/ăn cùng bàn (< 4 món và chưa có Galbi trong đơn)
  const mate = allAgents.find((other) => {
    if (other.id === sourceCustomer.id || other.kind !== 'customer') return false;
    if (other.diningTableUid !== sourceCustomer.diningTableUid) return false;
    if (other.state !== 'sitting' && other.state !== 'eating') return false;
    const cur = other.orderedDishes ?? [];
    if (cur.length >= 4) return false;
    return !cur.some((d) => d.recipeId === 'gacha_seoul_dish');
  });
  if (!mate) return false;

  const extraPlate = cb.onPullSpecificDishFromCounter?.('gacha_seoul_dish');
  if (!extraPlate) return false;

  const nextDishes = [...(mate.orderedDishes ?? []), extraPlate];
  mate.orderedDishes = nextDishes;
  if (mate.state === 'sitting') {
    mate.state = 'eating';
    mate.waitTimer = 7.5;
    mate.eatDurationSec = 7.5;
  }
  mate.bubble = 'heart';
  mate.bubbleTimer = 1.8;
  cb.onSetTableActiveDishes(sourceCustomer.diningTableUid, nextDishes);
  return true;
}

export function applyElenaCombo3TableBuff(
  waiter: SceneAgent,
  servedCustomer: SceneAgent,
  dishCount: number,
  allAgents: readonly SceneAgent[]
): void {
  if (waiter.exclusiveSkillId !== 'elena_combo3_tip' || dishCount < 3 || !servedCustomer.diningTableUid) {
    return;
  }
  for (const other of allAgents) {
    if (other.kind !== 'customer' || other.diningTableUid !== servedCustomer.diningTableUid) continue;
    other.tableTipBonusPct = Math.max(other.tableTipBonusPct ?? 0, 15);
    other.satisfactionPct = 100;
    other.bubble = 'heart';
    other.bubbleTimer = 2.0;
  }
}

export function clearMinJaeDirectPhase(agent: SceneAgent): void {
  agent.platingStoveUid = undefined;
  agent.platingPhase = undefined;
  agent.directTableDeliveredCount = 0;
}

export function shouldUseMinJaeDirectDuration(
  dishes: readonly OrderedDishItem[],
  tutorialStep: TutorialStep
): number {
  const base = tutorialStep === 3 ? 3 : 6.5;
  return dishes.some((d) => d.recipeId === 'gacha_bkk_dish') ? Number((base * 0.8).toFixed(1)) : base;
}
