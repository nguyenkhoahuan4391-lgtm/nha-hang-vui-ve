import type { FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';

// ============================================================================
// ĐỒ HỌA VẼ TAY 12 VẬT PHẨM LỄ HỘI KHÁC (TẾT, NĂM MỚI, VALENTINE, 30/4, TRUNG THU, HALLOWEEN)
// ============================================================================

export function drawFivePointStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = -Math.PI * 0.5 + (i * Math.PI) / 5;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function drawOtherSeasonalDecorSprite(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem
): void {
  const id = item.id;

  // Đế trang trí chung ấm áp cho 12 món lễ hội còn lại
  ctx.fillStyle = shadeHex(item.secondaryColor, -6);
  ctx.beginPath();
  ctx.ellipse(0, 5, 18.5, 9.2, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  if (id === 'sdec_hal_pumpkin') {
    for (const [ox, oy, r] of [[-8.5, -3, 9.8], [8.5, -3, 9.8], [0, -12, 12.2]]) {
      const pg = ctx.createRadialGradient(ox - 3, oy - 4, 2, ox, oy, r);
      pg.addColorStop(0, '#FB923C');
      pg.addColorStop(1, '#C2410C');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(ox, oy, r, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    }
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.roundRect(-2, -24.5, 4, 5, 1.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(-5.5, -13);
    ctx.lineTo(-2.2, -16);
    ctx.lineTo(-1.2, -12.5);
    ctx.closePath();
    ctx.moveTo(5.5, -13);
    ctx.lineTo(2.2, -16);
    ctx.lineTo(1.2, -12.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -9, 4.5, 0.15, Math.PI - 0.15);
    ctx.fill();
  } else if (id === 'sdec_304_flag') {
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 4);
    ctx.lineTo(-7, -47);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-7, -48.5, 3, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-5.5, -46, 26, 17, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FACC15';
    drawFivePointStarPath(ctx, 7.5, -37.5, 5.2, 2.1);
    ctx.fill();
  } else if (id === 'sdec_val_arch') {
    ctx.strokeStyle = '#DB2777';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.arc(0, -11, 17.5, Math.PI, 0);
    ctx.stroke();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    for (const [rx, ry] of [[-15, -16], [15, -16], [-10, -25], [10, -25], [0, -29]]) {
      ctx.fillStyle = rx === 0 ? '#F43F5E' : '#F472B6';
      ctx.beginPath();
      ctx.arc(rx, ry, rx === 0 ? 5.8 : 4, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
    }
  } else if (id === 'sdec_tet_blossom') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-10, -9, 20, 13, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, '#FACC15');
    ctx.strokeStyle = '#6B3D1D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(0, -24);
    ctx.moveTo(0, -18);
    ctx.lineTo(-10, -29);
    ctx.moveTo(0, -20);
    ctx.lineTo(10, -30);
    ctx.stroke();
    for (const [bx, by, col] of [
      [-10, -30, '#FACC15'], [10, -30, '#F472B6'], [0, -36, '#FACC15'],
      [-5, -24, '#F472B6'], [6, -24, '#FACC15'], [0, -29, '#FDE047'],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
    }
  } else if (id === 'sdec_ny_clock') {
    ctx.fillStyle = '#1E3A8A';
    ctx.beginPath();
    ctx.roundRect(-10, -40, 20, 44, 5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, '#FACC15');
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(0, -28, 8.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(0, -34);
    ctx.moveTo(0, -28);
    ctx.lineTo(4.5, -28);
    ctx.stroke();
  } else if (id === 'sdec_ma_lantern' || id === 'sdec_ma_moon') {
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -28);
    ctx.stroke();
    ctx.fillStyle = id === 'sdec_ma_lantern' ? '#F59E0B' : '#FACC15';
    if (id === 'sdec_ma_lantern') {
      drawFivePointStarPath(ctx, 0, -34, 14, 6.2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, '#DC2626');
    } else {
      ctx.beginPath();
      ctx.arc(0, -32, 13.5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    }
    drawGlossHighlight(ctx, -4, -36, 4.5, 2.2, -0.3, 0.55);
  } else {
    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.roundRect(-10.5, -34, 21, 37, 8);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.arc(0, -25, 8.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, -3, -28, 3.8, 1.8, -0.3, 0.6);
  }
}
