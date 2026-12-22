import { CATALOG_MAP } from '../constants/starterData';
import { getArchitectPalette } from '../data/architectPalettesAndPresets';
import { canPlaceFurnitureAt, type GameStoreState } from '../store/useGameStore';
import { ELEVATION_STEP_PX } from '../types/architect';
import type { Direction, FloorHazard, FurnitureCatalogItem, PlacedFurniture, SceneAgent, SeasonId } from '../types/game';
import { drawArchitectOverheadCanopies } from './architect/architectFeatureRenderer';
import { getTileElevation } from './architect/architectGrid';
import { renderVirtualBlueprintStudio } from './architect/virtualStudioRenderer';
import type { CameraState } from './camera';
import { drawChairFrontBackrestOverlay, getChairSeatAnchorOffset } from './chairOrientation';
import { renderSceneAgent } from './characterRenderer';
import { renderDynamicSwayingParkTrees } from './environmentRenderer';
import { renderFloatingTexts } from './furnitureOverlays';
import { renderBuildGhost, renderPlacedFurniture } from './furnitureRenderer';
import { renderOutdoorGachaBooth } from './gachaBoothRenderer';
import { renderFloorHazard } from './hazardRenderer';
import { getGraphicsQualityConfig, resolveEffectiveAuraQuality } from './graphics/qualityPreset';
import { setV3RenderScale } from './graphics/v3AtlasLoader';
import { getFurnitureDepthKey, getRotatedSpan, gridToWorld, isWorldPointInViewport, tileCenterToWorld } from './isoMath';
import type { RestaurantSimulation } from './sceneSimulation';
import { drawSeasonalAmbientOverlayAndParticles, drawSeasonalWallTwinkleBulbs } from './seasonalAtmosphereRenderer';
import { getEffectiveVisualSeason, getSeasonDef } from './seasonEngine';
import { renderLivingWorldBackLightsAndShimmer, renderLivingWorldForegroundParticles, renderScreenSpaceWindLeaves } from './vfx/livingWorldVfx';
import { updateAndRenderWeather } from './weather/weatherSystem';
import { drawCachedStaticWorldLayer, renderBuildGridOverlay } from './worldLayerCache';
import { renderWorldCounterBadgesPass } from './worldUiOverlayPass';

// ============================================================================
// TỔNG HỢP RENDER TOÀN CẢNH 2.5D V2.2.1 (WORLD CACHE + ZERO-CLOSURE POOL 60 FPS)
// ============================================================================

export interface SceneWeatherFrameInfo { isRaining: boolean; rainIntensity: number; sunWarmth: number; }
const reusableWeatherInfo: SceneWeatherFrameInfo = { isRaining: false, rainIntensity: 0, sunWarmth: 1 };
const occupiedChairUids = new Set<string>();
const seatedGuestTiles = new Set<number>();
interface ChairTuckInfo { gx: number; gy: number; dGx: number; dGy: number; faceDir: Direction; meta: FurnitureCatalogItem; }
interface PooledDrawEntry {
  kind: 0 | 1 | 2; depth: number; hazard: FloorHazard | null; hazardHovered: boolean;
  placed: PlacedFurniture | null; meta: FurnitureCatalogItem | null;
  isSelected: boolean; isHovered: boolean; isTutorialTarget: boolean;
  offGx: number; offGy: number; effRot: Direction; agent: SceneAgent | null;
  seatedChairMeta: FurnitureCatalogItem | null; seatedChairRot: Direction; seatedChairGx: number; seatedChairGy: number;
}

const drawPool: PooledDrawEntry[] = [];
let drawCount = 0;

function acquireDrawSlot(): PooledDrawEntry {
  if (drawCount < drawPool.length) return drawPool[drawCount++];
  const fresh: PooledDrawEntry = {
    kind: 0, depth: 0, hazard: null, hazardHovered: false, placed: null, meta: null,
    isSelected: false, isHovered: false, isTutorialTarget: false, offGx: 0, offGy: 0, effRot: 0,
    agent: null, seatedChairMeta: null, seatedChairRot: 0, seatedChairGx: 0, seatedChairGy: 0,
  };
  drawPool.push(fresh);
  drawCount++;
  return fresh;
}

// Cache chair-table tuck theo (layoutVersion, gridSize) -> 0 Map allocation trong 60 FPS
let cachedTuckVersion = -1;
let cachedTuckGridSize = -1;
let cachedTuckMap = new Map<string, ChairTuckInfo>();

function getCachedChairTableTuckMap(
  furniture: readonly PlacedFurniture[],
  gridSize: number,
  layoutVersion: number
): Map<string, ChairTuckInfo> {
  if (cachedTuckVersion === layoutVersion && cachedTuckGridSize === gridSize) {
    return cachedTuckMap;
  }
  cachedTuckVersion = layoutVersion;
  cachedTuckGridSize = gridSize;
  const map = new Map<string, ChairTuckInfo>();
  const tableCells = new Map<number, boolean>();
  const stride = gridSize + 16;

  for (const f of furniture) {
    const m = CATALOG_MAP.get(f.itemId);
    if (!m || m.category !== 'table') continue;
    const { spanX, spanY } = getRotatedSpan(m.width, m.depth, f.rotation);
    const isIndoor = f.gy < gridSize;
    for (let dx = 0; dx < spanX; dx++) {
      for (let dy = 0; dy < spanY; dy++) {
        tableCells.set((f.gy + dy) * stride + (f.gx + dx), isIndoor);
      }
    }
  }

  const dirs: readonly { dx: number; dy: number; rot: Direction }[] = [
    { dx: 1, dy: 0, rot: 0 }, { dx: 0, dy: 1, rot: 1 }, { dx: -1, dy: 0, rot: 2 }, { dx: 0, dy: -1, rot: 3 },
  ];

  for (const f of furniture) {
    const m = CATALOG_MAP.get(f.itemId);
    if (!m || m.category !== 'chair') continue;
    const chairIndoor = f.gy < gridSize;
    let paired = false;
    for (const d of dirs) {
      const side = tableCells.get((f.gy + d.dy) * stride + (f.gx + d.dx));
      if (side !== undefined && side === chairIndoor) {
        const tuckAmt = d.rot === 0 || d.rot === 1 ? 0.16 : 0.18;
        map.set(f.uid, { gx: f.gx, gy: f.gy, dGx: d.dx * tuckAmt, dGy: d.dy * tuckAmt, faceDir: d.rot, meta: m });
        paired = true;
        break;
      }
    }
    if (!paired) map.set(f.uid, { gx: f.gx, gy: f.gy, dGx: 0, dGy: 0, faceDir: f.rotation, meta: m });
  }
  cachedTuckMap = map;
  return map;
}

let cachedSkyCtx: CanvasRenderingContext2D | null = null;
let cachedSkyH = -1;
let cachedSkySeason: SeasonId | 'none' = 'none';
let cachedSkyGrad: CanvasGradient | null = null;

function getSkyGradient(ctx: CanvasRenderingContext2D, viewH: number, seasonId: SeasonId | null): CanvasGradient {
  const sKey: SeasonId | 'none' = seasonId ?? 'none';
  if (cachedSkyCtx === ctx && cachedSkyH === viewH && cachedSkySeason === sKey && cachedSkyGrad) return cachedSkyGrad;
  const seasonDef = getSeasonDef(seasonId);
  const bg = ctx.createLinearGradient(0, 0, 0, viewH);
  bg.addColorStop(0, seasonDef?.skyTop ?? '#E9F8D2');
  bg.addColorStop(0.45, seasonDef?.skyMid ?? '#C2EC98');
  bg.addColorStop(1, seasonDef?.skyBottom ?? '#9BD16E');
  cachedSkyCtx = ctx; cachedSkyH = viewH; cachedSkySeason = sKey; cachedSkyGrad = bg;
  return bg;
}

export function findFurnitureAtTile(furniture: readonly PlacedFurniture[], gx: number, gy: number): PlacedFurniture | null {
  for (let i = furniture.length - 1; i >= 0; i--) {
    const f = furniture[i];
    const meta = CATALOG_MAP.get(f.itemId);
    if (!meta) continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, f.rotation);
    if (gx >= f.gx && gx < f.gx + spanX && gy >= f.gy && gy < f.gy + spanY) return f;
  }
  return null;
}

export function renderFullRestaurantScene(
  ctx: CanvasRenderingContext2D, dpr: number, viewW: number, viewH: number,
  cam: CameraState, st: GameStoreState, sim: RestaurantSimulation,
  timeSec: number, nowMs: number, hoveredGachaBooth = false
): SceneWeatherFrameInfo {
  setV3RenderScale(cam.zoom, dpr);
  if (st.architectMode && st.architectDraft) {
    renderVirtualBlueprintStudio(ctx, dpr, viewW, viewH, cam, st, timeSec);
    reusableWeatherInfo.isRaining = false; reusableWeatherInfo.rainIntensity = 0; reusableWeatherInfo.sunWarmth = 0;
    return reusableWeatherInfo;
  }

  const seasonId = getEffectiveVisualSeason(st.previewSeasonId);
  const isGoldenHour = st.goldenHourUntil > nowMs;
  const activeSpotlightUid =
    st.seoulSpotlightCounterUid && st.seoulSpotlightUntil > nowMs
      ? st.seoulSpotlightCounterUid
      : null;

  const graphicsQuality = st.audio.graphicsQuality ?? 'high';
  ctx.save();
  ctx.scale(dpr, dpr);
  if (graphicsQuality === 'medium') {
    const sDef = getSeasonDef(seasonId);
    ctx.fillStyle = sDef?.skyMid ?? '#C2EC98';
  } else {
    ctx.fillStyle = getSkyGradient(ctx, viewH, seasonId);
  }
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  // 1. Blit lớp thế giới tĩnh (Direct High-Res Atlas khi zoom cận > 1.25x | Single-Blit khi <= 1.25x)
  const activeArchLayout = st.architectMode && st.architectDraft ? st.architectDraft : st.architectLayout;
  drawCachedStaticWorldLayer(ctx, dpr, st.gridSize, st.floorId, st.wallId, st.restaurantName, seasonId, cam, viewW, viewH, activeArchLayout, graphicsQuality);
  if (!activeArchLayout?.customized) {
    renderDynamicSwayingParkTrees(ctx, st.gridSize, timeSec, cam, viewW, viewH, seasonId, graphicsQuality);
  }
  renderLivingWorldBackLightsAndShimmer(ctx, st.gridSize, timeSec, cam, viewW, viewH, graphicsQuality, Boolean(activeArchLayout?.customized));
  drawSeasonalWallTwinkleBulbs(ctx, st.gridSize, seasonId, timeSec, cam, viewW, viewH);

  if (st.buildMode || st.draft.mode !== 'none') {
    const draftCat = st.draft.mode !== 'none' && st.draft.itemId ? (CATALOG_MAP.get(st.draft.itemId)?.category ?? null) : null;
    renderBuildGridOverlay(ctx, st.gridSize, cam, viewW, viewH, draftCat);
  }
  renderOutdoorGachaBooth(ctx, st.gridSize, timeSec, hoveredGachaBooth, seasonId, graphicsQuality);

  const hover = st.hoveredTile;
  const chairTucks = getCachedChairTableTuckMap(st.furniture, st.gridSize, st.layoutVersion);
  drawCount = 0;

  for (let i = 0; i < st.floorHazards.length; i++) {
    const hz = st.floorHazards[i];
    const pos = tileCenterToWorld(hz.gx, hz.gy);
    if (!isWorldPointInViewport(pos.wx, pos.wy, 45, 45, 45, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    const slot = acquireDrawSlot();
    slot.kind = 0; slot.depth = hz.gx + hz.gy + 0.84;
    slot.hazard = hz; slot.hazardHovered = Boolean(hover && hover.gx === hz.gx && hover.gy === hz.gy);
  }

  for (let i = 0; i < st.furniture.length; i++) {
    const placed = st.furniture[i];
    if (st.draft.mode === 'move_placed' && st.draft.placedUid === placed.uid) continue;
    const meta = CATALOG_MAP.get(placed.itemId);
    if (!meta) continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, placed.rotation);
    const origin = gridToWorld(placed.gx, placed.gy);
    if (!isWorldPointInViewport(origin.wx, origin.wy, 130, 165, 110, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;

    const tuck = meta.category === 'chair' ? chairTucks.get(placed.uid) : undefined;
    const offGx = tuck?.dGx ?? 0; const offGy = tuck?.dGy ?? 0; const effRot = tuck?.faceDir ?? placed.rotation;
    const hitHover = Boolean(hover && hover.gx >= placed.gx && hover.gx < placed.gx + spanX && hover.gy >= placed.gy && hover.gy < placed.gy + spanY);
    const isInteractive = st.buildMode || meta.category === 'stove' || meta.category === 'counter' || meta.category === 'table';

    const slot = acquireDrawSlot();
    slot.kind = 1; slot.placed = placed; slot.meta = meta;
    slot.depth = getFurnitureDepthKey(placed.gx + offGx, placed.gy + offGy, spanX, spanY, meta.category === 'chair' ? -0.04 : 0);
    slot.isSelected = st.selectedPlacedUid === placed.uid || st.selectedStoveUid === placed.uid || st.inspectedFurnitureUid === placed.uid;
    slot.isHovered = hitHover && isInteractive;
    slot.isTutorialTarget =
      (st.tutorialStep === 1 && meta.category === 'stove') ||
      (st.tutorialStep === 2 && meta.category === 'stove' && placed.stoveState?.status === 'ready') ||
      (st.tutorialStep === 3 && meta.category === 'table' && (placed.dirtyPlates ?? 0) > 0);
    slot.offGx = offGx; slot.offGy = offGy; slot.effRot = effRot;
  }

  const agentsToDraw: readonly SceneAgent[] = sim.getAgents();
  occupiedChairUids.clear();
  seatedGuestTiles.clear();
  for (let i = 0; i < agentsToDraw.length; i++) {
    const agent = agentsToDraw[i];
    const chairTuck = agent.seatedChairUid ? chairTucks.get(agent.seatedChairUid) : undefined;
    const isSeated = agent.state === 'sitting' || agent.state === 'eating';
    if (isSeated && agent.seatedChairUid) {
      occupiedChairUids.add(agent.seatedChairUid);
      seatedGuestTiles.add(Math.round(agent.gy) * 64 + Math.round(agent.gx));
    }
    const aOffGx = chairTuck && isSeated ? chairTuck.dGx : 0;
    const aOffGy = chairTuck && isSeated ? chairTuck.dGy : 0;
    const pos = tileCenterToWorld(agent.gx + aOffGx, agent.gy + aOffGy);
    if (!isWorldPointInViewport(pos.wx, pos.wy, 65, 95, 45, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    const slot = acquireDrawSlot();
    slot.kind = 2;
    const seatBias = isSeated && chairTuck ? (chairTuck.faceDir === 0 || chairTuck.faceDir === 1 ? 0.01 : 0.04) : 0.02;
    slot.depth = agent.gx + aOffGx + 0.5 + (agent.gy + aOffGy + 0.5) + seatBias;
    slot.agent = agent;
    slot.offGx = aOffGx; slot.offGy = aOffGy;
    slot.seatedChairMeta = isSeated && chairTuck ? chairTuck.meta : null;
    slot.seatedChairRot = isSeated && chairTuck ? chairTuck.faceDir : agent.facing;
    slot.seatedChairGx = isSeated && chairTuck ? chairTuck.gx : agent.gx;
    slot.seatedChairGy = isSeated && chairTuck ? chairTuck.gy : agent.gy;
  }

  // Insertion sort trên slice gần như đã có thứ tự / pool nhỏ -> nhanh hơn Array.sort & 0 allocation
  for (let i = 1; i < drawCount; i++) {
    const cur = drawPool[i];
    const curDepth = cur.depth;
    let j = i - 1;
    while (j >= 0 && drawPool[j].depth > curDepth) {
      drawPool[j + 1] = drawPool[j];
      j--;
    }
    drawPool[j + 1] = cur;
  }

  const gfxCfg = getGraphicsQualityConfig(graphicsQuality);
  const auraQuality = resolveEffectiveAuraQuality(graphicsQuality, st.audio.orbitalAuraQuality);
  for (let i = 0; i < drawCount; i++) {
    const e = drawPool[i];
    if (e.kind === 0 && e.hazard) {
      renderFloorHazard(ctx, e.hazard, timeSec, e.hazardHovered);
    } else if (e.kind === 1 && e.placed && e.meta) {
      const elevPx = getTileElevation(activeArchLayout, e.placed.gx, e.placed.gy) * ELEVATION_STEP_PX;
      const isEmptyBackChair = e.meta.category === 'chair' && (e.effRot === 2 || e.effRot === 3) && !occupiedChairUids.has(e.placed.uid);
      const gx0 = e.placed.gx; const gy0 = e.placed.gy;
      const fadeBack = isEmptyBackChair && (
        seatedGuestTiles.has((gy0 - 1) * 64 + (gx0 - 1)) ||
        seatedGuestTiles.has((gy0 - 1) * 64 + gx0) ||
        seatedGuestTiles.has(gy0 * 64 + (gx0 - 1))
      );
      renderPlacedFurniture(ctx, e.placed, e.meta, timeSec, nowMs, {
        isSelected: e.isSelected, isHovered: e.isHovered, isTutorialTarget: e.isTutorialTarget,
        isGoldenHour, isSeoulSpotlight: activeSpotlightUid === e.placed.uid,
        offsetGx: e.offGx, offsetGy: e.offGy, effectiveRotation: e.effRot,
        camZoom: cam.zoom, orbitalAuraQuality: auraQuality, graphicsQuality,
        enableFoodSteam: gfxCfg.enableFoodSteam,
        elevationOffsetPx: elevPx, isOccupiedChair: occupiedChairUids.has(e.placed.uid),
        fadeEmptyBackrest: fadeBack,
      });
    } else if (e.kind === 2 && e.agent) {
      const anchor = e.seatedChairMeta ? getChairSeatAnchorOffset(e.seatedChairMeta.visualVariant, e.seatedChairRot) : undefined;
      const agentAura = e.agent.kind === 'owner'
        ? st.ownerAuraPreset
        : e.agent.staffId ? (st.staffAuraPresets[e.agent.staffId] ?? null) : null;
      renderSceneAgent(ctx, e.agent, timeSec, e.offGx, e.offGy, seasonId, nowMs, cam.zoom, anchor, agentAura, auraQuality, graphicsQuality);
      if (e.seatedChairMeta && (e.seatedChairRot === 2 || e.seatedChairRot === 3)) {
        const chairPos = tileCenterToWorld(e.seatedChairGx + e.offGx, e.seatedChairGy + e.offGy);
        drawChairFrontBackrestOverlay(ctx, e.seatedChairMeta, e.seatedChairRot, chairPos.wx, chairPos.wy - (e.agent.zOffset ?? 0));
      }
    }
  }

  if (st.draft.mode !== 'none' && st.draft.itemId) {
    const draftMeta = CATALOG_MAP.get(st.draft.itemId);
    if (draftMeta) {
      const ignoreUid = st.draft.mode === 'move_placed' ? st.draft.placedUid : null;
      const valid = canPlaceFurnitureAt(st.gridSize, st.furniture, draftMeta, st.draft.hoverGx, st.draft.hoverGy, st.draft.rotation, ignoreUid);
      renderBuildGhost(ctx, draftMeta, st.draft.hoverGx, st.draft.hoverGy, st.draft.rotation, valid);
    }
  }

  // Giàn hoa leo (Pergola) & Mái hiên sọc phủ phía trên khu sân vườn (vẽ sau nội thất & Chibi đúng chiều sâu!)
  if (activeArchLayout?.customized) {
    drawArchitectOverheadCanopies(ctx, activeArchLayout, cam, viewW, viewH, getArchitectPalette(activeArchLayout.paletteId));
  }
  // World UI Overlay Pass (v3.1.2): vẽ nhãn số lượng Quầy line SAU CÙNG -> không bao giờ bị quầy trước che mất!
  renderWorldCounterBadgesPass(ctx, st.furniture, cam, viewW, viewH, activeSpotlightUid, activeArchLayout, st.draft.mode === 'move_placed' ? st.draft.placedUid : null);
  if (st.floatingTexts.length > 0) renderFloatingTexts(ctx, st.floatingTexts, nowMs);
  ctx.restore();

  drawSeasonalAmbientOverlayAndParticles(ctx, viewW, viewH, seasonId, timeSec, graphicsQuality);
  const weatherSnap = updateAndRenderWeather(ctx, viewW, viewH, cam, st.gridSize, timeSec, nowMs, graphicsQuality);
  ctx.save(); ctx.translate(viewW * 0.5, viewH * 0.5); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
  renderLivingWorldForegroundParticles(ctx, st.gridSize, agentsToDraw, st.furniture, timeSec, cam, viewW, viewH, graphicsQuality, weatherSnap.isRaining, seasonId);
  ctx.restore();
  renderScreenSpaceWindLeaves(ctx, viewW, viewH, timeSec, graphicsQuality, weatherSnap.isRaining, seasonId);
  ctx.restore();
  reusableWeatherInfo.isRaining = weatherSnap.isRaining; reusableWeatherInfo.rainIntensity = weatherSnap.rainIntensity; reusableWeatherInfo.sunWarmth = weatherSnap.sunWarmth;
  return reusableWeatherInfo;
}
