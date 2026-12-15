import { CATALOG_MAP } from '../constants/starterData';
import { canPlaceFurnitureAt, type GameStoreState } from '../store/useGameStore';
import type { Direction, PlacedFurniture, SceneAgent } from '../types/game';
import type { CameraState } from './camera';
import { renderSceneAgent } from './characterRenderer';
import { renderRestaurantEnvironment } from './environmentRenderer';
import { renderFloatingTexts } from './furnitureOverlays';
import { renderBuildGhost, renderPlacedFurniture } from './furnitureRenderer';
import { renderOutdoorGachaBooth } from './gachaBoothRenderer';
import { renderFloorHazard } from './hazardRenderer';
import {
  getFurnitureDepthKey,
  getRotatedSpan,
  gridToWorld,
  isWorldPointInViewport,
  tileCenterToWorld,
} from './isoMath';
import type { RestaurantSimulation } from './sceneSimulation';
import { drawSeasonalAmbientOverlayAndParticles } from './seasonalAtmosphereRenderer';
import { getEffectiveVisualSeason, getSeasonDef } from './seasonEngine';

// ============================================================================
// TỔNG HỢP RENDER TOÀN CẢNH 2.5D V2.1 (7 MÙA, VỈA HÈ 4 Ô & GIAN HÀNG QUAY HÒM)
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
  furniture: readonly PlacedFurniture[],
  gridSize: number
): Map<string, ChairTuckInfo> {
  const map = new Map<string, ChairTuckInfo>();
  const tableCells = new Map<string, boolean>();
  for (const f of furniture) {
    const m = CATALOG_MAP.get(f.itemId);
    if (!m || m.category !== 'table') continue;
    const { spanX, spanY } = getRotatedSpan(m.width, m.depth, f.rotation);
    const isIndoor = f.gy < gridSize;
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        tableCells.set(`${f.gx + dx},${f.gy + dy}`, isIndoor);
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
    const chairIndoor = f.gy < gridSize;
    for (const d of dirs) {
      const side = tableCells.get(`${f.gx + d.dx},${f.gy + d.dy}`);
      if (side !== undefined && side === chairIndoor) {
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
  nowMs: number,
  hoveredGachaBooth = false
): void {
  const seasonId = getEffectiveVisualSeason(st.previewSeasonId);
  const seasonDef = getSeasonDef(seasonId);
  const isGoldenHour = st.goldenHourUntil > nowMs;

  ctx.save();
  ctx.scale(dpr, dpr);

  const bg = ctx.createLinearGradient(0, 0, 0, viewH);
  bg.addColorStop(0, seasonDef?.skyTop ?? '#DFF2BE');
  bg.addColorStop(0.45, seasonDef?.skyMid ?? '#AED97E');
  bg.addColorStop(1, seasonDef?.skyBottom ?? '#88BC5B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  const activeDraftCategory =
    st.draft.mode !== 'none' && st.draft.itemId
      ? (CATALOG_MAP.get(st.draft.itemId)?.category ?? null)
      : null;

  renderRestaurantEnvironment(
    ctx,
    st.gridSize,
    st.floorId,
    st.wallId,
    st.buildMode || st.draft.mode !== 'none',
    cam,
    viewW,
    viewH,
    st.restaurantName,
    seasonId,
    timeSec,
    activeDraftCategory
  );

  // Gian hàng Quay Hòm CS2 ngoài trời ở khu đất bên trái góc mặt tiền quán
  renderOutdoorGachaBooth(ctx, st.gridSize, timeSec, hoveredGachaBooth, seasonId);

  const hover = st.hoveredTile;
  const chairTucks = buildChairTableTuckMap(st.furniture, st.gridSize);
  const drawables: DrawableEntity[] = [];

  for (const hz of st.floorHazards) {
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

  for (const placed of st.furniture) {
    if (st.draft.mode === 'move_placed' && st.draft.placedUid === placed.uid) {
      continue;
    }
    const meta = CATALOG_MAP.get(placed.itemId);
    if (!meta) continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, placed.rotation);
    const origin = gridToWorld(placed.gx, placed.gy);
    if (!isWorldPointInViewport(origin.wx, origin.wy, 130, 165, 110, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }

    const tuck = meta.category === 'chair' ? chairTucks.get(placed.uid) : undefined;
    const offGx = tuck?.dGx ?? 0;
    const offGy = tuck?.dGy ?? 0;
    const effRot = tuck?.faceDir ?? placed.rotation;

    const isSel =
      st.selectedPlacedUid === placed.uid ||
      st.selectedStoveUid === placed.uid ||
      st.inspectedFurnitureUid === placed.uid;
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
      meta.category === 'table';
    const isTutTarget =
      (st.tutorialStep === 1 && meta.category === 'stove') ||
      (st.tutorialStep === 2 && meta.category === 'stove' && placed.stoveState?.status === 'ready') ||
      (st.tutorialStep === 3 && meta.category === 'table' && (placed.dirtyPlates ?? 0) > 0);

    const bias = meta.category === 'chair' ? -0.04 : 0;
    drawables.push({
      depth: getFurnitureDepthKey(placed.gx + offGx, placed.gy + offGy, spanX, spanY, bias),
      draw: (c) =>
        renderPlacedFurniture(c, placed, meta, timeSec, nowMs, {
          isSelected: isSel,
          isHovered: hitHover && isInteractive,
          isTutorialTarget: isTutTarget,
          isGoldenHour,
          offsetGx: offGx,
          offsetGy: offGy,
          effectiveRotation: effRot,
        }),
    });
  }

  const agentsToDraw: readonly SceneAgent[] = sim.getAgents();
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
      draw: (c) => renderSceneAgent(c, agent, timeSec, aOffGx, aOffGy, seasonId),
    });
  }

  drawables.sort((a, b) => a.depth - b.depth);
  for (const d of drawables) d.draw(ctx);

  if (st.draft.mode !== 'none' && st.draft.itemId) {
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

  // Lớp ánh sáng mùa lễ hội + hạt rơi (KHÔNG phủ nền vàng Giờ Vàng lên toàn màn hình)
  drawSeasonalAmbientOverlayAndParticles(ctx, viewW, viewH, seasonId, timeSec);
  ctx.restore();
}
