import type { AgentEmoteKind, CuisineId, SceneAgent } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { CUISINE_CRAVING_META } from './customerReviews';
import { type CachedCanvas, createOffscreenOrCanvas } from './fxSpriteCache';

// ============================================================================
// BIỂU CẢM KHUÔN MẶT (5 KHÁCH + 3 NHÂN VIÊN), EMOTE NHẸ & BONG BÓNG CHỜ 30s
// Toàn bộ icon Emote được cache bằng OffscreenCanvas -> 0 shadowBlur, 60 FPS
// ============================================================================

export type FaceExpressionKey =
  | 'slp'
  | 'cust_delighted'
  | 'cust_sparkle'
  | 'cust_worried'
  | 'cust_upset'
  | 'cust_neutral'
  | 'staff_energized'
  | 'staff_tired'
  | 'staff_focused';

export function resolveAgentExpressionKey(agent: SceneAgent, nowMs: number): FaceExpressionKey {
  if (agent.bubble === 'sleep' || (agent.staffId && agent.stamina <= 0)) return 'slp';

  const isStaffOrOwner =
    agent.kind === 'owner' || agent.kind === 'chef' || agent.kind === 'waiter' || agent.kind === 'janitor';
  if (isStaffOrOwner) {
    if (agent.staffId && agent.stamina < 25) return 'staff_tired';
    if ((agent.emoteKind === 'skill_flash' || agent.emoteKind === 'music_note') && (agent.emoteUntil ?? 0) > nowMs) {
      return 'staff_energized';
    }
    return 'staff_focused';
  }
  if (agent.reluctantFallback || agent.bubble === 'angry' || agent.bubble === 'blocked') return 'cust_upset';
  if (agent.isNobleCustomer || (agent.emoteKind === 'tip_sparkle' && (agent.emoteUntil ?? 0) > nowMs)) return 'cust_sparkle';
  if (agent.state === 'eating' || agent.bubble === 'heart') return 'cust_delighted';
  if ((agent.cravingWaitRemainingSec ?? 0) > 0 || (agent.state === 'sitting' && (agent.satisfactionPct ?? 90) < 62)) return 'cust_worried';
  return 'cust_neutral';
}

export function drawExpressiveChibiFace(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  expr: FaceExpressionKey
): void {
  // Má hồng tinh tế (đậm hơn khi thích thú / mắt sao, nhạt khi buồn bã)
  const blushAlpha =
    expr === 'cust_delighted' || expr === 'cust_sparkle'
      ? 0.68
      : expr === 'cust_upset' || expr === 'staff_tired'
        ? 0.22
        : 0.48;
  ctx.fillStyle = `rgba(244, 114, 182, ${blushAlpha})`;
  ctx.beginPath();
  ctx.ellipse(fx - 6.8, fy + 3.2, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 6.8, fy + 3.2, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (expr === 'slp') {
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.arc(fx - 4.5, fy, 2.3, 0, Math.PI);
    ctx.moveTo(fx + 2.2, fy);
    ctx.arc(fx + 4.5, fy, 2.3, 0, Math.PI);
    ctx.stroke();
  } else if (expr === 'cust_delighted') {
    // Mắt cong híp cười ^ ^
    ctx.lineWidth = 1.9;
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.arc(fx - 4.5, fy + 0.6, 2.5, Math.PI, 0);
    ctx.moveTo(fx + 2.0, fy + 0.6);
    ctx.arc(fx + 4.5, fy + 0.6, 2.5, Math.PI, 0);
    ctx.stroke();
  } else if (expr === 'cust_sparkle' || expr === 'staff_energized') {
    // Mắt long lanh có tia sao nhỏ
    ctx.fillStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.ellipse(fx - 4.5, fy, 2.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 4.5, fy, 2.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    for (const ex of [fx - 4.5, fx + 4.5]) {
      ctx.beginPath();
      ctx.moveTo(ex, fy - 2.1); ctx.lineTo(ex + 0.7, fy - 0.6); ctx.lineTo(ex + 2.1, fy);
      ctx.lineTo(ex + 0.7, fy + 0.6); ctx.lineTo(ex, fy + 2.1); ctx.lineTo(ex - 0.7, fy + 0.6);
      ctx.lineTo(ex - 2.1, fy); ctx.lineTo(ex - 0.7, fy - 0.6); ctx.closePath();
      ctx.fill();
    }
  } else if (expr === 'staff_tired') {
    // Mắt lim dim mệt mỏi + giọt mồ hôi nhỏ bên thái dương
    ctx.fillStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.ellipse(fx - 4.5, fy + 0.8, 2.3, 1.5, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 4.5, fy + 0.8, 2.3, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(fx - 7, fy - 1.2);
    ctx.lineTo(fx - 2.2, fy - 0.8);
    ctx.moveTo(fx + 2.2, fy - 0.8);
    ctx.lineTo(fx + 7, fy - 1.2);
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(fx + 8.6, fy - 2.6, 1.4, 2.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mắt tròn tự nhiên kèm catchlight sáng
    ctx.fillStyle = ART_PALETTE.outlineDark;
    ctx.beginPath();
    ctx.ellipse(fx - 4.5, fy, 2.3, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 4.5, fy, 2.3, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(fx - 5.2, fy - 0.9, 0.95, 0, Math.PI * 2);
    ctx.arc(fx + 3.8, fy - 0.9, 0.95, 0, Math.PI * 2);
    ctx.fill();

    // Lông mày theo sắc thái lo lắng hoặc khó chịu
    if (expr === 'cust_worried') {
      ctx.strokeStyle = ART_PALETTE.outlineDark;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(fx - 7.2, fy - 3.2);
      ctx.lineTo(fx - 2.5, fy - 4.4);
      ctx.moveTo(fx + 2.5, fy - 4.4);
      ctx.lineTo(fx + 7.2, fy - 3.2);
      ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.ellipse(fx + 8.5, fy - 2.2, 1.3, 2, 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (expr === 'cust_upset') {
      ctx.strokeStyle = ART_PALETTE.outlineDark;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx - 7.2, fy - 4.4);
      ctx.lineTo(fx - 2.2, fy - 2.7);
      ctx.moveTo(fx + 2.2, fy - 2.7);
      ctx.lineTo(fx + 7.2, fy - 4.4);
      ctx.stroke();
    }
  }

  // Miệng tinh tế theo biểu cảm
  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 1.55;
  ctx.beginPath();
  if (expr === 'cust_upset') {
    ctx.arc(fx, fy + 6.4, 2.6, Math.PI * 1.15, Math.PI * 1.85);
  } else if (expr === 'cust_worried' || expr === 'staff_tired') {
    ctx.moveTo(fx - 2.2, fy + 5.2);
    ctx.lineTo(fx + 2.2, fy + 5.2);
  } else if (expr === 'cust_delighted' || expr === 'cust_sparkle') {
    ctx.arc(fx, fy + 3.2, 3.3, Math.PI * 0.08, Math.PI * 0.92);
  } else {
    ctx.arc(fx, fy + 3.5, 2.7, Math.PI * 0.14, Math.PI * 0.86);
  }
  ctx.stroke();
}

const emoteSpriteCache = new Map<AgentEmoteKind, CachedCanvas>();

function getCachedEmoteSprite(kind: AgentEmoteKind): CachedCanvas {
  const hit = emoteSpriteCache.get(kind);
  if (hit) return hit;

  const size = 44;
  const canvas = createOffscreenOrCanvas(size, size);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (ctx) {
    ctx.scale(2, 2);
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.arc(11, 11, 9.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (kind === 'heart_yummy') {
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.moveTo(11, 15.2);
      ctx.bezierCurveTo(4.5, 10.5, 7, 5.5, 11, 9);
      ctx.bezierCurveTo(15, 5.5, 17.5, 10.5, 11, 15.2);
      ctx.fill();
    } else if (kind === 'tip_sparkle') {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(11, 11, 5.2, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.1, '#78350F');
      ctx.fillStyle = '#FEF9C3';
      ctx.font = '900 7px "Segoe UI", sans-serif';
      ctx.fillText('★', 11, 11.4);
    } else if (kind === 'sad_cloud') {
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(9, 10.5, 3.4, 0, Math.PI * 2);
      ctx.arc(13, 10.5, 3.2, 0, Math.PI * 2);
      ctx.arc(11, 8.8, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(10, 15.5, 1.2, 0, Math.PI * 2);
      ctx.arc(13, 15, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'skill_flash') {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(12.2, 5.2);
      ctx.lineTo(7.4, 11.4);
      ctx.lineTo(10.8, 11.4);
      ctx.lineTo(9.8, 16.8);
      ctx.lineTo(14.8, 10.4);
      ctx.lineTo(11.3, 10.4);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1, '#92400E');
    } else if (kind === 'music_note') {
      ctx.fillStyle = '#CA8A04';
      ctx.font = '900 11px "Segoe UI", sans-serif';
      ctx.fillText('♪', 11, 11.5);
    } else if (kind === 'sweat_tired') {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(11, 6);
      ctx.quadraticCurveTo(15, 11.8, 11, 15.4);
      ctx.quadraticCurveTo(7, 11.8, 11, 6);
      ctx.fill();
      strokeHandDrawn(ctx, 1, '#0369A1');
    } else {
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(11, 11, 4.8, 0, Math.PI * 2);
      ctx.moveTo(11, 8.2);
      ctx.lineTo(11, 11);
      ctx.lineTo(13.4, 12);
      ctx.stroke();
    }
  }
  emoteSpriteCache.set(kind, canvas);
  return canvas;
}

export function drawCustomerCravingBubble(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  cuisineId: CuisineId,
  remainingSec: number,
  totalSec: number
): void {
  const meta = CUISINE_CRAVING_META[cuisineId];
  const sec = Math.max(1, Math.ceil(remainingSec));
  const label = `${meta.emoji} Chờ ${meta.shortName} • ${sec}s`;
  const urgent = sec <= 8;

  ctx.save();
  ctx.font = '800 8.5px "Segoe UI", sans-serif';
  const w = Math.max(78, Math.ceil(ctx.measureText(label).width) + 12);
  const h = 19;
  const left = bx - w * 0.5;
  const top = by - h;

  ctx.fillStyle = urgent ? '#FFF7ED' : '#FFFDF5';
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 8);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, urgent ? '#EA580C' : ART_PALETTE.outlineDark);

  // Thanh đếm ngược mỏng nằm gọn đáy bong bóng
  const ratio = Math.max(0, Math.min(1, remainingSec / Math.max(1, totalSec)));
  ctx.fillStyle = '#E7D4B5';
  ctx.fillRect(left + 6, top + h - 3.6, w - 12, 2);
  ctx.fillStyle = urgent ? '#EA580C' : '#16A34A';
  ctx.fillRect(left + 6, top + h - 3.6, (w - 12) * ratio, 2);

  ctx.fillStyle = '#4A2E1B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx, top + 8.2);
  ctx.restore();
}

export function drawAgentEmoteOverlay(
  ctx: CanvasRenderingContext2D,
  agent: SceneAgent,
  bx: number,
  headY: number,
  nowMs: number
): boolean {
  if (agent.kind === 'customer' && agent.state === 'sitting' && agent.cravingCuisineId && (agent.cravingWaitRemainingSec ?? 0) > 0) {
    drawCustomerCravingBubble(
      ctx, bx, headY - 22, agent.cravingCuisineId,
      agent.cravingWaitRemainingSec ?? 0, agent.cravingWaitTotalSec ?? 30
    );
    return true;
  }

  // Ưu tiên 2: Emote pop-up nhẹ 1.5s–2.2s
  if (agent.emoteKind && agent.emoteUntil && agent.emoteUntil > nowMs) {
    const remMs = agent.emoteUntil - nowMs;
    const progress = Math.max(0, Math.min(1, 1 - remMs / 2000));
    const liftY = progress * 7;
    const alpha = remMs < 350 ? remMs / 350 : 1;
    const sprite = getCachedEmoteSprite(agent.emoteKind);
    ctx.save();
    ctx.globalAlpha = alpha;
    const ey = (agent.kind === 'owner' ? headY - 56 : headY - 40) - liftY;
    ctx.drawImage(sprite, bx - 10.5, ey, 21, 21);
    ctx.restore();
    return true;
  }

  return false;
}
