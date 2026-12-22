import { CATALOG_MAP } from '../../constants/starterData';
import { getArchitectPalette, RUG_CATALOG_MAP } from '../../data/architectPalettesAndPresets';
import { canPlaceFurnitureInStudioDraft } from '../../store/architectDecorActions';
import type { GameStoreState } from '../../store/useGameStore';
import { ELEVATION_STEP_PX } from '../../types/architect';
import type { CameraState } from '../camera';
import { renderBuildGhost, renderPlacedFurniture } from '../furnitureRenderer';
import { drawV3Sprite } from '../graphics/v3AtlasLoader';
import { resolveFurnitureV3SpriteId } from '../graphics/v3SpriteResolver';
import { getFurnitureDepthKey, getRotatedSpan, gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H } from '../isoMath';
import {
  drawArchitectOverheadCanopies,
  drawChamferedFloorAndRiser,
  drawEnhancedStairs,
  drawGardenGroundFeature,
  drawSmartFloorTrimSeams,
} from './architectFeatureRenderer';
import { archEdgeKey, archTileKey, getTileElevation, parseArchTileKey } from './architectGrid';
import { drawArchitectRugLayer, drawArchitectWallDecorLayer } from './architectInteriorLayerRenderer';
import { isFurnitureValidOnArchitectLayout } from './architectReconcile';
import { drawPartitionSprite, drawTileFloorSurface, renderArchitectEditOverlay } from './architectRenderer';

// ============================================================================
// STUDIO KIẾN TRÚC & NỘI THẤT SÁNG TẠO V3.1.5 (THẾ GIỚI ẢO TĨNH SẠCH SẼ)
// - Tab Kiến trúc: Sàn vát góc 45°, bục +1, lan can, 13 vách ngăn, bảng màu, sân vườn
// - Tab Nội thất & Decor: Đặt/di chuyển/xoay/dịch đồ thật + Thảm nền + Treo tường (0 khách/badge!)
// ============================================================================

function drawStudioBlueprintBackdrop(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, isDecorTab: boolean): void {
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  if (isDecorTab) {
    grad.addColorStop(0, '#F5F0E4');
    grad.addColorStop(0.55, '#EAE2CF');
    grad.addColorStop(1, '#DFD4BC');
  } else {
    grad.addColorStop(0, '#E4F3FC');
    grad.addColorStop(0.55, '#CFE9F8');
    grad.addColorStop(1, '#BCDDF2');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.strokeStyle = isDecorTab ? 'rgba(124, 63, 29, 0.045)' : 'rgba(29, 78, 216, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < viewW; x += 36) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, viewH); }
  for (let y = 0; y < viewH; y += 36) { ctx.moveTo(0, y + 0.5); ctx.lineTo(viewW, y + 0.5); }
  ctx.stroke();
  ctx.restore();
}

function drawRoadEntranceBoundaryStrip(ctx: CanvasRenderingContext2D, campusSize: number): void {
  const p0 = gridToWorld(0, campusSize);
  const p1 = gridToWorld(campusSize, campusSize);
  const p2 = gridToWorld(campusSize, campusSize + 2.2);
  const p3 = gridToWorld(0, campusSize + 2.2);
  ctx.save();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.beginPath();
  ctx.moveTo(p0.wx, p0.wy); ctx.lineTo(p1.wx, p1.wy); ctx.lineTo(p2.wx, p2.wy); ctx.lineTo(p3.wx, p3.wy);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30, 64, 175, 0.48)';
  ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(p0.wx, p0.wy); ctx.lineTo(p1.wx, p1.wy); ctx.stroke();
  ctx.setLineDash([]);
  const mid = gridToWorld(campusSize * 0.5, campusSize + 1.05);
  ctx.font = '800 13px "Nunito", "Segoe UI", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1E3A8A';
  ctx.fillText('▲  MẶT TIỀN ĐƯỜNG CÁI (HƯỚNG ĐẶT CỬA CHÍNH)  ▲', mid.wx, mid.wy);
  ctx.restore();
}

function drawOptionalFurnitureGhosts(
  ctx: CanvasRenderingContext2D, st: GameStoreState, cam: CameraState, viewW: number, viewH: number
): void {
  const draft = st.architectDraft;
  const list = st.architectFurnitureDraft ?? st.furniture;
  if (!draft) return;
  ctx.save();
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    const meta = CATALOG_MAP.get(f.itemId);
    if (!meta) continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, f.rotation);
    const origin = gridToWorld(f.gx, f.gy);
    if (!isWorldPointInViewport(origin.wx, origin.wy, 120, 120, 90, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    const valid = isFurnitureValidOnArchitectLayout(draft, f);
    const elevPx = getTileElevation(draft, f.gx, f.gy) * ELEVATION_STEP_PX;
    const pTop = gridToWorld(f.gx, f.gy);
    const pRight = gridToWorld(f.gx + spanX, f.gy);
    const pBottom = gridToWorld(f.gx + spanX, f.gy + spanY);
    const pLeft = gridToWorld(f.gx, f.gy + spanY);
    ctx.fillStyle = valid ? 'rgba(59, 130, 246, 0.22)' : 'rgba(239, 68, 68, 0.28)';
    ctx.strokeStyle = valid ? 'rgba(37, 99, 235, 0.72)' : 'rgba(220, 38, 38, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pTop.wx, pTop.wy - elevPx); ctx.lineTo(pRight.wx, pRight.wy - elevPx);
    ctx.lineTo(pBottom.wx, pBottom.wy - elevPx); ctx.lineTo(pLeft.wx, pLeft.wy - elevPx);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const footCx = (pTop.wx + pBottom.wx) * 0.5;
    const footCy = (pTop.wy + pBottom.wy) * 0.5 - elevPx;
    ctx.save(); ctx.globalAlpha = valid ? 0.34 : 0.22;
    const spriteId = resolveFurnitureV3SpriteId(meta, f.rotation);
    drawV3Sprite(ctx, spriteId, footCx, footCy);
    if (meta.category === 'counter') drawV3Sprite(ctx, `${spriteId}_glass`, footCx, footCy);
    ctx.restore();
  }
  ctx.restore();
}

function drawStudioDecorTabFurniture(
  ctx: CanvasRenderingContext2D, st: GameStoreState, cam: CameraState, viewW: number, viewH: number, timeSec: number
): void {
  const draft = st.architectDraft;
  const list = st.architectFurnitureDraft ?? st.furniture;
  if (!draft) return;

  const sorted = list
    .filter((f) => f.uid !== st.architectMovingFurnUid)
    .map((placed) => {
      const meta = CATALOG_MAP.get(placed.itemId);
      const span = meta ? getRotatedSpan(meta.width, meta.depth, placed.rotation) : { spanX: 1, spanY: 1 };
      return { placed, meta, depth: getFurnitureDepthKey(placed.gx, placed.gy, span.spanX, span.spanY, meta?.category === 'chair' ? -0.04 : 0) };
    })
    .filter((e): e is { placed: (typeof list)[number]; meta: NonNullable<typeof e.meta>; depth: number } => Boolean(e.meta))
    .sort((a, b) => a.depth - b.depth);

  for (let i = 0; i < sorted.length; i++) {
    const { placed, meta } = sorted[i];
    const origin = gridToWorld(placed.gx, placed.gy);
    if (!isWorldPointInViewport(origin.wx, origin.wy, 130, 165, 110, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    const elevPx = getTileElevation(draft, placed.gx, placed.gy) * ELEVATION_STEP_PX;
    renderPlacedFurniture(ctx, placed, meta, timeSec, Date.now(), {
      isSelected: st.architectSelectedFurnUid === placed.uid,
      camZoom: cam.zoom,
      graphicsQuality: 'high',
      elevationOffsetPx: elevPx,
      suppressGameplayOverlay: true,
    });
  }

  // Bóng xem trước khi đang đặt đồ từ kho, di chuyển đồ, đặt thảm hoặc gắn treo tường
  const hover = st.hoveredTile;
  if (!hover) return;
  const activeItemId = st.architectMovingFurnUid
    ? list.find((f) => f.uid === st.architectMovingFurnUid)?.itemId ?? null
    : st.architectPlacingItemId;

  if (activeItemId) {
    const meta = CATALOG_MAP.get(activeItemId);
    if (meta) {
      const ok = canPlaceFurnitureInStudioDraft(draft, list, activeItemId, hover.gx, hover.gy, st.architectDecorRotation, st.architectMovingFurnUid);
      const elevPx = getTileElevation(draft, hover.gx, hover.gy) * ELEVATION_STEP_PX;
      ctx.save();
      ctx.translate(0, -elevPx);
      renderBuildGhost(ctx, meta, hover.gx, hover.gy, st.architectDecorRotation, ok);
      ctx.restore();
    }
  } else if (st.architectSelectedRugStyle) {
    const def = RUG_CATALOG_MAP.get(st.architectSelectedRugStyle);
    if (def) {
      const elevPx = getTileElevation(draft, hover.gx, hover.gy) * ELEVATION_STEP_PX;
      const p0 = gridToWorld(hover.gx, hover.gy);
      const p1 = gridToWorld(hover.gx + def.width, hover.gy);
      const p2 = gridToWorld(hover.gx + def.width, hover.gy + def.depth);
      const p3 = gridToWorld(hover.gx, hover.gy + def.depth);
      ctx.save();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.24)'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p0.wx, p0.wy - elevPx); ctx.lineTo(p1.wx, p1.wy - elevPx);
      ctx.lineTo(p2.wx, p2.wy - elevPx); ctx.lineTo(p3.wx, p3.wy - elevPx);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if (st.architectSelectedWallDecor || st.architectEraseLayerMode === 'wall_decor') {
    const elevPx = getTileElevation(draft, hover.gx, hover.gy) * ELEVATION_STEP_PX;
    const p1 = gridToWorld(hover.gx, hover.gy);
    const p2 = st.architectEdgeSide === 'W' ? gridToWorld(hover.gx, hover.gy + 1) : gridToWorld(hover.gx + 1, hover.gy);
    ctx.save();
    ctx.strokeStyle = st.architectEraseLayerMode === 'wall_decor' ? '#EF4444' : '#EA580C';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p1.wx, p1.wy - elevPx - 36); ctx.lineTo(p2.wx, p2.wy - elevPx - 36); ctx.stroke();
    ctx.restore();
  }
}

export function renderVirtualBlueprintStudio(
  ctx: CanvasRenderingContext2D, dpr: number, viewW: number, viewH: number,
  cam: CameraState, st: GameStoreState, timeSec: number
): void {
  const draft = st.architectDraft;
  if (!draft) return;
  const isDecorTab = st.architectTab === 'decor';
  const palette = getArchitectPalette(draft.paletteId);

  ctx.save();
  ctx.scale(dpr, dpr);
  drawStudioBlueprintBackdrop(ctx, viewW, viewH, isDecorTab);

  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  drawRoadEntranceBoundaryStrip(ctx, draft.campusSize);

  const entries = Object.entries(draft.tiles).map(([key, tile]) => {
    const { gx, gy } = parseArchTileKey(key);
    return { key, gx, gy, tile };
  });
  entries.sort((a, b) => a.gx + a.gy - (b.gx + b.gy) || a.gx - b.gx);

  const fallbackWallId = st.architectWallId || st.wallId;
  for (let i = 0; i < entries.length; i++) {
    const { gx, gy, tile } = entries[i];
    const elevPx = tile.elevation === 1 ? ELEVATION_STEP_PX : 0;
    const top = gridToWorld(gx, gy);
    if (!isWorldPointInViewport(top.wx, top.wy + HALF_H, HALF_W + 40, 120, 48, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;

    const hasNorth = Boolean(draft.tiles[archTileKey(gx, gy - 1)]);
    const hasWest = Boolean(draft.tiles[archTileKey(gx - 1, gy)]);
    const edgeN = draft.edges[archEdgeKey('N', gx, gy)];
    const edgeW = draft.edges[archEdgeKey('W', gx, gy)];

    if (!hasNorth) {
      if (edgeN) drawPartitionSprite(ctx, edgeN.kind, 'N', gx, gy, edgeN.wallId ?? fallbackWallId, elevPx, 1, palette);
      else if (tile.zone === 'patio') drawPartitionSprite(ctx, 'patio_fence', 'N', gx, gy, fallbackWallId, elevPx, 1, palette);
      else drawPartitionSprite(ctx, 'wall', 'N', gx, gy, tile.zone === 'kitchen' ? 'wall_kitchen' : fallbackWallId, elevPx, 1, palette);
    }
    if (!hasWest) {
      if (edgeW) drawPartitionSprite(ctx, edgeW.kind, 'W', gx, gy, edgeW.wallId ?? fallbackWallId, elevPx, 1, palette);
      else if (tile.zone === 'patio') drawPartitionSprite(ctx, 'patio_fence', 'W', gx, gy, fallbackWallId, elevPx, 1, palette);
      else drawPartitionSprite(ctx, 'wall', 'W', gx, gy, fallbackWallId, elevPx, 1, palette);
    }

    if (tile.chamfer) {
      drawChamferedFloorAndRiser(ctx, tile, gx, gy, elevPx, palette);
    } else if (tile.elevation === 1) {
      const riserId = tile.riserStyle === 'wood' ? 'arch_elev_riser_wood' : 'arch_elev_riser_stone';
      if (!drawV3Sprite(ctx, riserId, top.wx, top.wy + HALF_H)) {
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.moveTo(top.wx, top.wy); ctx.lineTo(top.wx + HALF_W, top.wy + HALF_H);
        ctx.lineTo(top.wx, top.wy + TILE_H); ctx.lineTo(top.wx - HALF_W, top.wy + HALF_H);
        ctx.closePath(); ctx.fill();
      }
      drawTileFloorSurface(ctx, tile, gx, gy, elevPx);
    } else {
      drawTileFloorSurface(ctx, tile, gx, gy, 0);
    }

    drawSmartFloorTrimSeams(ctx, draft, gx, gy, tile, elevPx, palette);
    drawGardenGroundFeature(ctx, tile, gx, gy, elevPx);
    if (tile.stairDir !== undefined) drawEnhancedStairs(ctx, tile, gx, gy, palette);

    if (hasNorth && edgeN) drawPartitionSprite(ctx, edgeN.kind, 'N', gx, gy, edgeN.wallId ?? fallbackWallId, elevPx, edgeN.kind === 'wall' ? 0.68 : 1, palette);
    if (hasWest && edgeW) drawPartitionSprite(ctx, edgeW.kind, 'W', gx, gy, edgeW.wallId ?? fallbackWallId, elevPx, edgeW.kind === 'wall' ? 0.68 : 1, palette);
  }

  for (const [eKey, edge] of Object.entries(draft.edges)) {
    const side = eKey[0] as 'N' | 'W';
    const { gx, gy } = parseArchTileKey(eKey.slice(2));
    if (draft.tiles[archTileKey(gx, gy)]) continue;
    const neighborTile = side === 'N' ? draft.tiles[archTileKey(gx, gy - 1)] : draft.tiles[archTileKey(gx - 1, gy)];
    if (!neighborTile) continue;
    const elevPx = neighborTile.elevation === 1 ? ELEVATION_STEP_PX : 0;
    drawPartitionSprite(ctx, edge.kind, side, gx, gy, edge.wallId ?? fallbackWallId, elevPx, 0.92, palette);
  }

  // Lớp Thảm nền (dưới bàn ghế) & Lớp Treo tường luôn hiển thị chân thực trên cả 2 Tab Studio!
  drawArchitectRugLayer(ctx, draft, palette);
  drawArchitectWallDecorLayer(ctx, draft, palette);

  if (isDecorTab) {
    drawStudioDecorTabFurniture(ctx, st, cam, viewW, viewH, timeSec);
  } else {
    renderArchitectEditOverlay(
      ctx, draft, cam, viewW, viewH, st.hoveredTile, st.architectTool,
      st.architectEdgeSide, st.architectStairDir, st.architectValidation?.blockedTiles ?? [], timeSec
    );
    if (st.architectShowFurnitureGhost) drawOptionalFurnitureGhosts(ctx, st, cam, viewW, viewH);
  }

  drawArchitectOverheadCanopies(ctx, draft, cam, viewW, viewH, palette);

  ctx.restore();
  ctx.restore();
}
