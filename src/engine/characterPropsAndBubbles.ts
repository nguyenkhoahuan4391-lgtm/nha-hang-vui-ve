import type { AgentMoodBubble, SceneAgent } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';

// ============================================================================
// ĐỒNG PHỤC 4 VAI TRÒ CHIBI, ĐẠO CỤ (KHAY / CHỔI) & BÓNG THOẠI CẢM XÚC V2.0
// ============================================================================

export function drawRoleOutfit(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  agent: SceneAgent,
  facingBack: boolean,
  dirSign: number
): void {
  const baseCol = agent.kind === 'chef' ? '#FFFDF8' : agent.appearance.outfitColor;
  const bodyGrad = ctx.createLinearGradient(bx - 10, by - 10, bx + 10, by + 12);
  bodyGrad.addColorStop(0, shadeHex(baseCol, 10));
  bodyGrad.addColorStop(1, shadeHex(baseCol, -10));

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(bx - 10.5, by - 9, 21, 20, [8, 8, 5, 5]);
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  if (facingBack) return;

  if (agent.kind === 'chef') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(bx - 5, by - 8);
    ctx.lineTo(bx + 5, by - 8);
    ctx.lineTo(bx + dirSign * 1.5, by - 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4A2E1B';
    for (const ky of [0, 4.5]) {
      ctx.beginPath();
      ctx.arc(bx - 2.5, by + ky, 1.1, 0, Math.PI * 2);
      ctx.arc(bx + 2.5, by + ky, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (agent.kind === 'waiter') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(bx - 4.5, by - 8.5);
    ctx.lineTo(bx + 4.5, by - 8.5);
    ctx.lineTo(bx, by + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.ellipse(bx - 2, by - 6.2, 2.2, 1.3, 0.2, 0, Math.PI * 2);
    ctx.ellipse(bx + 2, by - 6.2, 2.2, 1.3, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(bx - 7, by + 2, 14, 8.5, 2.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineMid);
  } else if (agent.kind === 'janitor') {
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.roundRect(bx - 7, by - 3, 14, 13, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineMid);
  } else if (agent.kind === 'owner') {
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(bx - 6.5, by - 1, 13, 11, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineMid);

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(bx + dirSign * 4.5, by - 4.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1, ART_PALETTE.outlineDark);
  }
}

export function drawWaiterTray(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  dishColor?: string
): void {
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.ellipse(tx, ty, 8, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  if (dishColor) {
    ctx.fillStyle = dishColor;
    ctx.beginPath();
    ctx.ellipse(tx, ty - 2, 5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  }
}

export function drawJanitorBroom(ctx: CanvasRenderingContext2D, bx: number, by: number): void {
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bx, by - 12);
  ctx.lineTo(bx + 2, by + 11);
  ctx.stroke();

  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(bx - 3, by + 9);
  ctx.lineTo(bx + 7, by + 9);
  ctx.lineTo(bx + 5, by + 16);
  ctx.lineTo(bx - 2, by + 16);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
}

export function drawMoodBubble(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bubble: NonNullable<AgentMoodBubble>,
  timeSec: number
): void {
  const bounce = Math.sin(timeSec * 7) * 2.8;
  const y = by + bounce;
  const isAlert = bubble === 'blocked' || bubble === 'angry';

  ctx.fillStyle = isAlert ? '#FEF2F2' : '#FFFBEB';
  ctx.beginPath();
  ctx.roundRect(bx - 13, y - 13, 26, 22, 9);
  ctx.fill();
  strokeHandDrawn(ctx, 2, isAlert ? '#DC2626' : ART_PALETTE.outlineDark);

  ctx.fillStyle = isAlert ? '#FEF2F2' : '#FFFBEB';
  ctx.beginPath();
  ctx.moveTo(bx - 3.5, y + 8);
  ctx.lineTo(bx, y + 13.5);
  ctx.lineTo(bx + 3.5, y + 8);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, isAlert ? '#DC2626' : ART_PALETTE.outlineDark);

  if (bubble === 'blocked') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(bx - 2.3, y - 9.5, 4.6, 10, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx, y + 4.2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (bubble === 'heart') {
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.moveTo(bx, y + 4.5);
    ctx.bezierCurveTo(bx - 9, y - 2, bx - 5, y - 10, bx, y - 4.5);
    ctx.bezierCurveTo(bx + 5, y - 10, bx + 9, y - 2, bx, y + 4.5);
    ctx.fill();
    drawGlossHighlight(ctx, bx - 2.5, y - 4.5, 1.6, 1, -0.4, 0.85);
  } else if (bubble === 'angry') {
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bx - 5, y - 5);
    ctx.lineTo(bx - 1, y - 2);
    ctx.moveTo(bx + 5, y - 5);
    ctx.lineTo(bx + 1, y - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, y + 4, 4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (bubble === 'sleep') {
    ctx.fillStyle = '#2563EB';
    ctx.font = '700 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Zzz', bx, y + 2);
  } else {
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.arc(bx, y - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
