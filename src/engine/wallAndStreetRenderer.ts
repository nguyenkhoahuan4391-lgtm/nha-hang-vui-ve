import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import {
  gridToWorld,
  HALF_H,
  HALF_W,
  isWorldPointInViewport,
  TILE_H,
  TILE_W,
  WALL_HEIGHT,
} from './isoMath';

function getStreetTileSprite(isRoad: boolean, isEven: boolean): HTMLCanvasElement {
  const key = `street:${isRoad ? 'road' : 'walk'}:${isEven ? '0' : '1'}`;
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

    if (isRoad) {
      ctx.fillStyle = isEven ? '#6A584C' : '#635247';
      ctx.fill();
      strokeHandDrawn(ctx, 1, 'rgba(74, 46, 27, 0.25)');
      if (isEven) {
        ctx.beginPath();
        ctx.moveTo(cx - 10, topY + HALF_H - 5);
        ctx.lineTo(cx + 10, topY + HALF_H + 5);
        strokeHandDrawn(ctx, 2.2, ART_PALETTE.asphaltLine);
      }
    } else {
      ctx.fillStyle = isEven ? '#EFE0C4' : '#E5D1AE';
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, 'rgba(92, 58, 33, 0.32)');
    }
  });
}

// ============================================================================
// VẼ 2 BỨC TƯỜNG HẬU, CỬA SỔ NẮNG ẤM, CỬA CHÍNH & VỈA HÈ NGOÀI PHỐ
// ============================================================================

export function drawBackWalls(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem
): void {
  const origin = gridToWorld(0, 0);
  const leftEnd = gridToWorld(0, gridSize);
  const rightEnd = gridToWorld(gridSize, 0);
  const thick = 10;

  ctx.save();
  const leftGrad = ctx.createLinearGradient(0, origin.wy - WALL_HEIGHT, 0, leftEnd.wy);
  leftGrad.addColorStop(0, shadeHex(wallItem.primaryColor, 8));
  leftGrad.addColorStop(1, wallItem.secondaryColor);
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(origin.wx, origin.wy - WALL_HEIGHT);
  ctx.lineTo(leftEnd.wx, leftEnd.wy - WALL_HEIGHT);
  ctx.lineTo(leftEnd.wx, leftEnd.wy);
  ctx.lineTo(origin.wx, origin.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);

  const rightGrad = ctx.createLinearGradient(0, origin.wy - WALL_HEIGHT, 0, rightEnd.wy);
  rightGrad.addColorStop(0, wallItem.primaryColor);
  rightGrad.addColorStop(1, shadeHex(wallItem.secondaryColor, -8));
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(origin.wx, origin.wy - WALL_HEIGHT);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - WALL_HEIGHT);
  ctx.lineTo(rightEnd.wx, rightEnd.wy);
  ctx.lineTo(origin.wx, origin.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);

  // Nẹp đỉnh tường dày 3D
  ctx.fillStyle = wallItem.accentColor;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - WALL_HEIGHT);
  ctx.lineTo(origin.wx, origin.wy - WALL_HEIGHT);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - WALL_HEIGHT);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - WALL_HEIGHT - thick);
  ctx.lineTo(origin.wx, origin.wy - WALL_HEIGHT - thick);
  ctx.lineTo(leftEnd.wx, leftEnd.wy - WALL_HEIGHT - thick);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  // Phào chân tường gỗ
  ctx.strokeStyle = wallItem.accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - 16);
  ctx.lineTo(origin.wx, origin.wy - 16);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - 16);
  ctx.stroke();

  for (let i = 2; i <= gridSize - 2; i += 4) {
    drawWallWindow(ctx, 0, i, true, wallItem.accentColor);
    drawWallWindow(ctx, i, 0, false, wallItem.accentColor);
  }

  const signPos = gridToWorld(Math.max(2, Math.floor(gridSize * 0.45)), 0);
  drawWoodenSignboard(ctx, signPos.wx, signPos.wy - 56);
  ctx.restore();
}

function drawWallWindow(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  isLeftWall: boolean,
  frameColor: string
): void {
  const p1 = gridToWorld(gx, gy);
  const p2 = isLeftWall ? gridToWorld(gx, gy + 1.3) : gridToWorld(gx + 1.3, gy);
  const bottomOffset = 28;
  const topOffset = 66;

  ctx.save();
  const glassGrad = ctx.createLinearGradient(p1.wx, p1.wy - topOffset, p2.wx, p2.wy - bottomOffset);
  glassGrad.addColorStop(0, '#FEF9C3');
  glassGrad.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(p1.wx, p1.wy - topOffset);
  ctx.lineTo(p2.wx, p2.wy - topOffset);
  ctx.lineTo(p2.wx, p2.wy - bottomOffset);
  ctx.lineTo(p1.wx, p1.wy - bottomOffset);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 3, frameColor);
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  const midX = (p1.wx + p2.wx) * 0.5;
  const midY = (p1.wy + p2.wy) * 0.5;
  ctx.beginPath();
  ctx.moveTo(midX, midY - topOffset);
  ctx.lineTo(midX, midY - bottomOffset);
  ctx.moveTo(p1.wx, p1.wy - (topOffset + bottomOffset) * 0.5);
  ctx.lineTo(p2.wx, p2.wy - (topOffset + bottomOffset) * 0.5);
  strokeHandDrawn(ctx, 1.6, frameColor);
  ctx.restore();
}

function drawWoodenSignboard(ctx: CanvasRenderingContext2D, wx: number, wy: number): void {
  ctx.save();
  ctx.translate(wx, wy);
  ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.fillStyle = '#7C3F1D';
  ctx.beginPath();
  ctx.roundRect(-36, -15, 72, 26, 6);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FEF3C7';
  ctx.font = '700 9.5px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VUI VẺ QUÁN ★', 0, 1);
  ctx.restore();
}

export function drawFrontStreetAndSidewalk(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  doorGx: number,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  for (let gy = gridSize; gy <= gridSize + 2; gy++) {
    const isRoad = gy === gridSize + 2;
    for (let gx = -2; gx < gridSize + 2; gx++) {
      const top = gridToWorld(gx, gy);
      if (
        !isWorldPointInViewport(
          top.wx,
          top.wy + HALF_H,
          HALF_W + 16,
          HALF_H + 16,
          HALF_H + 16,
          cam.x,
          cam.y,
          cam.zoom,
          viewW,
          viewH
        )
      ) {
        continue;
      }

      const sprite = getStreetTileSprite(isRoad, (gx + gy) % 2 === 0);
      ctx.drawImage(sprite, top.wx - HALF_W - 4, top.wy + 6);
    }
  }

  const doorInside = gridToWorld(doorGx, gridSize - 1);
  const stepTop = gridToWorld(doorGx, gridSize);

  ctx.save();
  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.moveTo(doorInside.wx, doorInside.wy + 7);
  ctx.lineTo(doorInside.wx + HALF_W * 0.72, doorInside.wy + HALF_H * 0.72 + 7);
  ctx.lineTo(doorInside.wx, doorInside.wy + TILE_H * 0.72 + 7);
  ctx.lineTo(doorInside.wx - HALF_W * 0.72, doorInside.wy + HALF_H * 0.72 + 7);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, '#FDE047');

  ctx.fillStyle = '#C88445';
  ctx.beginPath();
  ctx.moveTo(stepTop.wx - 6, stepTop.wy + 3);
  ctx.lineTo(stepTop.wx + HALF_W - 6, stepTop.wy + HALF_H + 3);
  ctx.lineTo(stepTop.wx + HALF_W - 14, stepTop.wy + HALF_H + 12);
  ctx.lineTo(stepTop.wx - 14, stepTop.wy + 12);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  drawDoorPillar(ctx, stepTop.wx - 8, stepTop.wy + 2);
  drawDoorPillar(ctx, stepTop.wx + HALF_W - 4, stepTop.wy + HALF_H + 2);
  ctx.restore();
}

function drawDoorPillar(ctx: CanvasRenderingContext2D, wx: number, wy: number): void {
  ctx.fillStyle = '#8C4F27';
  ctx.beginPath();
  ctx.roundRect(wx - 5, wy - 28, 10, 28, 3);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(wx, wy - 33, 6.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, wx - 2, wy - 35, 2.2, 1.4, -0.4, 0.85);
}
