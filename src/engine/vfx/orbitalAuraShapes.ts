import type { OrbitalAuraPresetId } from '../../types/game';
import { type CachedCanvas, createOffscreenOrCanvas } from '../fxSpriteCache';

const haloSpriteCache = new Map<string, CachedCanvas>();
const glyphSpriteCache = new Map<string, CachedCanvas>();

function getOrBakeHaloSprite(spec: AuraThemeSpec, detailed: boolean): CachedCanvas {
  const key = `${spec.glyph}|${spec.haloMotif}|${spec.ringColor}|${detailed ? 1 : 0}`;
  const hit = haloSpriteCache.get(key);
  if (hit) return hit;
  const size = 96;
  const half = 48;
  const r = 40;
  const c = createOffscreenOrCanvas(size, size);
  const g = c.getContext('2d') as CanvasRenderingContext2D | null;
  if (g) {
    g.translate(half, half);
    g.fillStyle = spec.haloFill;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = spec.ringColor;
    g.lineWidth = 2.4;
    g.globalAlpha = 0.56;
    g.beginPath();
    g.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    g.stroke();
    if (detailed) {
      g.strokeStyle = spec.accent;
      g.lineWidth = 1.6;
      g.globalAlpha = 0.44;
      if (spec.haloMotif === 'lotus') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          g.beginPath();
          g.ellipse(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.21, r * 0.1, a, 0, Math.PI * 2);
          g.stroke();
        }
      } else {
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? r * 0.88 : r * 0.54;
          if (i === 0) g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        g.closePath();
        g.stroke();
      }
    }
  }
  haloSpriteCache.set(key, c);
  return c;
}

function getOrBakeGlyphSprite(spec: AuraThemeSpec, tintAlt: boolean): CachedCanvas {
  const key = `${spec.glyph}|${tintAlt ? spec.secondary : spec.primary}|${spec.accent}`;
  const hit = glyphSpriteCache.get(key);
  if (hit) return hit;
  const size = 28;
  const half = 14;
  const c = createOffscreenOrCanvas(size, size);
  const g = c.getContext('2d') as CanvasRenderingContext2D | null;
  if (g) {
    g.translate(half, half);
    g.scale(2, 2);
    g.fillStyle = tintAlt ? spec.secondary : spec.primary;
    g.strokeStyle = spec.accent;
    g.lineWidth = 0.85;
    if (spec.glyph === 'star4') {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 4.6 : 1.3;
        if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath(); g.fill(); g.stroke();
    } else if (spec.glyph === 'petal') {
      g.beginPath();
      g.moveTo(0, -3.8);
      g.bezierCurveTo(3.4, -2.4, 3.2, 2.4, 0, 3.6);
      g.bezierCurveTo(-3.2, 2.4, -3.4, -2.4, 0, -3.8);
      g.fill(); g.stroke();
    } else if (spec.glyph === 'crystal' || spec.glyph === 'ice_shard') {
      const h = spec.glyph === 'ice_shard' ? 4.8 : 4.1;
      g.beginPath(); g.moveTo(0, -h); g.lineTo(2.3, 0); g.lineTo(0, h); g.lineTo(-2.3, 0); g.closePath();
      g.fill(); g.stroke();
    } else if (spec.glyph === 'stardust') {
      g.beginPath(); g.arc(0, 0, 2.2, 0, Math.PI * 2); g.fill();
      g.strokeStyle = spec.primary;
      g.beginPath(); g.moveTo(-4.1, 0); g.lineTo(4.1, 0); g.moveTo(0, -4.1); g.lineTo(0, 4.1); g.stroke();
    } else {
      g.beginPath(); g.moveTo(0, -4.4); g.quadraticCurveTo(2.8, 0, 0, 3.6); g.quadraticCurveTo(-2.8, 0, 0, -4.4);
      g.fill(); g.stroke();
    }
  }
  glyphSpriteCache.set(key, c);
  return c;
}

// ============================================================================
// CẤU HÌNH 6 PRESET HÀO QUANG BAY 2.5D & HÌNH VẼ VECTOR CANVAS 2D (TÁCH < 350)
// ============================================================================

export interface AuraThemeSpec {
  primary: string;
  secondary: string;
  accent: string;
  haloFill: string;
  ringColor: string;
  particleCountHigh: number;
  orbitSpeed: number;
  rx: number;
  ry: number;
  riseSpeed: number;
  glyph: 'star4' | 'petal' | 'crystal' | 'stardust' | 'ice_shard' | 'ember';
  haloMotif: 'star' | 'lotus';
  hasWings: 'none' | 'ice' | 'phoenix';
  hasSilkRibbon: boolean;
}

export interface PooledOrbitalParticle {
  x: number;
  y: number;
  z: number;
  scale: number;
  alpha: number;
  rot: number;
  tintAlt: boolean;
}

export const AURA_SPECS: Readonly<Record<OrbitalAuraPresetId, AuraThemeSpec>> = {
  platinum_stars: {
    primary: '#FFFFFF', secondary: '#E0F2FE', accent: '#7DD3FC',
    haloFill: 'rgba(186, 230, 253, 0.24)', ringColor: '#E2E8F0',
    particleCountHigh: 18, orbitSpeed: 1.15, rx: 25, ry: 9.5, riseSpeed: 0.42,
    glyph: 'star4', haloMotif: 'star', hasWings: 'none', hasSilkRibbon: true,
  },
  sakura_moon: {
    primary: '#FCE7F3', secondary: '#FBCFE8', accent: '#FDE68A',
    haloFill: 'rgba(251, 207, 232, 0.24)', ringColor: '#F9A8D4',
    particleCountHigh: 20, orbitSpeed: 1.05, rx: 26, ry: 10, riseSpeed: 0.36,
    glyph: 'petal', haloMotif: 'lotus', hasWings: 'none', hasSilkRibbon: true,
  },
  jade_celestial: {
    primary: '#A7F3D0', secondary: '#F8FAFC', accent: '#10B981',
    haloFill: 'rgba(52, 211, 153, 0.22)', ringColor: '#6EE7B7',
    particleCountHigh: 18, orbitSpeed: 1.22, rx: 25, ry: 9.5, riseSpeed: 0.46,
    glyph: 'crystal', haloMotif: 'lotus', hasWings: 'none', hasSilkRibbon: true,
  },
  imperial_gold: {
    primary: '#FEF3C7', secondary: '#FBBF24', accent: '#D97706',
    haloFill: 'rgba(251, 191, 36, 0.22)', ringColor: '#FCD34D',
    particleCountHigh: 24, orbitSpeed: 0.95, rx: 24, ry: 9.2, riseSpeed: 0.58,
    glyph: 'stardust', haloMotif: 'lotus', hasWings: 'none', hasSilkRibbon: false,
  },
  ice_crystal_wings: {
    primary: '#F0F9FF', secondary: '#BAE6FD', accent: '#38BDF8',
    haloFill: 'rgba(125, 211, 252, 0.24)', ringColor: '#BAE6FD',
    particleCountHigh: 16, orbitSpeed: 1.28, rx: 27, ry: 10, riseSpeed: 0.44,
    glyph: 'ice_shard', haloMotif: 'star', hasWings: 'ice', hasSilkRibbon: false,
  },
  phoenix_ember: {
    primary: '#FDBA74', secondary: '#FB923C', accent: '#BE123C',
    haloFill: 'rgba(251, 146, 60, 0.22)', ringColor: '#FDBA74',
    particleCountHigh: 20, orbitSpeed: 1.32, rx: 26, ry: 9.8, riseSpeed: 0.54,
    glyph: 'ember', haloMotif: 'star', hasWings: 'phoenix', hasSilkRibbon: true,
  },
};

export function drawGroundHaloVector(
  ctx: CanvasRenderingContext2D,
  spec: AuraThemeSpec,
  cx: number,
  footY: number,
  radius: number,
  timeSec: number,
  compactOrFar: boolean
): void {
  const sprite = getOrBakeHaloSprite(spec, !compactOrFar);
  ctx.save();
  ctx.translate(cx, footY);
  ctx.scale(1, 0.5);
  ctx.rotate(timeSec * 0.42);
  const drawR = radius * 1.15;
  ctx.drawImage(sprite, -drawR, -drawR, drawR * 2, drawR * 2);
  ctx.restore();
}

export function drawBackWingsVector(
  ctx: CanvasRenderingContext2D,
  spec: AuraThemeSpec,
  baseX: number,
  bodyY: number,
  timeSec: number,
  compactOrFar: boolean
): void {
  if (spec.hasWings === 'none') return;
  const flap = Math.sin(timeSec * 3.2) * 0.16;
  const wy = bodyY - 9;

  ctx.save();
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(baseX + side * 6.5, wy);
    ctx.scale(side, 1);
    ctx.rotate(-0.18 + flap);

    if (spec.hasWings === 'ice') {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.56)';
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(22, -16);
      ctx.lineTo(29, -6);
      ctx.lineTo(18, 2);
      ctx.lineTo(23, 7);
      ctx.lineTo(8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!compactOrFar) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.moveTo(2, -1);
        ctx.lineTo(17, -11);
        ctx.lineTo(12, 1);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(15, -10);
        ctx.lineTo(27, -18);
        ctx.moveTo(19, -4);
        ctx.lineTo(31, -7);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.42)';
      ctx.strokeStyle = 'rgba(190, 18, 60, 0.68)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.quadraticCurveTo(15, -16, 27, -11);
      ctx.quadraticCurveTo(18, -2, 22, 4);
      ctx.quadraticCurveTo(11, 5, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawBackSilkRibbonVector(
  ctx: CanvasRenderingContext2D,
  spec: AuraThemeSpec,
  baseX: number,
  bodyY: number,
  timeSec: number
): void {
  const wave = Math.sin(timeSec * 2.4) * 4.5;
  ctx.save();
  ctx.strokeStyle = spec.secondary;
  ctx.lineWidth = 2.0;
  ctx.globalAlpha = 0.56;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX - 23, bodyY - 2 + wave * 0.6);
  ctx.bezierCurveTo(baseX - 11, bodyY - 17 - wave, baseX + 11, bodyY - 15 + wave, baseX + 23, bodyY - 1 - wave * 0.6);
  ctx.stroke();

  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 1.05;
  ctx.globalAlpha = 0.48;
  ctx.beginPath();
  ctx.moveTo(baseX - 20, bodyY + 3 - wave * 0.5);
  ctx.bezierCurveTo(baseX - 8, bodyY - 10 + wave * 0.7, baseX + 9, bodyY - 9 - wave * 0.7, baseX + 21, bodyY + 4 + wave * 0.4);
  ctx.stroke();
  ctx.restore();
}

export function drawOrbitalParticleGlyph(
  ctx: CanvasRenderingContext2D,
  spec: AuraThemeSpec,
  p: PooledOrbitalParticle
): void {
  if (p.alpha <= 0.04) return;
  const sprite = getOrBakeGlyphSprite(spec, p.tintAlt);
  const drawSize = 14 * p.scale;
  const prevAlpha = ctx.globalAlpha;
  ctx.globalAlpha = prevAlpha * Math.min(0.92, p.alpha);
  ctx.drawImage(sprite, Math.round(p.x - drawSize * 0.5), Math.round(p.y - drawSize * 0.5), drawSize, drawSize);
  ctx.globalAlpha = prevAlpha;
}
