import type { AgentMoodBubble, SceneAgent, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { drawAgentHeadgear } from './characterHeadgear';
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
  offsetGy = 0,
  seasonId: SeasonId | null = null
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

  // Hào quang hoàng kim dịu dưới chân Chủ quán giúp nhận diện ngay giữa đông đúc nhân viên
  if (agent.kind === 'owner') {
    const oGrad = ctx.createRadialGradient(baseX, world.wy + 4, 2, baseX, world.wy + 4, 19);
    oGrad.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
    oGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = oGrad;
    ctx.beginPath();
    ctx.ellipse(baseX, world.wy + 4, 19, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vầng hào quang & hạt sáng xoay tinh tế dưới chân Nhân viên Độc quyền Hòm báu & Khách Quý Tộc
  if (agent.gachaRarity || agent.isNobleCustomer) {
    const auraRgb =
      agent.gachaRarity === 'gold'
        ? '250, 204, 21'
        : agent.gachaRarity === 'red'
          ? '239, 68, 68'
          : agent.gachaRarity === 'purple'
            ? '168, 85, 247'
            : '56, 189, 248';
    const auraGrad = ctx.createRadialGradient(baseX, world.wy + 4, 2, baseX, world.wy + 4, 21);
    auraGrad.addColorStop(0, `rgba(${auraRgb}, 0.48)`);
    auraGrad.addColorStop(1, `rgba(${auraRgb}, 0)`);
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(baseX, world.wy + 4, 21, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let k = 0; k < 2; k++) {
      const ang = timeSec * 2.4 + k * Math.PI;
      ctx.fillStyle = `rgba(${auraRgb}, 0.92)`;
      ctx.beginPath();
      ctx.arc(baseX + Math.cos(ang) * 16, world.wy - 22 + Math.sin(ang * 1.5) * 9, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bóng đổ tiếp xúc mềm dưới chân nhân vật
  const shR = isSitting ? 12.5 : 15.5;
  const shGrad = ctx.createRadialGradient(baseX, world.wy + 4, 2, baseX, world.wy + 4, shR);
  shGrad.addColorStop(0, 'rgba(54, 30, 14, 0.36)');
  shGrad.addColorStop(0.65, 'rgba(54, 30, 14, 0.16)');
  shGrad.addColorStop(1, 'rgba(54, 30, 14, 0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(baseX, world.wy + 4, shR, shR * 0.48, 0, 0, Math.PI * 2);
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
  const walkTilt = isWalking ? Math.sin(agent.animPhase * 9) * 0.045 : 0;
  ctx.save();
  ctx.translate(baseX, bodyY + 8);
  ctx.rotate(walkTilt);
  ctx.translate(-baseX, -(bodyY + 8));

  drawRoleOutfit(ctx, baseX, bodyY, agent, showRearBackOnly, dirSign, seasonId);

  if (
    (agent.kind === 'waiter' ||
      agent.platingPhase === 'to_counter' ||
      Boolean(agent.carryingDishes?.length)) &&
    !showRearBackOnly
  ) {
    const trayBob = isWalking ? Math.sin(agent.animPhase * 9) * 1.4 : 0;
    drawWaiterTray(ctx, baseX + dirSign * 13, bodyY - 2 + trayBob, agent.carryingColor);
  } else if (agent.kind === 'janitor') {
    const sweep = agent.state === 'working' ? Math.sin(timeSec * 12) * 3.5 : 0;
    drawJanitorBroom(ctx, baseX + dirSign * 11.5 + sweep, bodyY - 4);
  }

  const headY = bodyY - 20;
  // Chuyển sắc da mặt ấm nhẹ giúp khuôn mặt Chibi có khối tròn tự nhiên
  const skinGrad = ctx.createRadialGradient(baseX - 3.5, headY - 4.5, 2, baseX, headY, 15);
  skinGrad.addColorStop(0, shadeHex(agent.appearance.skinColor, 10));
  skinGrad.addColorStop(0.7, agent.appearance.skinColor);
  skinGrad.addColorStop(1, shadeHex(agent.appearance.skinColor, -10));
  ctx.fillStyle = skinGrad;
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

  drawChibiHairAndHat(ctx, baseX, headY, agent, showRearBackOnly, isSideSeated, dirSign, seasonId);

  if (!showRearBackOnly) {
    const faceOffsetX = isSideSeated ? dirSign * 3.8 : dirSign * 2.2;
    drawChibiFace(ctx, baseX + faceOffsetX, headY + 2, agent.bubble, agent.state === 'eating');
  }
  ctx.restore();

  if (agent.kind === 'owner') {
    drawOwnerNameplate(ctx, baseX, headY - 29, agent.name);
  }

  if (agent.bubble) {
    const bubbleY = agent.kind === 'owner' ? headY - 49 : headY - 33;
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

  ctx.fillStyle = 'rgba(54, 30, 14, 0.22)';
  ctx.beginPath();
  ctx.roundRect(cx - pillW * 0.5 + 1, cy - pillH * 0.5 + 2, pillW, pillH, 8);
  ctx.fill();

  const plateGrad = ctx.createLinearGradient(cx, cy - pillH * 0.5, cx, cy + pillH * 0.5);
  plateGrad.addColorStop(0, '#FFFDF7');
  plateGrad.addColorStop(1, '#FDECC8');
  ctx.fillStyle = plateGrad;
  ctx.beginPath();
  ctx.roundRect(cx - pillW * 0.5, cy - pillH * 0.5, pillW, pillH, 8);
  ctx.fill();
  strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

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
  dirSign: number,
  seasonId: SeasonId | null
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
    // Vầng sáng ngang 2 lớp trên mái tóc Chibi tạo chiều sâu mềm mại
    drawGlossHighlight(ctx, hx - 4.2, hy - 10.2, 5.8, 2.1, -0.28, 0.48);
    drawGlossHighlight(ctx, hx + 4.5, hy - 9.2, 2.4, 1.2, 0.3, 0.34);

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

  drawAgentHeadgear(ctx, hx, hy, agent, dirSign, seasonId);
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
    ctx.ellipse(fx - 4.5, fy, 2.35, 2.65, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 4.5, fy, 2.35, 2.65, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hai điểm sáng mắt (eye catchlights) giúp khuôn mặt Chibi long lanh, sinh động hơn hẳn
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx - 5.2, fy - 0.95, 1.0, 0, Math.PI * 2);
    ctx.arc(fx + 3.8, fy - 0.95, 1.0, 0, Math.PI * 2);
    ctx.arc(fx - 3.7, fy + 1.0, 0.5, 0, Math.PI * 2);
    ctx.arc(fx + 5.3, fy + 1.0, 0.5, 0, Math.PI * 2);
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
