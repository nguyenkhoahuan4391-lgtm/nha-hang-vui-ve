import type { Direction, FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { drawIsoBox } from './furnitureCoreShapes';

// ============================================================================
// HÌNH KHỐI GHẾ XOAY 4 HƯỚNG, PHÒNG WC & ĐỒ TRANG TRÍ VẼ TAY 2.5D
// ============================================================================

export function drawChairBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  const seatH = 12;
  for (const [dx, dy] of [
    [-10, 0],
    [10, 0],
    [0, -5],
    [0, 6],
  ]) {
    ctx.fillStyle = item.secondaryColor;
    ctx.beginPath();
    ctx.roundRect(cx + dx - 2, cy + dy - seatH, 4, seatH, 1.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
  }

  const drawBackrest = () => {
    const offsets: Record<Direction, { bx: number; by: number; angle: number }> = {
      0: { bx: -8, by: -4, angle: -0.46 },
      1: { bx: 8, by: -4, angle: 0.46 },
      2: { bx: 8, by: 4, angle: -0.46 },
      3: { bx: -8, by: 4, angle: 0.46 },
    };
    const o = offsets[rot];
    ctx.save();
    ctx.translate(cx + o.bx, cy + o.by - seatH);
    ctx.transform(1, o.angle, 0, 1, 0, 0);
    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.roundRect(-9, -17, 18, 17, 4);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    ctx.restore();
  };

  if (rot === 0 || rot === 1) {
    drawBackrest();
  }

  drawIsoBox(
    ctx,
    cx,
    cy,
    14,
    7.5,
    seatH,
    item.accentColor,
    item.primaryColor,
    item.secondaryColor
  );

  if (rot === 2 || rot === 3) {
    drawBackrest();
  }
}

export function drawWcBooth(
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
    25,
    13,
    54,
    shadeHex(item.primaryColor, 15),
    item.primaryColor,
    item.secondaryColor
  );
  const doorX = rot === 0 || rot === 3 ? cx + 11 : cx - 11;
  ctx.fillStyle = shadeHex(item.secondaryColor, -8);
  ctx.beginPath();
  ctx.roundRect(doorX - 7, cy - 38, 14, 32, 3);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.arc(doorX, cy - 28, 4.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
}

export function drawDecorBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  if (item.visualVariant === 'lantern_stand') {
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 13, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.roundRect(cx - 2.5, cy - 58, 5, 56, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 48, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 48, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, cx - 4, cy - 53, 3, 2, -0.4, 0.8);
    return;
  }

  if (item.visualVariant === 'lucky_cat') {
    drawIsoBox(ctx, cx, cy, 18, 9, 14, '#DC2626', '#B91C1C', '#991B1B');
    const faceDir = rot === 1 || rot === 2 ? -1 : 1;
    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 24, 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

    for (const side of [-8, 8]) {
      ctx.fillStyle = item.primaryColor;
      ctx.beginPath();
      ctx.moveTo(cx + side - 4, cy - 34);
      ctx.lineTo(cx + side, cy - 43);
      ctx.lineTo(cx + side + 4, cy - 34);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    }

    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.arc(cx + faceDir * 2, cy - 21, 5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    return;
  }

  const isSakura = item.visualVariant === 'blossom_tree';
  drawIsoBox(
    ctx,
    cx,
    cy,
    16,
    8.5,
    13,
    item.accentColor,
    shadeHex(item.accentColor, -10),
    shadeHex(item.accentColor, -22)
  );

  ctx.strokeStyle = '#7C4A27';
  ctx.lineWidth = isSakura ? 7 : 5.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 13);
  ctx.quadraticCurveTo(cx - 5, cy - 28, cx + 2, cy - (isSakura ? 46 : 34));
  ctx.stroke();

  const puffs = isSakura
    ? [
        { dx: -13, dy: -46, r: 14 },
        { dx: 13, dy: -45, r: 13 },
        { dx: 0, dy: -56, r: 17 },
      ]
    : [
        { dx: -10, dy: -34, r: 11 },
        { dx: 10, dy: -33, r: 11 },
        { dx: 0, dy: -42, r: 13.5 },
      ];

  for (const p of puffs) {
    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.arc(cx + p.dx, cy + p.dy, p.r, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, cx + p.dx - 4, cy + p.dy - 4, p.r * 0.35, p.r * 0.2, -0.4, 0.45);
  }
}
