import type { Direction, FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';
import { HALF_H, HALF_W } from './isoMath';

// ============================================================================
// HÌNH KHỐI NỘI THẤT V2.0: BẾP LỬA CÓ KIỀNG/CHẢO, TỦ QUẦY MẶT KÍNH & BÀN ĂN
// ============================================================================

export const FURN_ANCHOR_X = 98;
export const FURN_ANCHOR_Y = 128;

export function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  height: number,
  topColor: string,
  leftColor: string,
  rightColor: string
): void {
  ctx.fillStyle = leftColor;
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy - height);
  ctx.lineTo(cx, cy + ry - height);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = rightColor;
  ctx.beginPath();
  ctx.moveTo(cx, cy + ry - height);
  ctx.lineTo(cx + rx, cy - height);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry - height);
  ctx.lineTo(cx + rx, cy - height);
  ctx.lineTo(cx, cy + ry - height);
  ctx.lineTo(cx - rx, cy - height);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);
}

export function drawStoveBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  // Thân lò bếp chắc chắn có cửa lò lửa hồng và núm vặn đồng
  drawIsoBox(
    ctx,
    cx,
    cy,
    28,
    14,
    25,
    '#F5ECE0',
    item.primaryColor,
    item.secondaryColor
  );

  const frontX = rot === 0 || rot === 3 ? cx + 13 : cx - 13;
  const frontY = cy - 8;
  ctx.fillStyle = '#3B1806';
  ctx.beginPath();
  ctx.roundRect(frontX - 7, frontY - 4, 14, 9, 3);
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

  // Ánh than hồng ấm trong cửa lò + 2 núm vặn lửa
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.ellipse(frontX, frontY + 1.5, 5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const kx of [-5, 5]) {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(frontX + kx, frontY - 8, 2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1, ART_PALETTE.outlineDark);
  }

  // Mặt bếp gang đen sẫm + Kiềng bếp 4 chân + Vòng lửa cam
  const topY = cy - 25;
  ctx.fillStyle = '#3B2618';
  ctx.beginPath();
  ctx.ellipse(cx, topY, 17.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Vòng họng lửa cam rực dưới kiềng
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.ellipse(cx, topY - 0.5, 11.5, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.ellipse(cx, topY - 0.5, 7.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4 chân kiềng gang đỡ chảo
  ctx.strokeStyle = '#57534E';
  ctx.lineWidth = 2.2;
  for (const [gx1, gy1, gx2, gy2] of [
    [-14, -1, -7, -2.5],
    [14, -1, 7, -2.5],
    [-2, -7.5, -1, -3.5],
    [2, 6.5, 1, 2.5],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + gx1, topY + gy1);
    ctx.lineTo(cx + gx2, topY + gy2);
    ctx.stroke();
  }

  // Chảo gang / nồi mở miệng đặt trên kiềng kèm cán gỗ rõ nét
  const handleDir = rot === 1 || rot === 2 ? -1 : 1;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + handleDir * 10, topY - 5);
  ctx.lineTo(cx + handleDir * 22, topY - 10);
  ctx.stroke();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = item.visualVariant === 'royal_stove' ? '#B45309' : '#44403C';
  ctx.beginPath();
  ctx.ellipse(cx, topY - 4.5, 13.5, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.ellipse(cx, topY - 5.5, 10.8, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  drawGlossHighlight(ctx, cx - 4.5, topY - 7, 3.8, 1.3, -0.3, 0.45);
}

export function drawCounterBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  // Bệ tủ quầy gỗ ấm bên dưới
  drawIsoBox(
    ctx,
    cx,
    cy,
    30,
    15,
    21,
    '#FFFBEB',
    item.primaryColor,
    item.secondaryColor
  );

  // Ô trang trí mặt trước tủ quầy
  const panelX = rot === 0 || rot === 3 ? cx + 14 : cx - 14;
  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.roundRect(panelX - 7, cy - 15, 14, 9, 2.5);
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineMid);

  const deckY = cy - 21;
  // 2 khay sứ trắng trưng bày thức ăn bên trong lồng kính
  const offset = rot % 2 === 0 ? 7.5 : -7.5;
  for (const dx of [-offset, offset]) {
    const ty = deckY - 1 + dx * 0.22;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(cx + dx, ty, 8.2, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineMid);

    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.ellipse(cx + dx, ty - 0.8, 5.4, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Khung tủ mặt kính trưng bày trong suốt (Vitrine Showcase)
  const glassH = 14;
  ctx.save();
  ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
  ctx.beginPath();
  ctx.moveTo(cx - 25, deckY);
  ctx.lineTo(cx, deckY + 12.5);
  ctx.lineTo(cx + 25, deckY);
  ctx.lineTo(cx + 22, deckY - glassH);
  ctx.lineTo(cx, deckY + 10.5 - glassH);
  ctx.lineTo(cx - 22, deckY - glassH);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, '#7C5134');

  // Nắp kính trên + vệt phản quang chéo sang trọng
  ctx.fillStyle = 'rgba(224, 242, 254, 0.48)';
  ctx.beginPath();
  ctx.moveTo(cx, deckY - 10.5 - glassH);
  ctx.lineTo(cx + 22, deckY - glassH);
  ctx.lineTo(cx, deckY + 10.5 - glassH);
  ctx.lineTo(cx - 22, deckY - glassH);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 11, deckY - 3);
  ctx.lineTo(cx - 6, deckY - 10);
  ctx.moveTo(cx + 8, deckY - 2);
  ctx.lineTo(cx + 13, deckY - 9);
  ctx.stroke();
  ctx.restore();
}

export function drawTableBody(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  spanX: number,
  spanY: number
): void {
  const pTop = { x: FURN_ANCHOR_X, y: FURN_ANCHOR_Y };
  const pRight = { x: FURN_ANCHOR_X + spanX * HALF_W, y: FURN_ANCHOR_Y + spanX * HALF_H };
  const pBottom = {
    x: FURN_ANCHOR_X + (spanX - spanY) * HALF_W,
    y: FURN_ANCHOR_Y + (spanX + spanY) * HALF_H,
  };
  const pLeft = { x: FURN_ANCHOR_X - spanY * HALF_W, y: FURN_ANCHOR_Y + spanY * HALF_H };
  const cx = (pTop.x + pBottom.x) * 0.5;
  const cy = (pTop.y + pBottom.y) * 0.5;
  const h = 21;

  const legs = [
    { x: cx, y: pTop.y + 10 },
    { x: pRight.x - 11, y: pRight.y },
    { x: cx, y: pBottom.y - 7 },
    { x: pLeft.x + 11, y: pLeft.y },
  ];
  for (const leg of legs) {
    ctx.fillStyle = item.secondaryColor;
    ctx.beginPath();
    ctx.roundRect(leg.x - 3, leg.y - h + 3, 6, h - 3, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  }

  if (item.visualVariant === 'round_table') {
    ctx.fillStyle = item.secondaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - h + 3, 30, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - h, 30, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - h, 18.5, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, cx - 8, cy - h - 4, 6, 2.2, -0.35, 0.55);
    return;
  }

  const inset = 0.13;
  const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const tTop = lerp(pTop, { x: cx, y: cy }, inset);
  const tRight = lerp(pRight, { x: cx, y: cy }, inset);
  const tBottom = lerp(pBottom, { x: cx, y: cy }, inset);
  const tLeft = lerp(pLeft, { x: cx, y: cy }, inset);

  ctx.fillStyle = item.secondaryColor;
  ctx.beginPath();
  ctx.moveTo(tLeft.x, tLeft.y - h);
  ctx.lineTo(tBottom.x, tBottom.y - h);
  ctx.lineTo(tRight.x, tRight.y - h);
  ctx.lineTo(tRight.x, tRight.y - h + 5);
  ctx.lineTo(tBottom.x, tBottom.y - h + 5);
  ctx.lineTo(tLeft.x, tLeft.y - h + 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = item.primaryColor;
  ctx.beginPath();
  ctx.moveTo(tTop.x, tTop.y - h);
  ctx.lineTo(tRight.x, tRight.y - h);
  ctx.lineTo(tBottom.x, tBottom.y - h);
  ctx.lineTo(tLeft.x, tLeft.y - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  // Khăn trải bàn nhỏ xinh ở giữa
  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy - h, 13 * Math.max(spanX, spanY), 7, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineSoft);
  drawGlossHighlight(ctx, cx - 7, cy - h - 3, 6, 2, -0.35, 0.5);
}
