import type { AgentMoodBubble, SceneAgent } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { tileCenterToWorld } from './isoMath';

// ============================================================================
// RENDER NHÂN VẬT CHIBI 2.5D VẼ TAY (CHỦ QUÁN, ĐẦU BẾP, PHỤC VỤ, LAO CÔNG, KHÁCH)
// Kèm bóng thoại cảm xúc chuẩn Zing Me: Chấm than đỏ (!) khi tắc đường A*, ❤️, 😡, 💤
// ============================================================================

export function renderSceneAgent(
  ctx: CanvasRenderingContext2D,
  agent: SceneAgent,
  timeSec: number
): void {
  const world = tileCenterToWorld(agent.gx, agent.gy);
  const isWalking = agent.state === 'walking' || agent.state === 'leaving';
  const isSitting = agent.state === 'sitting';
  const bobY = isWalking ? Math.abs(Math.sin(agent.animPhase * 9)) * 4.2 : Math.sin(timeSec * 2.6 + agent.gx) * 0.9;
  const sitOffset = isSitting ? 6 : 0;

  const baseX = world.wx;
  const baseY = world.wy + sitOffset;

  ctx.save();

  // 1. Bóng đổ mềm dưới chân nhân vật
  ctx.fillStyle = ART_PALETTE.shadowDeep;
  ctx.beginPath();
  ctx.ellipse(baseX, world.wy + 4, isSitting ? 12 : 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const facingRight = agent.facing === 0 || agent.facing === 3;
  const facingBack = agent.facing === 2 || agent.facing === 3;
  const dirSign = facingRight ? 1 : -1;

  // 2. Đôi chân nhỏ bước lon ton kiểu Chibi Zing Me
  const stride = isWalking ? Math.sin(agent.animPhase * 9) * 4.5 : 0;
  ctx.fillStyle = '#5C3A21';
  ctx.beginPath();
  ctx.ellipse(baseX - 4.5 + stride * 0.6, baseY - 2, 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(baseX + 4.5 - stride * 0.6, baseY - 2, 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Thân áo Chibi đổ khối ấm + tạp dề theo vai trò
  const bodyY = baseY - 14 - bobY;
  const bodyGrad = ctx.createLinearGradient(baseX - 10, bodyY - 10, baseX + 10, bodyY + 12);
  bodyGrad.addColorStop(0, shadeHex(agent.appearance.outfitColor, 12));
  bodyGrad.addColorStop(1, shadeHex(agent.appearance.outfitColor, -10));
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(baseX - 10.5, bodyY - 9, 21, 20, [8, 8, 5, 5]);
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  if (agent.kind === 'waiter' || agent.kind === 'chef') {
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(baseX - 6.5, bodyY - 2, 13, 12, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineMid);
  }

  // Đạo cụ trên tay (Khay đồ ăn của Phục vụ / Chổi tre của Lao công)
  if (agent.kind === 'waiter' && !facingBack) {
    drawWaiterTray(ctx, baseX + dirSign * 12, bodyY - 2, agent.carryingColor);
  } else if (agent.kind === 'janitor') {
    drawJanitorBroom(ctx, baseX + dirSign * 11, bodyY - 4);
  }

  // 4. Đầu Chibi to tròn đáng yêu (tỷ lệ vàng 1:1.2 chuẩn Zing Me 2009)
  const headY = bodyY - 20;
  ctx.fillStyle = agent.appearance.skinColor;
  ctx.beginPath();
  ctx.arc(baseX, headY, 13.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  // Tóc & Mũ nghề nghiệp
  drawChibiHairAndHat(ctx, baseX, headY, agent, facingBack, dirSign);

  // Khuôn mặt biểu cảm khi nhìn hướng trước
  if (!facingBack) {
    drawChibiFace(ctx, baseX + dirSign * 2.2, headY + 2, agent.bubble);
  }

  // 5. Bóng thoại trạng thái nổi trên đầu (đặc biệt là chấm than đỏ ! khi xếp đồ chặn kín đường)
  if (agent.bubble) {
    drawMoodBubble(ctx, baseX, headY - 28, agent.bubble, timeSec);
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
  ctx.fillStyle = hair;

  if (facingBack) {
    ctx.beginPath();
    ctx.arc(hx, hy - 1, 13.8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);
  } else {
    // Mái tóc ôm trán mềm mại
    ctx.beginPath();
    ctx.arc(hx, hy - 2.5, 13.8, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(hx + dirSign * 4, hy - 6, hx - 13, hy - 2);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, hx - 4, hy - 10, 5, 2, -0.3, 0.32);
  }

  if (agent.appearance.hairStyle === 'bun') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(hx - dirSign * 4, hy - 15, 5.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
  } else if (agent.appearance.hairStyle === 'ponytail') {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(hx - dirSign * 12, hy - 4, 4.5, 7.5, dirSign * 0.4, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  }

  // Mũ Toque trắng phồng đặc trưng của Đầu bếp
  if (agent.kind === 'chef') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(hx - 5, hy - 18, 6.5, 0, Math.PI * 2);
    ctx.arc(hx + 5, hy - 18, 6.5, 0, Math.PI * 2);
    ctx.arc(hx, hy - 21, 7.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.roundRect(hx - 10, hy - 15, 20, 5.5, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  } else if (agent.kind === 'owner') {
    // Huy hiệu sao nhỏ trên mũ beret chủ quán
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 14, 11, 5, -0.1 * dirSign, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
  }
}

function drawChibiFace(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  bubble: AgentMoodBubble
): void {
  // Hai má hồng ấm áp
  ctx.fillStyle = 'rgba(244, 114, 182, 0.48)';
  ctx.beginPath();
  ctx.ellipse(fx - 6.8, fy + 3, 2.8, 1.7, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 6.8, fy + 3, 2.8, 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Đôi mắt nâu sẫm có đốm sáng long lanh
  ctx.fillStyle = ART_PALETTE.outlineDark;
  if (bubble === 'sleep') {
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.arc(fx - 4.5, fy, 2.2, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fx + 4.5, fy, 2.2, 0, Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(fx - 4.5, fy, 2.2, 0, Math.PI * 2);
    ctx.arc(fx + 4.5, fy, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx - 5.1, fy - 0.8, 0.85, 0, Math.PI * 2);
    ctx.arc(fx + 3.9, fy - 0.8, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Miệng cười hoặc mếu khi tắc đường / giận
  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (bubble === 'blocked' || bubble === 'angry') {
    ctx.arc(fx, fy + 6.5, 2.6, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(fx, fy + 3.5, 2.8, Math.PI * 0.15, Math.PI * 0.85);
  }
  ctx.stroke();
}

function drawWaiterTray(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  dishColor?: string
): void {
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.ellipse(tx, ty, 7.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  if (dishColor) {
    ctx.fillStyle = dishColor;
    ctx.beginPath();
    ctx.ellipse(tx, ty - 2, 4.5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  }
}

function drawJanitorBroom(ctx: CanvasRenderingContext2D, bx: number, by: number): void {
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

function drawMoodBubble(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bubble: NonNullable<AgentMoodBubble>,
  timeSec: number
): void {
  const bounce = Math.sin(timeSec * 7) * 3;
  const y = by + bounce;

  // Khung bóng thoại kem viền nâu vẽ tay (riêng blocked viền đỏ cảnh báo nổi bật)
  const isAlert = bubble === 'blocked' || bubble === 'angry';
  ctx.fillStyle = isAlert ? '#FEF2F2' : '#FFFBEB';
  ctx.beginPath();
  ctx.roundRect(bx - 13, y - 13, 26, 22, 9);
  ctx.fill();
  strokeHandDrawn(ctx, 2, isAlert ? '#DC2626' : ART_PALETTE.outlineDark);

  // Đuôi nhọn bóng thoại
  ctx.fillStyle = isAlert ? '#FEF2F2' : '#FFFBEB';
  ctx.beginPath();
  ctx.moveTo(bx - 3.5, y + 8);
  ctx.lineTo(bx, y + 13.5);
  ctx.lineTo(bx + 3.5, y + 8);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, isAlert ? '#DC2626' : ART_PALETTE.outlineDark);

  if (bubble === 'blocked') {
    // Chấm than đỏ (!) chuẩn chiến thuật xếp bàn ghế Zing Me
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
    // Đang làm việc (nấu / bưng / dọn)
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.arc(bx, y - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
