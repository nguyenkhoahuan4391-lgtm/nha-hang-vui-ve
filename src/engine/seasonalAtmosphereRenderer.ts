import { KITCHEN_DEPTH } from '../constants/balance';
import type { GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { drawRadialSprite, getBulbHaloSprite } from './fxSpriteCache';
import { gridToWorld, isWorldPointInViewport, WALL_HEIGHT } from './isoMath';
import { getReunificationAnniversaryLabel, getSeasonDef } from './seasonEngine';
import { drawStreetSeasonProp } from './wallSeasonArt';

// ============================================================================
// TRANG TRÍ TƯỜNG 2.5D (TĨNH BAKE + ĐÈN ĐỘNG NHẸ) & HẠT RƠI POOLING ZERO-GC
// ============================================================================

function buildWallLightPoints(gridSize: GridSize): {
  leftPts: { wx: number; wy: number }[];
  rightPts: { wx: number; wy: number }[];
} {
  const H = WALL_HEIGHT;
  const leftPts: { wx: number; wy: number }[] = [];
  const rightPts: { wx: number; wy: number }[] = [];
  const leftSteps = Math.min(28, Math.max(8, gridSize));
  for (let i = 0; i <= leftSteps; i++) {
    const t = (i / leftSteps) * gridSize;
    const sag = Math.sin((i % 4) * (Math.PI / 4)) * 4.2;
    const lp = gridToWorld(0, t);
    leftPts.push({ wx: lp.wx, wy: lp.wy - H + 6.5 + sag });
  }
  // Nối liền 100% dây lá thông / cờ / đèn lễ hội dọc từ Sảnh chính sang hết tường Nhà bếp!
  const rightSpan = gridSize + KITCHEN_DEPTH;
  const rightSteps = Math.min(36, Math.max(13, rightSpan));
  for (let i = 0; i <= rightSteps; i++) {
    const t = (i / rightSteps) * rightSpan;
    const sag = Math.sin((i % 4) * (Math.PI / 4)) * 4.2;
    const rp = gridToWorld(t, 0);
    rightPts.push({ wx: rp.wx, wy: rp.wy - H + 6.5 + sag });
  }
  return { leftPts, rightPts };
}

function getSeasonBulbPalette(seasonId: SeasonId): readonly string[] | null {
  switch (seasonId) {
    case 'christmas': return ['#EF4444', '#FACC15', '#38BDF8', '#FEF08A'];
    case 'new_year': return ['#FACC15', '#38BDF8', '#F472B6', '#FEF08A'];
    case 'valentine': return ['#EC4899', '#F43F5E', '#FBCFE8', '#FFF1F2'];
    case 'mid_autumn': return ['#F59E0B', '#EF4444', '#FACC15', '#FB923C'];
    case 'halloween': return ['#7C3AED', '#EA580C', '#A855F7', '#FACC15'];
    default: return null;
  }
}

// Phần trang trí tường TĨNH (dây lá thông, cờ, câu đối Tết, băng rôn 30/4, mạng nhện) — bake 1 lần vào World Layer
export function drawSeasonalWallStaticDecor(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  seasonId: SeasonId | null,
  nowDate: Date = new Date()
): void {
  if (!seasonId) return;
  const H = WALL_HEIGHT;
  const { leftPts, rightPts } = buildWallLightPoints(gridSize);
  const isFlag = seasonId === 'tet' || seasonId === 'reunification';
  const withPineGarland = seasonId === 'christmas';
  const flagColors =
    seasonId === 'tet'
      ? ['#DC2626', '#FACC15', '#F43F5E', '#FEF08A']
      : ['#DC2626', '#FACC15', '#DC2626', '#FACC15'];

  ctx.save();
  for (const pts of [leftPts, rightPts]) {
    if (withPineGarland) {
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 5.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].wx, pts[i].wy + 1);
        else ctx.lineTo(pts[i].wx, pts[i].wy + 1);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = ART_PALETTE.outlineDark;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].wx, pts[i].wy);
      else ctx.lineTo(pts[i].wx, pts[i].wy);
    }
    ctx.stroke();

    if (isFlag) {
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i];
        ctx.fillStyle = flagColors[i % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(p.wx - 6, p.wy);
        ctx.lineTo(p.wx + 6, p.wy);
        ctx.lineTo(p.wx, p.wy + 11);
        ctx.closePath();
        ctx.fill();
        strokeHandDrawn(ctx, 1, ART_PALETTE.outlineDark);
      }
    }
  }

  if (seasonId === 'tet') {
    for (const [gx, gy, text] of [
      [0.45, 0, 'PHÚC'],
      [gridSize - 0.55, 0, 'LỘC'],
    ] as const) {
      const p = gridToWorld(gx, gy);
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.roundRect(p.wx - 11, p.wy - 68, 22, 42, 4);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, '#FACC15');
      ctx.fillStyle = '#FEF08A';
      ctx.font = '800 8px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, p.wx, p.wy - 44);
    }
  } else if (seasonId === 'reunification') {
    const midLeft = gridToWorld(0, gridSize * 0.5);
    const annivText = `★ ${getReunificationAnniversaryLabel(nowDate).toUpperCase()} ★`;
    ctx.save();
    ctx.translate(midLeft.wx + 4, midLeft.wy - H + 10);
    ctx.rotate(-0.4636);
    ctx.font = '800 8px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    const w = Math.max(146, ctx.measureText(annivText).width + 18);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -8.5, w, 17, 5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, '#FACC15');
    ctx.fillStyle = '#FEF08A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(annivText, 0, 0);
    ctx.restore();
  } else if (seasonId === 'halloween') {
    const apex = gridToWorld(0, 0);
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.72)';
    ctx.lineWidth = 1.2;
    for (let r = 8; r <= 24; r += 8) {
      ctx.beginPath();
      ctx.arc(apex.wx, apex.wy - H + 6, r, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Cache tọa độ bóng đèn tường theo gridSize -> 0 cấp phát mảng mỗi frame
let cachedBulbGridSize = -1;
let cachedBulbCoords: { wx: number; wy: number; idx: number }[] = [];

// Chỉ vẽ phần bóng đèn nhấp nháy bằng sprite halo cache (0 createRadialGradient, viewport-culled)
export function drawSeasonalWallTwinkleBulbs(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  seasonId: SeasonId | null,
  timeSec: number,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  if (!seasonId) return;
  const colors = getSeasonBulbPalette(seasonId);
  if (!colors) return;

  if (cachedBulbGridSize !== gridSize) {
    cachedBulbGridSize = gridSize;
    const { leftPts, rightPts } = buildWallLightPoints(gridSize);
    cachedBulbCoords = [];
    for (const pts of [leftPts, rightPts]) {
      for (let i = 1; i < pts.length - 1; i++) {
        cachedBulbCoords.push({ wx: pts[i].wx, wy: pts[i].wy + 4, idx: i });
      }
    }
  }

  const haloSprite = getBulbHaloSprite();
  ctx.save();
  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 0.9;
  for (let k = 0; k < cachedBulbCoords.length; k++) {
    const b = cachedBulbCoords[k];
    if (!isWorldPointInViewport(b.wx, b.wy, 16, 16, 16, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.2 + b.idx * 1.1);
    drawRadialSprite(ctx, haloSprite, b.wx, b.wy, 11, 11, pulse);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = colors[b.idx % colors.length];
    ctx.beginPath();
    ctx.arc(b.wx, b.wy, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSeasonalOuterSidewalkDecor(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  seasonId: SeasonId | null,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  if (!seasonId) return;
  const spots = [-3.6, -1.3, gridSize + 1.15, gridSize + 3.45];
  const outerGy = gridSize + 2.95;

  for (const gx of spots) {
    const p = gridToWorld(gx, outerGy);
    if (!isWorldPointInViewport(p.wx, p.wy, 50, 75, 30, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    drawStreetSeasonProp(ctx, p.wx, p.wy + 6, seasonId);
  }
}

// Pool TypedArray cố định cho tối đa 42 hạt rơi lễ hội (0 heap allocation trong vòng lặp 60 FPS)
const MAX_PARTICLES = 42;
const pSeed = new Float32Array(MAX_PARTICLES);
const pLayer = new Uint8Array(MAX_PARTICLES);
const pSpeedMul = new Float32Array(MAX_PARTICLES);
const pSpeedX = new Float32Array(MAX_PARTICLES);
const pSpeedY = new Float32Array(MAX_PARTICLES);
const pRadius = new Float32Array(MAX_PARTICLES);
for (let i = 0; i < MAX_PARTICLES; i++) {
  const layer = i % 3;
  pSeed[i] = i * 97.31;
  pLayer[i] = layer;
  const mul = 0.65 + layer * 0.42;
  pSpeedMul[i] = mul;
  pSpeedX[i] = (12 + (i % 5) * 4) * mul;
  pSpeedY[i] = (20 + (i % 4) * 8) * mul;
  pRadius[i] = 1.6 + layer * 1.45;
}
const SNOW_LAYER_STYLES = [
  'rgba(255, 255, 255, 0.48)',
  'rgba(255, 255, 255, 0.78)',
  'rgba(255, 255, 255, 0.92)',
] as const;

export function drawSeasonalAmbientOverlayAndParticles(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  seasonId: SeasonId | null,
  timeSec: number
): void {
  const def = getSeasonDef(seasonId);
  if (!def) return;

  ctx.save();
  ctx.fillStyle = def.overlayTint;
  ctx.fillRect(0, 0, viewW, viewH);

  const count = def.particleKind === 'snow' ? 42 : 26;
  const spanW = viewW + 40;
  const spanH = viewH + 40;

  if (def.particleKind === 'snow') {
    // Gom 3 lượt fill theo tầng chiều sâu thay vì 42 lần fill riêng lẻ
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = SNOW_LAYER_STYLES[layer];
      ctx.beginPath();
      for (let i = layer; i < count; i += 3) {
        const sway = Math.sin(timeSec * (1.1 + layer * 0.4) + i) * (8 + layer * 6);
        const rawX = pSeed[i] * 13 + timeSec * pSpeedX[i] + sway;
        const x = (((rawX % spanW) + spanW) % spanW) - 20;
        const y = ((pSeed[i] * 7 + timeSec * pSpeedY[i]) % spanH) - 20;
        const r = pRadius[i];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  for (let i = 0; i < count; i++) {
    const layer = pLayer[i];
    const sway = Math.sin(timeSec * (1.1 + layer * 0.4) + i) * (8 + layer * 6);
    const rawX = pSeed[i] * 13 + timeSec * pSpeedX[i] + sway;
    const x = (((rawX % spanW) + spanW) % spanW) - 20;
    const y = ((pSeed[i] * 7 + timeSec * pSpeedY[i]) % spanH) - 20;

    if (def.particleKind === 'blossom' || def.particleKind === 'petal') {
      ctx.fillStyle =
        def.particleKind === 'blossom'
          ? i % 2 === 0
            ? 'rgba(250, 204, 21, 0.82)'
            : 'rgba(244, 114, 182, 0.82)'
          : 'rgba(244, 63, 94, 0.72)';
      ctx.beginPath();
      ctx.ellipse(x, y, 4.2, 2.4, timeSec + i, 0, Math.PI * 2);
      ctx.fill();
    } else if (def.particleKind === 'firework' || def.particleKind === 'star_flag') {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(239, 68, 68, 0.75)';
      ctx.beginPath();
      ctx.arc(x, y, 2.6 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    } else if (def.particleKind === 'lantern') {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
      ctx.beginPath();
      ctx.roundRect(x - 3, y - 4, 6, 8, 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(109, 40, 217, 0.65)';
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 2.2, Math.sin(timeSec * 5 + i) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
