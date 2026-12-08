import { STAFF_WALK_SPEED_TILES_PER_SEC } from '../constants/balance';
import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
import { NEIGHBOR_MAP } from '../data/neighbors';
import { canPlaceFurnitureAt, type GameStoreState } from '../store/useGameStore';
import type { Direction, PlacedFurniture, SceneAgent } from '../types/game';
import type { CameraState } from './camera';
import { renderSceneAgent } from './characterRenderer';
import { renderRestaurantEnvironment } from './environmentRenderer';
import { renderFloatingTexts } from './furnitureOverlays';
import { renderBuildGhost, renderPlacedFurniture } from './furnitureRenderer';
import { renderFloorHazard } from './hazardRenderer';
import {
  getFurnitureDepthKey,
  getRotatedSpan,
  gridToWorld,
  isWorldPointInViewport,
  tileCenterToWorld,
} from './isoMath';
import type { RestaurantSimulation } from './sceneSimulation';

// ============================================================================
// TỔNG HỢP RENDER TOÀN CẢNH 2.5D V2.0 (NỀN CỎ PHỐ SÁNG, DỊCH GHẾ SÁT BÀN & Z-ORDER)
// ============================================================================

interface DrawableEntity {
  depth: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

interface ChairTuckInfo {
  dGx: number;
  dGy: number;
  faceDir: Direction;
}

export function findFurnitureAtTile(
  furniture: readonly PlacedFurniture[],
  gx: number,
  gy: number
): PlacedFurniture | null {
  for (let i = furniture.length - 1; i >= 0; i--) {
    const f = furniture[i];
    const meta = CATALOG_MAP.get(f.itemId);
    if (!meta) continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, f.rotation);
    if (gx >= f.gx && gx < f.gx + spanX && gy >= f.gy && gy < f.gy + spanY) {
      return f;
    }
  }
  return null;
}

function buildChairTableTuckMap(
  furniture: readonly PlacedFurniture[]
): Map<string, ChairTuckInfo> {
  const map = new Map<string, ChairTuckInfo>();
  const tableCells = new Set<string>();
  for (const f of furniture) {
    const m = CATALOG_MAP.get(f.itemId);
    if (!m || m.category !== 'table') continue;
    const { spanX, spanY } = getRotatedSpan(m.width, m.depth, f.rotation);
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        tableCells.add(`${f.gx + dx},${f.gy + dy}`);
      }
    }
  }

  const dirs: { dx: number; dy: number; rot: Direction }[] = [
    { dx: 1, dy: 0, rot: 0 },
    { dx: 0, dy: 1, rot: 1 },
    { dx: -1, dy: 0, rot: 2 },
    { dx: 0, dy: -1, rot: 3 },
  ];

  for (const f of furniture) {
    const m = CATALOG_MAP.get(f.itemId);
    if (!m || m.category !== 'chair') continue;
    for (const d of dirs) {
      if (tableCells.has(`${f.gx + d.dx},${f.gy + d.dy}`)) {
        map.set(f.uid, { dGx: d.dx * 0.24, dGy: d.dy * 0.24, faceDir: d.rot });
        break;
      }
    }
  }
  return map;
}

export function renderFullRestaurantScene(
  ctx: CanvasRenderingContext2D,
  dpr: number,
  viewW: number,
  viewH: number,
  cam: CameraState,
  st: GameStoreState,
  sim: RestaurantSimulation,
  timeSec: number,
  nowMs: number
): void {
  const visitingNb = st.visitingNeighborId ? NEIGHBOR_MAP.get(st.visitingNeighborId) : null;
  const activeGridSize = visitingNb ? visitingNb.gridSize : st.gridSize;
  const activeFloorId = visitingNb ? visitingNb.floorId : st.floorId;
  const activeWallId = visitingNb ? visitingNb.wallId : st.wallId;
  const activeFurniture = visitingNb ? visitingNb.furniture : st.furniture;
  const activeRestName = visitingNb ? visitingNb.name : st.restaurantName;
  const activeHazards = visitingNb
    ? (st.neighborStates[visitingNb.id]?.activeHazards ?? visitingNb.defaultHazards)
    : st.floorHazards;

  ctx.save();
  ctx.scale(dpr, dpr);

  // Nền công viên phố nắng ấm xanh mát thay hoàn toàn cho nền nâu tối cắt cụt
  const bg = ctx.createLinearGradient(0, 0, 0, viewH);
  if (visitingNb) {
    bg.addColorStop(0, '#E9F2C7');
    bg.addColorStop(0.45, '#B2D982');
    bg.addColorStop(1, '#85B858');
  } else {
    bg.addColorStop(0, '#DFF2BE');
    bg.addColorStop(0.45, '#AED97E');
    bg.addColorStop(1, '#88BC5B');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  renderRestaurantEnvironment(
    ctx,
    activeGridSize,
    activeFloorId,
    activeWallId,
    !visitingNb && st.buildMode,
    cam,
    viewW,
    viewH,
    activeRestName
  );

  const hover = st.hoveredTile;
  const chairTucks = buildChairTableTuckMap(activeFurniture);
  const drawables: DrawableEntity[] = [];

  for (const hz of activeHazards) {
    const pos = tileCenterToWorld(hz.gx, hz.gy);
    if (!isWorldPointInViewport(pos.wx, pos.wy, 45, 45, 45, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    const hzHovered = Boolean(hover && hover.gx === hz.gx && hover.gy === hz.gy);
    drawables.push({
      depth: hz.gx + 0.5 + (hz.gy + 0.5) - 0.16,
      draw: (c) => renderFloorHazard(c, hz, timeSec, hzHovered),
    });
  }

  for (const placed of activeFurniture) {
    if (!visitingNb && st.draft.mode === 'move_placed' && st.draft.placedUid === placed.uid) {
      continue;
    }
    const meta = CATALOG_MAP.get(placed.itemId);
    if (!meta) continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, placed.rotation);
    const origin = gridToWorld(placed.gx, placed.gy);
    if (!isWorldPointInViewport(origin.wx, origin.wy, 120, 155, 100, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }

    const tuck = meta.category === 'chair' ? chairTucks.get(placed.uid) : undefined;
    const offGx = tuck?.dGx ?? 0;
    const offGy = tuck?.dGy ?? 0;
    const effRot = tuck?.faceDir ?? placed.rotation;

    const isSel =
      !visitingNb && (st.selectedPlacedUid === placed.uid || st.selectedStoveUid === placed.uid);
    const hitHover = Boolean(
      hover &&
        hover.gx >= placed.gx &&
        hover.gx < placed.gx + spanX &&
        hover.gy >= placed.gy &&
        hover.gy < placed.gy + spanY
    );
    const isInteractive =
      st.buildMode ||
      meta.category === 'stove' ||
      meta.category === 'counter' ||
      (meta.category === 'table' && (placed.dirtyPlates ?? 0) > 0);
    const isTutTarget =
      !visitingNb &&
      ((st.tutorialStep === 1 && meta.category === 'stove') ||
        (st.tutorialStep === 2 && meta.category === 'stove' && placed.stoveState?.status === 'ready') ||
        (st.tutorialStep === 3 && meta.category === 'table' && (placed.dirtyPlates ?? 0) > 0));

    const bias = meta.category === 'chair' ? -0.04 : 0;
    drawables.push({
      depth: getFurnitureDepthKey(placed.gx + offGx, placed.gy + offGy, spanX, spanY, bias),
      draw: (c) =>
        renderPlacedFurniture(c, placed, meta, timeSec, nowMs, {
          isSelected: isSel,
          isHovered: hitHover && isInteractive,
          isTutorialTarget: isTutTarget,
          offsetGx: offGx,
          offsetGy: offGy,
          effectiveRotation: effRot,
        }),
    });
  }

  const agentsToDraw: readonly SceneAgent[] = visitingNb
    ? buildNeighborPreviewAgents(visitingNb, st, timeSec)
    : sim.getAgents();

  for (const agent of agentsToDraw) {
    const chairTuck = agent.seatedChairUid ? chairTucks.get(agent.seatedChairUid) : undefined;
    const aOffGx = chairTuck && (agent.state === 'sitting' || agent.state === 'eating') ? chairTuck.dGx : 0;
    const aOffGy = chairTuck && (agent.state === 'sitting' || agent.state === 'eating') ? chairTuck.dGy : 0;
    const pos = tileCenterToWorld(agent.gx + aOffGx, agent.gy + aOffGy);
    if (!isWorldPointInViewport(pos.wx, pos.wy, 65, 95, 45, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    const sitBias = agent.seatedChairUid ? 0.04 : 0.02;
    drawables.push({
      depth: agent.gx + aOffGx + 0.5 + (agent.gy + aOffGy + 0.5) + sitBias,
      draw: (c) => renderSceneAgent(c, agent, timeSec, aOffGx, aOffGy),
    });
  }

  drawables.sort((a, b) => a.depth - b.depth);
  for (const d of drawables) d.draw(ctx);

  if (!visitingNb && st.draft.mode !== 'none' && st.draft.itemId) {
    const draftMeta = CATALOG_MAP.get(st.draft.itemId);
    if (draftMeta) {
      const ignoreUid = st.draft.mode === 'move_placed' ? st.draft.placedUid : null;
      const valid = canPlaceFurnitureAt(
        st.gridSize,
        st.furniture,
        draftMeta,
        st.draft.hoverGx,
        st.draft.hoverGy,
        st.draft.rotation,
        ignoreUid
      );
      renderBuildGhost(ctx, draftMeta, st.draft.hoverGx, st.draft.hoverGy, st.draft.rotation, valid);
    }
  }

  if (st.floatingTexts.length > 0) {
    renderFloatingTexts(ctx, st.floatingTexts, nowMs);
  }

  ctx.restore();
  ctx.restore();
}

function buildNeighborPreviewAgents(
  nb: NonNullable<ReturnType<typeof NEIGHBOR_MAP.get>>,
  st: GameStoreState,
  timeSec: number
): SceneAgent[] {
  const doorGx = getDoorGx(nb.gridSize);
  const hostAgent: SceneAgent = {
    id: `host_${nb.id}`,
    name: nb.ownerName,
    kind: 'owner',
    gx: 3,
    gy: 1,
    targetGx: 3,
    targetGy: 1,
    facing: 1,
    path: [],
    pathIndex: 0,
    speed: STAFF_WALK_SPEED_TILES_PER_SEC,
    state: 'idle',
    waitTimer: 0,
    bubble: 'heart',
    bubbleTimer: 1,
    appearance: nb.ownerAppearance,
    animPhase: timeSec,
    stamina: 100,
  };

  const visitorAgent: SceneAgent = {
    id: 'visiting_player',
    name: st.owner.name,
    kind: 'owner',
    gx: doorGx,
    gy: nb.gridSize - 2,
    targetGx: doorGx,
    targetGy: nb.gridSize - 2,
    facing: 3,
    path: [],
    pathIndex: 0,
    speed: STAFF_WALK_SPEED_TILES_PER_SEC,
    state: 'idle',
    waitTimer: 0,
    bubble: null,
    bubbleTimer: 0,
    appearance: st.owner.appearance,
    animPhase: timeSec,
    stamina: 100,
  };

  return [hostAgent, visitorAgent];
}
