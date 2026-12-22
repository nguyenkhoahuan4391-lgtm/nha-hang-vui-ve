import { CATALOG_MAP } from '../../constants/starterData';
import { type ArchitectPaletteDef, getArchitectPalette } from '../../data/architectPalettesAndPresets';
import type {
  ArchitectEdgeSide,
  ArchitectLayout,
  ArchitectTile,
  ArchitectToolId,
} from '../../types/architect';
import { ELEVATION_STEP_PX } from '../../types/architect';
import type { Direction, FurnitureCatalogItem, GridPos, GridSize, SeasonId } from '../../types/game';
import { strokeHandDrawn } from '../artPalette';
import type { CameraState } from '../camera';
import { drawV3Sprite } from '../graphics/v3AtlasLoader';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H } from '../isoMath';
import { drawFrontStreetAndPerimeter } from '../streetRenderer';
import { drawExtrudedSignboard3D } from '../wallFixturesRenderer';
import {
  drawChamferedFloorAndRiser,
  drawEnhancedStairs,
  drawGardenGroundFeature,
  drawSmartFloorTrimSeams,
} from './architectFeatureRenderer';
import { drawCreativePartitionSegment } from './architectPartitionRenderer';
import { archEdgeKey, archTileKey, parseArchTileKey } from './architectGrid';
import { drawArchitectRugLayer, drawArchitectWallDecorLayer } from './architectInteriorLayerRenderer';

// ============================================================================
// RENDER KIẾN TRÚC SƯ V3.1.0: SÀN ĐA VẬT LIỆU, BẬC NỀN +1, CẦU THANG & VÁCH NGĂN
// ============================================================================

function drawFallbackDiamond(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  fill: string,
  stroke = 'rgba(74, 46, 27, 0.35)',
  lineW = 1.15
): void {
  ctx.beginPath();
  ctx.moveTo(wx, wy);
  ctx.lineTo(wx + HALF_W, wy + HALF_H);
  ctx.lineTo(wx, wy + TILE_H);
  ctx.lineTo(wx - HALF_W, wy + HALF_H);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) strokeHandDrawn(ctx, lineW, stroke);
}

export function drawTileFloorSurface(
  ctx: CanvasRenderingContext2D,
  tile: ArchitectTile,
  gx: number,
  gy: number,
  elevPx: number
): void {
  const top = gridToWorld(gx, gy);
  const cx = top.wx;
  const cy = top.wy + HALF_H - elevPx;

  if (tile.zone === 'patio' && tile.floorId === 'street_patio') {
    if (!drawV3Sprite(ctx, 'arch_street_patio', cx, cy)) {
      drawFallbackDiamond(ctx, top.wx, top.wy - elevPx, '#F6E7CC');
    }
    return;
  }
  const spriteId = tile.floorId.startsWith('arch_') ? tile.floorId : `arch_${tile.floorId}`;
  if (!drawV3Sprite(ctx, spriteId, cx, cy)) {
    const meta = CATALOG_MAP.get(tile.floorId);
    const fill =
      tile.zone === 'kitchen'
        ? (gx + gy) % 2 === 1
          ? '#EFE6D5'
          : '#FFFDF8'
        : meta?.primaryColor ?? '#E8C39E';
    drawFallbackDiamond(ctx, top.wx, top.wy - elevPx, fill);
  }
}

export function drawPartitionSprite(
  ctx: CanvasRenderingContext2D,
  kind: string,
  side: ArchitectEdgeSide,
  gx: number,
  gy: number,
  wallId: string,
  elevPx: number,
  cutawayAlpha = 1,
  palette: ArchitectPaletteDef = getArchitectPalette()
): void {
  if (drawCreativePartitionSegment(ctx, kind, side, gx, gy, elevPx, palette, cutawayAlpha)) {
    return;
  }
  // side 'W' chạy theo +gy (mặt trong hướng +X -> hậu tố '_l'), side 'N' chạy theo +gx (mặt trong hướng +Y -> hậu tố '_r')
  const suffix = side === 'W' ? 'l' : 'r';
  const anchor = side === 'W' ? gridToWorld(gx, gy + 0.5) : gridToWorld(gx + 0.5, gy);
  const ay = anchor.wy - elevPx;

  let spriteId = `arch_${wallId}_${suffix}`;
  if (kind === 'half_wall') spriteId = `arch_part_half_${suffix}`;
  else if (kind === 'window') spriteId = `arch_window_${suffix}`;
  else if (kind === 'door_main') spriteId = `arch_door_frame_${suffix}`;
  else if (kind === 'patio_fence') spriteId = `arch_patio_fence_${suffix}`;

  ctx.save();
  if (cutawayAlpha < 0.99) ctx.globalAlpha = cutawayAlpha;
  if (kind === 'window') {
    drawV3Sprite(ctx, `arch_${wallId}_${suffix}`, anchor.wx, ay);
    drawV3Sprite(ctx, spriteId, anchor.wx, ay);
  } else if (!drawV3Sprite(ctx, spriteId, anchor.wx, ay)) {
    const p1 = gridToWorld(gx, gy);
    const p2 = side === 'W' ? gridToWorld(gx, gy + 1) : gridToWorld(gx + 1, gy);
    const h = kind === 'half_wall' || kind === 'patio_fence' ? 28 : 74;
    ctx.fillStyle = side === 'W' ? palette.wallFace : palette.wallShade;
    ctx.beginPath();
    ctx.moveTo(p1.wx, p1.wy - elevPx - h);
    ctx.lineTo(p2.wx, p2.wy - elevPx - h);
    ctx.lineTo(p2.wx, p2.wy - elevPx);
    ctx.lineTo(p1.wx, p1.wy - elevPx);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, palette.frameColor);
  }
  // Phủ nhẹ lớp tint bảng phối màu (chuẩn sáng trong, 0 đục hình) khi dùng bảng màu tùy biến!
  if ((kind === 'wall' || kind === 'window') && palette.id !== 'warm_cream') {
    const p1 = gridToWorld(gx, gy);
    const p2 = side === 'W' ? gridToWorld(gx, gy + 1) : gridToWorld(gx + 1, gy);
    ctx.fillStyle = palette.wallTintRgba;
    ctx.beginPath();
    ctx.moveTo(p1.wx, p1.wy - elevPx - 70);
    ctx.lineTo(p2.wx, p2.wy - elevPx - 70);
    ctx.lineTo(p2.wx, p2.wy - elevPx);
    ctx.lineTo(p1.wx, p1.wy - elevPx);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Render toàn bộ lớp tĩnh của mặt bằng Kiến trúc sư (được bake 1 lần vào staticLayerCache -> 1 drawImage/frame!)
export function renderCustomizedArchitectWorld(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem,
  restaurantName: string,
  seasonId: SeasonId | null,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  // 1. Sắp xếp các ô sàn theo chiều sâu isometric (gx + gy tăng dần) để tường/nền +1/cầu thang che đúng 3D!
  const entries = Object.entries(layout.tiles).map(([key, tile]) => {
    const { gx, gy } = parseArchTileKey(key);
    return { key, gx, gy, tile };
  });
  entries.sort((a, b) => a.gx + a.gy - (b.gx + b.gy) || a.gx - b.gx);

  // Vẽ đường phố & vỉa hè mặt tiền phía trước quán (bỏ tường bao khung vuông cũ để kiến trúc tự do sạch đẹp!)
  drawFrontStreetAndPerimeter(ctx, gridSize, wallItem, cam, viewW, viewH, false, seasonId, null, false, true);

  const palette = getArchitectPalette(layout.paletteId);
  // Tìm đỉnh tường hậu để gắn bảng tên quán
  let minGy = 999;
  let sumTopGx = 0;
  let countTopGx = 0;

  for (const { gx, gy, tile } of entries) {
    if (tile.zone === 'indoor' && gy < minGy) {
      minGy = gy;
    }
    const elevPx = tile.elevation === 1 ? ELEVATION_STEP_PX : 0;
    const top = gridToWorld(gx, gy);

    // Tự động dựng tường hậu (N: gy-1 trống, W: gx-1 trống) cho ô indoor/kitchen; hàng rào cho patio!
    const hasNorth = Boolean(layout.tiles[archTileKey(gx, gy - 1)]);
    const hasWest = Boolean(layout.tiles[archTileKey(gx - 1, gy)]);
    const edgeN = layout.edges[archEdgeKey('N', gx, gy)];
    const edgeW = layout.edges[archEdgeKey('W', gx, gy)];

    if (!hasNorth) {
      if (edgeN) drawPartitionSprite(ctx, edgeN.kind, 'N', gx, gy, edgeN.wallId ?? wallItem.id, elevPx, 1, palette);
      else if (tile.zone === 'patio') drawPartitionSprite(ctx, 'patio_fence', 'N', gx, gy, wallItem.id, elevPx, 1, palette);
      else drawPartitionSprite(ctx, 'wall', 'N', gx, gy, tile.zone === 'kitchen' ? 'wall_kitchen' : wallItem.id, elevPx, 1, palette);
    }
    if (!hasWest) {
      if (edgeW) drawPartitionSprite(ctx, edgeW.kind, 'W', gx, gy, edgeW.wallId ?? wallItem.id, elevPx, 1, palette);
      else if (tile.zone === 'patio') drawPartitionSprite(ctx, 'patio_fence', 'W', gx, gy, wallItem.id, elevPx, 1, palette);
      else drawPartitionSprite(ctx, 'wall', 'W', gx, gy, wallItem.id, elevPx, 1, palette);
    }

    // Sàn vát góc 45° / Bậc nền giật cấp +1 / Nẹp chuyển sàn tự động
    if (tile.chamfer) {
      drawChamferedFloorAndRiser(ctx, tile, gx, gy, elevPx, palette);
    } else if (tile.elevation === 1) {
      const riserId = tile.riserStyle === 'wood' ? 'arch_elev_riser_wood' : 'arch_elev_riser_stone';
      if (!drawV3Sprite(ctx, riserId, top.wx, top.wy + HALF_H)) drawFallbackDiamond(ctx, top.wx, top.wy, '#8C7A66');
      drawTileFloorSurface(ctx, tile, gx, gy, elevPx);
    } else {
      drawTileFloorSurface(ctx, tile, gx, gy, 0);
    }
    drawSmartFloorTrimSeams(ctx, layout, gx, gy, tile, elevPx, palette);
    drawGardenGroundFeature(ctx, tile, gx, gy, elevPx);
    if (tile.stairDir !== undefined) drawEnhancedStairs(ctx, tile, gx, gy, palette);

    // Vách ngăn nội thất / lan can đặt giữa 2 ô sàn
    if (hasNorth && edgeN) {
      const cutaway = edgeN.kind === 'wall' || edgeN.kind === 'brick' ? 0.62 : 1;
      drawPartitionSprite(ctx, edgeN.kind, 'N', gx, gy, edgeN.wallId ?? wallItem.id, elevPx, cutaway, palette);
    }
    if (hasWest && edgeW) {
      const cutaway = edgeW.kind === 'wall' || edgeW.kind === 'brick' ? 0.62 : 1;
      drawPartitionSprite(ctx, edgeW.kind, 'W', gx, gy, edgeW.wallId ?? wallItem.id, elevPx, cutaway, palette);
    }
  }

  // Lớp Thảm nền (nằm BÊN DƯỚI toàn bộ bàn ghế & Chibi!) + Lớp Treo tường mặt trong
  drawArchitectRugLayer(ctx, layout, palette);
  drawArchitectWallDecorLayer(ctx, layout, palette);

  for (const { gx, gy, tile } of entries) {
    if (tile.zone === 'indoor' && gy === minGy) {
      sumTopGx += gx;
      countTopGx += 1;
    }
  }
  if (countTopGx > 0) {
    const signGx = sumTopGx / countTopGx + 0.5;
    const signPos = gridToWorld(signGx, minGy);
    drawExtrudedSignboard3D(ctx, signPos.wx, signPos.wy - 58, restaurantName);
  }
}

// Vẽ vách ngăn mặt tiền (nếu nằm sát cạnh dưới) & lưới hướng dẫn tương tác trong Chế độ Kiến trúc sư
export function renderArchitectEditOverlay(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout,
  cam: CameraState,
  viewW: number,
  viewH: number,
  hoveredTile: GridPos | null,
  activeTool: ArchitectToolId,
  activeEdgeSide: ArchitectEdgeSide,
  activeStairDir: Direction,
  blockedTiles: readonly string[],
  timeSec: number
): void {
  const blockedSet = new Set(blockedTiles);
  const pulse = 0.34 + Math.abs(Math.sin(timeSec * 6)) * 0.34;
  const maxC = layout.campusSize;

  ctx.save();
  for (let gy = 0; gy < maxC; gy++) {
    for (let gx = 0; gx < maxC; gx++) {
      const top = gridToWorld(gx, gy);
      if (!isWorldPointInViewport(top.wx, top.wy + HALF_H, HALF_W + 12, HALF_H + 24, HALF_H + 12, cam.x, cam.y, cam.zoom, viewW, viewH)) {
        continue;
      }
      const key = archTileKey(gx, gy);
      const tile = layout.tiles[key];
      const elevPx = tile?.elevation === 1 ? ELEVATION_STEP_PX : 0;
      const isBlocked = blockedSet.has(key);

      if (isBlocked) {
        drawFallbackDiamond(
          ctx,
          top.wx,
          top.wy - elevPx,
          `rgba(220, 38, 38, ${pulse.toFixed(3)})`,
          '#DC2626',
          2.4
        );
      } else if (!tile) {
        drawFallbackDiamond(
          ctx,
          top.wx,
          top.wy,
          'rgba(255, 251, 235, 0.08)',
          'rgba(74, 46, 27, 0.22)',
          0.9
        );
      } else {
        const zoneTint =
          tile.zone === 'patio'
            ? 'rgba(34, 197, 94, 0.14)'
            : tile.zone === 'kitchen'
              ? 'rgba(249, 115, 22, 0.14)'
              : tile.elevation === 1
                ? 'rgba(234, 179, 8, 0.18)'
                : 'rgba(56, 189, 248, 0.08)';
        drawFallbackDiamond(
          ctx,
          top.wx,
          top.wy - elevPx,
          zoneTint,
          tile.elevation === 1 ? 'rgba(202, 138, 4, 0.72)' : 'rgba(74, 46, 27, 0.34)',
          1.1
        );
      }
    }
  }

  // Highlight ô hoặc cạnh tường đang trỏ chuột
  if (hoveredTile && hoveredTile.gx >= 0 && hoveredTile.gy >= 0 && hoveredTile.gx < maxC && hoveredTile.gy < maxC) {
    const tile = layout.tiles[archTileKey(hoveredTile.gx, hoveredTile.gy)];
    const elevPx = tile?.elevation === 1 ? ELEVATION_STEP_PX : 0;
    const top = gridToWorld(hoveredTile.gx, hoveredTile.gy);
    const isEdgeTool = activeTool.startsWith('edge_') || activeTool === 'erase_edge';

    if (isEdgeTool) {
      const p1 = gridToWorld(hoveredTile.gx, hoveredTile.gy);
      const p2 = activeEdgeSide === 'W'
        ? gridToWorld(hoveredTile.gx, hoveredTile.gy + 1)
        : gridToWorld(hoveredTile.gx + 1, hoveredTile.gy);
      ctx.strokeStyle = activeTool === 'erase_edge' ? '#EF4444' : '#FACC15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(p1.wx, p1.wy - elevPx);
      ctx.lineTo(p2.wx, p2.wy - elevPx);
      ctx.stroke();
    } else {
      const col = activeTool === 'erase_tile' ? '#EF4444' : '#16A34A';
      const fill = activeTool === 'erase_tile' ? 'rgba(239, 68, 68, 0.30)' : 'rgba(34, 197, 94, 0.30)';
      drawFallbackDiamond(ctx, top.wx, top.wy - elevPx, fill, col, 2.4);
      if (activeTool === 'place_stair') {
        ctx.save();
        ctx.globalAlpha = 0.85;
        drawV3Sprite(ctx, `arch_stairs_wood_r${activeStairDir}`, top.wx, top.wy + HALF_H);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}
