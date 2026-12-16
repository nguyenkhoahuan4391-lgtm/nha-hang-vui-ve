import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from '../artPalette';

// ============================================================================
// MỸ THUẬT VẼ TAY ĐỘC LẬP CHO 8 MÓN CUỐI (exp_23..30) + 2 MÓN HÒM PARIS/KYOTO
// ============================================================================

const OL = ART_PALETTE.outlineDark;

export function drawEndgameDishArtC(
  ctx: CanvasRenderingContext2D,
  recipeId: string,
  cx: number,
  cy: number
): boolean {
  switch (recipeId) {
    case 'exp_23': {
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        for (const oy of [-7, 0, 7]) {
          ctx.beginPath();
          ctx.moveTo(cx + side * 12, cy + oy * 0.5);
          ctx.quadraticCurveTo(cx + side * 24, cy + oy - 5, cx + side * 30, cy + oy + 5);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 1, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, OL);
      drawGlossHighlight(ctx, cx - 4, cy - 5, 6, 3, -0.3, 0.5);
      return true;
    }
    case 'exp_24': {
      const g = ctx.createRadialGradient(cx - 5, cy - 4, 3, cx, cy, 24);
      g.addColorStop(0, '#FDE047');
      g.addColorStop(0.6, '#D97706');
      g.addColorStop(1, '#78350F');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 23, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, OL);
      ctx.fillStyle = '#92400E';
      ctx.beginPath();
      ctx.arc(cx + 6, cy - 2, 5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, OL);
      return true;
    }
    case 'exp_25': {
      ctx.fillStyle = '#7F1D1D';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy, r] of [[-7, -4, 11], [8, -2, 10]]) {
        ctx.fillStyle = '#16A34A';
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.6, OL);
      }
      for (const [dx, col] of [[-14, '#FFFDF8'], [15, '#FBCFE8']] as const) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + 4, 5, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.2, OL);
      }
      return true;
    }
    case 'exp_26': {
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 25, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy + i * 3);
        ctx.quadraticCurveTo(cx, cy + i * 3 - 4, cx + 14, cy + i * 3);
        ctx.stroke();
      }
      ctx.fillStyle = '#DC2626';
      for (const [dx, dy] of [[-8, -4], [7, 2], [-2, 5]]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 3.6, 2.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'exp_27': {
      ctx.fillStyle = '#29170D';
      ctx.beginPath();
      ctx.roundRect(cx - 17, cy - 11, 34, 22, 8);
      ctx.fill();
      strokeHandDrawn(ctx, 1.7, OL);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - 11);
      ctx.lineTo(cx + 9, cy - 11);
      ctx.lineTo(cx + 4, cy + 2);
      ctx.lineTo(cx - 9, cy - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.arc(cx - 7, cy - 11, 4.5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, OL);
      return true;
    }
    case 'exp_28': {
      ctx.fillStyle = '#451A03';
      ctx.fillRect(cx - 13, cy + 1, 26, 18);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.roundRect(cx - 14, cy - 16, 28, 19, 6);
      ctx.fill();
      strokeHandDrawn(ctx, 1.4, OL);
      ctx.fillStyle = '#92400E';
      ctx.beginPath();
      ctx.arc(cx, cy - 11, 4, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    case 'exp_29': {
      ctx.fillStyle = '#D97706';
      ctx.fillRect(cx - 13, cy - 6, 26, 25);
      ctx.fillStyle = '#FFFDF8';
      ctx.fillRect(cx - 13, cy - 16, 26, 11);
      ctx.fillStyle = '#29170D';
      for (const [dx, dy] of [[-8, 14], [-2, 16], [4, 15], [9, 13], [-5, 11], [2, 11]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'exp_30': {
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy, rot] of [[-12, -3, -0.35], [-4, -6, -0.1], [4, -5, 0.2]]) {
        ctx.save();
        ctx.translate(cx + dx, cy + dy);
        ctx.rotate(rot);
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.3, OL);
        ctx.restore();
      }
      for (const [dx, dy] of [[9, 1], [14, 4], [5, 5], [11, 7], [15, 0]]) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'gacha_g2_dish': {
      ctx.fillStyle = '#29170D';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 7, 25, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy] of [[-9, -1], [10, 2]]) {
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 13, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.7, OL);
        ctx.fillStyle = '#3F2718';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 9.5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 7, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlossHighlight(ctx, cx - 12, cy - 6, 6, 2.2, -0.3, 0.5);
      return true;
    }
    case 'gacha_g3_dish': {
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 27, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.ellipse(cx - 12, cy - 3, 11, 7, -0.4, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, OL);
      for (let i = 0; i < 4; i++) {
        const lx = cx - 12 + i * 8.5;
        const ly = cy - 4 + (i % 2) * 3;
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.roundRect(lx - 5, ly - 7, 10, 15, 3);
        ctx.fill();
        strokeHandDrawn(ctx, 1.4, OL);
        ctx.strokeStyle = '#FFF1F2';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(lx - 3, ly - 4);
        ctx.lineTo(lx + 3, ly + 4);
        ctx.stroke();
      }
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(cx + 18, cy + 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.1, OL);
      return true;
    }
    default:
      return false;
  }
}
