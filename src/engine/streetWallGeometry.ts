import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, shadeHex, strokeHandDrawn } from './artPalette';
import { gridToWorld } from './isoMath';

// ============================================================================
// HÌNH KHỐI GỜ BÓ VỈA HÈ 3D & HỆ TƯỜNG THẤP MẶT TIỀN ĐỒNG NHẤT KHỚP GÓC V2.2.3
// Thống nhất 1 độ dày (LOW_WALL_THICK) & 1 độ cao (LOW_WALL_HEIGHT) cho toàn quán
// ============================================================================

export const LOW_WALL_THICK = 0.22;
export const LOW_WALL_HEIGHT = 12;
const LOW_WALL_BASE_DROP = 6;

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
  wallItem: FurnitureCatalogItem,
  capRight = true
): void {
  const in1 = gridToWorld(gx1, gy);
  const in2 = gridToWorld(gx2, gy);
  const out1 = gridToWorld(gx1, gy + t);
  const out2 = gridToWorld(gx2, gy + t);

  ctx.fillStyle = wallItem.primaryColor;
  ctx.beginPath();
  ctx.moveTo(out1.wx, out1.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(out2.wx, out2.wy + LOW_WALL_BASE_DROP);
  ctx.lineTo(out1.wx, out1.wy + LOW_WALL_BASE_DROP);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  if (capRight) {
    ctx.fillStyle = shadeHex(wallItem.secondaryColor, -14);
    ctx.beginPath();
    ctx.moveTo(out2.wx, out2.wy - h);
    ctx.lineTo(in2.wx, in2.wy - h);
    ctx.lineTo(in2.wx, in2.wy + LOW_WALL_BASE_DROP - 2);
    ctx.lineTo(out2.wx, out2.wy + LOW_WALL_BASE_DROP);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  }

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
  wallItem: FurnitureCatalogItem,
  capBottom = true
): void {
  const in1 = gridToWorld(gx, gy1);
  const in2 = gridToWorld(gx, gy2);
  const out1 = gridToWorld(gx + t, gy1);
  const out2 = gridToWorld(gx + t, gy2);

  // Mặt ngoài hông phải của tường chạy dọc trục Y
  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -10);
  ctx.beginPath();
  ctx.moveTo(out2.wx, out2.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.lineTo(out1.wx, out1.wy + LOW_WALL_BASE_DROP);
  ctx.lineTo(out2.wx, out2.wy + LOW_WALL_BASE_DROP);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Mặt cắt đầu mút phía trước (tại cửa thông 2 ô hoặc đầu tường mở)
  if (capBottom) {
    ctx.fillStyle = shadeHex(wallItem.primaryColor, -6);
    ctx.beginPath();
    ctx.moveTo(in2.wx, in2.wy - h);
    ctx.lineTo(out2.wx, out2.wy - h);
    ctx.lineTo(out2.wx, out2.wy + LOW_WALL_BASE_DROP);
    ctx.lineTo(in2.wx, in2.wy + LOW_WALL_BASE_DROP - 2);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  }

  ctx.fillStyle = shadeHex(wallItem.accentColor, 22);
  ctx.beginPath();
  ctx.moveTo(in1.wx, in1.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(in2.wx, in2.wy - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
}

// Khối góc L / chữ T dùng chung đỉnh (Shared-Vertex Isometric Corner Miter — 0 đường cắt đen, 0 hở khe)
export function drawSeamlessFrontRightLWall(
  ctx: CanvasRenderingContext2D,
  frontStartGx: number,
  cornerGx: number,
  frontGy: number,
  rightStartGy: number,
  wallItem: FurnitureCatalogItem
): void {
  const t = LOW_WALL_THICK;
  const h = LOW_WALL_HEIGHT;
  const drop = LOW_WALL_BASE_DROP;

  const xIn1 = gridToWorld(frontStartGx, frontGy);
  const xIn2 = gridToWorld(cornerGx, frontGy);
  const xOut1 = gridToWorld(frontStartGx, frontGy + t);
  const cornerOut = gridToWorld(cornerGx + t, frontGy + t);
  const yIn1 = gridToWorld(cornerGx, rightStartGy);
  const yOut1 = gridToWorld(cornerGx + t, rightStartGy);

  // 1. Mặt đứng mặt tiền chạy liền 1 khối tới đúng đỉnh góc ngoài cornerOut
  ctx.fillStyle = wallItem.primaryColor;
  ctx.beginPath();
  ctx.moveTo(xOut1.wx, xOut1.wy - h);
  ctx.lineTo(cornerOut.wx, cornerOut.wy - h);
  ctx.lineTo(cornerOut.wx, cornerOut.wy + drop);
  ctx.lineTo(xOut1.wx, xOut1.wy + drop);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // 2. Mặt đứng hông phải Nhà bếp nối chung đỉnh cornerOut (0 khe hở, 0 đè đường đen)
  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -10);
  ctx.beginPath();
  ctx.moveTo(cornerOut.wx, cornerOut.wy - h);
  ctx.lineTo(yOut1.wx, yOut1.wy - h);
  ctx.lineTo(yOut1.wx, yOut1.wy + drop);
  ctx.lineTo(cornerOut.wx, cornerOut.wy + drop);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // 3. Mặt đỉnh chữ L nguyên khối (1 đa giác duy nhất ôm trọn cả 2 cạnh)
  ctx.fillStyle = shadeHex(wallItem.accentColor, 22);
  ctx.beginPath();
  ctx.moveTo(xIn1.wx, xIn1.wy - h);
  ctx.lineTo(xIn2.wx, xIn2.wy - h);
  ctx.lineTo(yIn1.wx, yIn1.wy - h);
  ctx.lineTo(yOut1.wx, yOut1.wy - h);
  ctx.lineTo(cornerOut.wx, cornerOut.wy - h);
  ctx.lineTo(xOut1.wx, xOut1.wy - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
}

// Trụ góc nhỏ gọn (T-junction / cột cửa thông) khớp chính xác chiều cao & độ dày tường thấp
export function drawLowWallJointPost(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  t: number,
  h: number,
  wallItem: FurnitureCatalogItem
): void {
  const pTop = gridToWorld(gx, gy);
  const pRight = gridToWorld(gx + t, gy);
  const pBot = gridToWorld(gx + t, gy + t);
  const pLeft = gridToWorld(gx, gy + t);
  const drop = LOW_WALL_BASE_DROP;

  ctx.fillStyle = shadeHex(wallItem.primaryColor, -4);
  ctx.beginPath();
  ctx.moveTo(pLeft.wx, pLeft.wy - h);
  ctx.lineTo(pBot.wx, pBot.wy - h);
  ctx.lineTo(pBot.wx, pBot.wy + drop);
  ctx.lineTo(pLeft.wx, pLeft.wy + drop);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -14);
  ctx.beginPath();
  ctx.moveTo(pBot.wx, pBot.wy - h);
  ctx.lineTo(pRight.wx, pRight.wy - h);
  ctx.lineTo(pRight.wx, pRight.wy + drop);
  ctx.lineTo(pBot.wx, pBot.wy + drop);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 26);
  ctx.beginPath();
  ctx.moveTo(pTop.wx, pTop.wy - h);
  ctx.lineTo(pRight.wx, pRight.wy - h);
  ctx.lineTo(pBot.wx, pBot.wy - h);
  ctx.lineTo(pLeft.wx, pLeft.wy - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
}
