import { CATALOG_MAP } from '../constants/starterData';
import type { ArchitectLayout } from '../types/architect';
import { ELEVATION_STEP_PX } from '../types/architect';
import type {
  CuisineId, FloorHazard, GridSize, OrderedDishItem, OwnerProfile,
  PlacedFurniture, SceneAgent, StaffMember, TableDiningSnapshot, TutorialStep,
} from '../types/game';
import { createCustomerAgent, migrateAgentsOnGridResize, syncStaffSceneAgents } from './agentFactory';
import { getArchitectTile } from './architect/architectGrid';
import { relocateAgentsIntoArchitectLayout } from './architect/architectReconcile';
import {
  countActiveMissingCravingCustomers, CRAVING_WAIT_DURATION_SEC,
  getStockedCuisineSet, rollCustomerCuisineCraving, tickSeatedCustomerCraving,
} from './customerReviews';
import {
  computeChairFacingTowardTable, computeTableDiningSnapshot, findAdjacentTable, rollCustomerWantedDishCount,
} from './diningHelpers';
import { buildNavigationGrid, type NavigationGrid, vectorToDirection } from './pathfinding';
import { applyGalbiTableSharing } from './seoulMechanics';
import { getTableAdjustedWantedCount, hasKyotoMoonLantern, hasParisCounterStocked } from './simExclusiveHelpers';
import { type SpawnerTimers, tickRestaurantSpawners } from './simSpawners';
import { applyEatDurationWithTablePassive, repathAllWalkingAgents } from './simStaffActions';
import { assignAgentNextTask, handleStaffArrivalAtTarget, sendCustomerToExit } from './simTaskRouter';
import { applyCelestineExclusiveAllyAura, findReadyMarrakechCounterUid, getMekongCravingWaitBonusSec } from './v224Mechanics';
import { applyLorenzoSerenadeAura } from './veniceMechanics';

// MÔ PHỎNG NHÀ HÀNG 60 FPS V2.2.4: CELESTINE, MARRAKECH, MEKONG, LORENZO, SỞ THÍCH ẨM THỰC 30s -> 2★

export interface SimulationCallbacks {
  onConsumeCustomerOrder: (wantedCount: number, preferMostExpensive?: boolean, preferredCuisineId?: CuisineId | null) => OrderedDishItem[];
  onPullSpecificDishFromCounter?: (recipeId: string) => OrderedDishItem | null;
  onConsumeExtraDistinctDish?: (excludeRecipeIds: readonly string[]) => OrderedDishItem | null;
  onConsumeMarrakechCharge?: (counterUid: string) => void;
  getLatestFurniture?: () => readonly PlacedFurniture[];
  onSetTableActiveDishes: (tableUid: string, dishes: OrderedDishItem[]) => void;
  onCustomerPaid: (
    tableUid: string | null, dishes: readonly OrderedDishItem[], gx: number, gy: number,
    isNobleCustomer?: boolean, otherEatingTablesCount?: number,
    extras?: { tableActiveDinersCount?: number; satisfactionPct?: number; tableTipBonusPct?: number; reluctantFallback?: boolean; missingCuisineId?: CuisineId | null }
  ) => void;
  onEmptyCravingWalkout?: (missingCuisineId?: CuisineId | null) => void;
  onReturnUndeliveredDishes?: (dishes: readonly OrderedDishItem[]) => void;
  onCleanTablePlates: (tableUid: string, gx: number, gy: number, staffId?: string) => void;
  onChefAutoServeStove: (stoveUid: string, staffId?: string, preferredCounterUid?: string) => void;
  onMinJaeDirectServeStove?: (stoveUid: string, staffId: string) => OrderedDishItem | null;
  onHenriHealStaff?: (henriStaffId: string, gx: number, gy: number) => void;
  onOrionCravingRescue?: (waitingCuisines: readonly CuisineId[], gx: number, gy: number) => void;
  onConsumeMinhChauFastEat?: (tableUid: string) => void;
  onCustomerWalkout?: () => void;
  onCleanFloorHazard: (hazardId: string) => void;
  onPopularityDelta: (delta: number) => void;
}

export class RestaurantSimulation {
  private agents: SceneAgent[] = [];
  private navGrid: NavigationGrid | null = null;
  private lastLayoutVersion = -1;
  private lastArchitectRev = -1;
  private activeArchitectLayout: ArchitectLayout | null = null;
  private lastGridSize: GridSize = 8;
  private lastStaffSignature = '';
  private lastOwnerRef: OwnerProfile | null = null;
  private lastStaffRef: readonly StaffMember[] | null = null;
  private lastGoldenRef = false;
  private lastVeniceRef = 1;
  private readonly timers: SpawnerTimers = {
    spawnCooldown: 0.8, pedestrianCooldown: 1.2, nobleSummonCooldown: 20,
    parisAromaCooldown: 20, lighthouseCooldown: 15, nextCustomerSeq: 1,
  };
  private lastMissingCravingAt = 0;
  private unlockedCuisines: readonly CuisineId[] = ['vietnamese'];
  private readonly toRemoveBuf = new Set<string>();
  private taskDispatchCursor = 0;

  public getAgents(): readonly SceneAgent[] { return this.agents; }
  public getTableDiningInfo(tableUid: string, furniture: readonly PlacedFurniture[]): TableDiningSnapshot {
    return computeTableDiningSnapshot(this.agents, tableUid, furniture);
  }

  public syncState(
    gridSize: GridSize, furniture: readonly PlacedFurniture[], layoutVersion: number,
    owner: OwnerProfile, staff: readonly StaffMember[],
    isGoldenHour = false, veniceSpeedMult = 1, unlockedCuisines?: readonly CuisineId[],
    onReturnUndeliveredDishes?: (dishes: readonly OrderedDishItem[]) => void,
    architectLayout?: ArchitectLayout | null
  ): void {
    const prevGridSize = this.lastGridSize;
    const sizeChanged = prevGridSize !== gridSize;
    this.lastGridSize = gridSize;
    this.activeArchitectLayout = architectLayout ?? null;
    const archRev = architectLayout?.customized ? architectLayout.revision : 0;
    if (unlockedCuisines && unlockedCuisines.length > 0) this.unlockedCuisines = unlockedCuisines;

    if (this.lastLayoutVersion !== layoutVersion || this.lastArchitectRev !== archRev || sizeChanged || !this.navGrid) {
      const archChanged = this.lastArchitectRev !== archRev;
      this.navGrid = buildNavigationGrid(gridSize, furniture, layoutVersion + archRev * 1000, undefined, architectLayout);
      this.lastLayoutVersion = layoutVersion;
      this.lastArchitectRev = archRev;
      if (sizeChanged && this.agents.length > 0) this.agents = migrateAgentsOnGridResize(this.agents, prevGridSize, gridSize, furniture, this.navGrid);
      if (archChanged && architectLayout?.customized && this.agents.length > 0) relocateAgentsIntoArchitectLayout(this.agents, architectLayout, gridSize);
      repathAllWalkingAgents(this.navGrid, this.agents);
    }
    const sameStaff = this.agents.length > 0 && owner === this.lastOwnerRef && staff === this.lastStaffRef && isGoldenHour === this.lastGoldenRef && veniceSpeedMult === this.lastVeniceRef;
    if (!sameStaff) {
      this.lastOwnerRef = owner; this.lastStaffRef = staff; this.lastGoldenRef = isGoldenHour; this.lastVeniceRef = veniceSpeedMult;
      const sig = `${owner.name}:${owner.appearance.outfitColor}:${owner.appearance.hairStyle}:${isGoldenHour ? 1 : 0}:${veniceSpeedMult.toFixed(2)}|${staff.map((s) => `${s.id}:${s.hired ? 1 : 0}:${s.isReserve ? 1 : 0}:${s.isResting ? 1 : 0}:${s.role}:${Math.floor(s.stamina / 5)}`).join(',')}`;
      if (this.agents.length === 0 || sig !== this.lastStaffSignature) {
        this.lastStaffSignature = sig;
        this.agents = syncStaffSceneAgents(this.agents, gridSize, this.navGrid, owner, staff, isGoldenHour, veniceSpeedMult, onReturnUndeliveredDishes);
      }
    }
  }

  public update(
    dtRaw: number, gridSize: GridSize, furniture: readonly PlacedFurniture[],
    hazards: readonly FloorHazard[], popularity: number, tutorialStep: TutorialStep,
    rushBoostActive: boolean, isGoldenHour: boolean, cb: SimulationCallbacks
  ): void {
    const dt = Math.min(0.05, Math.max(0.001, dtRaw));
    if (!this.navGrid) return;
    const nowMs = Date.now();
    applyLorenzoSerenadeAura(this.agents, nowMs);
    applyCelestineExclusiveAllyAura(this.agents, nowMs);
    tickRestaurantSpawners(this.timers, this.agents, dt, gridSize, furniture, popularity, tutorialStep, rushBoostActive || isGoldenHour);

    const toRemove = this.toRemoveBuf;
    toRemove.clear();
    const totalAgents = this.agents.length;
    // Phân bổ ngân sách A* tối đa 3-4 lượt/frame theo vòng xoay -> 20 NV + khách đông vẫn ổn định 60 FPS
    let astarDispatchBudget = totalAgents > 24 ? 3 : 4;
    const startOffset = totalAgents > 0 ? this.taskDispatchCursor % totalAgents : 0;
    let nextCursor = startOffset;
    for (let stepIdx = 0; stepIdx < totalAgents; stepIdx++) {
      const idx = (startOffset + stepIdx) % totalAgents;
      const agent = this.agents[idx];
      if (agent.bubbleTimer > 0) {
        agent.bubbleTimer -= dt;
        if (agent.bubbleTimer <= 0 && agent.bubble !== 'sleep') agent.bubble = null;
      }
      if (agent.kind === 'pedestrian') {
        const dir = agent.targetGx > agent.gx ? 1 : -1;
        agent.gx += dir * agent.speed * dt;
        agent.animPhase += dt;
        agent.facing = dir > 0 ? 0 : 2;
        if ((dir > 0 && agent.gx >= agent.targetGx) || (dir < 0 && agent.gx <= agent.targetGx)) toRemove.add(agent.id);
        continue;
      }
      if (agent.staffId && agent.stamina <= 0) {
        agent.bubble = 'sleep';
        agent.state = 'idle';
        continue;
      }
      if (agent.state === 'walking' || agent.state === 'leaving') {
        if (hazards.length > 0 && agent.kind === 'customer' && agent.bubble !== 'angry' && hazards.some((h) => Math.hypot(h.gx - agent.gx, h.gy - agent.gy) < 1.25)) {
          agent.bubble = 'angry';
          agent.bubbleTimer = 1.8;
          agent.satisfactionPct = Math.max(0, (agent.satisfactionPct ?? 88) - 18);
          cb.onPopularityDelta(-1);
        }
        this.advanceAlongPath(agent, dt, gridSize, furniture, hazards, cb, toRemove, tutorialStep);
      } else if (agent.state === 'sitting') {
        this.updateSeatedCustomer(agent, dt, gridSize, furniture, cb, tutorialStep);
      } else if (agent.state === 'eating') {
        this.updateEatingCustomer(agent, dt, gridSize, furniture, cb, nowMs);
      } else {
        agent.waitTimer -= dt;
        if (agent.waitTimer <= 0 && astarDispatchBudget > 0) {
          astarDispatchBudget -= 1;
          nextCursor = idx + 1;
          assignAgentNextTask(this.navGrid, agent, this.agents, gridSize, furniture, hazards, cb, toRemove, tutorialStep, this.activeArchitectLayout);
        }
      }
      // Nội suy zOffset mượt khi nhân vật bước lên/xuống cầu thang nền giật cấp +1
      if (this.activeArchitectLayout?.customized) {
        const curT = getArchitectTile(this.activeArchitectLayout, Math.round(agent.gx), Math.round(agent.gy));
        const targetZ = curT ? (curT.stairDir !== undefined ? ELEVATION_STEP_PX * 0.5 : curT.elevation * ELEVATION_STEP_PX) : 0;
        const diff = targetZ - (agent.zOffset ?? 0);
        agent.zOffset = Math.abs(diff) <= 0.35 ? targetZ : (agent.zOffset ?? 0) + Math.sign(diff) * Math.min(Math.abs(diff), 95 * dt);
      } else if (agent.zOffset) agent.zOffset = 0;
    }
    this.taskDispatchCursor = nextCursor;
    if (toRemove.size > 0) this.agents = this.agents.filter((a) => !toRemove.has(a.id));
  }

  private updateEatingCustomer(
    agent: SceneAgent, dt: number, gridSize: GridSize,
    furniture: readonly PlacedFurniture[], cb: SimulationCallbacks, nowMs: number
  ): void {
    agent.waitTimer -= dt;
    // Bàn Thảm Đèn Lồng Ma-rốc: giữa bữa (đơn < 4 món) 40% gọi bổ sung +1 món khác
    if (!agent.midMealOrdered && agent.diningTableUid && agent.waitTimer <= (agent.eatDurationSec ?? 8) * 0.5) {
      agent.midMealOrdered = true;
      const tbl = furniture.find((f) => f.uid === agent.diningTableUid);
      const ord = agent.orderedDishes ?? [];
      if (tbl && CATALOG_MAP.get(tbl.itemId)?.passiveId === 'morocco_lantern_table' && ord.length < 4 && Math.random() < 0.4) {
        const extra = cb.onConsumeExtraDistinctDish?.(ord.map((d) => d.recipeId));
        if (extra) {
          agent.orderedDishes = [...ord, extra];
          cb.onSetTableActiveDishes(agent.diningTableUid, agent.orderedDishes);
          agent.emoteKind = 'heart_yummy';
          agent.emoteUntil = nowMs + 1600;
        }
      }
    }
    if (agent.waitTimer > 0) return;
    const tableUid = agent.diningTableUid ?? null;
    const ordered = agent.orderedDishes ?? [];
    const otherEating = this.agents.filter((o) => o.id !== agent.id && o.kind === 'customer' && o.state === 'eating').length;
    const tableDiners = tableUid
      ? this.agents.filter((o) => o.kind === 'customer' && o.diningTableUid === tableUid && (o.state === 'eating' || o.state === 'sitting')).length
      : 1;
    if (tableUid) cb.onSetTableActiveDishes(tableUid, []);
    cb.onCustomerPaid(tableUid, ordered, agent.gx, agent.gy, Boolean(agent.isNobleCustomer), otherEating, {
      tableActiveDinersCount: tableDiners, satisfactionPct: agent.satisfactionPct ?? 90, tableTipBonusPct: agent.tableTipBonusPct ?? 0,
      reluctantFallback: Boolean(agent.reluctantFallback), missingCuisineId: agent.cravingCuisineId ?? null,
    });
    if (ordered.some((d) => d.recipeId === 'gacha_santorini_dish') && Math.random() < 0.3) {
      this.agents.push(createCustomerAgent(this.timers.nextCustomerSeq++, gridSize, false));
    }
    const paidTbl = tableUid ? furniture.find((f) => f.uid === tableUid) : undefined;
    if (!agent.reluctantFallback && paidTbl && CATALOG_MAP.get(paidTbl.itemId)?.passiveId === 'mekong_hut_table_regular' && Math.random() < 0.25) {
      const reg = createCustomerAgent(this.timers.nextCustomerSeq++, gridSize, false);
      reg.nonPickyRegular = true;
      reg.preferredTableUid = paidTbl.uid;
      this.agents.push(reg);
    }
    agent.emoteKind = agent.reluctantFallback ? 'sad_cloud' : 'tip_sparkle';
    agent.emoteUntil = nowMs + 2000;
    agent.bubble = agent.reluctantFallback ? null : 'heart';
    agent.bubbleTimer = agent.reluctantFallback ? 0 : 2.2;
    sendCustomerToExit(this.navGrid, agent, gridSize);
  }

  private updateSeatedCustomer(
    customer: SceneAgent, dt: number, gridSize: GridSize,
    furniture: readonly PlacedFurniture[], cb: SimulationCallbacks, tutorialStep: TutorialStep
  ): void {
    customer.waitingSeatedSec = (customer.waitingSeatedSec ?? 0) + dt;
    // Quầy Đồng Khảm Kính Marrakech (60s/lượt): thỏa mãn ngay sở thích ẩm thực của khách đang chờ -> 5★
    if (customer.cravingCuisineId && (customer.cravingWaitRemainingSec ?? 0) > 0) {
      const mUid = findReadyMarrakechCounterUid(furniture, Date.now());
      if (mUid) {
        cb.onConsumeMarrakechCharge?.(mUid);
        customer.cravingWaitRemainingSec = 0;
        customer.cravingCuisineId = null;
        customer.reluctantFallback = false;
        customer.emoteKind = 'heart_yummy';
        customer.emoteUntil = Date.now() + 1800;
      }
    }
    const cravingRes = tickSeatedCustomerCraving(customer, dt, furniture);
    if (cravingRes === 'waiting') return;
    if (cravingRes === 'empty_walkout') {
      customer.emoteKind = 'sad_cloud';
      customer.emoteUntil = Date.now() + 2000;
      cb.onEmptyCravingWalkout?.(customer.cravingCuisineId);
      sendCustomerToExit(this.navGrid, customer, gridSize);
      return;
    }
    const hasParisAroma = hasParisCounterStocked(furniture);
    const hasKyotoLantern = hasKyotoMoonLantern(furniture);
    const waitDrainScale = hasKyotoLantern ? 0.6 : 1;
    const frozenByLorenzo = (customer.serenadeFreezeUntil ?? 0) > Date.now();
    customer.waitTimer -= dt * waitDrainScale;
    if (!hasParisAroma && !frozenByLorenzo && customer.satisfactionPct !== undefined) {
      customer.satisfactionPct = Math.max(0, customer.satisfactionPct - dt * 1.4 * waitDrainScale);
    }
    if (customer.waitTimer > 0) return;

    const hasStock = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.category === 'counter' && (f.counterState?.servingsRemaining ?? 0) > 0);
    if (!hasStock) {
      if (!hasParisAroma) { customer.bubble = 'angry'; customer.bubbleTimer = 2.2; cb.onPopularityDelta(-1); cb.onCustomerWalkout?.(); }
      sendCustomerToExit(this.navGrid, customer, gridSize);
      return;
    }

    const hasComboArch = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'combo_boost_25');
    const baseWanted = rollCustomerWantedDishCount(tutorialStep, hasComboArch, Boolean(customer.isNobleCustomer));
    const wantedCount = getTableAdjustedWantedCount(baseWanted, customer.diningTableUid, furniture);
    const dishes = cb.onConsumeCustomerOrder(wantedCount, Boolean(customer.isNobleCustomer), customer.cravingCuisineId);
    if (dishes.length > 0) {
      const eatDur = applyEatDurationWithTablePassive(dishes, tutorialStep, customer.diningTableUid, furniture);
      customer.orderedDishes = dishes;
      customer.state = 'eating';
      customer.waitTimer = eatDur;
      customer.eatDurationSec = eatDur;
      customer.bubble = customer.reluctantFallback ? null : 'heart';
      customer.bubbleTimer = customer.reluctantFallback ? 0 : 1.4;
      if (customer.diningTableUid) {
        cb.onSetTableActiveDishes(customer.diningTableUid, dishes);
        cb.onConsumeMinhChauFastEat?.(customer.diningTableUid);
      }
      applyGalbiTableSharing(customer, dishes, this.agents, cb);
    } else {
      customer.waitTimer = 1.5;
    }
  }

  private advanceAlongPath(
    agent: SceneAgent, dt: number, gridSize: GridSize, furniture: readonly PlacedFurniture[],
    hazards: readonly FloorHazard[], cb: SimulationCallbacks, toRemove: Set<string>, tutorialStep: TutorialStep
  ): void {
    if (agent.pathIndex >= agent.path.length) {
      if (agent.state === 'leaving') { toRemove.add(agent.id); return; }
      if (agent.kind === 'customer' && agent.seatedChairUid) {
        const chairGx = Math.round(agent.gx), chairGy = Math.round(agent.gy);
        const adjTable = findAdjacentTable(furniture, chairGx, chairGy, gridSize);
        const chairFurn = furniture.find((f) => f.uid === agent.seatedChairUid);
        const hasMichelin = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'ach_michelin_trophy');
        agent.diningTableUid = adjTable?.uid;
        agent.facing = computeChairFacingTowardTable(chairGx, chairGy, adjTable, chairFurn?.rotation ?? 0);
        agent.satisfactionPct = hasMichelin ? 100 : 85; agent.state = 'sitting'; agent.waitTimer = tutorialStep === 3 ? 4.5 : 5.0;
        if (tutorialStep === 'done' && !agent.isNobleCustomer && !agent.nonPickyRegular) {
          const nowSit = Date.now();
          const roll = rollCustomerCuisineCraving(furniture, this.unlockedCuisines, countActiveMissingCravingCustomers(this.agents, getStockedCuisineSet(furniture)), this.lastMissingCravingAt, nowSit);
          if (roll.cuisineId) {
            agent.cravingCuisineId = roll.cuisineId;
            if (roll.isMissing) {
              this.lastMissingCravingAt = nowSit;
              const waitDur = CRAVING_WAIT_DURATION_SEC + getMekongCravingWaitBonusSec(furniture);
              agent.cravingWaitRemainingSec = waitDur; agent.cravingWaitTotalSec = waitDur; agent.waitTimer = waitDur + 0.5;
            }
          }
        }
        return;
      }
      if (this.navGrid) handleStaffArrivalAtTarget(this.navGrid, agent, this.agents, furniture, hazards, cb, tutorialStep);
      return;
    }

    const nextNode = agent.path[agent.pathIndex];
    const dx = nextNode.gx - agent.gx;
    const dy = nextNode.gy - agent.gy;
    const dist = Math.hypot(dx, dy);
    const sprintMult = agent.urgentSprintBonus ? 1.35 : 1;
    const celestineMult = (agent.exclusiveSpeedBoostUntil ?? 0) > Date.now() ? 1.25 : 1;
    const step = Math.max(0.4, agent.speed * sprintMult * celestineMult) * dt;
    agent.animPhase += dt;

    if (dist <= step) { agent.gx = nextNode.gx; agent.gy = nextNode.gy; agent.pathIndex++; }
    else { agent.gx += (dx / dist) * step; agent.gy += (dy / dist) * step; agent.facing = vectorToDirection(dx, dy, agent.facing); }
  }
}
