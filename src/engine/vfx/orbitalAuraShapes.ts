import type { OrbitalAuraPresetId } from '../../types/game';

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
  ctx.save();
  ctx.translate(cx, footY);
  ctx.scale(1, 0.5);

  ctx.fillStyle = spec.haloFill;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(timeSec * 0.42);
  ctx.strokeStyle = spec.ringColor;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.52;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.94, 0, Math.PI * 2);
  ctx.stroke();

  if (!compactOrFar) {
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 1.15;
    ctx.globalAlpha = 0.42;
    if (spec.haloMotif === 'lotus') {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72, radius * 0.21, radius * 0.1, a, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? radius * 0.88 : radius * 0.54;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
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
  const s = p.scale;
  ctx.save();
  ctx.globalAlpha = Math.min(0.92, p.alpha);
  ctx.translate(p.x, p.y);
  ctx.fillStyle = p.tintAlt ? spec.secondary : spec.primary;
  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 0.85;

  if (spec.glyph === 'star4') {
    const rO = 4.6 * s;
    const rI = 1.3 * s;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? rO : rI;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spec.glyph === 'petal') {
    ctx.rotate(p.rot);
    ctx.beginPath();
    ctx.moveTo(0, -3.8 * s);
    ctx.bezierCurveTo(3.4 * s, -2.4 * s, 3.2 * s, 2.4 * s, 0, 3.6 * s);
    ctx.bezierCurveTo(-3.2 * s, 2.4 * s, -3.4 * s, -2.4 * s, 0, -3.8 * s);
    ctx.fill();
    ctx.stroke();
  } else if (spec.glyph === 'crystal' || spec.glyph === 'ice_shard') {
    ctx.rotate(p.rot * 0.5);
    const h = (spec.glyph === 'ice_shard' ? 4.8 : 4.1) * s;
    const w = 2.3 * s;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spec.glyph === 'stardust') {
    const r = 2.2 * s;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spec.primary;
    ctx.beginPath();
    ctx.moveTo(-r * 1.9, 0);
    ctx.lineTo(r * 1.9, 0);
    ctx.moveTo(0, -r * 1.9);
    ctx.lineTo(0, r * 1.9);
    ctx.stroke();
  } else {
    ctx.rotate(Math.sin(p.rot) * 0.45);
    ctx.beginPath();
    ctx.moveTo(0, -4.4 * s);
    ctx.quadraticCurveTo(2.8 * s, 0, 0, 3.6 * s);
    ctx.quadraticCurveTo(-2.8 * s, 0, 0, -4.4 * s);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
