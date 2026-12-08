import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from '../artPalette';

// ============================================================================
// HÌNH KHỐI VẼ TAY NHÓM BÁNH TẦNG, ĐÁ BÀO, ĐỒ UỐNG LY CAO & MÂM ĐẠI TIỆC
// ============================================================================

export function drawLayeredCake(ctx: CanvasRenderingContext2D, cx: number, cy: number, spongeCol: string, icingCol: string, dripCol: string): void {
  ctx.fillStyle = spongeCol;
  ctx.beginPath();
  ctx.roundRect(cx - 22, cy - 16, 44, 22, 7);
  ctx.fill();
  strokeHandDrawn(ctx, 2.1, ART_PALETTE.outlineDark);

  ctx.fillStyle = icingCol;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 16, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = dripCol;
  for (const dx of [-13, -3, 7, 15]) {
    ctx.beginPath();
    ctx.roundRect(cx + dx - 2.5, cy - 13, 5, 9 + (dx % 2) * 3, 2.5);
    ctx.fill();
  }
  drawGlossHighlight(ctx, cx - 8, cy - 18, 7, 2.3, -0.3, 0.85);
}

export function drawIceDessert(ctx: CanvasRenderingContext2D, cx: number, cy: number, iceCol: string, scoopCol: string, syrupCol: string): void {
  ctx.fillStyle = iceCol;
  ctx.beginPath();
  ctx.moveTo(cx - 25, cy + 2);
  ctx.quadraticCurveTo(cx, cy - 30, cx + 25, cy + 2);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.1, ART_PALETTE.outlineDark);

  ctx.fillStyle = syrupCol;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 9, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = scoopCol;
  ctx.beginPath();
  ctx.arc(cx, cy - 18, 9.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx - 3, cy - 21, 3.5, 1.8, -0.4, 0.88);
}

export function drawBobaTea(ctx: CanvasRenderingContext2D, cx: number, _cy: number, liquidCol: string, pearlCol: string): void {
  ctx.save();
  ctx.strokeStyle = '#E11D48';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(cx + 3, 46);
  ctx.lineTo(cx + 15, 15);
  ctx.stroke();
  ctx.restore();

  const grad = ctx.createLinearGradient(cx, 38, cx, 98);
  grad.addColorStop(0, shadeHex(liquidCol, 15));
  grad.addColorStop(1, shadeHex(liquidCol, -12));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - 19, 41);
  ctx.lineTo(cx - 14, 96);
  ctx.quadraticCurveTo(cx, 102, cx + 14, 96);
  ctx.lineTo(cx + 19, 41);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pearlCol;
  for (const [px, py] of [[-8, 92], [0, 94], [8, 92], [-4, 86], [5, 86]]) {
    ctx.beginPath();
    ctx.arc(cx + px, py, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.roundRect(cx - 11, 47, 9, 9, 2);
  ctx.roundRect(cx + 2, 50, 8, 8, 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineSoft);
}

export function drawCocktailDrink(ctx: CanvasRenderingContext2D, cx: number, _cy: number, topCol: string, bottomCol: string, garnishCol: string): void {
  ctx.strokeStyle = '#0EA5E9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 2, 46);
  ctx.lineTo(cx - 13, 16);
  ctx.stroke();

  const grad = ctx.createLinearGradient(cx, 38, cx, 98);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, bottomCol);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - 19, 40);
  ctx.lineTo(cx - 14, 96);
  ctx.quadraticCurveTo(cx, 102, cx + 14, 96);
  ctx.lineTo(cx + 19, 40);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = garnishCol;
  ctx.beginPath();
  ctx.arc(cx + 18, 33, 8.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
}

export function drawImperialFeast(ctx: CanvasRenderingContext2D, cx: number, cy: number, mainCol: string, accentCol: string, sauceCol: string): void {
  for (const ang of [0, 1.05, 2.1, 3.14, 4.2, 5.25]) {
    const px = cx + Math.cos(ang) * 24;
    const py = cy + Math.sin(ang) * 9.5;
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.ellipse(px, py, 10.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

    ctx.fillStyle = ang % 2 < 1 ? accentCol : sauceCol;
    ctx.beginPath();
    ctx.ellipse(px, py - 1, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const grad = ctx.createRadialGradient(cx - 4, cy - 12, 3, cx, cy - 6, 20);
  grad.addColorStop(0, '#FEF08A');
  grad.addColorStop(1, mainCol);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 15, Math.PI, 0);
  ctx.ellipse(cx, cy - 4, 15, 7, 0, 0, Math.PI);
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx - 5, cy - 12, 5.5, 2.2, -0.35, 0.9);
}
