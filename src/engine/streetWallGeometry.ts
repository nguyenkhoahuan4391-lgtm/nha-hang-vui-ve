import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, shadeHex, strokeHandDrawn } from './artPalette';
import { gridToWorld } from './isoMath';

// ============================================================================
// HÌNH KHỐI GỜ BÓ VỈA HÈ 3D & BỜ TƯỜNG THẤP MẶT TIỀN ISOMETRIC
// ============================================================================

export function drawSidewalkCurbs3D(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  minGx: number,
  maxGx: number
): void {
  ctx.save();
  const cStart = gridToWorld(minGx, gridSize + 4);
  const cEnd = gridToWorld(maxGx + 1, gridSize + 4);
  ctx.fillStyle = '#C6AE87';
  ctx.beginPath();
  ctx.moveTo(cStart.wx, cStart.wy + 4);
  ctx.lineTo(cEnd.wx, cEnd.wy + 4);
  ctx.lineTo(cEnd.wx, cEnd.wy + 9);
  ctx.lineTo(cStart.wx, cStart.wy + 9);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

  ctx.strokeStyle = '#F7EAD2';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cStart.wx, cStart.wy + 4);
  ctx.lineTo(cEnd.wx, cEnd.wy + 4);
  ctx.stroke();

  for (const [g1, g2] of [
    [minGx, 0],
    [gridSize, maxGx + 1],
  ]) {
    const p1 = gridToWorld(g1, gridSize);
    const p2 = gridToWorld(g2, gridSize);
    ctx.fillStyle = '#D5BE9A';
    ctx.beginPath();
    ctx.moveTo(p1.wx, p1.wy + 2);
    ctx.lineTo(p2.wx, p2.wy + 2);
    ctx.lineTo(p2.wx, p2.wy + 7);
    ctx.lineTo(p1.wx, p1.wy + 7);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineMid);
  }
  // Đường viền đá nổi tinh tế ngăn cách vùng 2 ô bàn ghế (Ô 1-2) với 2 ô trang trí (Ô 3-4)
  const sep1 = gridToWorld(0, gridSize + 2);
  const sep2 = gridToWorld(gridSize, gridSize + 2);
  ctx.strokeStyle = 'rgba(146, 98, 52, 0.55)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(sep1.wx, sep1.wy + 6);
  ctx.lineTo(sep2.wx, sep2.wy + 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sep1.wx, sep1.wy + 4.5);
  ctx.lineTo(sep2.wx, sep2.wy + 4.5);
  ctx.stroke();
  ctx.restore();
}

export function drawLowWallStripX(
  ctx: CanvasRenderingContext2D,
  gx1: number,
  gx2: number,
  gy: number,
  t: number,
  h: number,
  wallItem: FurnitureCatalogItem
): void {
  const in1 = gridToWorld(gx1, gy);
  const in2 = gridToWorld(gx2, gy);
  const out1 = gridToWorld(gx1, gy + t);
  const out2 = gridToWorld(gx2, gy + t);

  ctx.fillStyle = wallItem.primaryColor;
  ctx.beginPath();
  ctx.moveTo(out1.wx, out1.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(out2.wx, out2.wy + 5);
  ctx.lineTo(out1.wx, out1.wy + 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -14);
  ctx.beginPath();
  ctx.moveTo(out2.wx, out2.wy - h);
  ctx.lineTo(in2.wx, in2.wy - h);
  ctx.lineTo(in2.wx, in2.wy + 2);
  ctx.lineTo(out2.wx, out2.wy + 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 22);
  ctx.beginPath();
  ctx.moveTo(in1.wx, in1.wy - h);
  ctx.lineTo(in2.wx, in2.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
}

export function drawLowWallStripY(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy1: number,
  gy2: number,
  t: number,
  h: number,
  wallItem: FurnitureCatalogItem
): void {
  const in1 = gridToWorld(gx, gy1);
  const in2 = gridToWorld(gx, gy2);
  const out1 = gridToWorld(gx + t, gy1);
  const out2 = gridToWorld(gx + t, gy2);

  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -10);
  ctx.beginPath();
  ctx.moveTo(out2.wx, out2.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.lineTo(out1.wx, out1.wy + 5);
  ctx.lineTo(out2.wx, out2.wy + 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 18);
  ctx.beginPath();
  ctx.moveTo(in1.wx, in1.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(in2.wx, in2.wy - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
}
