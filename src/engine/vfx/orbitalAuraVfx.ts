import type { OrbitalAuraPresetId, OrbitalAuraQuality } from '../../types/game';
import {
  AURA_SPECS,
  type AuraThemeSpec,
  drawBackSilkRibbonVector,
  drawBackWingsVector,
  drawGroundHaloVector,
  drawOrbitalParticleGlyph,
  type PooledOrbitalParticle,
} from './orbitalAuraShapes';

// ============================================================================
// HIỆU ỨNG HÀO QUANG BAY 2.5D "HÀNG RONG HD" — 100% CANVAS 2D VECTOR HIGH-DPI
// Tách lớp chuẩn xác: Ground Halo + Back-Layer (trước NV) & Front-Layer (sau NV)
// Object Pooling 0-GC (12–24 hạt/aura), Auto-LOD theo zoom & tùy chỉnh Cao/Tinh gọn/Tắt
// ============================================================================

const MAX_POOL_PARTICLES = 24;
const particlePool: PooledOrbitalParticle[] = Array.from({ length: MAX_POOL_PARTICLES }, () => ({
  x: 0,
  y: 0,
  z: 0,
  scale: 1,
  alpha: 1,
  rot: 0,
  tintAlt: false,
}));

function resolveParticleCount(spec: AuraThemeSpec, quality: OrbitalAuraQuality, camZoom: number): number {
  if (quality === 'off') return 0;
  let count = quality === 'compact' ? 12 : spec.particleCountHigh;
  if (camZoom < 0.72) count = Math.max(12, Math.round(count * 0.68));
  return Math.min(MAX_POOL_PARTICLES, count);
}

// Tính quỹ đạo xoắn ốc 3D giả lập ngay vào Object Pool tái sử dụng (0 cấp phát mảng mỗi frame)
function populateOrbitalPool(
  spec: AuraThemeSpec,
  count: number,
  baseX: number,
  footY: number,
  timeSec: number,
  radiusScale = 1
): void {
  const rx = spec.rx * radiusScale;
  const ry = spec.ry * radiusScale;
  const step = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) {
    const p = particlePool[i];
    const phase = (timeSec * spec.riseSpeed + i * 0.371) % 1;
    const theta = timeSec * spec.orbitSpeed + i * step + phase * 1.45;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const spiralTight = 0.84 + Math.sin(phase * Math.PI) * 0.24;
    const floatY = spec.glyph === 'stardust' ? 3 + phase * 32 : 5 + phase * 24;
    const frontFaceDrop = sinT > 0.25 ? sinT * 5.5 : 0;

    p.x = baseX + cosT * rx * spiralTight;
    p.y = footY - floatY + frontFaceDrop + sinT * ry * spiralTight;
    p.z = sinT;
    p.scale = 0.66 + (sinT + 1) * 0.25;
    p.alpha = Math.sin(phase * Math.PI) * (0.34 + (sinT + 1) * 0.31);
    p.rot = theta * 0.8 + i;
    p.tintAlt = (i & 1) === 1;
  }
}

// LỚP 1 & 2 (VẼ TRƯỚC NHÂN VẬT): Ground Halo 2:1 + Dải lụa/Cánh sau lưng + Nửa cung sau (z < 0)
export function drawOrbitalAuraGroundAndBack(
  ctx: CanvasRenderingContext2D,
  presetId: OrbitalAuraPresetId,
  baseX: number,
  footY: number,
  bodyY: number,
  timeSec: number,
  camZoom: number,
  quality: OrbitalAuraQuality = 'high'
): void {
  if (quality === 'off') return;
  const spec = AURA_SPECS[presetId];
  const count = resolveParticleCount(spec, quality, camZoom);
  const compactOrFar = quality === 'compact' || camZoom < 0.72;

  drawGroundHaloVector(ctx, spec, baseX, footY, 24, timeSec, compactOrFar);
  if (spec.hasSilkRibbon && !compactOrFar) {
    drawBackSilkRibbonVector(ctx, spec, baseX, bodyY, timeSec);
  }
  drawBackWingsVector(ctx, spec, baseX, bodyY, timeSec, compactOrFar);

  populateOrbitalPool(spec, count, baseX, footY, timeSec, 1);
  for (let i = 0; i < count; i++) {
    if (particlePool[i].z < 0) {
      drawOrbitalParticleGlyph(ctx, spec, particlePool[i]);
    }
  }
}

// LỚP 3 (VẼ SAU NHÂN VẬT): Nửa cung phía trước (z >= 0) — giữ rõ khuôn mặt nhân vật
export function drawOrbitalAuraFront(
  ctx: CanvasRenderingContext2D,
  presetId: OrbitalAuraPresetId,
  baseX: number,
  footY: number,
  timeSec: number,
  camZoom: number,
  quality: OrbitalAuraQuality = 'high'
): void {
  if (quality === 'off') return;
  const spec = AURA_SPECS[presetId];
  const count = resolveParticleCount(spec, quality, camZoom);
  populateOrbitalPool(spec, count, baseX, footY, timeSec, 1);
  for (let i = 0; i < count; i++) {
    if (particlePool[i].z >= 0) {
      drawOrbitalParticleGlyph(ctx, spec, particlePool[i]);
    }
  }
}

// Tỏa sáng nhẹ quanh vật phẩm Bạch Kim đặt trên sàn (đồng bộ 6 Preset Hào Quang)
export function drawPlatinumItemOrbitalGlow(
  ctx: CanvasRenderingContext2D,
  presetId: OrbitalAuraPresetId,
  footCx: number,
  footCy: number,
  spanX: number,
  spanY: number,
  timeSec: number,
  camZoom: number,
  quality: OrbitalAuraQuality = 'high'
): void {
  if (quality === 'off') return;
  const spec = AURA_SPECS[presetId];
  const radius = spanX > 1 || spanY > 1 ? 42 : 30;
  const compactOrFar = quality === 'compact' || camZoom < 0.72;
  drawGroundHaloVector(ctx, spec, footCx, footCy + 3, radius, timeSec * 0.8, compactOrFar);

  const count = camZoom < 0.5 ? 4 : compactOrFar ? 8 : 12;
  populateOrbitalPool(spec, count, footCx, footCy + 2, timeSec * 0.85, spanX > 1 || spanY > 1 ? 1.45 : 1.12);
  for (let i = 0; i < count; i++) {
    drawOrbitalParticleGlyph(ctx, spec, particlePool[i]);
  }
}
