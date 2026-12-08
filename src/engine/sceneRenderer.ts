import { STAFF_WALK_SPEED_TILES_PER_SEC } from '../constants/balance';
import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
import { NEIGHBOR_MAP } from '../data/neighbors';
import { canPlaceFurnitureAt, type GameStoreState } from '../store/useGameStore';
import type { PlacedFurniture, SceneAgent } from '../types/game';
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
// TỔNG HỢP RENDER TOÀN CẢNH ISOMETRIC 2.5D (QUÁN MÌNH HOẶC QUÁN HÀNG XÓM AI)
// ============================================================================

interface DrawableEntity {
  depth: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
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
  const activeHazards = visitingNb
    ? (st.neighborStates[visitingNb.id]?.activeHazards ?? visitingNb.defaultHazards)
    : st.floorHazards;

  ctx.save();
  ctx.scale(dpr, dpr);

  const bg = ctx.createRadialGradient(
    viewW * 0.5,
    viewH * 0.4,
    60,
    viewW * 0.5,
    viewH * 0.5,
    Math.max(viewW, viewH)
  );
  bg.addColorStop(0, visitingNb ? '#4A3648' : '#5A3825');
  bg.addColorStop(1, '#2B1910');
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
    viewH
  );

  const drawables: DrawableEntity[] = [];

  for (const hz of activeHazards) {
    const pos = tileCenterToWorld(hz.gx, hz.gy);
    if (!isWorldPointInViewport(pos.wx, pos.wy, 45, 45, 45, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    drawables.push({
      depth: hz.gx + 0.5 + (hz.gy + 0.5) - 0.15,
      draw: (c) => renderFloorHazard(c, hz, timeSec),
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
    if (!isWorldPointInViewport(origin.wx, origin.wy, 115, 150, 95, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    const bias = meta.category === 'chair' ? -0.05 : 0;
    const isSel = !visitingNb && (st.selectedPlacedUid === placed.uid || st.selectedStoveUid === placed.uid);
    drawables.push({
      depth: getFurnitureDepthKey(placed.gx, placed.gy, spanX, spanY, bias),
      draw: (c) => renderPlacedFurniture(c, placed, meta, timeSec, isSel, nowMs),
    });
  }

  const agentsToDraw: readonly SceneAgent[] = visitingNb
    ? buildNeighborPreviewAgents(visitingNb, st, timeSec)
    : sim.getAgents();

  for (const agent of agentsToDraw) {
    const pos = tileCenterToWorld(agent.gx, agent.gy);
    if (!isWorldPointInViewport(pos.wx, pos.wy, 60, 95, 40, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    const sitBias = agent.seatedChairUid ? 0.08 : 0.02;
    drawables.push({
      depth: agent.gx + 0.5 + (agent.gy + 0.5) + sitBias,
      draw: (c) => renderSceneAgent(c, agent, timeSec),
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
