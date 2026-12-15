import type { Direction, FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { drawIsoBox } from './furnitureCoreShapes';
import { drawSeasonalDecorSprite } from './gachaBoothRenderer';

// ============================================================================
// HÌNH KHỐI GHẾ XOAY 4 HƯỚNG, PHÒNG WC MÁI GỖ & ĐỒ TRANG TRÍ VẼ TAY V2.0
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
    ctx.roundRect(-9.5, -17, 19, 17, 4.5);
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
    14.5,
    7.8,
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
    22,
    11.5,
    44,
    shadeHex(item.primaryColor, 18),
    item.primaryColor,
    item.secondaryColor
  );

  // Mái vòm gỗ nhỏ xinh kèm biển WC rõ ràng
  ctx.fillStyle = shadeHex(item.secondaryColor, -14);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 45, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  const doorX = rot === 0 || rot === 3 ? cx + 10 : cx - 10;
  ctx.fillStyle = '#FFF8EC';
  ctx.beginPath();
  ctx.roundRect(doorX - 6.5, cy - 33, 13, 27, 3);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.roundRect(doorX - 5, cy - 29, 10, 8, 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 6.5px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WC', doorX, cy - 23);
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
    ctx.roundRect(cx - 2.5, cy - 56, 5, 54, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 46, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 46, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, cx - 4, cy - 51, 3, 2, -0.4, 0.8);
    return;
  }

  if (item.visualVariant === 'lucky_cat') {
    // Đệm gấm đỏ + Mèo Thần Tài Maneki-neko có mặt cười, tai hồng & chuông vàng rõ nét
    drawIsoBox(ctx, cx, cy, 16, 8.5, 10, '#EF4444', '#DC2626', '#B91C1C');
    const faceDir = rot === 1 || rot === 2 ? -1 : 1;

    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 20, 11.5, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

    for (const side of [-7.5, 7.5]) {
      ctx.fillStyle = item.primaryColor;
      ctx.beginPath();
      ctx.moveTo(cx + side - 3.5, cy - 29);
      ctx.lineTo(cx + side, cy - 38);
      ctx.lineTo(cx + side + 3.5, cy - 29);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.moveTo(cx + side - 1.8, cy - 30);
      ctx.lineTo(cx + side, cy - 35);
      ctx.lineTo(cx + side + 1.8, cy - 30);
      ctx.closePath();
      ctx.fill();
    }

    // Tay vẫy khách + Vòng cổ đỏ chuông vàng + Mắt cười ^_^
    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.ellipse(cx - faceDir * 11, cy - 24, 3.5, 6, -0.3 * faceDir, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy - 17, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx + faceDir * 1.5, cy - 15, 3.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);

    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx - 3.5 + faceDir, cy - 23, 2, Math.PI, 0);
    ctx.moveTo(cx + 1.5 + faceDir, cy - 23);
    ctx.arc(cx + 3.5 + faceDir, cy - 23, 2, Math.PI, 0);
    ctx.stroke();
    return;
  }

  if (item.visualVariant === 'seasonal_decor') {
    ctx.save();
    ctx.translate(cx, cy);
    drawSeasonalDecorSprite(ctx, item);
    ctx.restore();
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
