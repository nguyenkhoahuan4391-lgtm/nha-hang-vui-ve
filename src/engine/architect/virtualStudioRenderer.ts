import { CATALOG_MAP } from '../../constants/starterData';
import type { GameStoreState } from '../../store/useGameStore';
import { ELEVATION_STEP_PX } from '../../types/architect';
import type { CameraState } from '../camera';
import { drawV3Sprite } from '../graphics/v3AtlasLoader';
import { resolveFurnitureV3SpriteId } from '../graphics/v3SpriteResolver';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H } from '../isoMath';
import { archEdgeKey, archTileKey, getTileElevation, parseArchTileKey } from './architectGrid';
import { isFurnitureValidOnArchitectLayout } from './architectReconcile';
import { drawPartitionSprite, drawTileFloorSurface, renderArchitectEditOverlay } from './architectRenderer';

// ============================================================================
// KHÔNG GIAN THẾ GIỚI ẢO KIẾN TRÚC SƯ (VIRTUAL BLUEPRINT STUDIO V3.1.1)
// Ẩn 100% khách, NV, đồ nội thất, đĩa ăn, badge bếp, thời tiết & phố cũ!
// Chỉ hiện mặt bằng kiến trúc, lưới 28×28, bậc +1, cầu thang, tường & đường cái
// ============================================================================

function drawStudioBlueprintBackdrop(ctx: CanvasRenderingContext2D, viewW: number, viewH: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  grad.addColorStop(0, '#E4F3FC');
  grad.addColorStop(0.55, '#CFE9F8');
  grad.addColorStop(1, '#BCDDF2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Lưới giấy vẽ kỹ thuật cực mảnh tạo không khí phòng bản vẽ Kiến trúc sư
  ctx.save();
  ctx.strokeStyle = 'rgba(29, 78, 216, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < viewW; x += 36) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, viewH);
  }
  for (let y = 0; y < viewH; y += 36) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(viewW, y + 0.5);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(29, 78, 216, 0.10)';
  ctx.beginPath();
  for (let x = 0; x < viewW; x += 180) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, viewH);
  }
  for (let y = 0; y < viewH; y += 180) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(viewW, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

function drawRoadEntranceBoundaryStrip(ctx: CanvasRenderingContext2D, campusSize: number): void {
  // Ranh giới "Mặt tiền / Đường cái" sạch sẽ ở cạnh Nam (gy = campusSize) để người chơi định hướng Cửa chính
  const p0 = gridToWorld(0, campusSize);
  const p1 = gridToWorld(campusSize, campusSize);
  const p2 = gridToWorld(campusSize, campusSize + 2.2);
  const p3 = gridToWorld(0, campusSize + 2.2);

  ctx.save();
  ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.beginPath();
  ctx.moveTo(p0.wx, p0.wy);
  ctx.lineTo(p1.wx, p1.wy);
  ctx.lineTo(p2.wx, p2.wy);
  ctx.lineTo(p3.wx, p3.wy);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(30, 64, 175, 0.48)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(p0.wx, p0.wy);
  ctx.lineTo(p1.wx, p1.wy);
  ctx.stroke();
  ctx.setLineDash([]);

  const mid = gridToWorld(campusSize * 0.5, campusSize + 1.05);
  ctx.font = '800 13px "Nunito", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1E3A8A';
  ctx.fillText('▲  MẶT TIỀN ĐƯỜNG CÁI (HƯỚNG ĐẶT CỬA CHÍNH)  ▲', mid.wx, mid.wy);
  ctx.restore();
}

function drawOptionalFurnitureGhosts(
  ctx: CanvasRenderingContext2D,
  st: GameStoreState,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  const draft = st.architectDraft;
  if (!draft) return;
  ctx.save();
  for (let i = 0; i < st.furniture.length; i++) {
    const f = st.furniture[i];
    const meta = CATALOG_MAP.get(f.itemId);
    if (!meta) continue;
    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, f.rotation);
    const origin = gridToWorld(f.gx, f.gy);
    if (!isWorldPointInViewport(origin.wx, origin.wy, 120, 120, 90, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    const valid = isFurnitureValidOnArchitectLayout(draft, f);
    const elevPx = getTileElevation(draft, f.gx, f.gy) * ELEVATION_STEP_PX;

    // Vẽ khung bóng mờ footprint nội thất cũ để căn tường (xanh = giữ nguyên, đỏ = sẽ tự cất về Kho)
    const pTop = gridToWorld(f.gx, f.gy);
    const pRight = gridToWorld(f.gx + spanX, f.gy);
    const pBottom = gridToWorld(f.gx + spanX, f.gy + spanY);
    const pLeft = gridToWorld(f.gx, f.gy + spanY);

    ctx.fillStyle = valid ? 'rgba(59, 130, 246, 0.22)' : 'rgba(239, 68, 68, 0.28)';
    ctx.strokeStyle = valid ? 'rgba(37, 99, 235, 0.72)' : 'rgba(220, 38, 38, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pTop.wx, pTop.wy - elevPx);
    ctx.lineTo(pRight.wx, pRight.wy - elevPx);
    ctx.lineTo(pBottom.wx, pBottom.wy - elevPx);
    ctx.lineTo(pLeft.wx, pLeft.wy - elevPx);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Kèm bóng mờ hình vật phẩm 32% giúp nhận diện vị trí bếp/quầy/bàn cũ
    const footCx = (pTop.wx + pBottom.wx) * 0.5;
    const footCy = (pTop.wy + pBottom.wy) * 0.5 - elevPx;
    ctx.save();
    ctx.globalAlpha = valid ? 0.34 : 0.22;
    const spriteId = resolveFurnitureV3SpriteId(meta, f.rotation);
    drawV3Sprite(ctx, spriteId, footCx, footCy);
    if (meta.category === 'counter') drawV3Sprite(ctx, `${spriteId}_glass`, footCx, footCy);
    ctx.restore();
  }
  ctx.restore();
}

export function renderVirtualBlueprintStudio(
  ctx: CanvasRenderingContext2D,
  dpr: number,
  viewW: number,
  viewH: number,
  cam: CameraState,
  st: GameStoreState,
  timeSec: number
): void {
  const draft = st.architectDraft;
  if (!draft) return;

  ctx.save();
  ctx.scale(dpr, dpr);
  drawStudioBlueprintBackdrop(ctx, viewW, viewH);

  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  drawRoadEntranceBoundaryStrip(ctx, draft.campusSize);

  // Sắp xếp toàn bộ ô sàn trong bản nháp theo chiều sâu isometric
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
    if (!isWorldPointInViewport(top.wx, top.wy + HALF_H, HALF_W + 40, 120, 48, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }

    const hasNorth = Boolean(draft.tiles[archTileKey(gx, gy - 1)]);
    const hasWest = Boolean(draft.tiles[archTileKey(gx - 1, gy)]);
    const edgeN = draft.edges[archEdgeKey('N', gx, gy)];
    const edgeW = draft.edges[archEdgeKey('W', gx, gy)];

    if (!hasNorth) {
      if (edgeN) drawPartitionSprite(ctx, edgeN.kind, 'N', gx, gy, edgeN.wallId ?? fallbackWallId, elevPx);
      else if (tile.zone === 'patio') drawPartitionSprite(ctx, 'patio_fence', 'N', gx, gy, fallbackWallId, elevPx);
      else drawPartitionSprite(ctx, 'wall', 'N', gx, gy, tile.zone === 'kitchen' ? 'wall_kitchen' : fallbackWallId, elevPx);
    }
    if (!hasWest) {
      if (edgeW) drawPartitionSprite(ctx, edgeW.kind, 'W', gx, gy, edgeW.wallId ?? fallbackWallId, elevPx);
      else if (tile.zone === 'patio') drawPartitionSprite(ctx, 'patio_fence', 'W', gx, gy, fallbackWallId, elevPx);
      else drawPartitionSprite(ctx, 'wall', 'W', gx, gy, fallbackWallId, elevPx);
    }

    if (tile.elevation === 1) {
      const riserId = tile.riserStyle === 'wood' ? 'arch_elev_riser_wood' : 'arch_elev_riser_stone';
      if (!drawV3Sprite(ctx, riserId, top.wx, top.wy + HALF_H)) {
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.moveTo(top.wx, top.wy);
        ctx.lineTo(top.wx + HALF_W, top.wy + HALF_H);
        ctx.lineTo(top.wx, top.wy + TILE_H);
        ctx.lineTo(top.wx - HALF_W, top.wy + HALF_H);
        ctx.closePath();
        ctx.fill();
      }
      drawTileFloorSurface(ctx, tile, gx, gy, elevPx);
    } else {
      drawTileFloorSurface(ctx, tile, gx, gy, 0);
    }

    if (tile.stairDir !== undefined) {
      drawV3Sprite(ctx, `arch_stairs_${tile.stairStyle ?? 'wood'}_r${tile.stairDir}`, top.wx, top.wy + HALF_H);
    }

    if (hasNorth && edgeN) {
      drawPartitionSprite(ctx, edgeN.kind, 'N', gx, gy, edgeN.wallId ?? fallbackWallId, elevPx, edgeN.kind === 'wall' ? 0.68 : 1);
    }
    if (hasWest && edgeW) {
      drawPartitionSprite(ctx, edgeW.kind, 'W', gx, gy, edgeW.wallId ?? fallbackWallId, elevPx, edgeW.kind === 'wall' ? 0.68 : 1);
    }
  }

  // Vẽ các cạnh Cửa chính/Tường mặt tiền nằm ở biên ngoài phía Nam/Đông (gy không có ô phía sau)
  for (const [eKey, edge] of Object.entries(draft.edges)) {
    const side = eKey[0] as 'N' | 'W';
    const { gx, gy } = parseArchTileKey(eKey.slice(2));
    if (draft.tiles[archTileKey(gx, gy)]) continue;
    const neighborTile = side === 'N' ? draft.tiles[archTileKey(gx, gy - 1)] : draft.tiles[archTileKey(gx - 1, gy)];
    if (!neighborTile) continue;
    const elevPx = neighborTile.elevation === 1 ? ELEVATION_STEP_PX : 0;
    drawPartitionSprite(ctx, edge.kind, side, gx, gy, edge.wallId ?? fallbackWallId, elevPx, 0.92);
  }

  // Lớp lưới 28×28, màu phân khu, điểm lỗi kiểm định màu đỏ & con trỏ công cụ
  renderArchitectEditOverlay(
    ctx,
    draft,
    cam,
    viewW,
    viewH,
    st.hoveredTile,
    st.architectTool,
    st.architectEdgeSide,
    st.architectStairDir,
    st.architectValidation?.blockedTiles ?? [],
    timeSec
  );

  // Chỉ hiển thị bóng mờ nội thất cũ khi người chơi chủ động bật công tắc tùy chọn
  if (st.architectShowFurnitureGhost) {
    drawOptionalFurnitureGhosts(ctx, st, cam, viewW, viewH);
  }

  ctx.restore();
  ctx.restore();
}
