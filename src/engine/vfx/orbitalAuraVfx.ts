import type { OrbitalAuraPresetId, OrbitalAuraQuality } from '../../types/game';
import {
  AURA_SPECS,
  type AuraThemeSpec,
  drawBackSilkRibbonVector,
  drawBackVerticalShimmer,
  drawBackWingsVector,
  drawGroundHaloVector,
  drawOrbitalParticlesBatch,
  type PooledOrbitalParticle,
} from './orbitalAuraShapes';

// ============================================================================
// HÀO QUANG NGÔI SAO TO NGANG NGƯỜI V3.1.3 (FULL-BODY ORBIT + COMET TRAILS)
// Quỹ đạo xoắn ốc cao 85%-105% chiều cao Chibi/Bạch Kim, bán kính 1.3-1.4x thân,
// Object Pooling 0-GC (lên tới 36 hạt ở Ultra), tách 2 lớp Back/Front không che mắt!
// ============================================================================

const MAX_POOL_PARTICLES = 36;
const particlePool: PooledOrbitalParticle[] = Array.from({ length: MAX_POOL_PARTICLES }, () => ({
  x: 0,
  y: 0,
  z: 0,
  scale: 1,
  alpha: 1,
  rot: 0,
  tintAlt: false,
  isHero: false,
  trailX1: 0,
  trailY1: 0,
  trailX2: 0,
  trailY2: 0,
  trailX3: 0,
  trailY3: 0,
}));

function resolveParticleCount(
  spec: AuraThemeSpec,
  quality: OrbitalAuraQuality,
  camZoom: number,
  isUltraDensity: boolean
): number {
  if (quality === 'off') return 0;
  let count =
    quality === 'compact'
      ? 14
      : isUltraDensity
        ? spec.particleCountUltra
        : spec.particleCountHigh;
  if (camZoom < 0.52) count = Math.min(count, 12);
  else if (camZoom < 0.78) count = Math.min(count, 18);
  return Math.min(MAX_POOL_PARTICLES, count);
}

function evalOrbitPoint(
  _spec: AuraThemeSpec,
  baseX: number,
  footY: number,
  theta: number,
  phase: number,
  rx: number,
  ry: number,
  maxHeightPx: number,
  avoidEyeZone: boolean
): { x: number; y: number; z: number } {
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const spiralTight = 0.86 + Math.sin(phase * Math.PI) * 0.22;
  const floatY = 4 + phase * maxHeightPx;
  let x = baseX + cosT * rx * spiralTight;
  let y = footY - floatY + sinT * ry * spiralTight;

  // Giữ đôi mắt nhân vật luôn rõ nét: đẩy nhẹ sao lớn ở lớp trước ngang tầm mắt (y ~ footY - 40..56) vòng ra 2 bên vai/má
  if (avoidEyeZone && sinT > 0.22 && floatY > 38 && floatY < 58 && Math.abs(x - baseX) < 12) {
    const pushDir = cosT >= 0 ? 1 : -1;
    x += pushDir * (12 - Math.abs(x - baseX)) * 0.72;
    y += 2.5;
  }
  return { x, y, z: sinT };
}

function populateOrbitalPool(
  spec: AuraThemeSpec,
  count: number,
  baseX: number,
  footY: number,
  timeSec: number,
  radiusScale = 1,
  maxHeightPx = 66,
  avoidEyeZone = true
): void {
  const rx = spec.rx * radiusScale;
  const ry = spec.ry * radiusScale;
  const step = (Math.PI * 2) / count;

  for (let i = 0; i < count; i++) {
    const p = particlePool[i];
    const phase = (timeSec * spec.riseSpeed + i * 0.371) % 1;
    const theta = timeSec * spec.orbitSpeed + i * step + phase * 1.55;
    const isHero = i % 2 === 0;
    const cur = evalOrbitPoint(spec, baseX, footY, theta, phase, rx, ry, maxHeightPx, avoidEyeZone);

    p.x = cur.x;
    p.y = cur.y;
    p.z = cur.z;
    p.scale = (isHero ? 0.92 : 0.68) + (cur.z + 1) * 0.22;
    const fadeEdge = Math.sin(phase * Math.PI);
    p.alpha = Math.min(1, fadeEdge * (0.58 + (cur.z + 1) * 0.26));
    p.rot = theta * 0.85 + i;
    p.tintAlt = (i & 1) === 1;
    p.isHero = isHero;

    if (isHero) {
      const t1 = evalOrbitPoint(spec, baseX, footY, theta - 0.16, Math.max(0, phase - 0.025), rx, ry, maxHeightPx, avoidEyeZone);
      const t2 = evalOrbitPoint(spec, baseX, footY, theta - 0.33, Math.max(0, phase - 0.052), rx, ry, maxHeightPx, avoidEyeZone);
      const t3 = evalOrbitPoint(spec, baseX, footY, theta - 0.50, Math.max(0, phase - 0.080), rx, ry, maxHeightPx, avoidEyeZone);
      p.trailX1 = t1.x; p.trailY1 = t1.y;
      p.trailX2 = t2.x; p.trailY2 = t2.y;
      p.trailX3 = t3.x; p.trailY3 = t3.y;
    }
  }
}

// LỚP 1 & 2 (VẼ TRƯỚC NHÂN VẬT): Vòng sáng chân rõ + Luồng xoắn đứng sau lưng + Cánh/Lụa + Nửa cung sao sau (z < 0)
export function drawOrbitalAuraGroundAndBack(
  ctx: CanvasRenderingContext2D,
  presetId: OrbitalAuraPresetId,
  baseX: number,
  footY: number,
  bodyY: number,
  timeSec: number,
  camZoom: number,
  quality: OrbitalAuraQuality = 'high',
  isUltraDensity = false
): void {
  if (quality === 'off') return;
  const spec = AURA_SPECS[presetId];
  const count = resolveParticleCount(spec, quality, camZoom, isUltraDensity);
  const compactOrFar = quality === 'compact' || camZoom < 0.62;

  drawGroundHaloVector(ctx, spec, baseX, footY, 30, timeSec, compactOrFar);
  if (!compactOrFar) {
    drawBackVerticalShimmer(ctx, spec, baseX, footY, 64, timeSec);
  }
  if (spec.hasSilkRibbon && !compactOrFar) {
    drawBackSilkRibbonVector(ctx, spec, baseX, bodyY - 12, timeSec);
  }
  drawBackWingsVector(ctx, spec, baseX, bodyY - 8, timeSec, compactOrFar);

  populateOrbitalPool(spec, count, baseX, footY, timeSec, 1, 66, true);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, false);
}

// LỚP 3 (VẼ SAU NHÂN VẬT): Nửa cung sao lớn & đuôi sao băng phía trước (z >= 0) lượn ngang vai/thân không che mắt
export function drawOrbitalAuraFront(
  ctx: CanvasRenderingContext2D,
  presetId: OrbitalAuraPresetId,
  baseX: number,
  footY: number,
  timeSec: number,
  camZoom: number,
  quality: OrbitalAuraQuality = 'high',
  isUltraDensity = false
): void {
  if (quality === 'off') return;
  const spec = AURA_SPECS[presetId];
  const count = resolveParticleCount(spec, quality, camZoom, isUltraDensity);
  populateOrbitalPool(spec, count, baseX, footY, timeSec, 1, 66, true);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, true);
}

// Tách lớp Hào Quang Bạch Kim: Ground + Back (vẽ TRƯỚC vật phẩm) & Front Stars (vẽ SAU vật phẩm)
export function drawPlatinumItemOrbitalGlow(
  ctx: CanvasRenderingContext2D,
  presetId: OrbitalAuraPresetId,
  footCx: number,
  footCy: number,
  spanX: number,
  spanY: number,
  timeSec: number,
  camZoom: number,
  quality: OrbitalAuraQuality = 'high',
  isUltraDensity = false
): void {
  if (quality === 'off') return;
  const spec = AURA_SPECS[presetId];
  const isWide = spanX > 1 || spanY > 1;
  const radius = isWide ? 48 : 36;
  const compactOrFar = quality === 'compact' || camZoom < 0.62;
  drawGroundHaloVector(ctx, spec, footCx, footCy + 3, radius, timeSec * 0.8, compactOrFar);
  if (!compactOrFar) {
    drawBackVerticalShimmer(ctx, spec, footCx, footCy + 2, isWide ? 74 : 68, timeSec * 0.9);
  }
  const count = compactOrFar ? 10 : isUltraDensity ? 24 : 18;
  populateOrbitalPool(spec, count, footCx, footCy + 2, timeSec * 0.85, isWide ? 1.55 : 1.24, isWide ? 76 : 70, false);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, false);
}

export function drawPlatinumItemOrbitalFront(
  ctx: CanvasRenderingContext2D,
  presetId: OrbitalAuraPresetId,
  footCx: number,
  footCy: number,
  spanX: number,
  spanY: number,
  timeSec: number,
  camZoom: number,
  quality: OrbitalAuraQuality = 'high',
  isUltraDensity = false
): void {
  if (quality === 'off') return;
  const spec = AURA_SPECS[presetId];
  const isWide = spanX > 1 || spanY > 1;
  const compactOrFar = quality === 'compact' || camZoom < 0.62;
  const count = compactOrFar ? 10 : isUltraDensity ? 24 : 18;
  populateOrbitalPool(spec, count, footCx, footCy + 2, timeSec * 0.85, isWide ? 1.55 : 1.24, isWide ? 76 : 70, false);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, true);
}
