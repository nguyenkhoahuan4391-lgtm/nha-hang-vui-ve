import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, shadeHex, strokeHandDrawn } from './artPalette';
import { gridToWorld, WALL_HEIGHT } from './isoMath';
import { drawSeasonalWallDecor } from './seasonalAtmosphereRenderer';
import { drawExtrudedSignboard3D, drawRecessedWindow3D } from './wallFixturesRenderer';

// ============================================================================
// TƯỜNG HẬU 2.5D CÓ ĐỘ DÀY KHỐI THẬT (TOP CAP, CỘT TRỤ GÓC, LEN CHÂN TƯỜNG & AO)
// ============================================================================

const WALL_THICK_TILES = 0.34;

export function drawVolumetricBackWalls(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem,
  restaurantName = 'VUI VẺ QUÁN',
  seasonId: SeasonId | null = null,
  timeSec = 0
): void {
  const wt = WALL_THICK_TILES;
  const H = WALL_HEIGHT;

  const inApex = gridToWorld(0, 0);
  const inLeftEnd = gridToWorld(0, gridSize);
  const outLeftApex = gridToWorld(-wt, 0);
  const outLeftEnd = gridToWorld(-wt, gridSize);

  const inRightEnd = gridToWorld(gridSize, 0);
  const outRightApex = gridToWorld(0, -wt);
  const outRightEnd = gridToWorld(gridSize, -wt);

  const capTopCol = shadeHex(wallItem.accentColor, 24);
  const capSideDark = shadeHex(wallItem.secondaryColor, -16);
  const capSideMid = shadeHex(wallItem.primaryColor, -10);

  ctx.save();

  const leftGrad = ctx.createLinearGradient(0, inApex.wy - H, 0, inLeftEnd.wy);
  leftGrad.addColorStop(0, shadeHex(wallItem.primaryColor, 12));
  leftGrad.addColorStop(1, wallItem.secondaryColor);
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy);
  ctx.lineTo(inApex.wx, inApex.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  const rightGrad = ctx.createLinearGradient(0, inApex.wy - H, 0, inRightEnd.wy);
  rightGrad.addColorStop(0, wallItem.primaryColor);
  rightGrad.addColorStop(1, shadeHex(wallItem.secondaryColor, -8));
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inRightEnd.wx, inRightEnd.wy - H);
  ctx.lineTo(inRightEnd.wx, inRightEnd.wy);
  ctx.lineTo(inApex.wx, inApex.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = capSideMid;
  ctx.beginPath();
  ctx.moveTo(outLeftEnd.wx, outLeftEnd.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy);
  ctx.lineTo(outLeftEnd.wx, outLeftEnd.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = capSideDark;
  ctx.beginPath();
  ctx.moveTo(inRightEnd.wx, inRightEnd.wy - H);
  ctx.lineTo(outRightEnd.wx, outRightEnd.wy - H);
  ctx.lineTo(outRightEnd.wx, outRightEnd.wy);
  ctx.lineTo(inRightEnd.wx, inRightEnd.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = capTopCol;
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy - H);
  ctx.lineTo(outLeftEnd.wx, outLeftEnd.wy - H);
  ctx.lineTo(outLeftApex.wx, outLeftApex.wy - H);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(capTopCol, -5);
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inRightEnd.wx, inRightEnd.wy - H);
  ctx.lineTo(outRightEnd.wx, outRightEnd.wy - H);
  ctx.lineTo(outRightApex.wx, outRightApex.wy - H);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  drawVolumetricBaseboard(ctx, inLeftEnd, inApex, inRightEnd, wallItem);

  const signCenterGx = gridSize * 0.5;
  const winSpan = 1.24;
  if (gridSize === 8) {
    drawRecessedWindow3D(ctx, 0, 1.4, true, wallItem, winSpan);
    drawRecessedWindow3D(ctx, 0, 5.15, true, wallItem, winSpan);
    drawRecessedWindow3D(ctx, 1.0, 0, false, wallItem, winSpan);
    drawRecessedWindow3D(ctx, 5.75, 0, false, wallItem, winSpan);
  } else {
    for (let pos = 1.4; pos <= gridSize - 2.3; pos += 3.6) {
      drawRecessedWindow3D(ctx, 0, pos, true, wallItem, winSpan);
      if (Math.abs(pos + winSpan * 0.5 - signCenterGx) >= 1.95) {
        drawRecessedWindow3D(ctx, pos, 0, false, wallItem, winSpan);
      }
    }
  }

  const signPos = gridToWorld(signCenterGx, 0);
  drawExtrudedSignboard3D(ctx, signPos.wx, signPos.wy - 50, restaurantName);

  drawCornerPillar3D(ctx, -wt, -wt, wt, H + 5, wallItem);
  drawCornerPillar3D(ctx, -wt, gridSize - wt, wt, H + 4, wallItem);
  drawCornerPillar3D(ctx, gridSize - wt, -wt, wt, H + 4, wallItem);

  drawSeasonalWallDecor(ctx, gridSize, seasonId, timeSec);

  ctx.restore();
}

export function drawWallAmbientOcclusion(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize
): void {
  const apex = gridToWorld(0, 0);
  const leftEnd = gridToWorld(0, gridSize);
  const rightEnd = gridToWorld(gridSize, 0);
  const aoInApex = gridToWorld(0.38, 0.38);
  const aoLeft = gridToWorld(0.38, gridSize);
  const aoRight = gridToWorld(gridSize, 0.38);

  ctx.save();
  const gLeft = ctx.createLinearGradient(apex.wx, apex.wy, aoInApex.wx, aoInApex.wy);
  gLeft.addColorStop(0, 'rgba(58, 33, 16, 0.28)');
  gLeft.addColorStop(1, 'rgba(58, 33, 16, 0)');
  ctx.fillStyle = gLeft;
  ctx.beginPath();
  ctx.moveTo(apex.wx, apex.wy);
  ctx.lineTo(leftEnd.wx, leftEnd.wy);
  ctx.lineTo(aoLeft.wx, aoLeft.wy);
  ctx.lineTo(aoInApex.wx, aoInApex.wy);
  ctx.closePath();
  ctx.fill();

  const gRight = ctx.createLinearGradient(apex.wx, apex.wy, aoInApex.wx, aoInApex.wy);
  gRight.addColorStop(0, 'rgba(58, 33, 16, 0.25)');
  gRight.addColorStop(1, 'rgba(58, 33, 16, 0)');
  ctx.fillStyle = gRight;
  ctx.beginPath();
  ctx.moveTo(apex.wx, apex.wy);
  ctx.lineTo(rightEnd.wx, rightEnd.wy);
  ctx.lineTo(aoRight.wx, aoRight.wy);
  ctx.lineTo(aoInApex.wx, aoInApex.wy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVolumetricBaseboard(
  ctx: CanvasRenderingContext2D,
  leftEnd: { wx: number; wy: number },
  apex: { wx: number; wy: number },
  rightEnd: { wx: number; wy: number },
  wallItem: FurnitureCatalogItem
): void {
  const bh = 13;
  ctx.fillStyle = wallItem.accentColor;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - bh);
  ctx.lineTo(apex.wx, apex.wy - bh);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - bh);
  ctx.lineTo(rightEnd.wx, rightEnd.wy);
  ctx.lineTo(apex.wx, apex.wy);
  ctx.lineTo(leftEnd.wx, leftEnd.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.strokeStyle = shadeHex(wallItem.accentColor, 26);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - bh);
  ctx.lineTo(apex.wx, apex.wy - bh);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - bh);
  ctx.stroke();
}

function drawCornerPillar3D(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  span: number,
  height: number,
  wallItem: FurnitureCatalogItem
): void {
  const pTop = gridToWorld(gx, gy);
  const pRight = gridToWorld(gx + span, gy);
  const pBot = gridToWorld(gx + span, gy + span);
  const pLeft = gridToWorld(gx, gy + span);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 6);
  ctx.beginPath();
  ctx.moveTo(pLeft.wx, pLeft.wy - height);
  ctx.lineTo(pBot.wx, pBot.wy - height);
  ctx.lineTo(pBot.wx, pBot.wy);
  ctx.lineTo(pLeft.wx, pLeft.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, -14);
  ctx.beginPath();
  ctx.moveTo(pBot.wx, pBot.wy - height);
  ctx.lineTo(pRight.wx, pRight.wy - height);
  ctx.lineTo(pRight.wx, pRight.wy);
  ctx.lineTo(pBot.wx, pBot.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 28);
  ctx.beginPath();
  ctx.moveTo(pTop.wx, pTop.wy - height);
  ctx.lineTo(pRight.wx, pRight.wy - height);
  ctx.lineTo(pBot.wx, pBot.wy - height);
  ctx.lineTo(pLeft.wx, pLeft.wy - height);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
}
