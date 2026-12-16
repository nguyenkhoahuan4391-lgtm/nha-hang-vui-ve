import {
  CUSTOMER_WALK_SPEED_TILES_PER_SEC,
  STAFF_LOW_STAMINA_SPEED_FACTOR,
  STAFF_LOW_STAMINA_THRESHOLD,
  STAFF_WALK_SPEED_TILES_PER_SEC,
} from '../constants/balance';
import { getDoorSpan } from '../constants/starterData';
import type {
  ChibiAppearance,
  GridPos,
  GridSize,
  OwnerProfile,
  PlacedFurniture,
  SceneAgent,
  StaffMember,
} from '../types/game';
import {
  findNearestWalkableTile,
  findPathAStar,
  isWalkableCell,
  type NavigationGrid,
} from './pathfinding';

// ============================================================================
// ĐỒNG BỘ CHỦ QUÁN, 10 NHÂN VIÊN (THEO VAI TRÒ & THỂ LỰC) & THỰC KHÁCH CHIBI
// ============================================================================

export const CUSTOMER_PALETTES: readonly ChibiAppearance[] = [
  { skinColor: '#FDE2C4', hairStyle: 'bob', hairColor: '#4A2E1B', outfitColor: '#F43F5E', accentColor: '#FEF3C7' },
  { skinColor: '#FAD5B0', hairStyle: 'short', hairColor: '#3B2314', outfitColor: '#0EA5E9', accentColor: '#E0F2FE' },
  { skinColor: '#FFE5CC', hairStyle: 'ponytail', hairColor: '#6D3B1E', outfitColor: '#10B981', accentColor: '#FEF9C3' },
  { skinColor: '#F6CCA2', hairStyle: 'bun', hairColor: '#452715', outfitColor: '#A855F7', accentColor: '#FCE7F3' },
  { skinColor: '#FDE2C4', hairStyle: 'spiky', hairColor: '#57331D', outfitColor: '#F59E0B', accentColor: '#FFFBEB' },
  { skinColor: '#FFE5CC', hairStyle: 'bob', hairColor: '#7C2D12', outfitColor: '#EC4899', accentColor: '#FFF1F2' },
  { skinColor: '#FAD5B0', hairStyle: 'ponytail', hairColor: '#292524', outfitColor: '#14B8A6', accentColor: '#CCFBF1' },
  { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#5C3A21', outfitColor: '#6366F1', accentColor: '#E0E7FF' },
];

export function findNearestOpenTile(
  navGrid: NavigationGrid | null,
  gx: number,
  gy: number
): GridPos {
  if (!navGrid) return { gx, gy };
  if (isWalkableCell(navGrid, gx, gy)) return { gx, gy };
  for (let r = 1; r < navGrid.size; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        if (isWalkableCell(navGrid, gx + dx, gy + dy)) {
          return { gx: gx + dx, gy: gy + dy };
        }
      }
    }
  }
  return { gx, gy };
}

export function pickRandomWalkableTile(
  navGrid: NavigationGrid | null,
  gridSize: GridSize,
  fallbackGx: number
): GridPos {
  if (!navGrid) return { gx: fallbackGx, gy: gridSize - 1 };
  for (let attempt = 0; attempt < 18; attempt++) {
    const rx = Math.floor(Math.random() * gridSize);
    const ry = Math.floor(Math.random() * gridSize);
    if (isWalkableCell(navGrid, rx, ry)) return { gx: rx, gy: ry };
  }
  return findNearestOpenTile(navGrid, fallbackGx, gridSize - 1);
}

export function syncStaffSceneAgents(
  existingAgents: SceneAgent[],
  gridSize: GridSize,
  navGrid: NavigationGrid | null,
  owner: OwnerProfile,
  staffRoster: readonly StaffMember[],
  isGoldenHour = false,
  veniceSpeedMult = 1
): SceneAgent[] {
  const nonStaff = existingAgents.filter((a) => a.kind === 'customer' || a.kind === 'pedestrian');
  const prevMap = new Map(existingAgents.map((a) => [a.id, a]));
  const goldenMult = (isGoldenHour ? 1.2 : 1.0) * veniceSpeedMult;

  // 1. Chủ quán (luôn hiện diện điều hành & tự tay bưng món khi chưa thuê phục vụ)
  const prevOwner = prevMap.get('staff_owner');
  const ownerSpot = findNearestOpenTile(navGrid, Math.min(gridSize - 2, 3), 2);
  const ownerAgent: SceneAgent = prevOwner
    ? {
        ...prevOwner,
        name: owner.name,
        appearance: owner.appearance,
        speed: STAFF_WALK_SPEED_TILES_PER_SEC * goldenMult,
      }
    : {
        id: 'staff_owner',
        name: owner.name,
        kind: 'owner',
        gx: ownerSpot.gx,
        gy: ownerSpot.gy,
        targetGx: ownerSpot.gx,
        targetGy: ownerSpot.gy,
        facing: 0,
        path: [],
        pathIndex: 0,
        speed: STAFF_WALK_SPEED_TILES_PER_SEC * goldenMult,
        state: 'idle',
        waitTimer: 0.3,
        bubble: null,
        bubbleTimer: 0,
        appearance: owner.appearance,
        animPhase: 0,
        stamina: 100,
      };

  // 2. Danh sách nhân viên đã tuyển, KHÔNG dự bị và không trong chế độ nghỉ
  const activeStaff = staffRoster.filter((s) => s.hired && !s.isReserve && !s.isResting);
  const staffAgents: SceneAgent[] = activeStaff.map((member, idx) => {
    const agentId = `staff_${member.id}`;
    const prev = prevMap.get(agentId);
    const speedFactor =
      member.stamina <= 0
        ? 0
        : member.stamina < STAFF_LOW_STAMINA_THRESHOLD
          ? STAFF_LOW_STAMINA_SPEED_FACTOR
          : 1;
    const salaryEfficiencySpeed = member.speedMultiplier ?? 1;
    const targetSpeed =
      STAFF_WALK_SPEED_TILES_PER_SEC * speedFactor * salaryEfficiencySpeed * goldenMult;

    if (prev) {
      const isSleeping = member.stamina <= 0;
      return {
        ...prev,
        staffId: member.id,
        name: member.name,
        kind: member.role,
        speed: targetSpeed,
        stamina: member.stamina,
        appearance: member.appearance,
        exclusiveSkillId: member.exclusiveSkillId,
        gachaRarity: member.gachaRarity,
        isAchievementExclusive: member.isAchievementExclusive,
        bubble: isSleeping ? 'sleep' : prev.bubble === 'sleep' ? null : prev.bubble,
        state: isSleeping ? 'idle' : prev.state,
      };
    }

    const seedPos = findNearestOpenTile(
      navGrid,
      Math.min(gridSize - 2, 1 + ((idx * 2) % Math.max(3, gridSize - 2))),
      Math.min(gridSize - 2, 1 + (idx % Math.max(3, gridSize - 2)))
    );
    return {
      id: agentId,
      staffId: member.id,
      name: member.name,
      kind: member.role,
      gx: seedPos.gx,
      gy: seedPos.gy,
      targetGx: seedPos.gx,
      targetGy: seedPos.gy,
      facing: 0,
      path: [],
      pathIndex: 0,
      speed: targetSpeed,
      state: 'idle',
      waitTimer: 0.3 + idx * 0.15,
      bubble: member.stamina <= 0 ? 'sleep' : null,
      bubbleTimer: 0,
      appearance: member.appearance,
      exclusiveSkillId: member.exclusiveSkillId,
      gachaRarity: member.gachaRarity,
      animPhase: idx * 0.25,
      stamina: member.stamina,
    };
  });

  return [ownerAgent, ...staffAgents, ...nonStaff];
}

export function createPedestrianAgent(seq: number, gridSize: GridSize): SceneAgent {
  const leftToRight = seq % 2 === 0;
  const palette = CUSTOMER_PALETTES[seq % CUSTOMER_PALETTES.length];
  const startGx = leftToRight ? -2 : gridSize + 1.5;
  const endGx = leftToRight ? gridSize + 1.5 : -2;
  // Khách bộ hành đi dạo ở Ô 3 & Ô 4 sát lòng đường, nhường trọn Ô 1-2 cho bàn ghế ngoài trời
  const laneGy = gridSize + (leftToRight ? 2.55 : 3.35);
  return {
    id: `ped_${seq}`,
    name: 'Khách Dạo Phố',
    kind: 'pedestrian',
    gx: startGx,
    gy: laneGy,
    targetGx: endGx,
    targetGy: laneGy,
    facing: leftToRight ? 0 : 2,
    path: [],
    pathIndex: 0,
    speed: 1.55,
    state: 'walking',
    waitTimer: 0,
    bubble: null,
    bubbleTimer: 0,
    appearance: palette,
    animPhase: 0,
    stamina: 100,
  };
}

export function createCustomerAgent(
  seq: number,
  gridSize: GridSize,
  isNobleCustomer = false
): SceneAgent {
  const door = getDoorSpan(gridSize);
  const spawnGx = seq % 2 === 0 ? door.leftGx : door.rightGx;
  const spawnGy = gridSize + 2;
  const palette: ChibiAppearance = isNobleCustomer
    ? {
        skinColor: '#FFE5CC',
        hairStyle: 'short',
        hairColor: '#1E3A8A',
        outfitColor: '#0369A1',
        accentColor: '#FACC15',
      }
    : CUSTOMER_PALETTES[seq % CUSTOMER_PALETTES.length];
  return {
    id: `cust_${seq}`,
    name: isNobleCustomer ? 'Quý Tộc Đại Dương' : 'Thực Khách',
    kind: 'customer',
    isNobleCustomer,
    gx: spawnGx,
    gy: spawnGy,
    targetGx: spawnGx,
    targetGy: spawnGy,
    facing: 3,
    path: [],
    pathIndex: 0,
    speed: CUSTOMER_WALK_SPEED_TILES_PER_SEC * (isNobleCustomer ? 1.15 : 1),
    state: 'idle',
    waitTimer: 0.08,
    bubble: isNobleCustomer ? 'heart' : null,
    bubbleTimer: isNobleCustomer ? 2.2 : 0,
    appearance: palette,
    animPhase: 0,
    stamina: 100,
  };
}

// Tịnh tiến mượt khách đang ngồi bàn ngoài trời & nhân viên khi mở rộng mặt bằng (0 kẹt tường, 0 mất đĩa)
export function migrateAgentsOnGridResize(
  agents: readonly SceneAgent[],
  oldSize: GridSize,
  newSize: GridSize,
  furniture: readonly PlacedFurniture[],
  navGrid: NavigationGrid
): SceneAgent[] {
  const delta = newSize - oldSize;
  const furnByUid = new Map(furniture.map((f) => [f.uid, f]));
  const door = getDoorSpan(newSize);
  const clampX = (x: number) => Math.max(0, Math.min(newSize - 1, x));
  const clampY = (y: number) => Math.max(0, Math.min(navGrid.rows - 1, y));

  const nextList: SceneAgent[] = [];
  for (const agent of agents) {
    if (agent.kind === 'pedestrian') continue;
    const next: SceneAgent = { ...agent };

    if (next.kind === 'customer') {
      const chair = next.seatedChairUid ? furnByUid.get(next.seatedChairUid) : undefined;
      const tableMissing = Boolean(next.diningTableUid && !furnByUid.has(next.diningTableUid));
      if (chair && !tableMissing && (next.state === 'sitting' || next.state === 'eating')) {
        next.gx = chair.gx;
        next.gy = chair.gy;
        next.targetGx = chair.gx;
        next.targetGy = chair.gy;
        next.path = [];
        next.pathIndex = 0;
        nextList.push(next);
        continue;
      }

      const rawGy = next.gy >= oldSize ? next.gy + delta : next.gy;
      const safe = findNearestWalkableTile(navGrid, clampX(next.gx), clampY(rawGy));
      next.gx = safe ? safe.gx : clampX(Math.round(next.gx));
      next.gy = safe ? safe.gy : clampY(Math.round(rawGy));

      if (chair && !tableMissing && next.state === 'walking') {
        next.targetGx = chair.gx;
        next.targetGy = chair.gy;
        nextList.push(next);
        continue;
      }

      if (next.state === 'leaving') {
        const res = findPathAStar(navGrid, Math.round(next.gx), Math.round(next.gy), door.leftGx, newSize + 2, true);
        if (!res.blocked) {
          next.targetGx = door.leftGx;
          next.targetGy = newSize + 2;
          next.path = res.path;
          next.pathIndex = 0;
          nextList.push(next);
        }
        continue;
      }

      next.seatedChairUid = undefined;
      next.diningTableUid = undefined;
      next.orderedDishes = undefined;
      next.state = 'idle';
      next.path = [];
      next.pathIndex = 0;
      next.waitTimer = 0.1;
      nextList.push(next);
      continue;
    }

    // Chủ quán & nhân viên: tịnh tiến nếu đang phục vụ ngoài vỉa hè hoặc trong Nhà bếp + cập nhật mục tiêu
    const rawGx = next.gx >= oldSize ? next.gx + delta : next.gx;
    const rawGy = next.gy >= oldSize ? next.gy + delta : next.gy;
    const safe = findNearestWalkableTile(
      navGrid,
      Math.max(0, Math.min(navGrid.cols - 1, rawGx)),
      clampY(rawGy)
    );
    next.gx = safe ? safe.gx : Math.max(0, Math.min(navGrid.cols - 1, Math.round(rawGx)));
    next.gy = safe ? safe.gy : clampY(Math.round(rawGy));

    if (next.targetFurnitureUid && !furnByUid.has(next.targetFurnitureUid)) {
      next.targetFurnitureUid = undefined;
      next.platingStoveUid = undefined;
      next.platingSecondStoveUid = undefined;
      next.platingCounterUid = undefined;
      next.platingPhase = undefined;
      next.carryingColor = undefined;
      next.state = 'idle';
      next.path = [];
      next.pathIndex = 0;
      next.waitTimer = 0.2;
    } else {
      if (next.targetGx >= oldSize) next.targetGx = Math.min(navGrid.cols - 1, next.targetGx + delta);
      if (next.targetGy >= oldSize) next.targetGy = clampY(next.targetGy + delta);
    }
    nextList.push(next);
  }
  return nextList;
}
