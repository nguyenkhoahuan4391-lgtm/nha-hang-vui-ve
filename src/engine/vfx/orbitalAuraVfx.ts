import type {
  FurnitureCatalogItem,
  GraphicsQualityPreset,
  OrbitalAuraPresetId,
  OrbitalAuraQuality,
  SceneAgent,
} from '../../types/game';
import {
  type HierarchicalAuraSpec,
  resolveAgentHierarchicalAuraSpec,
  resolveFurnitureHierarchicalAuraSpec,
  resolveTierParticleCount,
} from './auraTierConfig';
import {
  drawBackSilkRibbonVector,
  drawBackVerticalShimmer,
  drawBackWingsVector,
  drawFurnitureTopGleam,
  drawFurnitureVerticalCrystalBeams,
  drawGroundHaloVector,
  drawOrbitalParticlesBatch,
  type PooledOrbitalParticle,
} from './orbitalAuraShapes';

// ============================================================================
// HỆ THỐNG HÀO QUANG PHÂN CẤP 2 LỚP BACK/FRONT V3.1.4 (ZERO-GC 60 FPS)
// - Nhân viên & Chủ quán: vòng chân theo bậc + cánh/luồng dọc + tinh thể bay ngang thân (né mắt)
// - Vật phẩm đặc biệt: vòng bệ đỡ khớp footprint + tia tinh thể đứng + sao quay quanh đỉnh (0 cánh)
// ============================================================================

const MAX_POOL_PARTICLES = 24;
const particlePool: PooledOrbitalParticle[] = Array.from({ length: MAX_POOL_PARTICLES }, () => ({
  x: 0, y: 0, z: 0, scale: 1, alpha: 1, rot: 0, tintAlt: false, isHero: false,
  trailX1: 0, trailY1: 0, trailX2: 0, trailY2: 0, trailX3: 0, trailY3: 0,
}));

function evalOrbitPoint(
  baseX: number,
  footY: number,
  theta: number,
  phase: number,
  rx: number,
  ry: number,
  minHeightPx: number,
  maxHeightPx: number,
  avoidEyeZone: boolean
): { x: number; y: number; z: number } {
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const spiralTight = 0.88 + Math.sin(phase * Math.PI) * 0.20;
  const floatY = minHeightPx + phase * Math.max(8, maxHeightPx - minHeightPx);
  let x = baseX + cosT * rx * spiralTight;
  let y = footY - floatY + sinT * ry * spiralTight;

  // Giữ đôi mắt Chibi luôn rõ nét ở lớp trước
  if (avoidEyeZone && sinT > 0.22 && floatY > 38 && floatY < 58 && Math.abs(x - baseX) < 12) {
    const pushDir = cosT >= 0 ? 1 : -1;
    x += pushDir * (12 - Math.abs(x - baseX)) * 0.72;
    y += 2.4;
  }
  return { x, y, z: sinT };
}

function populateOrbitalPool(
  spec: HierarchicalAuraSpec,
  count: number,
  baseX: number,
  footY: number,
  timeSec: number,
  radiusScale: number,
  minH: number,
  maxH: number,
  avoidEyeZone: boolean
): void {
  const rx = spec.rx * radiusScale;
  const ry = spec.ry * radiusScale;
  const step = (Math.PI * 2) / Math.max(1, count);

  for (let i = 0; i < count; i++) {
    const p = particlePool[i];
    const phase = (timeSec * spec.riseSpeed + i * 0.371) % 1;
    const theta = timeSec * spec.orbitSpeed + i * step + phase * 1.45;
    const isHero = i % 2 === 0;
    const cur = evalOrbitPoint(baseX, footY, theta, phase, rx, ry, minH, maxH, avoidEyeZone);

    p.x = cur.x;
    p.y = cur.y;
    p.z = cur.z;
    p.scale = (isHero ? 0.92 : 0.70) + (cur.z + 1) * 0.20;
    const fadeEdge = Math.sin(phase * Math.PI);
    p.alpha = Math.min(1, fadeEdge * (0.62 + (cur.z + 1) * 0.24));
    p.rot = theta * 0.8 + i;
    p.tintAlt = (i & 1) === 1;
    p.isHero = isHero;

    if (isHero && spec.hasCometTrails) {
      const t1 = evalOrbitPoint(baseX, footY, theta - 0.16, Math.max(0, phase - 0.025), rx, ry, minH, maxH, avoidEyeZone);
      const t2 = evalOrbitPoint(baseX, footY, theta - 0.33, Math.max(0, phase - 0.052), rx, ry, minH, maxH, avoidEyeZone);
      const t3 = evalOrbitPoint(baseX, footY, theta - 0.50, Math.max(0, phase - 0.080), rx, ry, minH, maxH, avoidEyeZone);
      p.trailX1 = t1.x; p.trailY1 = t1.y;
      p.trailX2 = t2.x; p.trailY2 = t2.y;
      p.trailX3 = t3.x; p.trailY3 = t3.y;
    }
  }
}

export function drawAgentTieredAuraBack(
  ctx: CanvasRenderingContext2D,
  agent: Pick<SceneAgent, 'kind' | 'gachaRarity' | 'isAchievementExclusive'>,
  equippedPreset: OrbitalAuraPresetId | null,
  baseX: number,
  footY: number,
  bodyY: number,
  timeSec: number,
  camZoom: number,
  graphicsQuality: GraphicsQualityPreset,
  userAuraQuality: OrbitalAuraQuality
): HierarchicalAuraSpec | null {
  if (userAuraQuality === 'off') return null;
  const spec = resolveAgentHierarchicalAuraSpec(agent, equippedPreset);
  if (!spec) return null;

  const isCompact = userAuraQuality === 'compact' || graphicsQuality === 'medium';
  const far = camZoom < 0.60;
  const count = Math.min(
    MAX_POOL_PARTICLES,
    resolveTierParticleCount(spec, false, graphicsQuality, userAuraQuality, camZoom)
  );
  const haloRadius = spec.rank >= 4 ? 30 : spec.rank >= 2 ? 27 : 24;

  drawGroundHaloVector(ctx, spec, baseX, footY, haloRadius, timeSec, far);
  if (spec.hasBackShimmer && !isCompact && !far) {
    drawBackVerticalShimmer(ctx, spec, baseX, footY, spec.maxHeightPx - 6, timeSec);
  }
  if (spec.hasSilkRibbon && !isCompact && !far) {
    drawBackSilkRibbonVector(ctx, spec, baseX, bodyY - 12, timeSec);
  }
  drawBackWingsVector(ctx, spec, baseX, bodyY - 8, timeSec, isCompact || far);

  populateOrbitalPool(spec, count, baseX, footY, timeSec, 1, spec.minHeightPx, spec.maxHeightPx, true);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, false, !isCompact);
  return spec;
}

export function drawAgentTieredAuraFront(
  ctx: CanvasRenderingContext2D,
  spec: HierarchicalAuraSpec | null,
  baseX: number,
  footY: number,
  timeSec: number,
  camZoom: number,
  graphicsQuality: GraphicsQualityPreset,
  userAuraQuality: OrbitalAuraQuality
): void {
  if (!spec || userAuraQuality === 'off') return;
  const isCompact = userAuraQuality === 'compact' || graphicsQuality === 'medium';
  const count = Math.min(
    MAX_POOL_PARTICLES,
    resolveTierParticleCount(spec, false, graphicsQuality, userAuraQuality, camZoom)
  );
  populateOrbitalPool(spec, count, baseX, footY, timeSec, 1, spec.minHeightPx, spec.maxHeightPx, true);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, true, !isCompact);
}

export function drawFurnitureTieredAuraBack(
  ctx: CanvasRenderingContext2D,
  catalog: Pick<FurnitureCatalogItem, 'gachaRarity' | 'isAchievementExclusive' | 'linkedAuraPresetId'>,
  footCx: number,
  footCy: number,
  spanX: number,
  spanY: number,
  timeSec: number,
  camZoom: number,
  graphicsQuality: GraphicsQualityPreset,
  userAuraQuality: OrbitalAuraQuality
): HierarchicalAuraSpec | null {
  if (userAuraQuality === 'off') return null;
  const spec = resolveFurnitureHierarchicalAuraSpec(catalog);
  if (!spec) return null;

  const isCompact = userAuraQuality === 'compact' || graphicsQuality === 'medium';
  const far = camZoom < 0.58;
  const footprintScale = spanX > 1 && spanY > 1 ? 1.65 : spanX > 1 || spanY > 1 ? 1.42 : 1.08;
  const pedestalR = (spec.rank >= 4 ? 34 : spec.rank >= 2 ? 31 : 28) * footprintScale;
  const minH = Math.max(10, spec.minHeightPx + 4);
  const maxH = spec.maxHeightPx * (spanX > 1 || spanY > 1 ? 1.08 : 0.96);

  drawGroundHaloVector(ctx, spec, footCx, footCy + 3, pedestalR, timeSec * 0.8, far);
  if (!isCompact && !far) {
    drawFurnitureVerticalCrystalBeams(ctx, spec, footCx, footCy + 2, pedestalR, maxH, timeSec);
  }
  const count = Math.min(
    MAX_POOL_PARTICLES,
    resolveTierParticleCount(spec, true, graphicsQuality, userAuraQuality, camZoom)
  );
  populateOrbitalPool(spec, count, footCx, footCy + 2, timeSec * 0.85, footprintScale * 1.02, minH, maxH, false);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, false, !isCompact);
  return spec;
}

export function drawFurnitureTieredAuraFront(
  ctx: CanvasRenderingContext2D,
  spec: HierarchicalAuraSpec | null,
  footCx: number,
  footCy: number,
  spanX: number,
  spanY: number,
  timeSec: number,
  camZoom: number,
  graphicsQuality: GraphicsQualityPreset,
  userAuraQuality: OrbitalAuraQuality
): void {
  if (!spec || userAuraQuality === 'off') return;
  const isCompact = userAuraQuality === 'compact' || graphicsQuality === 'medium';
  const footprintScale = spanX > 1 && spanY > 1 ? 1.65 : spanX > 1 || spanY > 1 ? 1.42 : 1.08;
  const minH = Math.max(10, spec.minHeightPx + 4);
  const maxH = spec.maxHeightPx * (spanX > 1 || spanY > 1 ? 1.08 : 0.96);

  const count = Math.min(
    MAX_POOL_PARTICLES,
    resolveTierParticleCount(spec, true, graphicsQuality, userAuraQuality, camZoom)
  );
  populateOrbitalPool(spec, count, footCx, footCy + 2, timeSec * 0.85, footprintScale * 1.02, minH, maxH, false);
  drawOrbitalParticlesBatch(ctx, spec, particlePool, count, true, !isCompact);
  if (!isCompact) {
    drawFurnitureTopGleam(ctx, spec, footCx, footCy - maxH * 0.72, timeSec);
  }
}
