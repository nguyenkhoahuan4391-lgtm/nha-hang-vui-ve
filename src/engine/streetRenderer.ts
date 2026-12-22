import { KITCHEN_DEPTH } from '../constants/balance';
import {
  type DoorwaySpan,
  getDoorSpan,
  getFixedSidewalkLampTiles,
  isDoorGx,
} from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H, TILE_W } from './isoMath';
import { drawSeasonalOuterSidewalkDecor } from './seasonalAtmosphereRenderer';
import {
  drawLowWallJointPost,
  drawLowWallStripX,
  drawSeamlessFrontRightLWall,
  drawSidewalkCurbs3D,
  LOW_WALL_HEIGHT,
  LOW_WALL_THICK,
} from './streetWallGeometry';
import { drawDoorPillar, drawSidewalkLampWithPedestal } from './wallFixturesRenderer';
import { drawDoorwaySeasonalWreath } from './wallSeasonArt';

// ============================================================================
// CỬA CHÍNH 2 Ô CÂN XỨNG & PHÂN VÙNG 4 Ô VỈA HÈ (Ô 1-2 BÀN GHẾ | Ô 3-4 TRANG TRÍ)
// ============================================================================

type StreetRowKind = 'patio' | 'sidewalk' | 'road_top' | 'road_bottom' | 'curb_lawn';

function getStreetTileSprite(kind: StreetRowKind, isEven: boolean): HTMLCanvasElement {
  const key = `street_v213:${kind}:${isEven ? '0' : '1'}`;
  const pad = 4;
  return getCachedSprite(key, TILE_W + pad * 2, TILE_H + pad * 2, (ctx) => {
    const cx = HALF_W + pad;
    const topY = pad;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + HALF_W, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H);
    ctx.lineTo(cx - HALF_W, topY + HALF_H);
    ctx.closePath();

    if (kind === 'road_top' || kind === 'road_bottom') {
      ctx.fillStyle = isEven ? '#6B6058' : '#61564E';
      ctx.fill();
      strokeHandDrawn(ctx, 0.85, 'rgba(54, 34, 20, 0.16)');
      if (kind === 'road_top' && isEven) {
        ctx.beginPath();
        ctx.moveTo(cx - 14, topY + HALF_H + 5);
        ctx.lineTo(cx + 10, topY + TILE_H - 4);
        strokeHandDrawn(ctx, 2.8, '#FEF08A');
      }
    } else if (kind === 'patio') {
      const g = ctx.createLinearGradient(cx - HALF_W, topY, cx + HALF_W, topY + TILE_H);
      g.addColorStop(0, isEven ? '#FDF4E3' : '#F6E7CC');
      g.addColorStop(1, isEven ? '#F5E4C6' : '#EBD4B0');
      ctx.fillStyle = g;
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, 'rgba(124, 81, 52, 0.4)');
      ctx.beginPath();
      ctx.moveTo(cx, topY + 5);
      ctx.lineTo(cx + HALF_W - 10, topY + HALF_H);
      ctx.lineTo(cx, topY + TILE_H - 5);
      ctx.lineTo(cx - HALF_W + 10, topY + HALF_H);
      ctx.closePath();
      strokeHandDrawn(ctx, 0.85, 'rgba(180, 128, 72, 0.28)');
      drawGlossHighlight(ctx, cx - 8, topY + HALF_H - 3.5, 7, 2.2, -0.4, 0.34);
    } else if (kind === 'sidewalk') {
      ctx.fillStyle = isEven ? '#EFE1C7' : '#E3D0B1';
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, 'rgba(110, 74, 48, 0.34)');
      drawGlossHighlight(ctx, cx - 7, topY + HALF_H - 3, 6, 2, -0.4, 0.2);
    } else {
      ctx.fillStyle = isEven ? '#99CC6E' : '#8CC260';
      ctx.fill();
      strokeHandDrawn(ctx, 0.9, 'rgba(74, 110, 45, 0.22)');
    }
  });
}

function drawTileOverlayTint(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  fill: string,
  stroke: string
): void {
  ctx.beginPath();
  ctx.moveTo(wx, wy + 6);
  ctx.lineTo(wx + HALF_W, wy + HALF_H + 6);
  ctx.lineTo(wx, wy + TILE_H + 6);
  ctx.lineTo(wx - HALF_W, wy + HALF_H + 6);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, stroke);
}

export function drawFrontStreetAndPerimeter(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem,
  cam: CameraState,
  viewW: number,
  viewH: number,
  buildMode = false,
  seasonId: SeasonId | null = null,
  activeDraftCategory: FurnitureCatalogItem['category'] | null = null,
  overlayOnly = false
): void {
  const door = getDoorSpan(gridSize);
  const lampCols = getFixedSidewalkLampTiles(gridSize);
  const rows: { gy: number; kind: StreetRowKind }[] = overlayOnly
    ? [
        { gy: gridSize, kind: 'patio' },
        { gy: gridSize + 1, kind: 'patio' },
        { gy: gridSize + 2, kind: 'sidewalk' },
        { gy: gridSize + 3, kind: 'sidewalk' },
      ]
    : [
        { gy: gridSize, kind: 'patio' },
        { gy: gridSize + 1, kind: 'patio' },
        { gy: gridSize + 2, kind: 'sidewalk' },
        { gy: gridSize + 3, kind: 'sidewalk' },
        { gy: gridSize + 4, kind: 'road_top' },
        { gy: gridSize + 5, kind: 'road_bottom' },
        { gy: gridSize + 6, kind: 'curb_lawn' },
      ];

  const minGx = overlayOnly ? 0 : -14;
  const maxGx = overlayOnly ? gridSize - 1 : gridSize + KITCHEN_DEPTH + 14;

  for (const row of rows) {
    for (let gx = minGx; gx <= maxGx; gx++) {
      const top = gridToWorld(gx, row.gy);
      if (
        !isWorldPointInViewport(
          top.wx, top.wy + HALF_H, HALF_W + 18, HALF_H + 18, HALF_H + 18,
          cam.x, cam.y, cam.zoom, viewW, viewH
        )
      ) {
        continue;
      }
      const inPlayerCols = gx >= 0 && gx < gridSize;
      const isPlayerDiningTile = row.kind === 'patio' && inPlayerCols;
      const isPlayerDecorTile = row.kind === 'sidewalk' && inPlayerCols;
      if (!overlayOnly) {
        const tileKind = isPlayerDiningTile ? 'patio' : row.kind === 'patio' ? 'sidewalk' : row.kind;
        const isEven = (gx + row.gy) % 2 === 0;
        const v3StreetId =
          tileKind === 'road_top'
            ? isEven ? 'arch_street_road_mark' : 'arch_street_road_plain'
            : tileKind === 'road_bottom'
              ? 'arch_street_road_plain'
              : `arch_street_${tileKind}`;
        if (!drawV3Sprite(ctx, v3StreetId, top.wx, top.wy + HALF_H + 6)) {
          const sprite = getStreetTileSprite(tileKind, isEven);
          ctx.drawImage(sprite, top.wx - HALF_W - 4, top.wy + 6);
        }
      }

      if (buildMode && isPlayerDiningTile) {
        if (isDoorGx(gridSize, gx)) {
          drawTileOverlayTint(ctx, top.wx, top.wy, 'rgba(220, 38, 38, 0.28)', 'rgba(220, 38, 38, 0.72)');
        } else if (
          activeDraftCategory === 'table' ||
          activeDraftCategory === 'chair' ||
          activeDraftCategory === null
        ) {
          drawTileOverlayTint(ctx, top.wx, top.wy, 'rgba(22, 163, 74, 0.17)', 'rgba(21, 128, 61, 0.6)');
        } else {
          drawTileOverlayTint(ctx, top.wx, top.wy, 'rgba(220, 38, 38, 0.08)', 'rgba(185, 28, 28, 0.35)');
        }
      } else if (buildMode && isPlayerDecorTile) {
        const isLocked = isDoorGx(gridSize, gx) || (row.gy === gridSize + 3 && lampCols.includes(gx));
        if (isLocked) {
          drawTileOverlayTint(ctx, top.wx, top.wy, 'rgba(220, 38, 38, 0.28)', 'rgba(220, 38, 38, 0.72)');
        } else if (activeDraftCategory === 'decor') {
          drawTileOverlayTint(ctx, top.wx, top.wy, 'rgba(22, 163, 74, 0.17)', 'rgba(21, 128, 61, 0.6)');
        } else if (activeDraftCategory === null) {
          drawTileOverlayTint(ctx, top.wx, top.wy, 'rgba(14, 165, 233, 0.13)', 'rgba(2, 132, 199, 0.5)');
        } else {
          drawTileOverlayTint(ctx, top.wx, top.wy, 'rgba(220, 38, 38, 0.08)', 'rgba(185, 28, 28, 0.35)');
        }
      }
    }
  }

  if (overlayOnly) return;

  drawSidewalkCurbs3D(ctx, gridSize, minGx, maxGx);
  drawLowPerimeterWallsWithDoorCutout(ctx, gridSize, door, wallItem, seasonId);

  const lampWorldXs = [-2.4, ...lampCols.map((c) => c + 0.5), gridSize + KITCHEN_DEPTH + 1.8];
  for (const lampGx of lampWorldXs) {
    const lp = gridToWorld(lampGx, gridSize + 3.45);
    if (isWorldPointInViewport(lp.wx, lp.wy, 55, 75, 35, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      drawSidewalkLampWithPedestal(ctx, lp.wx, lp.wy + 10);
    }
  }
  drawSeasonalOuterSidewalkDecor(ctx, gridSize, seasonId, cam, viewW, viewH);
}

function drawLowPerimeterWallsWithDoorCutout(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  door: DoorwaySpan,
  wallItem: FurnitureCatalogItem,
  seasonId: SeasonId | null
): void {
  const t = LOW_WALL_THICK;
  const h = LOW_WALL_HEIGHT;
  const mat1 = gridToWorld(door.leftGx + 0.12, gridSize - 0.88);
  const mat2 = gridToWorld(door.rightGx + 0.88, gridSize - 0.88);
  const mat3 = gridToWorld(door.rightGx + 0.88, gridSize - 0.12);
  const mat4 = gridToWorld(door.leftGx + 0.12, gridSize - 0.12);
  const in1 = gridToWorld(door.leftGx + 0.24, gridSize - 0.76);
  const in2 = gridToWorld(door.rightGx + 0.76, gridSize - 0.76);
  const in3 = gridToWorld(door.rightGx + 0.76, gridSize - 0.24);
  const in4 = gridToWorld(door.leftGx + 0.24, gridSize - 0.24);
  const stepL = gridToWorld(door.leftGx + 0.02, gridSize);
  const stepR = gridToWorld(door.rightGx + 0.98, gridSize);
  const stepOutL = gridToWorld(door.leftGx + 0.02, gridSize + 0.36);
  const stepOutR = gridToWorld(door.rightGx + 0.98, gridSize + 0.36);

  ctx.save();
  ctx.fillStyle = '#BE123C';
  ctx.beginPath();
  ctx.moveTo(mat1.wx, mat1.wy);
  ctx.lineTo(mat2.wx, mat2.wy);
  ctx.lineTo(mat3.wx, mat3.wy);
  ctx.lineTo(mat4.wx, mat4.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, '#FDE047');

  ctx.beginPath();
  ctx.moveTo(in1.wx, in1.wy);
  ctx.lineTo(in2.wx, in2.wy);
  ctx.lineTo(in3.wx, in3.wy);
  ctx.lineTo(in4.wx, in4.wy);
  ctx.closePath();
  strokeHandDrawn(ctx, 1.1, 'rgba(253, 224, 71, 0.8)');

  ctx.fillStyle = '#E5B47B';
  ctx.beginPath();
  ctx.moveTo(stepL.wx, stepL.wy - 1);
  ctx.lineTo(stepR.wx, stepR.wy - 1);
  ctx.lineTo(stepOutR.wx, stepOutR.wy - 1);
  ctx.lineTo(stepOutL.wx, stepOutL.wy - 1);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#B87A44';
  ctx.beginPath();
  ctx.moveTo(stepOutL.wx, stepOutL.wy - 1);
  ctx.lineTo(stepOutR.wx, stepOutR.wy - 1);
  ctx.lineTo(stepOutR.wx, stepOutR.wy + 7);
  ctx.lineTo(stepOutL.wx, stepOutL.wy + 7);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Tường thấp mặt tiền trái (nối khít chân trụ góc trái & có đầu bịt vuông sau trụ cửa trái)
  if (door.leftGx > 0.2) {
    drawLowWallStripX(ctx, 0, door.leftGx - 0.04, gridSize, t, h, wallItem, true);
  }
  // Tường chữ L mặt tiền phải + Nhà bếp liền 1 khối chung đỉnh (0 khe hở, 0 đường cắt đen ở ngã ba & góc phải)
  drawSeamlessFrontRightLWall(
    ctx,
    door.rightGx + 1.04,
    gridSize + KITCHEN_DEPTH,
    gridSize,
    0,
    wallItem
  );
  // Trụ khớp ngã ba chữ T nơi vách ngăn Nhà bếp giao tường mặt tiền (đồng độ dày & khớp góc sạch sẽ)
  drawLowWallJointPost(ctx, gridSize - t * 0.5, gridSize, t, h + 1, wallItem);

  const pLeft = gridToWorld(door.leftGx - 0.04, gridSize + t * 0.5);
  const pRight = gridToWorld(door.rightGx + 1.04, gridSize + t * 0.5);
  drawDoorPillar(ctx, pLeft.wx, pLeft.wy + 4);
  drawDoorPillar(ctx, pRight.wx, pRight.wy + 4);
  drawDoorwaySeasonalWreath(ctx, pLeft.wx, pLeft.wy - 10, seasonId);
  drawDoorwaySeasonalWreath(ctx, pRight.wx, pRight.wy - 10, seasonId);
  ctx.restore();
}
