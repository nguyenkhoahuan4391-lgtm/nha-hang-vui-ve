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

// ============================================================================
// VẼ TƯỜNG HẬU (BIỂN HIỆU KHÔNG ĐÈ CỬA SỔ), VỈA HÈ & ĐƯỜNG PHỐ LIỀN MẠCH
// ============================================================================

type StreetRowKind = 'sidewalk' | 'road_top' | 'road_bottom' | 'curb_lawn';

function getStreetTileSprite(kind: StreetRowKind, isEven: boolean): HTMLCanvasElement {
  const key = `street_v2:${kind}:${isEven ? '0' : '1'}`;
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
      ctx.fillStyle = isEven ? '#6E6259' : '#665A51';
      ctx.fill();
      strokeHandDrawn(ctx, 0.9, 'rgba(74, 46, 27, 0.18)');
      if (kind === 'road_top' && isEven) {
        ctx.beginPath();
        ctx.moveTo(cx - 13, topY + HALF_H + 5);
        ctx.lineTo(cx + 9, topY + TILE_H - 4);
        strokeHandDrawn(ctx, 2.4, '#FDE68A');
      }
    } else if (kind === 'sidewalk') {
      ctx.fillStyle = isEven ? '#F5E6CB' : '#EAD5B3';
      ctx.fill();
      strokeHandDrawn(ctx, 1.25, 'rgba(124, 81, 52, 0.34)');
      drawGlossHighlight(ctx, cx - 7, topY + HALF_H - 3, 6, 2.2, -0.4, 0.25);
    } else {
      ctx.fillStyle = isEven ? '#99CC6E' : '#8EC264';
      ctx.fill();
      strokeHandDrawn(ctx, 0.9, 'rgba(74, 110, 45, 0.22)');
    }
  });
}

export function drawBackWalls(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem,
  restaurantName = 'VUI VẺ QUÁN'
): void {
  const origin = gridToWorld(0, 0);
  const leftEnd = gridToWorld(0, gridSize);
  const rightEnd = gridToWorld(gridSize, 0);
  const thick = 10;

  ctx.save();
  const leftGrad = ctx.createLinearGradient(0, origin.wy - WALL_HEIGHT, 0, leftEnd.wy);
  leftGrad.addColorStop(0, shadeHex(wallItem.primaryColor, 10));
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
  rightGrad.addColorStop(1, shadeHex(wallItem.secondaryColor, -6));
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(origin.wx, origin.wy - WALL_HEIGHT);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - WALL_HEIGHT);
  ctx.lineTo(rightEnd.wx, rightEnd.wy);
  ctx.lineTo(origin.wx, origin.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);

  // Nẹp đỉnh tường gỗ 3D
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

  // Phào chân tường gỗ ấm
  ctx.strokeStyle = wallItem.accentColor;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - 15);
  ctx.lineTo(origin.wx, origin.wy - 15);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - 15);
  ctx.stroke();

  // Căn giữa biển hiệu trên tường phải và chừa khoảng trống >= 1.55 ô để KHÔNG đè cửa sổ
  const signCenterGx = gridSize * 0.5;
  const winSpan = 1.22;

  if (gridSize === 8) {
    drawWallWindow(ctx, 0, 1.4, true, wallItem.accentColor, winSpan);
    drawWallWindow(ctx, 0, 5.2, true, wallItem.accentColor, winSpan);
    drawWallWindow(ctx, 1.0, 0, false, wallItem.accentColor, winSpan);
    drawWallWindow(ctx, 5.75, 0, false, wallItem.accentColor, winSpan);
  } else {
    for (let pos = 1.4; pos <= gridSize - 2.3; pos += 3.6) {
      drawWallWindow(ctx, 0, pos, true, wallItem.accentColor, winSpan);
      const winCenter = pos + winSpan * 0.5;
      if (Math.abs(winCenter - signCenterGx) >= 1.85) {
        drawWallWindow(ctx, pos, 0, false, wallItem.accentColor, winSpan);
      }
    }
  }

  const signPos = gridToWorld(signCenterGx, 0);
  drawWoodenSignboard(ctx, signPos.wx, signPos.wy - 50, restaurantName);
  ctx.restore();
}

function drawWallWindow(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  isLeftWall: boolean,
  frameColor: string,
  span: number
): void {
  const p1 = gridToWorld(gx, gy);
  const p2 = isLeftWall ? gridToWorld(gx, gy + span) : gridToWorld(gx + span, gy);
  const bottomOffset = 27;
  const topOffset = 65;

  ctx.save();
  const glassGrad = ctx.createLinearGradient(p1.wx, p1.wy - topOffset, p2.wx, p2.wy - bottomOffset);
  glassGrad.addColorStop(0, '#FEF9C3');
  glassGrad.addColorStop(0.55, '#E0F2FE');
  glassGrad.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(p1.wx, p1.wy - topOffset);
  ctx.lineTo(p2.wx, p2.wy - topOffset);
  ctx.lineTo(p2.wx, p2.wy - bottomOffset);
  ctx.lineTo(p1.wx, p1.wy - bottomOffset);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 3.2, frameColor);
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

function drawWoodenSignboard(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  rawTitle: string
): void {
  const clean = rawTitle.trim().toUpperCase().slice(0, 20) || 'VUI VẺ QUÁN';
  const label = `${clean} ★`;

  ctx.save();
  ctx.translate(wx, wy);
  ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.font = '800 8.5px "Segoe UI", sans-serif';
  const halfW = Math.max(44, Math.ceil(ctx.measureText(label).width * 0.5) + 11);
  const ropeX = Math.max(24, halfW - 16);

  // Dây treo bảng gỗ
  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-ropeX, -21);
  ctx.lineTo(-ropeX, -13);
  ctx.moveTo(ropeX, -21);
  ctx.lineTo(ropeX, -13);
  ctx.stroke();

  ctx.fillStyle = '#7C3F1D';
  ctx.beginPath();
  ctx.roundRect(-halfW, -14, halfW * 2, 26, 7);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-(halfW - 4), -11, (halfW - 4) * 2, 20, 5);
  ctx.stroke();

  ctx.fillStyle = '#FEF3C7';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 2);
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
  const rows: { gy: number; kind: StreetRowKind }[] = [
    { gy: gridSize, kind: 'sidewalk' },
    { gy: gridSize + 1, kind: 'sidewalk' },
    { gy: gridSize + 2, kind: 'road_top' },
    { gy: gridSize + 3, kind: 'road_bottom' },
    { gy: gridSize + 4, kind: 'curb_lawn' },
  ];

  // Kéo dài vỉa hè & mặt đường nhựa chạy liền mạch suốt khung hình
  const minGx = -18;
  const maxGx = gridSize + 22;

  for (const row of rows) {
    for (let gx = minGx; gx <= maxGx; gx++) {
      const top = gridToWorld(gx, row.gy);
      if (
        !isWorldPointInViewport(
          top.wx,
          top.wy + HALF_H,
          HALF_W + 18,
          HALF_H + 18,
          HALF_H + 18,
          cam.x,
          cam.y,
          cam.zoom,
          viewW,
          viewH
        )
      ) {
        continue;
      }
      const sprite = getStreetTileSprite(row.kind, (gx + row.gy) % 2 === 0);
      ctx.drawImage(sprite, top.wx - HALF_W - 4, top.wy + 6);
    }
  }

  // Đèn đường cổ điển đặt dọc mép ngoài vỉa hè (sát lòng đường, không chạm sàn quán)
  for (const lampGx of [-2, doorGx - 2.5, doorGx + 3.5, gridSize + 2.5]) {
    const lp = gridToWorld(lampGx, gridSize + 1.55);
    if (isWorldPointInViewport(lp.wx, lp.wy, 50, 70, 30, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      drawSidewalkLamp(ctx, lp.wx, lp.wy + 10);
    }
  }

  // Thảm đỏ & cổng chào trước cửa chính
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

function drawSidewalkLamp(ctx: CanvasRenderingContext2D, wx: number, wy: number): void {
  ctx.save();
  ctx.fillStyle = ART_PALETTE.shadowAmbient;
  ctx.beginPath();
  ctx.ellipse(wx, wy + 2, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.roundRect(wx - 2, wy - 42, 4, 42, 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(wx, wy - 46, 6.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, wx - 2, wy - 48, 2.2, 1.3, -0.35, 0.85);
  ctx.restore();
}
