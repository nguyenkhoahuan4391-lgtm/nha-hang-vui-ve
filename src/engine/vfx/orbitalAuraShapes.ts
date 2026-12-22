import { type CachedCanvas, createOffscreenOrCanvas } from '../fxSpriteCache';
import { drawWaterSunGlint } from './livingWaterVfx';
import type { HierarchicalAuraSpec } from './auraTierConfig';

// ============================================================================
// HÀO QUANG PHÂN CẤP V3.1.4 — VECTOR SẮC NÉT LÕI TRẮNG CACHE OFFSCREENCANVAS
// 5 kiểu vòng chân tăng tiến + 4 kiểu cánh năng lượng (chỉ Nhân viên/Chủ quán)
// + Tia tinh thể đứng & vương miện sao đỉnh (riêng cho Vật phẩm đặc biệt)
// ============================================================================

const haloSpriteCache = new Map<string, CachedCanvas>();
const innerCrystalCache = new Map<string, CachedCanvas>();
const glyphSpriteCache = new Map<string, CachedCanvas>();

export interface PooledOrbitalParticle {
  x: number; y: number; z: number; scale: number; alpha: number; rot: number;
  tintAlt: boolean; isHero: boolean;
  trailX1: number; trailY1: number; trailX2: number; trailY2: number; trailX3: number; trailY3: number;
}

export function clearOrbitalAuraSpriteCaches(): void {
  haloSpriteCache.clear();
  innerCrystalCache.clear();
  glyphSpriteCache.clear();
}

function createSmallSprite(size: number): { canvas: CachedCanvas; ctx: CanvasRenderingContext2D | null } {
  const canvas = createOffscreenOrCanvas(size, size);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
  return { canvas, ctx };
}

function getOrBakeHaloSprite(spec: HierarchicalAuraSpec, detailed: boolean): CachedCanvas {
  const key = `v314|${spec.key}|${spec.ringStyle}|${detailed ? 1 : 0}`;
  const hit = haloSpriteCache.get(key);
  if (hit) return hit;

  const size = 128;
  const half = 64;
  const r = 52;
  const { canvas: c, ctx: g } = createSmallSprite(size);
  if (g) {
    g.translate(half, half);
    const radG = g.createRadialGradient(0, 0, r * 0.14, 0, 0, r * 1.12);
    radG.addColorStop(0, spec.haloFill); radG.addColorStop(0.68, spec.haloFill); radG.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = radG; g.beginPath(); g.arc(0, 0, r * 1.12, 0, Math.PI * 2); g.fill();
    g.strokeStyle = spec.accent; g.lineWidth = spec.rank >= 4 ? 3.4 : spec.rank >= 2 ? 2.8 : 2.3; g.globalAlpha = spec.rank >= 4 ? 0.84 : 0.74;
    g.beginPath(); g.arc(0, 0, r * 0.94, 0, Math.PI * 2); g.stroke();
    if (spec.rank >= 2) {
      g.strokeStyle = '#FFFFFF'; g.lineWidth = spec.rank >= 4 ? 2.0 : 1.5; g.globalAlpha = 0.88;
      g.beginPath(); g.arc(0, 0, r * 0.85, 0, Math.PI * 2); g.stroke();
    }

    if (spec.ringStyle === 'double' && detailed) {
      g.strokeStyle = spec.ringColor;
      g.lineWidth = 1.6;
      g.globalAlpha = 0.70;
      g.beginPath(); g.arc(0, 0, r * 0.70, 0, Math.PI * 2); g.stroke();
    } else if (spec.ringStyle === 'ornate' && detailed) {
      g.strokeStyle = spec.ringColor;
      g.lineWidth = 1.8;
      g.globalAlpha = 0.72;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        g.beginPath();
        g.ellipse(Math.cos(a) * r * 0.67, Math.sin(a) * r * 0.67, r * 0.21, r * 0.10, a, 0, Math.PI * 2);
        g.stroke();
      }
    } else if ((spec.ringStyle === 'counter_crystal' || spec.ringStyle === 'platinum_pinnacle') && detailed) {
      g.strokeStyle = spec.ringColor;
      g.lineWidth = 1.9;
      g.globalAlpha = 0.72;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 0.89 : r * 0.52;
        if (i === 0) g.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      g.closePath(); g.stroke();
      if (spec.ringStyle === 'platinum_pinnacle') {
        g.strokeStyle = '#FFFFFF';
        g.lineWidth = 1.2;
        g.globalAlpha = 0.86;
        g.beginPath(); g.arc(0, 0, r * 0.64, 0, Math.PI * 2); g.stroke();
      }
    }
  }
  haloSpriteCache.set(key, c);
  return c;
}

function getOrBakeCounterCrystalInner(spec: HierarchicalAuraSpec): CachedCanvas {
  const key = `v314in|${spec.key}`;
  const hit = innerCrystalCache.get(key);
  if (hit) return hit;
  const { canvas: c, ctx: g } = createSmallSprite(128);
  if (g) {
    g.translate(64, 64);
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 2.0;
    g.globalAlpha = 0.82;
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI * 0.5) + 0.18;
      g.beginPath(); g.arc(0, 0, 38, a0, a0 + 0.78); g.stroke();
    }
  }
  innerCrystalCache.set(key, c);
  return c;
}

function getOrBakeGlyphSprite(spec: HierarchicalAuraSpec, tintAlt: boolean): CachedCanvas {
  const key = `v314g|${spec.glyph}|${tintAlt ? spec.secondary : spec.primary}|${spec.accent}`;
  const hit = glyphSpriteCache.get(key);
  if (hit) return hit;

  const size = 64;
  const half = 32;
  const { canvas: c, ctx: g } = createSmallSprite(size);
  if (g) {
    g.translate(half, half);
    const auraG = g.createRadialGradient(0, 0, 2, 0, 0, 27);
    auraG.addColorStop(0, '#FFFFFF'); auraG.addColorStop(0.28, spec.glowRgba); auraG.addColorStop(0.64, spec.haloFill); auraG.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = auraG; g.beginPath(); g.arc(0, 0, 27, 0, Math.PI * 2); g.fill();
    g.fillStyle = tintAlt ? spec.secondary : spec.primary; g.strokeStyle = spec.accent; g.lineWidth = 2.2; g.lineJoin = 'round';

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
      g.closePath(); g.fill(); g.stroke();
    } else if (spec.glyph === 'petal') {
      g.beginPath();
      g.moveTo(0, -17);
      g.bezierCurveTo(14, -9, 13, 10, 0, 16);
      g.bezierCurveTo(-13, 10, -14, -9, 0, -17);
      g.fill(); g.stroke();
    } else if (spec.glyph === 'crystal' || spec.glyph === 'ice_shard') {
      const h = spec.glyph === 'ice_shard' ? 20.5 : 18.0;
      const w = spec.glyph === 'ice_shard' ? 9.5 : 10.5;
      g.beginPath();
      g.moveTo(0, -h); g.lineTo(w, 0); g.lineTo(0, h); g.lineTo(-w, 0);
      g.closePath(); g.fill(); g.stroke();
    } else {
      g.beginPath();
      g.moveTo(0, -19); g.quadraticCurveTo(12, -1, 0, 15); g.quadraticCurveTo(-12, -1, 0, -19);
      g.fill(); g.stroke();
    }

    // Lõi trắng tinh khiết tạo cảm giác pha lê trong sắc giống chuẩn ★ Khoa Huan
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.arc(0, 0, 4.4, 0, Math.PI * 2); g.fill();
  }
  glyphSpriteCache.set(key, c);
  return c;
}

export function drawGroundHaloVector(
  ctx: CanvasRenderingContext2D, spec: HierarchicalAuraSpec, cx: number, footY: number, radius: number, timeSec: number, compactOrFar: boolean
): void {
  const sprite = getOrBakeHaloSprite(spec, !compactOrFar);
  ctx.save();
  ctx.translate(cx, footY);
  ctx.scale(1, 0.5);
  ctx.rotate(timeSec * (spec.rank >= 4 ? 0.62 : 0.45));
  const drawR = radius * 1.26;
  ctx.drawImage(sprite, -drawR, -drawR, drawR * 2, drawR * 2);
  if (!compactOrFar && (spec.ringStyle === 'counter_crystal' || spec.ringStyle === 'platinum_pinnacle')) {
    ctx.rotate(-timeSec * 1.38);
    ctx.drawImage(getOrBakeCounterCrystalInner(spec), -drawR, -drawR, drawR * 2, drawR * 2);
  }
  ctx.restore();
}

export function drawBackVerticalShimmer(
  ctx: CanvasRenderingContext2D, spec: HierarchicalAuraSpec, baseX: number, footY: number, heightPx: number, timeSec: number
): void {
  ctx.save();
  const pulse = 0.65 + Math.sin(timeSec * 2.8) * 0.25;
  ctx.lineCap = 'round';
  for (let s = 0; s < 2; s++) {
    const dir = s === 0 ? 1 : -1;
    ctx.strokeStyle = s === 0 ? spec.trailRgba : spec.glowRgba;
    ctx.lineWidth = s === 0 ? 2.4 : 1.5;
    ctx.globalAlpha = (s === 0 ? 0.34 : 0.24) * pulse;
    ctx.beginPath();
    for (let step = 0; step <= 8; step++) {
      const f = step / 8;
      const y = footY - 4 - f * heightPx;
      const x = baseX + Math.sin(f * Math.PI * 2.2 + timeSec * 2.1 * dir + s * Math.PI) * (14 + Math.sin(f * Math.PI) * 10);
      if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// CHỈ DÀNH CHO NHÂN VIÊN & CHỦ QUÁN — TUYỆT ĐỐI KHÔNG GẮN LÊN BÀN GHẾ / ĐỒ VẬT
export function drawBackWingsVector(
  ctx: CanvasRenderingContext2D, spec: HierarchicalAuraSpec, baseX: number, bodyY: number, timeSec: number, compactOrFar: boolean
): void {
  if (spec.wingStyle === 'none') return;
  const flap = Math.sin(timeSec * 3.1) * 0.14;
  const wy = bodyY - 11;
  ctx.save();
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(baseX + side * 7.2, wy);
    ctx.scale(side, 1);
    ctx.rotate(-0.16 + flap);
    if (spec.wingStyle === 'gold_crest') {
      // Cánh năng lượng nhỏ tinh xảo dành cho Bậc Vàng (Huyền Thoại Hòm quay)
      ctx.fillStyle = 'rgba(254, 240, 138, 0.72)'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(18, -14); ctx.lineTo(23, -4); ctx.lineTo(14, 3); ctx.lineTo(17, 7); ctx.lineTo(6, 7);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (spec.wingStyle === 'ice_crystal') {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.76)'; ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(26, -19); ctx.lineTo(34, -7); ctx.lineTo(21, 3); ctx.lineTo(27, 9); ctx.lineTo(9, 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (spec.wingStyle === 'platinum_wings') {
      // Đôi cánh pha lê Bạch Kim 2 tầng sắc nét cho Nhân viên Thành tựu cao cấp (Arthur) & Danh vọng
      ctx.fillStyle = 'rgba(248, 250, 252, 0.84)'; ctx.strokeStyle = spec.accent; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(28, -21); ctx.lineTo(36, -8); ctx.lineTo(23, 3); ctx.lineTo(29, 10); ctx.lineTo(10, 11);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'; ctx.strokeStyle = spec.ringColor; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(20, -14); ctx.lineTo(16, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.62)'; ctx.strokeStyle = 'rgba(225, 29, 72, 0.84)'; ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(0, 1); ctx.quadraticCurveTo(18, -19, 32, -13); ctx.quadraticCurveTo(21, -2, 26, 5); ctx.quadraticCurveTo(12, 6, 0, 7);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (!compactOrFar && spec.wingStyle !== 'platinum_wings') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath(); ctx.moveTo(3, -1); ctx.lineTo(15, -10); ctx.lineTo(11, 1); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawBackSilkRibbonVector(
  ctx: CanvasRenderingContext2D, spec: HierarchicalAuraSpec, baseX: number, bodyY: number, timeSec: number
): void {
  const wave = Math.sin(timeSec * 2.4) * 5.0;
  ctx.save();
  ctx.strokeStyle = spec.secondary; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.64; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX - 28, bodyY - 4 + wave * 0.6);
  ctx.bezierCurveTo(baseX - 13, bodyY - 22 - wave, baseX + 13, bodyY - 20 + wave, baseX + 28, bodyY - 2 - wave * 0.6);
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.62; ctx.stroke();
  ctx.restore();
}

// CHỈ DÀNH CHO VẬT PHẨM ĐẶC BIỆT (Hòm quay T2–T4, Thành tựu cao cấp & 6 Quà Bạch Kim):
// Tia sáng tinh thể dâng cao ngang thân vật phẩm (thay cho cánh nhân vật -> hợp lý & nổi bật!)
export function drawFurnitureVerticalCrystalBeams(
  ctx: CanvasRenderingContext2D, spec: HierarchicalAuraSpec, footCx: number, footCy: number,
  radius: number, heightPx: number, timeSec: number
): void {
  if (spec.itemBeamCount <= 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < spec.itemBeamCount; i++) {
    const p = (timeSec * 0.42 + i / spec.itemBeamCount) % 1;
    const ang = (i / spec.itemBeamCount) * Math.PI * 2 + timeSec * 0.35;
    const bx = footCx + Math.cos(ang) * radius * 0.72;
    const by = footCy + Math.sin(ang) * radius * 0.32;
    const alpha = Math.sin(p * Math.PI) * (spec.rank >= 4 ? 0.44 : 0.32);
    if (alpha < 0.03) continue;
    const topY = by - heightPx * (0.55 + p * 0.45);
    ctx.strokeStyle = spec.glowRgba;
    ctx.lineWidth = spec.rank >= 4 ? 3.2 : 2.2;
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, topY); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = alpha * 0.9;
    ctx.beginPath(); ctx.moveTo(bx, by - 4); ctx.lineTo(bx, topY + 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawFurnitureTopGleam(
  ctx: CanvasRenderingContext2D, spec: HierarchicalAuraSpec, cx: number, topY: number, timeSec: number
): void {
  if (!spec.hasTopGleam) return;
  drawWaterSunGlint(ctx, cx, topY, timeSec * 2.6 + cx * 0.03, spec.rank >= 5 ? 6.4 : 5.0);
}

export function drawOrbitalParticlesBatch(
  ctx: CanvasRenderingContext2D, spec: HierarchicalAuraSpec, pool: readonly PooledOrbitalParticle[],
  count: number, wantFront: boolean, allowTrails: boolean
): void {
  const prevAlpha = ctx.globalAlpha;
  if (allowTrails && spec.hasCometTrails) {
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
  }

  const mainSprite = getOrBakeGlyphSprite(spec, false);
  const altSprite = getOrBakeGlyphSprite(spec, true);
  for (let i = 0; i < count; i++) {
    const p = pool[i];
    if (p.alpha <= 0.04 || (wantFront ? p.z < 0 : p.z >= 0)) continue;
    const drawSize = (p.isHero ? spec.heroSizePx : spec.smallSizePx) * p.scale;
    ctx.globalAlpha = prevAlpha * Math.min(0.98, p.alpha);
    ctx.drawImage(p.tintAlt ? altSprite : mainSprite, Math.round(p.x - drawSize * 0.5), Math.round(p.y - drawSize * 0.5), drawSize, drawSize);
  }
  ctx.globalAlpha = prevAlpha;
}
