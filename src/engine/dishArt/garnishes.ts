import type { DishGarnish } from '../../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from '../artPalette';

// ============================================================================
// BỘ VẼ TAY 10 TOPPING TRANG TRÍ & HIỆU ỨNG MÓN CHÁY/THIU BỐC KHÓI XANH
// ============================================================================

export function drawDishGarnishes(
  ctx: CanvasRenderingContext2D,
  garnishes: readonly DishGarnish[],
  cx: number,
  cy: number,
  isSpoiled: boolean
): void {
  if (isSpoiled) {
    drawSpoiledOverlay(ctx, cx, cy);
    return;
  }

  for (const g of garnishes) {
    switch (g) {
      case 'scallions':
        drawScallions(ctx, cx, cy);
        break;
      case 'chili_slices':
        drawChiliSlices(ctx, cx, cy);
        break;
      case 'fried_egg':
        drawFriedEgg(ctx, cx + 6, cy - 4);
        break;
      case 'herbs_lime':
        drawHerbsAndLime(ctx, cx - 10, cy - 5);
        break;
      case 'sesame':
        drawSesameSeeds(ctx, cx, cy - 5);
        break;
      case 'gold_leaf':
        drawGoldLeafSparkles(ctx, cx, cy - 8);
        break;
      case 'cream_swirl':
        drawCreamSwirl(ctx, cx, cy - 18);
        break;
      case 'mint_berry':
        drawMintAndBerry(ctx, cx, cy - 16);
        break;
      case 'lemon_straw':
        drawLemonWheel(ctx, cx - 15, 34);
        break;
      case 'peanuts':
        drawCrushedPeanuts(ctx, cx, cy - 3);
        break;
    }
  }
}

function drawScallions(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#16A34A';
  for (const [dx, dy] of [[-8, -4], [4, -6], [11, -1], [-3, 2], [2, -2]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChiliSlices(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#DC2626';
  for (const [dx, dy] of [[-6, -2], [7, -4], [1, 2]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, 3.6, 1.8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 0.9, ART_PALETTE.outlineDark);
  }
}

function drawFriedEgg(ctx: CanvasRenderingContext2D, ex: number, ey: number): void {
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.ellipse(ex, ey, 11.5, 7, -0.15, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(ex + 1, ey - 1, 4.6, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, '#B45309');
  drawGlossHighlight(ctx, ex - 0.5, ey - 2.5, 1.8, 1.1, -0.3, 0.9);
}

function drawHerbsAndLime(ctx: CanvasRenderingContext2D, hx: number, hy: number): void {
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.ellipse(hx, hy, 5.5, 2.8, -0.5, 0, Math.PI * 2);
  ctx.ellipse(hx + 4, hy + 2, 5, 2.6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
}

function drawSesameSeeds(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#FEF3C7';
  for (const [dx, dy] of [[-7, -3], [-2, -6], [4, -5], [9, -2], [0, -1]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, 1.5, 0.9, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGoldLeafSparkles(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#FDE047';
  for (const [dx, dy, r] of [[0, -10, 5], [-20, -4, 3.5], [22, -6, 4]]) {
    const sx = cx + dx;
    const sy = cy + dy;
    ctx.beginPath();
    ctx.moveTo(sx, sy - r);
    ctx.lineTo(sx + r * 0.35, sy - r * 0.35);
    ctx.lineTo(sx + r, sy);
    ctx.lineTo(sx + r * 0.35, sy + r * 0.35);
    ctx.lineTo(sx, sy + r);
    ctx.lineTo(sx - r * 0.35, sy + r * 0.35);
    ctx.lineTo(sx - r, sy);
    ctx.lineTo(sx - r * 0.35, sy - r * 0.35);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1, '#B45309');
  }
}

function drawCreamSwirl(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx - 2, cy - 2, 2.5, 1.4, -0.4, 0.9);
}

function drawMintAndBerry(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.ellipse(cx - 5, cy, 5, 2.5, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.arc(cx + 2, cy - 1, 4.2, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx + 1, cy - 2.5, 1.4, 0.9, -0.3, 0.88);
}

function drawLemonWheel(ctx: CanvasRenderingContext2D, lx: number, ly: number): void {
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(lx, ly, 7.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
}

function drawCrushedPeanuts(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.fillStyle = '#D97706';
  for (const [dx, dy] of [[-6, -2], [3, -4], [7, 1], [-2, 2]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSpoiledOverlay(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  // Mảng cháy sém đen tro + làn khói xanh lục bốc lên rõ nét
  ctx.fillStyle = 'rgba(41, 37, 36, 0.52)';
  ctx.beginPath();
  ctx.ellipse(cx - 4, cy - 1, 18, 8, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ART_PALETTE.spoiledSmoke;
  ctx.lineWidth = 3.5;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 10);
    ctx.bezierCurveTo(cx + dx - 7, cy - 24, cx + dx + 8, cy - 36, cx + dx - 2, cy - 50);
    ctx.stroke();
  }
}
