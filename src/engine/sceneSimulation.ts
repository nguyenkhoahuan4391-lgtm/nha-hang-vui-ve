import { computeCustomerEatDurationSec } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import type {
  FloorHazard, GridSize, OrderedDishItem, OwnerProfile,
  PlacedFurniture, SceneAgent, StaffMember, TableDiningSnapshot, TutorialStep,
} from '../types/game';
import { createCustomerAgent, createPedestrianAgent, syncStaffSceneAgents } from './agentFactory';
import {
  computeChairFacingTowardTable, computeTableDiningSnapshot,
  findAdjacentTable, rollCustomerWantedDishCount,
} from './diningHelpers';
import { buildNavigationGrid, findPathAStar, type NavigationGrid, vectorToDirection } from './pathfinding';
import { assignAgentNextTask, handleStaffArrivalAtTarget, sendCustomerToExit } from './simTaskRouter';

// ============================================================================
// MÔ PHỎNG NHÀ HÀNG 60 FPS V2.1: ĐẦU BẾP TỰ BƯNG, NGOÀI TRỜI, GIỜ VÀNG & QUÝ TỘC
// ============================================================================

export interface SimulationCallbacks {
  onConsumeCustomerOrder: (wantedCount: number, preferMostExpensive?: boolean) => OrderedDishItem[];
  onSetTableActiveDishes: (tableUid: string, dishes: OrderedDishItem[]) => void;
  onCustomerPaid: (
    tableUid: string | null, dishes: readonly OrderedDishItem[], gx: number, gy: number,
    isNobleCustomer?: boolean, otherEatingTablesCount?: number
  ) => void;
  onCleanTablePlates: (tableUid: string, gx: number, gy: number, staffId?: string) => void;
  onChefAutoServeStove: (stoveUid: string, staffId?: string) => void;
  onCleanFloorHazard: (hazardId: string) => void;
  onPopularityDelta: (delta: number) => void;
}

export class RestaurantSimulation {
  private agents: SceneAgent[] = [];
  private navGrid: NavigationGrid | null = null;
  private lastLayoutVersion = -1;
  private lastGridSize: GridSize = 8;
  private lastStaffSignature = '';
  private spawnCooldown = 0.8;
  private pedestrianCooldown = 1.2;
  private nobleSummonCooldown = 20;
  private nextCustomerSeq = 1;

  public getAgents(): readonly SceneAgent[] {
    return this.agents;
  }

  public getTableDiningInfo(
    tableUid: string,
    furniture: readonly PlacedFurniture[]
  ): TableDiningSnapshot {
    return computeTableDiningSnapshot(this.agents, tableUid, furniture);
  }

  public syncState(
    gridSize: GridSize,
    furniture: readonly PlacedFurniture[],
    layoutVersion: number,
    owner: OwnerProfile,
    staff: readonly StaffMember[],
    isGoldenHour = false
  ): void {
    const sizeChanged = this.lastGridSize !== gridSize;
    this.lastGridSize = gridSize;

    const staffSig = `${owner.name}:${owner.appearance.outfitColor}:${owner.appearance.hairStyle}:${isGoldenHour ? 1 : 0}|${staff
      .map((s) => `${s.id}:${s.hired ? 1 : 0}:${s.isReserve ? 1 : 0}:${s.isResting ? 1 : 0}:${s.role}:${Math.floor(s.stamina / 5)}`)
      .join(',')}`;

    if (this.lastLayoutVersion !== layoutVersion || sizeChanged || !this.navGrid) {
      this.navGrid = buildNavigationGrid(gridSize, furniture, layoutVersion);
      this.lastLayoutVersion = layoutVersion;
      if (sizeChanged) this.agents = [];
      this.repathWalkingAgents();
    }

    if (this.agents.length === 0 || staffSig !== this.lastStaffSignature) {
      this.lastStaffSignature = staffSig;
      this.agents = syncStaffSceneAgents(this.agents, gridSize, this.navGrid, owner, staff, isGoldenHour);
    }
  }

  private repathWalkingAgents(): void {
    if (!this.navGrid) return;
    for (const agent of this.agents) {
      if (agent.kind === 'pedestrian' || agent.state !== 'walking') continue;
      const allowGoal = agent.kind === 'customer' && Boolean(agent.seatedChairUid);
      const repath = findPathAStar(
        this.navGrid, Math.round(agent.gx), Math.round(agent.gy), agent.targetGx, agent.targetGy, allowGoal
      );
      if (repath.blocked) {
        agent.path = [];
        agent.pathIndex = 0;
        agent.state = 'idle';
        agent.bubble = 'blocked';
        agent.bubbleTimer = 3.5;
        agent.waitTimer = 1.0;
      } else {
        agent.path = repath.path;
        agent.pathIndex = 0;
        if (agent.bubble === 'blocked') agent.bubble = null;
      }
    }
  }

  public update(
    dtRaw: number,
    gridSize: GridSize,
    furniture: readonly PlacedFurniture[],
    hazards: readonly FloorHazard[],
    popularity: number,
    tutorialStep: TutorialStep,
    rushBoostActive: boolean,
    isGoldenHour: boolean,
    cb: SimulationCallbacks
  ): void {
    const dt = Math.min(0.05, Math.max(0.001, dtRaw));
    if (!this.navGrid) return;

    this.updateSpawners(dt, gridSize, furniture, popularity, tutorialStep, rushBoostActive || isGoldenHour);

    const toRemove = new Set<string>();
    for (const agent of this.agents) {
      if (agent.bubbleTimer > 0) {
        agent.bubbleTimer -= dt;
        if (agent.bubbleTimer <= 0 && agent.bubble !== 'blocked' && agent.bubble !== 'sleep') {
          agent.bubble = null;
        }
      }

      if (agent.kind === 'pedestrian') {
        const dir = agent.targetGx > agent.gx ? 1 : -1;
        agent.gx += dir * agent.speed * dt;
        agent.animPhase += dt;
        agent.facing = dir > 0 ? 0 : 2;
        if ((dir > 0 && agent.gx >= agent.targetGx) || (dir < 0 && agent.gx <= agent.targetGx)) {
          toRemove.add(agent.id);
        }
        continue;
      }

      if (agent.staffId && agent.stamina <= 0) {
        agent.bubble = 'sleep';
        agent.state = 'idle';
        continue;
      }

      if (agent.state === 'walking' || agent.state === 'leaving') {
        if (
          agent.kind === 'customer' &&
          agent.bubble !== 'angry' &&
          hazards.some((h) => Math.hypot(h.gx - agent.gx, h.gy - agent.gy) < 1.25)
        ) {
          agent.bubble = 'angry';
          agent.bubbleTimer = 1.8;
          cb.onPopularityDelta(-1);
        }
        this.advanceAlongPath(agent, dt, furniture, hazards, cb, toRemove, tutorialStep);
      } else if (agent.state === 'sitting') {
        this.updateSeatedCustomer(agent, dt, gridSize, furniture, cb, tutorialStep);
      } else if (agent.state === 'eating') {
        agent.waitTimer -= dt;
        if (agent.waitTimer <= 0) {
          const tableUid = agent.diningTableUid ?? null;
          const otherEatingCount = this.agents.filter(
            (o) => o.id !== agent.id && o.kind === 'customer' && o.state === 'eating'
          ).length;
          if (tableUid) cb.onSetTableActiveDishes(tableUid, []);
          cb.onCustomerPaid(
            tableUid, agent.orderedDishes ?? [], agent.gx, agent.gy, Boolean(agent.isNobleCustomer), otherEatingCount
          );
          agent.bubble = 'heart';
          agent.bubbleTimer = 2.4;
          sendCustomerToExit(this.navGrid, agent, gridSize);
        }
      } else {
        agent.waitTimer -= dt;
        if (agent.waitTimer <= 0) {
          assignAgentNextTask(
            this.navGrid, agent, this.agents, gridSize, furniture, hazards, cb, toRemove, tutorialStep
          );
        }
      }
    }

    if (toRemove.size > 0) {
      this.agents = this.agents.filter((a) => !toRemove.has(a.id));
    }
  }

  private updateSpawners(
    dt: number,
    gridSize: GridSize,
    furniture: readonly PlacedFurniture[],
    popularity: number,
    tutorialStep: TutorialStep,
    doubleSpawnActive: boolean
  ): void {
    if (tutorialStep === 'done' || tutorialStep >= 3) {
      this.pedestrianCooldown -= dt;
      if (this.pedestrianCooldown <= 0 && this.agents.filter((a) => a.kind === 'pedestrian').length < 3) {
        this.pedestrianCooldown = 3.2;
        this.agents.push(createPedestrianAgent(this.nextCustomerSeq++, gridSize));
      }
    }
    const totalCounterPlates = furniture.reduce(
      (sum, f) => sum + (CATALOG_MAP.get(f.itemId)?.category === 'counter' ? (f.counterState?.servingsRemaining ?? 0) : 0),
      0
    );
    if (totalCounterPlates <= 0 || (tutorialStep !== 'done' && tutorialStep < 3)) return;
    const chairs = furniture.filter((f) => CATALOG_MAP.get(f.itemId)?.category === 'chair');
    if (chairs.length === 0) return;

    const activeCust = this.agents.filter((a) => a.kind === 'customer').length;
    if (tutorialStep === 3) {
      const dirtyTotal = furniture.reduce((s, f) => s + (f.dirtyPlates ?? 0), 0);
      if (activeCust === 0 && dirtyTotal === 0) {
        this.agents.push(createCustomerAgent(this.nextCustomerSeq++, gridSize, false));
      }
      return;
    }

    const maxCust = Math.min(20, Math.min(totalCounterPlates, Math.max(1, chairs.length)));

    // Skill Hải Vương Thủy Thủ: định kỳ triệu hồi Khách Quý Tộc Đại Dương
    const hasWaveSailor = this.agents.some(
      (a) => a.exclusiveSkillId === 'wave_noble_summon' && a.stamina > 0
    );
    if (hasWaveSailor) {
      this.nobleSummonCooldown -= dt;
      if (this.nobleSummonCooldown <= 0 && activeCust < maxCust) {
        this.nobleSummonCooldown = 26;
        this.agents.push(createCustomerAgent(this.nextCustomerSeq++, gridSize, true));
        return;
      }
    }

    this.spawnCooldown -= dt;
    const baseInterval = Math.max(1.6, 4.4 - (popularity / 100) * 2.4);
    const interval = doubleSpawnActive ? baseInterval * 0.5 : baseInterval;

    if (this.spawnCooldown <= 0 && activeCust < maxCust) {
      this.spawnCooldown = interval;
      this.agents.push(createCustomerAgent(this.nextCustomerSeq++, gridSize, false));
    }
  }

  private updateSeatedCustomer(
    customer: SceneAgent,
    dt: number,
    gridSize: GridSize,
    furniture: readonly PlacedFurniture[],
    cb: SimulationCallbacks,
    tutorialStep: TutorialStep
  ): void {
    customer.waitTimer -= dt;
    if (customer.waitTimer > 0) return;

    const hasStock = furniture.some(
      (f) =>
        CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
        (f.counterState?.servingsRemaining ?? 0) > 0
    );

    if (!hasStock) {
      customer.bubble = 'angry';
      customer.bubbleTimer = 2.2;
      cb.onPopularityDelta(-1);
      sendCustomerToExit(this.navGrid, customer, gridSize);
      return;
    }

    const hasComboArch = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'combo_boost_25');
    const wantedCount = rollCustomerWantedDishCount(tutorialStep, hasComboArch, Boolean(customer.isNobleCustomer));
    const dishes = cb.onConsumeCustomerOrder(wantedCount, Boolean(customer.isNobleCustomer));
    if (dishes.length > 0) {
      let eatDur = computeCustomerEatDurationSec(dishes.length, tutorialStep === 3);
      const tbl = customer.diningTableUid ? furniture.find((f) => f.uid === customer.diningTableUid) : undefined;
      if (tbl && CATALOG_MAP.get(tbl.itemId)?.passiveId === 'fast_eat_25' && tutorialStep !== 3) {
        eatDur = Number(Math.max(3, eatDur * 0.75).toFixed(1));
      }
      customer.orderedDishes = dishes;
      customer.state = 'eating';
      customer.waitTimer = eatDur;
      customer.eatDurationSec = eatDur;
      customer.bubble = 'heart';
      customer.bubbleTimer = 1.4;
      if (customer.diningTableUid) cb.onSetTableActiveDishes(customer.diningTableUid, dishes);
    } else {
      customer.waitTimer = 1.5;
    }
  }

  private advanceAlongPath(
    agent: SceneAgent,
    dt: number,
    furniture: readonly PlacedFurniture[],
    hazards: readonly FloorHazard[],
    cb: SimulationCallbacks,
    toRemove: Set<string>,
    tutorialStep: TutorialStep
  ): void {
    if (agent.pathIndex >= agent.path.length) {
      if (agent.state === 'leaving') {
        toRemove.add(agent.id);
        return;
      }
      if (agent.kind === 'customer' && agent.seatedChairUid) {
        const chairGx = Math.round(agent.gx);
        const chairGy = Math.round(agent.gy);
        const adjTable = findAdjacentTable(furniture, chairGx, chairGy);
        const chairFurn = furniture.find((f) => f.uid === agent.seatedChairUid);
        agent.diningTableUid = adjTable?.uid;
        agent.facing = computeChairFacingTowardTable(chairGx, chairGy, adjTable, chairFurn?.rotation ?? 0);
        agent.state = 'sitting';
        agent.waitTimer = tutorialStep === 3 ? 4.5 : 5.0;
        return;
      }
      if (this.navGrid) {
        handleStaffArrivalAtTarget(this.navGrid, agent, this.agents, furniture, hazards, cb, tutorialStep);
      }
      return;
    }

    const nextNode = agent.path[agent.pathIndex];
    const dx = nextNode.gx - agent.gx;
    const dy = nextNode.gy - agent.gy;
    const dist = Math.hypot(dx, dy);
    const step = Math.max(0.4, agent.speed) * dt;
    agent.animPhase += dt;

    if (dist <= step) {
      agent.gx = nextNode.gx;
      agent.gy = nextNode.gy;
      agent.pathIndex++;
    } else {
      agent.gx += (dx / dist) * step;
      agent.gy += (dy / dist) * step;
      agent.facing = vectorToDirection(dx, dy, agent.facing);
    }
  }
}
