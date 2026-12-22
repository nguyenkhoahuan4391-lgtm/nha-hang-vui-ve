import type { OrbitalAuraPresetId } from '../../types/game';
import { type CachedCanvas, createOffscreenOrCanvas } from '../fxSpriteCache';

// ============================================================================
// HÀO QUANG NGÔI SAO TO NGANG NGƯỜI V3.1.3 — SPRITE GLOW CACHE 64×64 (0 SHADOWBLUR)
// Lõi trắng tinh khiết + viền màu bão hòa cao + quầng sáng rõ nổi bật giữa đám đông!
// ============================================================================

const haloSpriteCache = new Map<string, CachedCanvas>();
const glyphSpriteCache = new Map<string, CachedCanvas>();

export function clearOrbitalAuraSpriteCaches(): void {
  haloSpriteCache.clear();
  glyphSpriteCache.clear();
}

function createResilientSmallSprite(size: number): { canvas: CachedCanvas; ctx: CanvasRenderingContext2D | null } {
  const canvas = createOffscreenOrCanvas(size, size);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  return { canvas, ctx };
}

export interface AuraThemeSpec {
  primary: string; secondary: string; accent: string;
  glowRgba: string; trailRgba: string; haloFill: string; ringColor: string;
  particleCountHigh: number; particleCountUltra: number;
  orbitSpeed: number; rx: number; ry: number; riseSpeed: number;
  glyph: 'star4' | 'petal' | 'crystal' | 'stardust' | 'ice_shard' | 'ember';
  haloMotif: 'star' | 'lotus'; hasWings: 'none' | 'ice' | 'phoenix'; hasSilkRibbon: boolean;
}

export interface PooledOrbitalParticle {
  x: number; y: number; z: number; scale: number; alpha: number; rot: number;
  tintAlt: boolean; isHero: boolean;
  trailX1: number; trailY1: number; trailX2: number; trailY2: number; trailX3: number; trailY3: number;
}

export const AURA_SPECS: Readonly<Record<OrbitalAuraPresetId, AuraThemeSpec>> = {
  platinum_stars: {
    primary: '#FFFFFF', secondary: '#BAE6FD', accent: '#38BDF8',
    glowRgba: 'rgba(125, 211, 252, 0.85)', trailRgba: 'rgba(186, 230, 253, 0.72)',
    haloFill: 'rgba(186, 230, 253, 0.34)', ringColor: '#E0F2FE',
    particleCountHigh: 22, particleCountUltra: 32, orbitSpeed: 1.24, rx: 35, ry: 13.5, riseSpeed: 0.38,
    glyph: 'star4', haloMotif: 'star', hasWings: 'none', hasSilkRibbon: true,
  },
  sakura_moon: {
    primary: '#FFF1F2', secondary: '#F9A8D4', accent: '#F43F5E',
    glowRgba: 'rgba(244, 114, 182, 0.85)', trailRgba: 'rgba(251, 207, 232, 0.72)',
    haloFill: 'rgba(251, 207, 232, 0.34)', ringColor: '#F472B6',
    particleCountHigh: 24, particleCountUltra: 34, orbitSpeed: 1.12, rx: 36, ry: 14.0, riseSpeed: 0.34,
    glyph: 'petal', haloMotif: 'lotus', hasWings: 'none', hasSilkRibbon: true,
  },
  jade_celestial: {
    primary: '#ECFDF5', secondary: '#6EE7B7', accent: '#059669',
    glowRgba: 'rgba(16, 185, 129, 0.85)', trailRgba: 'rgba(110, 231, 183, 0.72)',
    haloFill: 'rgba(52, 211, 153, 0.32)', ringColor: '#34D399',
    particleCountHigh: 22, particleCountUltra: 32, orbitSpeed: 1.28, rx: 35, ry: 13.5, riseSpeed: 0.42,
    glyph: 'crystal', haloMotif: 'lotus', hasWings: 'none', hasSilkRibbon: true,
  },
  imperial_gold: {
    primary: '#FFFBEB', secondary: '#FDE047', accent: '#D97706',
    glowRgba: 'rgba(250, 204, 21, 0.90)', trailRgba: 'rgba(253, 224, 71, 0.76)',
    haloFill: 'rgba(251, 191, 36, 0.34)', ringColor: '#FACC15',
    particleCountHigh: 26, particleCountUltra: 36, orbitSpeed: 1.05, rx: 34, ry: 13.0, riseSpeed: 0.48,
    glyph: 'stardust', haloMotif: 'lotus', hasWings: 'none', hasSilkRibbon: true,
  },
  ice_crystal_wings: {
    primary: '#F0F9FF', secondary: '#7DD3FC', accent: '#0284C7',
    glowRgba: 'rgba(56, 189, 248, 0.88)', trailRgba: 'rgba(125, 211, 252, 0.74)',
    haloFill: 'rgba(125, 211, 252, 0.34)', ringColor: '#38BDF8',
    particleCountHigh: 22, particleCountUltra: 32, orbitSpeed: 1.32, rx: 37, ry: 14.2, riseSpeed: 0.40,
    glyph: 'ice_shard', haloMotif: 'star', hasWings: 'ice', hasSilkRibbon: false,
  },
  phoenix_ember: {
    primary: '#FFF7ED', secondary: '#FB923C', accent: '#E11D48',
    glowRgba: 'rgba(249, 115, 22, 0.88)', trailRgba: 'rgba(253, 186, 116, 0.76)',
    haloFill: 'rgba(251, 146, 60, 0.34)', ringColor: '#FB923C',
    particleCountHigh: 24, particleCountUltra: 34, orbitSpeed: 1.36, rx: 36, ry: 13.8, riseSpeed: 0.48,
    glyph: 'ember', haloMotif: 'star', hasWings: 'phoenix', hasSilkRibbon: true,
  },
};

function getOrBakeHaloSprite(spec: AuraThemeSpec, detailed: boolean): CachedCanvas {
  const key = `v313|${spec.glyph}|${spec.haloMotif}|${spec.ringColor}|${detailed ? 1 : 0}`;
  const hit = haloSpriteCache.get(key);
  if (hit) return hit;
  const size = 128;
  const half = 64;
  const r = 52;
  const { canvas: c, ctx: g } = createResilientSmallSprite(size);
  if (g) {
    g.translate(half, half);
    const radG = g.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.12);
    radG.addColorStop(0, spec.haloFill);
    radG.addColorStop(0.68, spec.haloFill);
    radG.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = radG;
    g.beginPath();
    g.arc(0, 0, r * 1.12, 0, Math.PI * 2);
    g.fill();

    // Vòng ngoài bão hòa rõ nét + vòng lõi sáng trắng bên trong
    g.strokeStyle = spec.accent;
    g.lineWidth = 3.2;
    g.globalAlpha = 0.78;
    g.beginPath();
    g.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 1.6;
    g.globalAlpha = 0.84;
    g.beginPath();
    g.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    g.stroke();

    if (detailed) {
      g.strokeStyle = spec.ringColor;
      g.lineWidth = 1.8;
      g.globalAlpha = 0.62;
      if (spec.haloMotif === 'lotus') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          g.beginPath();
          g.ellipse(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, r * 0.22, r * 0.11, a, 0, Math.PI * 2);
          g.stroke();
        }
      } else {
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? r * 0.88 : r * 0.50;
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
  const key = `v313|${spec.glyph}|${tintAlt ? spec.secondary : spec.primary}|${spec.accent}`;
  const hit = glyphSpriteCache.get(key);
  if (hit) return hit;
  // Sprite 64x64 pre-baked glow + ngôi sao lớn lõi trắng + viền màu bão hòa -> 0 shadowBlur trong 60 FPS!
  const size = 64;
  const half = 32;
  const { canvas: c, ctx: g } = createResilientSmallSprite(size);
  if (g) {
    g.translate(half, half);
    // 1. Quầng sáng tỏa mềm xung quanh ngôi sao (pre-baked radial)
    const auraG = g.createRadialGradient(0, 0, 2, 0, 0, 28);
    auraG.addColorStop(0, '#FFFFFF');
    auraG.addColorStop(0.28, spec.glowRgba);
    auraG.addColorStop(0.65, spec.haloFill);
    auraG.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = auraG;
    g.beginPath();
    g.arc(0, 0, 28, 0, Math.PI * 2);
    g.fill();

    // 2. Hình ngôi sao 4/5 cánh hoặc biểu tượng chủ đề cỡ lớn sắc nét (bán kính 18px trên canvas 64x64)
    g.fillStyle = tintAlt ? spec.secondary : spec.primary;
    g.strokeStyle = spec.accent;
    g.lineWidth = 2.2;
    g.lineJoin = 'round';

    if (spec.glyph === 'star4' || spec.glyph === 'stardust') {
      const spikes = spec.glyph === 'stardust' ? 5 : 4;
      const outerR = 19.5;
      const innerR = spikes === 5 ? 7.6 : 5.4;
      g.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i * Math.PI) / spikes - Math.PI * 0.5;
        const r = i % 2 === 0 ? outerR : innerR;
        if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fill();
      g.stroke();
    } else if (spec.glyph === 'petal') {
      g.beginPath();
      g.moveTo(0, -17);
      g.bezierCurveTo(14, -9, 13, 10, 0, 16);
      g.bezierCurveTo(-13, 10, -14, -9, 0, -17);
      g.fill();
      g.stroke();
    } else if (spec.glyph === 'crystal' || spec.glyph === 'ice_shard') {
      const h = spec.glyph === 'ice_shard' ? 20 : 17.5;
      g.beginPath();
      g.moveTo(0, -h); g.lineTo(10, 0); g.lineTo(0, h); g.lineTo(-10, 0);
      g.closePath();
      g.fill();
      g.stroke();
    } else {
      g.beginPath();
      g.moveTo(0, -19); g.quadraticCurveTo(12, -1, 0, 15); g.quadraticCurveTo(-12, -1, 0, -19);
      g.fill();
      g.stroke();
    }

    // 3. Lõi trắng sáng tinh khiết giữa tâm giúp nổi bật mạnh trên cả High lẫn Ultra Bloom!
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.arc(0, 0, 4.4, 0, Math.PI * 2);
    g.fill();
  }
  glyphSpriteCache.set(key, c);
  return c;
}

export function drawGroundHaloVector(
  ctx: CanvasRenderingContext2D, spec: AuraThemeSpec, cx: number, footY: number, radius: number, timeSec: number, compactOrFar: boolean
): void {
  const sprite = getOrBakeHaloSprite(spec, !compactOrFar);
  ctx.save();
  ctx.translate(cx, footY);
  ctx.scale(1, 0.5);
  ctx.rotate(timeSec * 0.52);
  const drawR = radius * 1.28;
  ctx.drawImage(sprite, -drawR, -drawR, drawR * 2, drawR * 2);
  ctx.restore();
}

export function drawBackVerticalShimmer(
  ctx: CanvasRenderingContext2D, spec: AuraThemeSpec, baseX: number, footY: number, heightPx: number, timeSec: number
): void {
  ctx.save();
  const pulse = 0.65 + Math.sin(timeSec * 2.8) * 0.25;
  ctx.lineCap = 'round';
  for (let s = 0; s < 2; s++) {
    const dir = s === 0 ? 1 : -1;
    ctx.strokeStyle = s === 0 ? spec.trailRgba : spec.glowRgba;
    ctx.lineWidth = s === 0 ? 2.6 : 1.7;
    ctx.globalAlpha = (s === 0 ? 0.36 : 0.26) * pulse;
    ctx.beginPath();
    for (let step = 0; step <= 8; step++) {
      const f = step / 8;
      const y = footY - 4 - f * heightPx;
      const x = baseX + Math.sin(f * Math.PI * 2.2 + timeSec * 2.1 * dir + s * Math.PI) * (16 + Math.sin(f * Math.PI) * 11);
      if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBackWingsVector(
  ctx: CanvasRenderingContext2D, spec: AuraThemeSpec, baseX: number, bodyY: number, timeSec: number, compactOrFar: boolean
): void {
  if (spec.hasWings === 'none') return;
  const flap = Math.sin(timeSec * 3.2) * 0.16;
  const wy = bodyY - 12;
  ctx.save();
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(baseX + side * 7.5, wy);
    ctx.scale(side, 1);
    ctx.rotate(-0.18 + flap);
    if (spec.hasWings === 'ice') {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.68)'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -19); ctx.lineTo(34, -7); ctx.lineTo(21, 3); ctx.lineTo(27, 9); ctx.lineTo(9, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.54)'; ctx.strokeStyle = 'rgba(225, 29, 72, 0.78)'; ctx.lineWidth = 1.45;
      ctx.beginPath(); ctx.moveTo(0, 1); ctx.quadraticCurveTo(18, -19, 32, -13); ctx.quadraticCurveTo(21, -2, 26, 5); ctx.quadraticCurveTo(12, 6, 0, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (!compactOrFar) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath(); ctx.moveTo(3, -1); ctx.lineTo(18, -12); ctx.lineTo(13, 1); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawBackSilkRibbonVector(
  ctx: CanvasRenderingContext2D, spec: AuraThemeSpec, baseX: number, bodyY: number, timeSec: number
): void {
  const wave = Math.sin(timeSec * 2.4) * 5.2;
  ctx.save();
  ctx.strokeStyle = spec.secondary; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.66; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX - 30, bodyY - 4 + wave * 0.6);
  ctx.bezierCurveTo(baseX - 14, bodyY - 24 - wave, baseX + 14, bodyY - 22 + wave, baseX + 30, bodyY - 2 - wave * 0.6);
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.25; ctx.globalAlpha = 0.62; ctx.stroke();
  ctx.restore();
}

export function drawOrbitalParticlesBatch(
  ctx: CanvasRenderingContext2D,
  spec: AuraThemeSpec,
  pool: readonly PooledOrbitalParticle[],
  count: number,
  wantFront: boolean
): void {
  const prevAlpha = ctx.globalAlpha;
  // Gom toàn bộ vệt đuôi sao băng của cùng nửa vòng thành 1 lệnh stroke() duy nhất (giảm 18x draw call -> 60 FPS với 20 NV!)
  ctx.strokeStyle = spec.trailRgba;
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.6;
  ctx.globalAlpha = prevAlpha * 0.56;
  ctx.beginPath();
  let hasTrails = false;
  for (let i = 0; i < count; i++) {
    const p = pool[i];
    if (p.alpha <= 0.04 || !p.isHero || (wantFront ? p.z < 0 : p.z >= 0)) continue;
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.trailX1, p.trailY1, p.trailX2, p.trailY2);
    ctx.lineTo(p.trailX3, p.trailY3);
    hasTrails = true;
  }
  if (hasTrails) ctx.stroke();

  const mainSprite = getOrBakeGlyphSprite(spec, false);
  const altSprite = getOrBakeGlyphSprite(spec, true);
  for (let i = 0; i < count; i++) {
    const p = pool[i];
    if (p.alpha <= 0.04 || (wantFront ? p.z < 0 : p.z >= 0)) continue;
    const drawSize = (p.isHero ? 27 : 15) * p.scale;
    ctx.globalAlpha = prevAlpha * Math.min(0.98, p.alpha);
    ctx.drawImage(p.tintAlt ? altSprite : mainSprite, Math.round(p.x - drawSize * 0.5), Math.round(p.y - drawSize * 0.5), drawSize, drawSize);
  }
  ctx.globalAlpha = prevAlpha;
}
