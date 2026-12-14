import type { AgentMoodBubble, SceneAgent } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import {
  drawJanitorBroom,
  drawMoodBubble,
  drawRoleOutfit,
  drawWaiterTray,
} from './characterPropsAndBubbles';
import { tileCenterToWorld } from './isoMath';

// ============================================================================
// RENDER NHÂN VẬT CHIBI 2.5D V2.0.2: NHÃN TÊN CHỦ QUÁN & KHUÔN MẶT RÕ NÉT MỌI GÓC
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
  const isRearAngle = agent.facing === 2 || agent.facing === 3;
  // Khi khách ngồi ăn ở ghế luôn xoay 3/4 hướng mặt tự nhiên để không bao giờ bị tối/mất mặt
  const showRearBackOnly = isRearAngle && !isSitting;
  const isSideSeated = isRearAngle && isSitting;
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
  drawRoleOutfit(ctx, baseX, bodyY, agent, showRearBackOnly, dirSign);

  if ((agent.kind === 'waiter' || Boolean(agent.carryingDishes?.length)) && !showRearBackOnly) {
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

  // Vẽ tai nhỏ màu da tự nhiên ở góc nghiêng/sau giúp đầu có chiều sâu rõ ràng
  if (showRearBackOnly || isSideSeated) {
    ctx.fillStyle = agent.appearance.skinColor;
    ctx.beginPath();
    ctx.ellipse(baseX + dirSign * 12.2, headY + 2, 2.8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  }

  drawChibiHairAndHat(ctx, baseX, headY, agent, showRearBackOnly, isSideSeated, dirSign);

  if (!showRearBackOnly) {
    const faceOffsetX = isSideSeated ? dirSign * 3.8 : dirSign * 2.2;
    drawChibiFace(ctx, baseX + faceOffsetX, headY + 2, agent.bubble, agent.state === 'eating');
  }

  if (agent.kind === 'owner') {
    drawOwnerNameplate(ctx, baseX, headY - 27, agent.name);
  }

  if (agent.bubble) {
    const bubbleY = agent.kind === 'owner' ? headY - 45 : headY - 29;
    drawMoodBubble(ctx, baseX, bubbleY, agent.bubble, timeSec);
  }

  ctx.restore();
}

function drawOwnerNameplate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rawName: string
): void {
  const cleanName = rawName.trim() || 'Chủ Quán';
  const display = cleanName.length > 18 ? `${cleanName.slice(0, 17)}…` : cleanName;
  const label = `★ ${display}`;

  ctx.save();
  ctx.font = '800 10px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const textW = ctx.measureText(label).width;
  const pillW = textW + 14;
  const pillH = 16;

  ctx.fillStyle = 'rgba(255, 248, 236, 0.94)';
  ctx.beginPath();
  ctx.roundRect(cx - pillW * 0.5, cy - pillH * 0.5, pillW, pillH, 8);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#4A2E1B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 0.5);
  ctx.restore();
}

function drawChibiHairAndHat(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  agent: SceneAgent,
  showRearBackOnly: boolean,
  isSideSeated: boolean,
  dirSign: number
): void {
  const hair = agent.appearance.hairColor;
  const style = agent.appearance.hairStyle;

  // Gradient tóc có sắc độ sáng-tối tự nhiên để tóc sẫm màu không bao giờ bết thành cục đen đặc
  const hairGrad = ctx.createLinearGradient(hx - 10, hy - 15, hx + 10, hy + 10);
  hairGrad.addColorStop(0, shadeHex(hair, 24));
  hairGrad.addColorStop(0.55, shadeHex(hair, 6));
  hairGrad.addColorStop(1, shadeHex(hair, -10));

  if (showRearBackOnly) {
    // Tóc nhìn từ phía sau chéo: chừa đường gáy và má bên màu da ấm + highlight bóng tóc
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.arc(hx - dirSign * 1.2, hy - 2.2, 13.6, Math.PI * 0.72, Math.PI * 2.28);
    ctx.quadraticCurveTo(hx, hy + 10.5, hx - dirSign * 12, hy + 5.5);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, hx - 3.5, hy - 9.5, 5.8, 2.2, -0.25, 0.36);
  } else {
    if (style === 'bob') {
      ctx.fillStyle = hairGrad;
      ctx.beginPath();
      if (!isSideSeated) {
        ctx.ellipse(hx - 12.2, hy + 2, 3.4, 7.5, 0.12, 0, Math.PI * 2);
        ctx.ellipse(hx + 12.2, hy + 2, 3.4, 7.5, -0.12, 0, Math.PI * 2);
      } else {
        ctx.ellipse(hx - dirSign * 11.5, hy + 2.2, 4.2, 8, dirSign * 0.12, 0, Math.PI * 2);
      }
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    }

    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.arc(hx, hy - 2.5, 14, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(hx + dirSign * 4, hy - 5.5, hx - 13.2, hy - 2);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, hx - 4, hy - 10, 5.2, 2, -0.3, 0.38);

    if (style === 'spiky') {
      ctx.fillStyle = hairGrad;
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
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.arc(hx - dirSign * 3, hy - 15.5, 5.8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
  } else if (style === 'ponytail') {
    ctx.fillStyle = hairGrad;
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
  ctx.fillStyle = 'rgba(244, 114, 182, 0.56)';
  ctx.beginPath();
  ctx.ellipse(fx - 6.8, fy + 3.2, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 6.8, fy + 3.2, 3, 1.8, 0, 0, Math.PI * 2);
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
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.arc(fx - 4.5, fy + 0.5, 2.4, Math.PI, 0);
    ctx.moveTo(fx + 2.1, fy + 0.5);
    ctx.arc(fx + 4.5, fy + 0.5, 2.4, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.ellipse(fx - 4.5, fy, 2.3, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 4.5, fy, 2.3, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx - 5.1, fy - 0.9, 0.95, 0, Math.PI * 2);
    ctx.arc(fx + 3.9, fy - 0.9, 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 1.55;
  ctx.beginPath();
  if (bubble === 'blocked' || bubble === 'angry') {
    ctx.arc(fx, fy + 6.5, 2.6, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(fx, fy + 3.5, 2.9, Math.PI * 0.12, Math.PI * 0.88);
  }
  ctx.stroke();
}
