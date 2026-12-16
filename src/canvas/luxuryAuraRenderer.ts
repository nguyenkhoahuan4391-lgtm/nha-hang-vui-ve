import { type CachedCanvas, createOffscreenOrCanvas } from '../engine/fxSpriteCache';
import type { GachaRarity } from '../types/game';

// ============================================================================
// HỆ THỐNG VÒNG HÀO QUANG XOAY LUXURY KIỂU "HÀNG RONG" (60 FPS ZERO-GC CACHE)
// Pre-render toàn bộ vòng sáng & hạt sao lên OffscreenCanvas (0 shadowBlur/frame)
// ============================================================================

export type LuxuryAuraTier = 'purple' | 'red' | 'gold' | 'diamond' | 'platinum';

interface AuraPalette {
  outerGlow: string;
  ringPrimary: string;
  ringAccent: string;
  moteCore: string;
  moteGlow: string;
  staffMotes: number;
  furnMotes: number;
  isDoubleCounterRotate?: boolean;
}

const AURA_PALETTES: Readonly<Record<LuxuryAuraTier, AuraPalette>> = {
  purple: {
    outerGlow: 'rgba(168, 85, 247, 0.42)',
    ringPrimary: '#A855F7',
    ringAccent: '#FDE047',
    moteCore: '#FAF5FF',
    moteGlow: '#C084FC',
    staffMotes: 4,
    furnMotes: 2,
  },
  red: {
    outerGlow: 'rgba(239, 68, 68, 0.45)',
    ringPrimary: '#EF4444',
    ringAccent: '#FDBA74',
    moteCore: '#FFFBEB',
    moteGlow: '#FB923C',
    staffMotes: 5,
    furnMotes: 2,
  },
  gold: {
    outerGlow: 'rgba(234, 179, 8, 0.50)',
    ringPrimary: '#EAB308',
    ringAccent: '#FEF08A',
    moteCore: '#FFFFFF',
    moteGlow: '#FACC15',
    staffMotes: 6,
    furnMotes: 3,
  },
  diamond: {
    outerGlow: 'rgba(56, 189, 248, 0.55)',
    ringPrimary: '#38BDF8',
    ringAccent: '#E0F2FE',
    moteCore: '#FFFFFF',
    moteGlow: '#22D3EE',
    staffMotes: 6,
    furnMotes: 3,
    isDoubleCounterRotate: true,
  },
  platinum: {
    outerGlow: 'rgba(16, 185, 129, 0.46)',
    ringPrimary: '#10B981',
    ringAccent: '#E2E8F0',
    moteCore: '#FFFFFF',
    moteGlow: '#6EE7B7',
    staffMotes: 5,
    furnMotes: 2,
  },
};

const RING_SIZE = 128;
const MOTE_SIZE = 28;
const ringCache = new Map<string, CachedCanvas>();
const moteCache = new Map<LuxuryAuraTier, CachedCanvas>();

export function resolveLuxuryAuraTier(
  gachaRarity?: GachaRarity,
  isAchievementExclusive?: boolean
): LuxuryAuraTier | null {
  if (isAchievementExclusive) return 'platinum';
  if (
    gachaRarity === 'purple' ||
    gachaRarity === 'red' ||
    gachaRarity === 'gold' ||
    gachaRarity === 'diamond'
  ) {
    return gachaRarity;
  }
  return null;
}

function getCachedRingSprite(tier: LuxuryAuraTier, layer: 'outer' | 'inner'): CachedCanvas {
  const key = `${tier}:${layer}`;
  const hit = ringCache.get(key);
  if (hit) return hit;

  const canvas = createOffscreenOrCanvas(RING_SIZE, RING_SIZE);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (ctx) {
    const pal = AURA_PALETTES[tier];
    const c = RING_SIZE * 0.5;
    if (layer === 'outer') {
      // Quầng sáng nền mềm (chỉ bake 1 lần duy nhất lúc khởi tạo)
      const grad = ctx.createRadialGradient(c, c, 24, c, c, 60);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.62, pal.outerGlow);
      grad.addColorStop(0.84, 'rgba(255,255,255,0.16)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c, c, 60, 0, Math.PI * 2);
      ctx.fill();

      // Vòng năng lượng mảnh đồng tâm
      ctx.strokeStyle = pal.ringPrimary;
      ctx.lineWidth = 3.2;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(c, c, 46, 0, Math.PI * 2);
      ctx.stroke();

      // 3 cung lụa ánh sáng xoay cách điệu kiểu Hàng Rong
      const segs = tier === 'diamond' ? 4 : 3;
      const step = (Math.PI * 2) / segs;
      for (let i = 0; i < segs; i++) {
        const a0 = i * step;
        ctx.globalAlpha = 0.94;
        ctx.strokeStyle = pal.ringPrimary;
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(c, c, 48, a0, a0 + step * 0.56);
        ctx.stroke();

        ctx.strokeStyle = pal.ringAccent;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(c, c, 48, a0 + 0.08, a0 + step * 0.44);
        ctx.stroke();

        // Chấm tinh thể đầu cung xoay
        const dx = c + Math.cos(a0) * 48;
        const dy = c + Math.sin(a0) * 48;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(dx, dy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      // Lớp vòng trong xoay ngược chiều riêng cho Tier 4 Kim Cương Lam Băng
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 39 : 33;
        const x = c + Math.cos(ang) * r;
        const y = c + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI * 0.5) + 0.25;
        ctx.beginPath();
        ctx.arc(c, c, 36, a0, a0 + 0.72);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  ringCache.set(key, canvas);
  return canvas;
}

function getCachedMoteSprite(tier: LuxuryAuraTier): CachedCanvas {
  const hit = moteCache.get(tier);
  if (hit) return hit;

  const canvas = createOffscreenOrCanvas(MOTE_SIZE, MOTE_SIZE);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (ctx) {
    const pal = AURA_PALETTES[tier];
    const c = MOTE_SIZE * 0.5;
    const g = ctx.createRadialGradient(c, c, 1, c, c, 13);
    g.addColorStop(0, pal.moteCore);
    g.addColorStop(0.42, pal.moteGlow);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c, c, 13, 0, Math.PI * 2);
    ctx.fill();

    // Tinh thể sao 4 cánh sắc nét
    ctx.fillStyle = pal.moteCore;
    ctx.beginPath();
    const outer = tier === 'diamond' ? 9.5 : 8;
    const inner = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? outer : inner;
      const x = c + Math.cos(a) * r;
      const y = c + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  moteCache.set(tier, canvas);
  return canvas;
}

// 1. Vòng hào quang xoay rực rỡ dưới chân NHÂN VIÊN ĐỘC QUYỀN (kiểu VIP Hàng Rong)
export function drawExclusiveStaffLuxuryAura(
  ctx: CanvasRenderingContext2D,
  tier: LuxuryAuraTier,
  baseX: number,
  footY: number,
  timeSec: number
): void {
  const pal = AURA_PALETTES[tier];
  const radius = tier === 'diamond' ? 25 : 23;
  const outerRing = getCachedRingSprite(tier, 'outer');

  ctx.save();
  ctx.translate(baseX, footY);
  ctx.scale(1, 0.5);
  ctx.globalAlpha = 0.92;
  ctx.rotate(timeSec * 0.95);
  ctx.drawImage(outerRing, -radius, -radius, radius * 2, radius * 2);

  if (pal.isDoubleCounterRotate) {
    const innerRing = getCachedRingSprite(tier, 'inner');
    ctx.rotate(-timeSec * 2.25);
    ctx.drawImage(innerRing, -radius, -radius, radius * 2, radius * 2);
  }
  ctx.restore();

  // 4-6 hạt ánh sáng quỹ đạo xoay mượt quanh đế chân
  const mote = getCachedMoteSprite(tier);
  const count = pal.staffMotes;
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < count; i++) {
    const ang = timeSec * 1.45 + (i * Math.PI * 2) / count;
    const mx = baseX + Math.cos(ang) * (radius * 0.92);
    const my = footY + Math.sin(ang) * (radius * 0.45) - 2 - Math.abs(Math.sin(timeSec * 2.2 + i)) * 5;
    const sz = i % 2 === 0 ? 10 : 8;
    ctx.globalAlpha = prevAlpha * (0.72 + Math.sin(timeSec * 4 + i) * 0.24);
    ctx.drawImage(mote, mx - sz * 0.5, my - sz * 0.5, sz, sz);
  }
  ctx.globalAlpha = prevAlpha;
}

// 2. Vòng hào quang xoay dịu tinh tế ôm gọn chân đế NỘI THẤT ĐỘC QUYỀN (alpha ~0.38-0.46)
export function drawExclusiveFurnitureLuxuryAura(
  ctx: CanvasRenderingContext2D,
  tier: LuxuryAuraTier,
  footCx: number,
  footCy: number,
  spanX: number,
  spanY: number,
  timeSec: number
): void {
  const pal = AURA_PALETTES[tier];
  const radius = spanX > 1 || spanY > 1 ? 41 : 29;
  const outerRing = getCachedRingSprite(tier, 'outer');

  ctx.save();
  ctx.translate(footCx, footCy + 3);
  ctx.scale(1, 0.5);
  ctx.globalAlpha = tier === 'diamond' ? 0.46 : 0.40;
  ctx.rotate(timeSec * 0.55);
  ctx.drawImage(outerRing, -radius, -radius, radius * 2, radius * 2);

  if (pal.isDoubleCounterRotate) {
    const innerRing = getCachedRingSprite(tier, 'inner');
    ctx.rotate(-timeSec * 1.3);
    ctx.drawImage(innerRing, -radius, -radius, radius * 2, radius * 2);
  }
  ctx.restore();

  const mote = getCachedMoteSprite(tier);
  const count = pal.furnMotes;
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < count; i++) {
    const ang = timeSec * 0.85 + (i * Math.PI * 2) / count;
    const mx = footCx + Math.cos(ang) * (radius * 0.86);
    const my = footCy + 3 + Math.sin(ang) * (radius * 0.42);
    ctx.globalAlpha = prevAlpha * (0.55 + Math.sin(timeSec * 3.1 + i * 2) * 0.25);
    ctx.drawImage(mote, mx - 4.5, my - 4.5, 9, 9);
  }
  ctx.globalAlpha = prevAlpha;
}

// 3. Ánh lấp lánh nhỏ tinh tế quanh MÓN ĂN ĐỘC QUYỀN khi bày trên Quầy line
export function drawExclusiveDishCounterSparkles(
  ctx: CanvasRenderingContext2D,
  tier: LuxuryAuraTier,
  wx: number,
  wy: number,
  timeSec: number
): void {
  const mote = getCachedMoteSprite(tier);
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < 2; i++) {
    const ang = timeSec * 1.6 + i * Math.PI;
    const mx = wx + Math.cos(ang) * 14;
    const my = wy - 10 + Math.sin(ang) * 6;
    ctx.globalAlpha = prevAlpha * (0.65 + Math.sin(timeSec * 3.8 + i) * 0.25);
    ctx.drawImage(mote, mx - 4, my - 4, 8, 8);
  }
  ctx.globalAlpha = prevAlpha;
}
