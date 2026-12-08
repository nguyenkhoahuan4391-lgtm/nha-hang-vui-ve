import type { Direction, FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { HALF_H, HALF_W } from './isoMath';

// ============================================================================
// HÌNH KHỐI NỘI THẤT CHÍNH VẼ TAY 2.5D: KHỐI HỘP ISO, BẾP NẤU, QUẦY & BÀN ĂN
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
  drawIsoBox(
    ctx,
    cx,
    cy,
    28,
    14,
    28,
    shadeHex(item.primaryColor, 14),
    item.primaryColor,
    item.secondaryColor
  );

  const fireX = rot === 0 || rot === 3 ? cx + 12 : cx - 12;
  const fireY = cy - 9;
  ctx.fillStyle = '#451A03';
  ctx.beginPath();
  ctx.ellipse(fireX, fireY, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.ellipse(fireX, fireY + 1, 5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(fireX, fireY + 1.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  const topY = cy - 28;
  ctx.fillStyle = '#4A2E1B';
  ctx.beginPath();
  ctx.ellipse(cx, topY, 15, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = item.visualVariant === 'clay_stove' ? '#B45309' : '#57534E';
  ctx.beginPath();
  ctx.ellipse(cx, topY - 5, 13.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.ellipse(cx, topY - 7, 10.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineMid);
  drawGlossHighlight(ctx, cx - 4, topY - 8.5, 4, 1.7, -0.35, 0.85);
}

export function drawCounterBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  drawIsoBox(
    ctx,
    cx,
    cy,
    30,
    15,
    26,
    shadeHex(item.primaryColor, 16),
    item.primaryColor,
    item.secondaryColor
  );

  const topY = cy - 26;
  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.moveTo(cx, topY - 10);
  ctx.lineTo(cx + 21, topY);
  ctx.lineTo(cx, topY + 10);
  ctx.lineTo(cx - 21, topY);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineMid);

  const offset = rot % 2 === 0 ? 5 : -5;
  for (const dx of [-offset, offset]) {
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.ellipse(cx + dx, topY - 2 + dx * 0.25, 8.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.ellipse(cx + dx, topY - 3.5 + dx * 0.25, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, cx + dx - 1.8, topY - 4.5 + dx * 0.25, 2.2, 1, -0.3, 0.82);
  }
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
    { x: pRight.x - 12, y: pRight.y },
    { x: cx, y: pBottom.y - 7 },
    { x: pLeft.x + 12, y: pLeft.y },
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
    ctx.ellipse(cx, cy - h + 3, 29, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - h, 29, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - h, 18, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, cx - 8, cy - h - 4, 6, 2.2, -0.35, 0.55);
    return;
  }

  const inset = 0.16;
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

  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy - h, 12 * Math.max(spanX, spanY), 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineSoft);
  drawGlossHighlight(ctx, cx - 7, cy - h - 3, 6, 2, -0.35, 0.5);
}
