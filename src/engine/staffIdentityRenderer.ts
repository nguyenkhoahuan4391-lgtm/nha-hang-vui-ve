import type { SceneAgent } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';
import { drawJanitorBroom, drawWaiterTray } from './characterPropsAndBubbles';
import { type CachedCanvas, createOffscreenOrCanvas } from './fxSpriteCache';

// ============================================================================
// NHẬN DIỆN NHÂN VIÊN TINH TẾ 3 LỚP (V2.2.3 — KHÔNG PHÁT SÁNG CHÓI / KHÔNG RỐI)
// Lớp 1: Đạo cụ cầm tay cố định theo vai trò (Đầu bếp / Phục vụ / Tạp vụ / Lorenzo)
// Lớp 2: Vòng chân Isometric bán trong suốt nhẹ (alpha ~0.40) CHỈ dành cho NV & Chủ quán
// Lớp 3: Huy hiệu micro vai trò (11px) góc đầu + Thanh thể lực siêu mảnh khi < 40%
// ============================================================================

type RoleRingKey = 'owner' | 'chef' | 'waiter' | 'janitor' | 'henri' | 'celestine';

const ROLE_RING_STYLE: Readonly<Record<RoleRingKey, { stroke: string; fill: string; badge: string }>> = {
  owner: { stroke: 'rgba(217, 119, 6, 0.56)', fill: 'rgba(250, 204, 21, 0.14)', badge: '#D97706' },
  chef: { stroke: 'rgba(234, 88, 12, 0.48)', fill: 'rgba(251, 146, 60, 0.12)', badge: '#EA580C' },
  waiter: { stroke: 'rgba(2, 132, 199, 0.46)', fill: 'rgba(56, 189, 248, 0.12)', badge: '#0284C7' },
  janitor: { stroke: 'rgba(5, 150, 105, 0.46)', fill: 'rgba(52, 211, 153, 0.12)', badge: '#059669' },
  henri: { stroke: 'rgba(124, 58, 237, 0.48)', fill: 'rgba(167, 139, 250, 0.13)', badge: '#7C3AED' },
  celestine: { stroke: 'rgba(14, 165, 233, 0.62)', fill: 'rgba(56, 189, 248, 0.16)', badge: '#0284C7' },
};

const footRingCache = new Map<RoleRingKey, CachedCanvas>();
const microBadgeCache = new Map<RoleRingKey, CachedCanvas>();

function resolveStaffRingKey(agent: SceneAgent): RoleRingKey | null {
  if (agent.kind === 'customer' || agent.kind === 'pedestrian') return null;
  if (agent.exclusiveSkillId === 'celestine_prism_butler') return 'celestine';
  if (agent.exclusiveSkillId === 'henri_multitask_heal') return 'henri';
  if (agent.kind === 'owner') return 'owner';
  if (agent.kind === 'chef') return 'chef';
  if (agent.kind === 'waiter') return 'waiter';
  if (agent.kind === 'janitor') return 'janitor';
  return null;
}

function getCachedFootRing(roleKey: RoleRingKey): CachedCanvas {
  const hit = footRingCache.get(roleKey);
  if (hit) return hit;
  const w = 72;
  const h = 40;
  const canvas = createOffscreenOrCanvas(w, h);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (ctx) {
    ctx.scale(2, 2);
    const st = ROLE_RING_STYLE[roleKey];
    ctx.fillStyle = st.fill;
    ctx.beginPath();
    ctx.ellipse(18, 10, 14.5, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.ellipse(18, 10, 14.5, 7.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  footRingCache.set(roleKey, canvas);
  return canvas;
}

function getCachedRoleMicroBadge(roleKey: RoleRingKey): CachedCanvas {
  const hit = microBadgeCache.get(roleKey);
  if (hit) return hit;
  const size = 28;
  const canvas = createOffscreenOrCanvas(size, size);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (ctx) {
    ctx.scale(2, 2);
    const st = ROLE_RING_STYLE[roleKey];
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.arc(7, 7, 5.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = st.badge;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = st.badge;
    if (roleKey === 'chef') {
      // Mũ bếp mini
      ctx.beginPath();
      ctx.arc(7, 6.2, 2.4, 0, Math.PI * 2);
      ctx.fillRect(4.8, 7.6, 4.4, 1.8);
      ctx.fill();
    } else if (roleKey === 'waiter') {
      // Nắp vòm phục vụ mini
      ctx.beginPath();
      ctx.arc(7, 8.2, 3.1, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(3.6, 8.5, 6.8, 1.2);
    } else if (roleKey === 'janitor') {
      // Dấu sao sạch bóng 4 cánh
      ctx.beginPath();
      ctx.moveTo(7, 3.6);
      ctx.lineTo(8.1, 6);
      ctx.lineTo(10.4, 7);
      ctx.lineTo(8.1, 8.1);
      ctx.lineTo(7, 10.4);
      ctx.lineTo(5.9, 8.1);
      ctx.lineTo(3.6, 7);
      ctx.lineTo(5.9, 6);
      ctx.closePath();
      ctx.fill();
    } else {
      // Vương miện / huy hiệu đa nhiệm mini
      ctx.beginPath();
      ctx.moveTo(4.2, 9.2);
      ctx.lineTo(4.8, 5.2);
      ctx.lineTo(7, 7.2);
      ctx.lineTo(9.2, 5.2);
      ctx.lineTo(9.8, 9.2);
      ctx.closePath();
      ctx.fill();
    }
  }
  microBadgeCache.set(roleKey, canvas);
  return canvas;
}

// LỚP 2: Vòng chân phân vai Isometric bán trong suốt dịu (KHÔNG vẽ cho thực khách)
export function drawSubtleStaffFootRing(
  ctx: CanvasRenderingContext2D,
  agent: SceneAgent,
  baseX: number,
  footY: number
): void {
  const roleKey = resolveStaffRingKey(agent);
  if (!roleKey) return;
  const ring = getCachedFootRing(roleKey);
  ctx.drawImage(ring, baseX - 18, footY - 10, 36, 20);
}

// LỚP 1: Đạo cụ cầm tay cố định cho mọi Nhân viên (kể cả khi đang rảnh / đi tuần)
export function drawStaffHandheldProp(
  ctx: CanvasRenderingContext2D,
  agent: SceneAgent,
  baseX: number,
  bodyY: number,
  dirSign: number,
  showRearBackOnly: boolean,
  isWalking: boolean,
  timeSec: number
): void {
  const isStaff = agent.kind === 'chef' || agent.kind === 'waiter' || agent.kind === 'janitor';
  const isOwnerCarrying = agent.kind === 'owner' && Boolean(agent.carryingDishes?.length);
  if (!isStaff && !isOwnerCarrying) return;

  const bob = isWalking ? Math.sin(agent.animPhase * 9) * 1.4 : 0;
  const carryingPlate =
    agent.platingPhase === 'to_counter' ||
    agent.platingPhase === 'to_counter_2' ||
    agent.platingPhase === 'to_direct_table' ||
    Boolean(agent.carryingDishes?.length);

  if (carryingPlate && !showRearBackOnly) {
    drawWaiterTray(ctx, baseX + dirSign * 13, bodyY - 2 + bob, agent.carryingColor);
    return;
  }

  if (agent.kind === 'waiter' && !showRearBackOnly) {
    if (agent.exclusiveSkillId === 'lorenzo_table_serenade') {
      // Nhạc Công Lorenzo luôn cầm cây đàn violin gỗ nâu nhỏ khi rảnh/đi dạo
      const vx = baseX + dirSign * 11.5;
      const vy = bodyY - 1 + bob;
      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(vx, vy + 1.5, 4.2, 5.5, dirSign * 0.25, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vx, vy - 4);
      ctx.lineTo(vx + dirSign * 3, vy - 9);
      ctx.stroke();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(vx - 5, vy + 3);
      ctx.lineTo(vx + 6, vy - 2);
      ctx.stroke();
    } else {
      // Phục vụ luôn cầm mâm bạc/vàng kể cả khi đứng chờ
      drawWaiterTray(ctx, baseX + dirSign * 12.5, bodyY - 1.5 + bob, undefined);
    }
    return;
  }

  if (agent.kind === 'chef' && !showRearBackOnly) {
    // Đầu bếp cầm chảo gang nhỏ bên tay khi đứng bếp / đi lại
    const px = baseX + dirSign * 12.5;
    const py = bodyY + 1 + bob;
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(baseX + dirSign * 7, py);
    ctx.lineTo(px, py - 1);
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(px + dirSign * 2, py - 1.5, 5.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, px + dirSign * 1, py - 2.3, 1.9, 0.8, -0.3, 0.55);
    return;
  }

  if (agent.kind === 'janitor') {
    const sweep = agent.state === 'working' ? Math.sin(timeSec * 12) * 3.5 : 0;
    drawJanitorBroom(ctx, baseX + dirSign * 11.5 + sweep, bodyY - 4);
  }
}

// LỚP 3: Huy hiệu vai trò micro (ẩn khi hiện Emote hoặc zoom xa) + Thanh thể lực khi < 40%
export function drawStaffMicroHud(
  ctx: CanvasRenderingContext2D,
  agent: SceneAgent,
  baseX: number,
  footY: number,
  headY: number,
  hasActivePopup: boolean,
  camZoom: number
): void {
  const roleKey = resolveStaffRingKey(agent);
  if (!roleKey || roleKey === 'owner') return;

  if (!hasActivePopup && camZoom >= 0.65) {
    const badge = getCachedRoleMicroBadge(roleKey);
    ctx.drawImage(badge, baseX + 8.5, headY - 22.5, 11.5, 11.5);
  }

  // Thanh thể lực siêu mảnh dưới chân CHỈ hiện khi thể lực < 40%
  if (agent.staffId && agent.stamina < 40) {
    const barW = 22;
    const barH = 3.2;
    const left = baseX - barW * 0.5;
    const top = footY + 7.5;
    const ratio = Math.max(0, Math.min(1, agent.stamina / 100));
    ctx.fillStyle = 'rgba(42, 24, 12, 0.72)';
    ctx.beginPath();
    ctx.roundRect(left - 0.8, top - 0.8, barW + 1.6, barH + 1.6, 2);
    ctx.fill();
    ctx.fillStyle = agent.stamina < 15 ? '#EF4444' : '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(left, top, barW * ratio, barH, 1.5);
    ctx.fill();
  }
}
