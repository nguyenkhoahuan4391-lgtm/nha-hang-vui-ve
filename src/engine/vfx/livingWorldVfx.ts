import { KITCHEN_DEPTH } from '../../constants/balance';
import { getDoorSpan, getFixedSidewalkLampTiles } from '../../constants/starterData';
import type { GraphicsQualityPreset, GridSize, PlacedFurniture, SceneAgent, SeasonId } from '../../types/game';
import type { CameraState } from '../camera';
import { drawRadialSprite, getLanternGlowSprite } from '../fxSpriteCache';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W, isWorldPointInViewport } from '../isoMath';
import { drawWaterSunGlint } from './livingWaterVfx';

// ============================================================================
// HỆ THỐNG "THẾ GIỚI SỐNG ĐỘNG" (LIVING WORLD AMBIENT ENGINE V3.1.2 — 60 FPS)
// Object Pooling 0-GC + Frustum Culling:
// - Lá xanh/cánh hoa bay theo gió & 2-3 cánh bướm ngoài sân trời nắng
// - Ánh sáng thở ấm quanh đèn đường/cột cửa + vệt ánh kim quét ngang Bảng hiệu & Quà Bạch Kim
// - Hơi ấm lượn sóng trên quầy line, tia lửa lách tách khu bếp & tim/nốt nhạc khách ăn ngon
// ============================================================================

interface DriftLeafSlot {
  nx: number;
  ny: number;
  speedX: number;
  speedY: number;
  phase: number;
  size: number;
  isPetal: boolean;
  color: string;
}

interface ButterflySlot {
  homeOffsetGx: number;
  homeOffsetGy: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  phase: number;
  wingColor: string;
}

const LEAF_POOL_COUNT = 18;
const LEAF_COLORS = ['#86EFAC', '#4ADE80', '#FDE047', '#F9A8D4', '#A3E635'] as const;

const leafPool: readonly DriftLeafSlot[] = Array.from({ length: LEAF_POOL_COUNT }, (_, i) => ({
  nx: ((i * 67.3) % 100) / 100,
  ny: ((i * 41.9) % 100) / 100,
  speedX: 0.018 + (i % 4) * 0.006,
  speedY: 0.008 + (i % 3) * 0.004,
  phase: i * 1.15,
  size: 2.8 + (i % 3) * 0.9,
  isPetal: i % 3 === 1,
  color: LEAF_COLORS[i % LEAF_COLORS.length],
}));

const BUTTERFLY_POOL: readonly ButterflySlot[] = [
  { homeOffsetGx: -3.2, homeOffsetGy: 2.2, radiusX: 52, radiusY: 26, speed: 0.85, phase: 0.4, wingColor: '#FDE047' },
  { homeOffsetGx: 2.8, homeOffsetGy: -2.4, radiusX: 48, radiusY: 24, speed: 0.96, phase: 2.3, wingColor: '#F9A8D4' },
  { homeOffsetGx: 3.1, homeOffsetGy: 3.8, radiusX: 56, radiusY: 28, speed: 0.78, phase: 4.1, wingColor: '#7DD3FC' },
  { homeOffsetGx: -2.1, homeOffsetGy: 5.5, radiusX: 46, radiusY: 22, speed: 0.91, phase: 1.5, wingColor: '#C4B5FD' },
  { homeOffsetGx: 1.9, homeOffsetGy: -3.4, radiusX: 50, radiusY: 25, speed: 0.88, phase: 5.2, wingColor: '#FDBA74' },
];

export function renderLivingWorldBackLightsAndShimmer(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  timeSec: number,
  cam: CameraState,
  viewW: number,
  viewH: number,
  quality: GraphicsQualityPreset,
  isCustomArchitect = false
): void {
  const glowSprite = getLanternGlowSprite();
  const isHigh = quality !== 'medium';
  const isUltra = quality === 'ultra';
  const breath = 0.72 + Math.sin(timeSec * 2.1) * 0.24;

  // 1. Ánh sáng thở ấm áp quanh các cột đèn đường & hai trụ đèn cửa chính
  const lampCols = getFixedSidewalkLampTiles(gridSize);
  const lampWorldXs = [-2.4, ...lampCols.map((c) => c + 0.5), gridSize + KITCHEN_DEPTH + 1.8];
  for (let i = 0; i < lampWorldXs.length; i++) {
    const lp = gridToWorld(lampWorldXs[i], gridSize + 3.45);
    const lx = lp.wx;
    const ly = lp.wy - 38;
    if (!isWorldPointInViewport(lx, ly, 45, 45, 45, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    const localBreath = (isUltra ? 0.27 : 0.22) + Math.sin(timeSec * 2.2 + i * 0.9) * 0.08;
    drawRadialSprite(ctx, glowSprite, lx, ly, isUltra ? 28 : isHigh ? 24 : 18, isUltra ? 28 : isHigh ? 24 : 18, localBreath);
  }

  if (!isCustomArchitect) {
    // Hai trụ đèn vàng hai bên cửa chính
    const door = getDoorSpan(gridSize);
    for (const gx of [door.leftGx - 0.15, door.rightGx + 1.15]) {
      const dp = gridToWorld(gx, gridSize + 0.05);
      if (isWorldPointInViewport(dp.wx, dp.wy - 28, 35, 35, 35, cam.x, cam.y, cam.zoom, viewW, viewH)) {
        drawRadialSprite(ctx, glowSprite, dp.wx, dp.wy - 28, 17, 17, 0.20 * breath);
      }
    }

    // 2. Vòng sáng ấm nhẹ & vệt ánh kim quét định kỳ ngang Bảng hiệu tên quán trên tường hậu
    const signPos = gridToWorld(gridSize * 0.5, 0);
    const sx = signPos.wx;
    const sy = signPos.wy - 56;
    if (isWorldPointInViewport(sx, sy, 100, 60, 40, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      drawRadialSprite(ctx, glowSprite, sx, sy, 68, 28, 0.16 * breath);
      // Vệt sáng ánh kim lướt qua bảng hiệu mỗi 5.4 giây
      const cycle = timeSec % 5.4;
      if (cycle < 1.15) {
        const t = cycle / 1.15;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.transform(1, 0.5, 0, 1, 0, 0);
        const sweepX = -58 + t * 116;
        const alpha = Math.sin(t * Math.PI) * (isHigh ? 0.52 : 0.36);
        ctx.fillStyle = `rgba(255, 251, 214, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(sweepX - 7, -13);
        ctx.lineTo(sweepX + 4, -13);
        ctx.lineTo(sweepX - 5, 11);
        ctx.lineTo(sweepX - 16, 11);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }
}

export function renderLivingWorldForegroundParticles(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  agents: readonly SceneAgent[],
  furniture: readonly PlacedFurniture[],
  timeSec: number,
  cam: CameraState,
  viewW: number,
  viewH: number,
  quality: GraphicsQualityPreset,
  isRaining: boolean,
  _seasonId: SeasonId | null
): void {
  const isHigh = quality !== 'medium';
  const isUltra = quality === 'ultra';

  // 1. Vệt lấp lánh ánh kim định kỳ trên các vật phẩm Bạch Kim Danh vọng
  for (let i = 0; i < furniture.length; i++) {
    const f = furniture[i];
    if (!f.itemId.startsWith('plat_fame_') && !f.itemId.startsWith('ach_')) continue;
    const p = gridToWorld(f.gx + 0.5, f.gy + 0.5);
    if (!isWorldPointInViewport(p.wx, p.wy - 22, 60, 70, 40, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    const glintPhase = timeSec * 2.1 + i * 1.9;
    drawWaterSunGlint(ctx, p.wx + Math.sin(i * 2.7) * 14, p.wy - 34 + Math.cos(i * 1.9) * 8, glintPhase, isHigh ? 5.2 : 4.0);
  }

  // 2. Trái tim nhỏ / nốt nhạc / tia lấp lánh hài lòng nổi nhẹ khi khách Chibi đang thưởng thức món ngon
  ctx.save();
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (a.kind !== 'customer' || a.state !== 'eating') continue;
    const pos = gridToWorld(a.gx + 0.5, a.gy + 0.5);
    const wy = pos.wy - (a.zOffset ?? 0) - 48;
    if (!isWorldPointInViewport(pos.wx, wy, 40, 50, 30, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    const cycle = (timeSec * 0.42 + i * 0.37) % 1;
    if (cycle > 0.72) continue;
    const p = cycle / 0.72;
    const alpha = Math.sin(p * Math.PI) * 0.85;
    const fx = pos.wx + Math.sin(timeSec * 2.6 + i) * 7 + (i % 2 === 0 ? 11 : -11);
    const fy = wy - p * 20;
    const kind = i % 3;
    if (kind === 0) {
      drawMiniHeart(ctx, fx, fy, 3.6, `rgba(244, 63, 94, ${alpha.toFixed(3)})`);
    } else if (kind === 1) {
      ctx.fillStyle = `rgba(245, 158, 11, ${alpha.toFixed(3)})`;
      ctx.font = '800 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♪', fx, fy);
    } else {
      drawWaterSunGlint(ctx, fx, fy, p * Math.PI, 4.2);
    }
  }
  ctx.restore();

  // 3. Cánh bướm nhỏ bay lượn quanh cây cỏ sân vườn ngoài trời khi trời Nắng
  if (!isRaining) {
    const bCount = isUltra ? BUTTERFLY_POOL.length : isHigh ? 3 : 1;
    for (let i = 0; i < bCount; i++) {
      const b = BUTTERFLY_POOL[i];
      const anchorGx = i === 2 ? gridSize + KITCHEN_DEPTH + b.homeOffsetGx : b.homeOffsetGx;
      const anchorGy = i === 2 ? gridSize * 0.5 + b.homeOffsetGy : b.homeOffsetGy;
      const home = gridToWorld(anchorGx, anchorGy);
      const t = timeSec * b.speed + b.phase;
      const bx = home.wx + Math.sin(t) * b.radiusX;
      const by = home.wy - 30 + Math.sin(t * 2) * b.radiusY * 0.48 + Math.cos(t * 1.3) * 8;
      if (!isWorldPointInViewport(bx, by, 30, 30, 30, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
      const flap = Math.abs(Math.sin(timeSec * 15 + b.phase));
      drawMiniButterfly(ctx, bx, by, flap, b.wingColor, Math.cos(t) >= 0 ? 1 : -1);
    }
  }
}

export function renderScreenSpaceWindLeaves(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  timeSec: number,
  quality: GraphicsQualityPreset,
  isRaining: boolean,
  _seasonId: SeasonId | null
): void {
  // Khi đang mưa lớn thì ẩn lá/cánh hoa bay để khung hình sạch đẹp
  if (isRaining) return;
  const count = quality === 'ultra' ? 18 : quality === 'high' ? 11 : 5;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const lf = leafPool[i];
    const x = ((lf.nx + timeSec * lf.speedX) % 1.08) * viewW - 14;
    const y = ((lf.ny + timeSec * lf.speedY + Math.sin(timeSec * 1.4 + lf.phase) * 0.025 + 1) % 1.06) * viewH - 10;
    const rot = timeSec * 1.8 + lf.phase;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = lf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, lf.size, lf.isPetal ? lf.size * 0.65 : lf.size * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Làn khói mỏng uốn lượn mềm mại & tia lửa lách tách cho khu Bếp / Món nóng
export function drawSilkySteamRibbon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  timeSec: number,
  seed: number,
  heightScale = 1,
  alphaScale = 1,
  layerCount = 2
): void {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < layerCount; i++) {
    const p = (timeSec * 0.55 + seed + i / layerCount) % 1;
    const alpha = Math.sin(p * Math.PI) * 0.34 * alphaScale;
    if (alpha < 0.02) continue;
    const rise = p * 22 * heightScale;
    const bx = cx + (i - (layerCount - 1) * 0.5) * 6 + Math.sin(timeSec * 2.4 + seed + i) * 2.2;
    const by = cy - rise;
    ctx.strokeStyle = `rgba(255, 253, 246, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.0 + p * 1.4;
    ctx.beginPath();
    ctx.moveTo(bx, by + 6);
    ctx.quadraticCurveTo(
      bx + Math.sin(timeSec * 3.1 + i * 2) * 4.5,
      by,
      bx - Math.sin(timeSec * 2.7 + i) * 3.0,
      by - 7 * heightScale
    );
    ctx.stroke();
  }
  ctx.restore();
}

export function drawStoveCracklingSparks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  timeSec: number,
  seed: number,
  isHigh: boolean,
  isUltra = false
): void {
  const count = isUltra ? 6 : isHigh ? 4 : 2;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const p = (timeSec * 1.55 + seed + i * 0.27) % 1;
    const sx = cx + Math.sin(i * 2.3 + p * 4) * 9;
    const sy = cy - 4 - p * 19;
    const alpha = (1 - p) * 0.88;
    ctx.fillStyle = i % 2 === 0
      ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
      : `rgba(251, 146, 60, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.35 * (1 - p * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMiniHeart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.7);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.8, y - r * 1.25, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.25, x + r * 1.4, y - r * 0.2, x, y + r * 0.7);
  ctx.fill();
}

function drawMiniButterfly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flap: number,
  color: string,
  dir: number
): void {
  const wSpan = 2.2 + flap * 4.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(74, 46, 27, 0.55)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.ellipse(-1.5, -1, wSpan, 2.6, -0.35, 0, Math.PI * 2);
  ctx.ellipse(-1.2, 1.5, wSpan * 0.75, 2.0, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function getFurnitureFootCenter(placed: PlacedFurniture, catalogW: number, catalogD: number, elevPx = 0): { cx: number; cy: number } {
  const { spanX, spanY } = getRotatedSpan(catalogW, catalogD, placed.rotation);
  const topOrigin = gridToWorld(placed.gx, placed.gy);
  return {
    cx: topOrigin.wx + (spanX - spanY) * (HALF_W * 0.5),
    cy: topOrigin.wy + (spanX + spanY) * (HALF_H * 0.5) - elevPx,
  };
}
