import type { AgentMoodBubble, SceneAgent } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';
import {
  drawJanitorBroom,
  drawMoodBubble,
  drawRoleOutfit,
  drawWaiterTray,
} from './characterPropsAndBubbles';
import { tileCenterToWorld } from './isoMath';

// ============================================================================
// RENDER NHÂN VẬT CHIBI 2.5D V2.0: 5 KIỂU TÓC, MẮT BIỂU CẢM & MÁ HỒNG ĐÀO
// ============================================================================

export function renderSceneAgent(
  ctx: CanvasRenderingContext2D,
  agent: SceneAgent,
  timeSec: number,
  offsetGx = 0,
  offsetGy = 0
): void {
  const world = tileCenterToWorld(agent.gx + offsetGx, agent.gy + offsetGy);
  const isWalking = agent.state === 'walking' || agent.state === 'leaving';
  const isSitting = agent.state === 'sitting' || agent.state === 'eating';
  const bobY = isWalking
    ? Math.abs(Math.sin(agent.animPhase * 9)) * 4.2
    : Math.sin(timeSec * 2.6 + agent.gx) * 0.9;
  const sitOffset = isSitting ? 5 : 0;

  const baseX = world.wx;
  const baseY = world.wy + sitOffset;

  ctx.save();

  ctx.fillStyle = ART_PALETTE.shadowDeep;
  ctx.beginPath();
  ctx.ellipse(baseX, world.wy + 4, isSitting ? 11.5 : 14, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const facingRight = agent.facing === 0 || agent.facing === 3;
  const facingBack = agent.facing === 2 || agent.facing === 3;
  const dirSign = facingRight ? 1 : -1;

  const stride = isWalking ? Math.sin(agent.animPhase * 9) * 4.5 : 0;
  ctx.fillStyle = '#4A2E1B';
  ctx.beginPath();
  ctx.ellipse(baseX - 4.5 + stride * 0.6, baseY - 2, 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(baseX + 4.5 - stride * 0.6, baseY - 2, 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyY = baseY - 14 - bobY;
  drawRoleOutfit(ctx, baseX, bodyY, agent, facingBack, dirSign);

  if ((agent.kind === 'waiter' || Boolean(agent.carryingRecipeId)) && !facingBack) {
    drawWaiterTray(ctx, baseX + dirSign * 13, bodyY - 2, agent.carryingColor);
  } else if (agent.kind === 'janitor') {
    drawJanitorBroom(ctx, baseX + dirSign * 11.5, bodyY - 4);
  }

  const headY = bodyY - 20;
  ctx.fillStyle = agent.appearance.skinColor;
  ctx.beginPath();
  ctx.arc(baseX, headY, 13.8, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  drawChibiHairAndHat(ctx, baseX, headY, agent, facingBack, dirSign);

  if (!facingBack) {
    drawChibiFace(ctx, baseX + dirSign * 2.2, headY + 2, agent.bubble, agent.state === 'eating');
  }

  if (agent.bubble) {
    drawMoodBubble(ctx, baseX, headY - 29, agent.bubble, timeSec);
  }

  ctx.restore();
}

function drawChibiHairAndHat(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  agent: SceneAgent,
  facingBack: boolean,
  dirSign: number
): void {
  const hair = agent.appearance.hairColor;
  const style = agent.appearance.hairStyle;
  ctx.fillStyle = hair;

  if (facingBack) {
    ctx.beginPath();
    ctx.arc(hx, hy - 1, 14, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);
  } else {
    if (style === 'bob') {
      ctx.beginPath();
      ctx.ellipse(hx - 12.2, hy + 2, 3.4, 7.5, 0.12, 0, Math.PI * 2);
      ctx.ellipse(hx + 12.2, hy + 2, 3.4, 7.5, -0.12, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    }

    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(hx, hy - 2.5, 14, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(hx + dirSign * 4, hy - 5.5, hx - 13.2, hy - 2);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, hx - 4, hy - 10, 5.2, 2, -0.3, 0.34);

    if (style === 'spiky') {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - 13);
      ctx.lineTo(hx - 4, hy - 20);
      ctx.lineTo(hx, hy - 14);
      ctx.lineTo(hx + 5, hy - 20);
      ctx.lineTo(hx + 9, hy - 13);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    }
  }

  if (style === 'bun') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(hx - dirSign * 3, hy - 15.5, 5.8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
  } else if (style === 'ponytail') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(hx - dirSign * 12.5, hy - 3.5, 4.6, 8, dirSign * 0.42, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  }

  if (agent.kind === 'chef') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(hx - 5.5, hy - 19, 6.8, 0, Math.PI * 2);
    ctx.arc(hx + 5.5, hy - 19, 6.8, 0, Math.PI * 2);
    ctx.arc(hx, hy - 22.5, 8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.roundRect(hx - 10.5, hy - 15.5, 21, 5.5, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  } else if (agent.kind === 'janitor') {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(hx - 12.5, hy - 13, 25, 5, 2.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  } else if (agent.kind === 'owner') {
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 14.5, 11.5, 5.2, -0.1 * dirSign, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
  }
}

function drawChibiFace(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  bubble: AgentMoodBubble,
  isHappyEating: boolean
): void {
  ctx.fillStyle = 'rgba(244, 114, 182, 0.54)';
  ctx.beginPath();
  ctx.ellipse(fx - 7, fy + 3.2, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 7, fy + 3.2, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (bubble === 'sleep') {
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.arc(fx - 4.5, fy, 2.3, 0, Math.PI);
    ctx.moveTo(fx + 2.2, fy);
    ctx.arc(fx + 4.5, fy, 2.3, 0, Math.PI);
    ctx.stroke();
  } else if (isHappyEating || bubble === 'heart') {
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.arc(fx - 4.5, fy + 0.5, 2.4, Math.PI, 0);
    ctx.moveTo(fx + 2.1, fy + 0.5);
    ctx.arc(fx + 4.5, fy + 0.5, 2.4, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.ellipse(fx - 4.6, fy, 2.3, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 4.6, fy, 2.3, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx - 5.2, fy - 0.9, 0.95, 0, Math.PI * 2);
    ctx.arc(fx + 4.0, fy - 0.9, 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (bubble === 'blocked' || bubble === 'angry') {
    ctx.arc(fx, fy + 6.5, 2.6, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(fx, fy + 3.5, 2.9, Math.PI * 0.12, Math.PI * 0.88);
  }
  ctx.stroke();
}
