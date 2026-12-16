import { type CachedCanvas, createOffscreenOrCanvas } from '../engine/fxSpriteCache';
import type { GachaRarity } from '../types/game';

// ============================================================================
// VÒNG HÀO QUANG XOAY LUXURY 2 LỚP KIỂU "HÀNG RONG" (60 FPS ZERO-GC CACHE)
// Pre-render lõi sáng, viền năng lượng & hạt sao lên OffscreenCanvas (0 shadowBlur)
// ============================================================================

export type LuxuryAuraTier = 'purple' | 'red' | 'gold' | 'diamond' | 'platinum';

interface AuraPalette {
  outerGlow: string;
  coreWash: string;
  ringDark: string;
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
    outerGlow: 'rgba(139, 92, 246, 0.52)', coreWash: 'rgba(243, 232, 255, 0.44)',
    ringDark: '#6D28D9', ringPrimary: '#8B5CF6', ringAccent: '#F5D0FE',
    moteCore: '#FFFFFF', moteGlow: '#A855F7', staffMotes: 6, furnMotes: 3,
  },
  red: {
    outerGlow: 'rgba(220, 38, 38, 0.54)', coreWash: 'rgba(254, 226, 226, 0.44)',
    ringDark: '#991B1B', ringPrimary: '#DC2626', ringAccent: '#FDBA74',
    moteCore: '#FFFFFF', moteGlow: '#FB7185', staffMotes: 7, furnMotes: 3,
  },
  gold: {
    outerGlow: 'rgba(234, 179, 8, 0.58)', coreWash: 'rgba(254, 249, 195, 0.48)',
    ringDark: '#A16207', ringPrimary: '#EAB308', ringAccent: '#FEF08A',
    moteCore: '#FFFFFF', moteGlow: '#FACC15', staffMotes: 7, furnMotes: 4,
  },
  diamond: {
    outerGlow: 'rgba(2, 132, 199, 0.62)', coreWash: 'rgba(224, 242, 254, 0.54)',
    ringDark: '#0369A1', ringPrimary: '#0284C7', ringAccent: '#BAE6FD',
    moteCore: '#FFFFFF', moteGlow: '#38BDF8', staffMotes: 8, furnMotes: 4,
    isDoubleCounterRotate: true,
  },
  platinum: {
    outerGlow: 'rgba(16, 185, 129, 0.54)', coreWash: 'rgba(236, 253, 245, 0.48)',
    ringDark: '#047857', ringPrimary: '#10B981', ringAccent: '#E2E8F0',
    moteCore: '#FFFFFF', moteGlow: '#34D399', staffMotes: 6, furnMotes: 3,
  },
};

const RING_SIZE = 160;
const MOTE_SIZE = 32;
const ringCache = new Map<string, CachedCanvas>();
const moteCache = new Map<LuxuryAuraTier, CachedCanvas>();

export function resolveLuxuryAuraTier(
  gachaRarity?: GachaRarity,
  isAchievementExclusive?: boolean
): LuxuryAuraTier | null {
  if (isAchievementExclusive) return 'platinum';
  if (gachaRarity === 'purple' || gachaRarity === 'red' || gachaRarity === 'gold' || gachaRarity === 'diamond') {
    return gachaRarity;
  }
  return null;
}

function getCachedRingSprite(tier: LuxuryAuraTier, layer: 'core' | 'outer' | 'inner'): CachedCanvas {
  const key = `${tier}:${layer}`;
  const hit = ringCache.get(key);
  if (hit) return hit;

  const canvas = createOffscreenOrCanvas(RING_SIZE, RING_SIZE);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (ctx) {
    const pal = AURA_PALETTES[tier];
    const c = RING_SIZE * 0.5;
    if (layer === 'core') {
      const wash = ctx.createRadialGradient(c, c, 12, c, c, 74);
      wash.addColorStop(0, 'rgba(255,255,255,0.06)');
      wash.addColorStop(0.55, pal.coreWash);
      wash.addColorStop(0.76, pal.outerGlow);
      wash.addColorStop(0.92, 'rgba(255,255,255,0.12)');
      wash.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = wash;
      ctx.beginPath();
      ctx.arc(c, c, 74, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pal.ringDark;
      ctx.lineWidth = 2.8;
      ctx.globalAlpha = 0.62;
      ctx.beginPath();
      ctx.arc(c, c, 64, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.6;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(c, c, 52, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = pal.ringAccent;
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 0.84;
      ctx.beginPath();
      ctx.arc(c, c, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (layer === 'outer') {
      ctx.strokeStyle = pal.ringPrimary;
      ctx.lineWidth = 4.6;
      ctx.globalAlpha = 0.86;
      ctx.beginPath();
      ctx.arc(c, c, 58, 0, Math.PI * 2);
      ctx.stroke();

      const segs = tier === 'diamond' ? 4 : 3;
      const step = (Math.PI * 2) / segs;
      ctx.lineCap = 'round';
      for (let i = 0; i < segs; i++) {
        const a0 = i * step;
        ctx.globalAlpha = 0.96;
        ctx.strokeStyle = pal.ringDark;
        ctx.lineWidth = 8.4;
        ctx.beginPath();
        ctx.arc(c, c, 59, a0, a0 + step * 0.58);
        ctx.stroke();

        ctx.strokeStyle = pal.ringPrimary;
        ctx.lineWidth = 6.2;
        ctx.beginPath();
        ctx.arc(c, c, 59, a0 + 0.02, a0 + step * 0.54);
        ctx.stroke();

        ctx.strokeStyle = pal.ringAccent;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(c, c, 59, a0 + 0.06, a0 + step * 0.42);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(c + Math.cos(a0) * 59, c + Math.sin(a0) * 59, 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 4.4;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 49 : 40;
        const x = c + Math.cos(ang) * r;
        const y = c + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI * 0.5) + 0.22;
        ctx.beginPath();
        ctx.arc(c, c, 44, a0, a0 + 0.78);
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
    const g = ctx.createRadialGradient(c, c, 1, c, c, 15);
    g.addColorStop(0, pal.moteCore);
    g.addColorStop(0.42, pal.moteGlow);
    g.addColorStop(0.75, pal.outerGlow);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c, c, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.moteCore;
    ctx.strokeStyle = pal.ringDark;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    const outer = tier === 'diamond' ? 11.2 : 9.8;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? outer : 2.8;
      const x = c + Math.cos(a) * r;
      const y = c + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  moteCache.set(tier, canvas);
  return canvas;
}

export function drawExclusiveStaffLuxuryAura(
  ctx: CanvasRenderingContext2D,
  tier: LuxuryAuraTier,
  baseX: number,
  footY: number,
  timeSec: number
): void {
  const pal = AURA_PALETTES[tier];
  const radius = tier === 'diamond' ? 27 : 25;
  const coreRing = getCachedRingSprite(tier, 'core');
  const outerRing = getCachedRingSprite(tier, 'outer');

  ctx.save();
  ctx.translate(baseX, footY);
  ctx.scale(1, 0.5);
  ctx.globalAlpha = 0.84 + Math.sin(timeSec * 3.1) * 0.06;
  ctx.drawImage(coreRing, -radius, -radius, radius * 2, radius * 2);
  ctx.globalAlpha = 0.92;
  ctx.rotate(timeSec * 1.15);
  ctx.drawImage(outerRing, -radius, -radius, radius * 2, radius * 2);
  if (pal.isDoubleCounterRotate) {
    ctx.rotate(-timeSec * 2.45);
    ctx.drawImage(getCachedRingSprite(tier, 'inner'), -radius, -radius, radius * 2, radius * 2);
  }
  ctx.restore();

  // 6–8 hạt sao/tia sáng bay nổi quanh thân dưới (không che mặt)
  const mote = getCachedMoteSprite(tier);
  const count = pal.staffMotes;
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < count; i++) {
    const ang = timeSec * 1.55 + (i * Math.PI * 2) / count;
    const rise = (timeSec * 0.85 + i * 0.37) % 1;
    const mx = baseX + Math.cos(ang) * (radius * (0.86 + (i % 2) * 0.1));
    const my = footY + Math.sin(ang) * (radius * 0.44) - 2 - rise * 15;
    const sz = i % 2 === 0 ? 11.5 : 8.8;
    ctx.globalAlpha = prevAlpha * (0.35 + Math.sin(rise * Math.PI) * 0.65);
    ctx.drawImage(mote, mx - sz * 0.5, my - sz * 0.5, sz, sz);
  }
  ctx.globalAlpha = prevAlpha;
}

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
  const radius = spanX > 1 || spanY > 1 ? 43 : 31;
  ctx.save();
  ctx.translate(footCx, footCy + 3);
  ctx.scale(1, 0.5);
  ctx.globalAlpha = tier === 'diamond' ? 0.54 : 0.48;
  ctx.drawImage(getCachedRingSprite(tier, 'core'), -radius, -radius, radius * 2, radius * 2);
  ctx.globalAlpha = tier === 'diamond' ? 0.60 : 0.54;
  ctx.rotate(timeSec * 0.65);
  ctx.drawImage(getCachedRingSprite(tier, 'outer'), -radius, -radius, radius * 2, radius * 2);
  if (pal.isDoubleCounterRotate) {
    ctx.rotate(-timeSec * 1.45);
    ctx.drawImage(getCachedRingSprite(tier, 'inner'), -radius, -radius, radius * 2, radius * 2);
  }
  ctx.restore();

  const mote = getCachedMoteSprite(tier);
  const count = pal.furnMotes;
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < count; i++) {
    const ang = timeSec * 0.95 + (i * Math.PI * 2) / count;
    const mx = footCx + Math.cos(ang) * (radius * 0.88);
    const my = footCy + 3 + Math.sin(ang) * (radius * 0.43) - (i % 2) * 2.5;
    const sz = i % 2 === 0 ? 10.5 : 8.5;
    ctx.globalAlpha = prevAlpha * (0.62 + Math.sin(timeSec * 3.4 + i * 1.9) * 0.30);
    ctx.drawImage(mote, mx - sz * 0.5, my - sz * 0.5, sz, sz);
  }
  ctx.globalAlpha = prevAlpha;
}

export function drawExclusiveDishCounterSparkles(
  ctx: CanvasRenderingContext2D,
  tier: LuxuryAuraTier,
  wx: number,
  wy: number,
  timeSec: number
): void {
  const mote = getCachedMoteSprite(tier);
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < 3; i++) {
    const ang = timeSec * 1.65 + (i * Math.PI * 2) / 3;
    const mx = wx + Math.cos(ang) * 14.5;
    const my = wy - 10 + Math.sin(ang) * 6.2;
    ctx.globalAlpha = prevAlpha * (0.68 + Math.sin(timeSec * 3.8 + i) * 0.25);
    ctx.drawImage(mote, mx - 4.5, my - 4.5, 9, 9);
  }
  ctx.globalAlpha = prevAlpha;
}
