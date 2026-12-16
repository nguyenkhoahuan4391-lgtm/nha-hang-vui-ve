import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from '../artPalette';

// ============================================================================
// MỸ THUẬT VẼ TAY ĐỘC LẬP CHO 11 MÓN ENDGAME ĐẦU (exp_01 -> exp_11)
// ============================================================================

const OL = ART_PALETTE.outlineDark;

function drawFishBody(ctx: CanvasRenderingContext2D, cx: number, cy: number, col1: string, col2: string): void {
  const g = ctx.createLinearGradient(cx - 28, cy - 10, cx + 28, cy + 12);
  g.addColorStop(0, col1);
  g.addColorStop(1, col2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy);
  ctx.quadraticCurveTo(cx - 4, cy - 18, cx + 20, cy - 2);
  ctx.lineTo(cx + 30, cy - 10);
  ctx.lineTo(cx + 27, cy + 2);
  ctx.lineTo(cx + 30, cy + 11);
  ctx.lineTo(cx + 18, cy + 4);
  ctx.quadraticCurveTo(cx - 4, cy + 16, cx - 28, cy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, OL);
}

export function drawEndgameDishArtA(
  ctx: CanvasRenderingContext2D,
  recipeId: string,
  cx: number,
  cy: number
): boolean {
  switch (recipeId) {
    case 'exp_01': {
      drawFishBody(ctx, cx, cy, '#F97316', '#B91C1C');
      ctx.strokeStyle = '#7C2D12';
      ctx.lineWidth = 1.6;
      for (const x of [-12, -2, 8]) {
        ctx.beginPath();
        ctx.moveTo(cx + x, cy - 7);
        ctx.lineTo(cx + x - 3, cy + 6);
        ctx.stroke();
      }
      for (const [dx, dy, c] of [[-16, -2, '#22C55E'], [0, -6, '#EF4444'], [10, 3, '#22C55E'], [-6, 5, '#FACC15']] as const) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1, OL);
      }
      return true;
    }
    case 'exp_02': {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy] of [[-11, -3], [11, 2]]) {
        ctx.fillStyle = '#DDD6FE';
        ctx.beginPath();
        ctx.roundRect(cx + dx - 6, cy + dy - 5, 12, 10, 3);
        ctx.fill();
        strokeHandDrawn(ctx, 1.4, OL);
      }
      ctx.fillStyle = '#9A3412';
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy - 4, 13, 8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.7, OL);
      drawGlossHighlight(ctx, cx, cy - 6, 5, 2, -0.3, 0.45);
      return true;
    }
    case 'exp_03': {
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(cx - 14 + i * 9, cy + 2);
        ctx.rotate(-0.35 + i * 0.22);
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.roundRect(-5, -15, 10, 26, 4);
        ctx.fill();
        strokeHandDrawn(ctx, 1.6, OL);
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(-2.5, 9, 5, 4);
        drawGlossHighlight(ctx, -1, -7, 2.5, 6, 0, 0.4);
        ctx.restore();
      }
      return true;
    }
    case 'exp_04': {
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2 - 0.5;
        ctx.fillStyle = a % 2 === 0 ? '#15803D' : '#16A34A';
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 10, 14, 9, ang, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.5, OL);
      }
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 1, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, OL);
      for (const [dx, dy, c] of [[-5, -2, '#FB923C'], [5, -1, '#FDE047'], [0, 3, '#EA580C']] as const) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1, OL);
      }
      return true;
    }
    case 'exp_05': {
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, 25, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 1, 19, 12, -0.1, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, OL);
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.ellipse(cx + 12, cy + 5, 8, 5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, OL);
      drawGlossHighlight(ctx, cx - 5, cy - 5, 8, 3, -0.2, 0.52);
      return true;
    }
    case 'exp_06': {
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy] of [[-14, -4], [-2, -6], [10, -3], [-10, 5], [3, 4], [13, 5]]) {
        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.roundRect(cx + dx - 5, cy + dy - 4, 10, 8, 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.3, OL);
      }
      ctx.fillStyle = '#FACC15';
      for (const [dx, dy] of [[-6, 0], [7, -1], [0, 8]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'exp_07': {
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 24, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const dx of [-10, 9]) {
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy - 2, 11, 8, dx < 0 ? -0.2 : 0.2, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.6, OL);
      }
      for (const dx of [-14, 14]) {
        ctx.fillStyle = '#78350F';
        ctx.beginPath();
        ctx.arc(cx + dx, cy + 6, 6.5, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.3, OL);
        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx + dx - 3, cy + 6);
        ctx.lineTo(cx + dx + 3, cy + 6);
        ctx.moveTo(cx + dx, cy + 3);
        ctx.lineTo(cx + dx, cy + 9);
        ctx.stroke();
      }
      return true;
    }
    case 'exp_08': {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, OL);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 17, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, '#B45309');
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.5;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy + i * 2.4);
        ctx.quadraticCurveTo(cx, cy + i * 2.4 - 3, cx + 10, cy + i * 2.4);
        ctx.stroke();
      }
      return true;
    }
    case 'exp_09': {
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.roundRect(cx - 21, cy - 8, 38, 17, 6);
      ctx.fill();
      strokeHandDrawn(ctx, 1.7, OL);
      const topG = ctx.createLinearGradient(cx - 20, cy - 9, cx + 16, cy - 1);
      topG.addColorStop(0, '#F59E0B');
      topG.addColorStop(1, '#92400E');
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.roundRect(cx - 20, cy - 9, 36, 9, 5);
      ctx.fill();
      strokeHandDrawn(ctx, 1.4, OL);
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(cx + 18, cy + 5, 5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, OL);
      return true;
    }
    case 'exp_10': {
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy + 3 + i * 2.5, 16, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
      for (const [dx, dy] of [[-11, -4], [0, -6], [11, -3]]) {
        ctx.fillStyle = '#FFF7ED';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 6.5, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.4, OL);
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy - 1, 4.2, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(cx - 4, cy + 3, 8, 6);
      strokeHandDrawn(ctx, 1.1, OL);
      return true;
    }
    case 'exp_11': {
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.roundRect(cx - 22, cy - 11, 44, 24, 5);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, OL);
      for (const dy of [-5, 5]) {
        ctx.fillStyle = '#7C2D12';
        ctx.beginPath();
        ctx.roundRect(cx - 19, cy + dy - 4, 38, 9, 4);
        ctx.fill();
        strokeHandDrawn(ctx, 1.5, OL);
        drawGlossHighlight(ctx, cx - 6, cy + dy - 1, 9, 1.6, 0, 0.45);
      }
      return true;
    }
    default:
      return false;
  }
}
