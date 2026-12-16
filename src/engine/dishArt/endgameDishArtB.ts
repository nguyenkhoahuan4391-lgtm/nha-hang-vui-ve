import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from '../artPalette';

// ============================================================================
// MỸ THUẬT VẼ TAY ĐỘC LẬP CHO 11 MÓN ENDGAME GIỮA (exp_12 -> exp_22)
// ============================================================================

const OL = ART_PALETTE.outlineDark;

export function drawEndgameDishArtB(
  ctx: CanvasRenderingContext2D,
  recipeId: string,
  cx: number,
  cy: number
): boolean {
  switch (recipeId) {
    case 'exp_12': {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 27, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, OL);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.roundRect(cx - 18 + i * 9, cy - 8 + (i % 2) * 3, 10, 16, 3);
        ctx.fill();
        strokeHandDrawn(ctx, 1.4, OL);
        ctx.fillStyle = '#FCA5A5';
        ctx.fillRect(cx - 16 + i * 9, cy - 5 + (i % 2) * 3, 6, 9);
      }
      return true;
    }
    case 'exp_13': {
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy, rot] of [[-12, -3, 0.4], [2, -6, -0.3], [11, 2, 0.6], [-5, 6, -0.2]]) {
        ctx.save();
        ctx.translate(cx + dx, cy + dy);
        ctx.rotate(rot);
        ctx.fillStyle = '#FFF7ED';
        ctx.beginPath();
        ctx.roundRect(-8, -3.5, 16, 7, 3.5);
        ctx.fill();
        strokeHandDrawn(ctx, 1.3, OL);
        ctx.restore();
      }
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.ellipse(cx + 13, cy - 5, 7, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, OL);
      return true;
    }
    case 'exp_14': {
      for (const [dx, dy] of [[-16, 7], [-5, 10], [8, 9], [17, 6]]) {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.2, OL);
      }
      ctx.fillStyle = '#7C2D12';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 21, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.7, OL);
      ctx.fillStyle = '#FDE68A';
      for (const [dx, dy] of [[-8, -3], [4, -4], [9, 1], [-4, 2]]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 5, 2.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'exp_15': {
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.ellipse(cx - 1, cy - 2, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.7, OL);
      ctx.fillStyle = '#DC2626';
      for (const [dx, dy] of [[-13, 3], [14, -2]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.1, OL);
      }
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + 6, cy + 5);
      ctx.quadraticCurveTo(cx + 15, cy + 9, cx + 20, cy + 4);
      ctx.stroke();
      return true;
    }
    case 'exp_16': {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 25, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF7ED';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 13, 0.4, Math.PI * 1.75);
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 8, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.4, OL);
      return true;
    }
    case 'exp_17': {
      ctx.fillStyle = '#581C87';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 7, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const i of [-1, 0, 1]) {
        ctx.save();
        ctx.translate(cx + i * 11, cy);
        ctx.rotate(i * 0.28);
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(-2, -16, 4, 15);
        strokeHandDrawn(ctx, 1.2, OL);
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.ellipse(0, 3, 7, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.5, OL);
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.arc(0, 1, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return true;
    }
    case 'exp_18': {
      ctx.fillStyle = '#BE123C';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 23, 9, -0.15, 0, Math.PI * 2);
      ctx.fill();
      for (const dx of [-8, 8]) {
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy - 1, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.6, OL);
        drawGlossHighlight(ctx, cx + dx - 3, cy - 3, 5, 2, -0.3, 0.45);
      }
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.arc(cx + 15, cy - 7, 4.5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, OL);
      return true;
    }
    case 'exp_19': {
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy] of [[-12, -3], [11, 2], [-3, 6]]) {
        ctx.fillStyle = '#A8A29E';
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.2, OL);
      }
      for (const [dx, dy] of [[-4, -4], [7, -5], [1, 1]]) {
        ctx.fillStyle = '#1C1917';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 7, 4.8, 0.3, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.3, '#FACC15');
      }
      return true;
    }
    case 'exp_20': {
      for (const [dy, rot] of [[-7, -0.1], [1, 0.05], [8, 0.14]]) {
        ctx.save();
        ctx.translate(cx, cy + dy);
        ctx.rotate(rot);
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.roundRect(-21, -4, 42, 8, 4);
        ctx.fill();
        strokeHandDrawn(ctx, 1.4, OL);
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1.2;
        for (const sx of [-10, -2, 6, 13]) {
          ctx.beginPath();
          ctx.moveTo(sx, -3);
          ctx.lineTo(sx, 3);
          ctx.stroke();
        }
        ctx.restore();
      }
      return true;
    }
    case 'exp_21': {
      ctx.fillStyle = '#7C2D12';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 24, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [dx, dy] of [[-12, -3], [0, -6], [12, -2], [-7, 5], [7, 5]]) {
        ctx.fillStyle = '#D6D3D1';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 7, 5.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.3, OL);
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'exp_22': {
      for (const [dy, flip] of [[-4, 1], [6, -1]]) {
        ctx.strokeStyle = '#BE123C';
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - 20, cy + dy);
        ctx.bezierCurveTo(cx - 6, cy + dy - 10 * flip, cx + 8, cy + dy + 10 * flip, cx + 20, cy + dy - 2);
        ctx.stroke();
        ctx.fillStyle = '#FEF3C7';
        for (const sx of [-12, -2, 8, 15]) {
          ctx.beginPath();
          ctx.arc(cx + sx, cy + dy + 2, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#22C55E';
      for (const [dx, dy] of [[-8, -5], [3, 0], [11, 4]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    default:
      return false;
  }
}
