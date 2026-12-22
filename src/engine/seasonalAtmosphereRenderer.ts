import type { GraphicsQualityPreset, GridSize, SeasonId } from '../types/game';
import { strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { gridToWorld, WALL_HEIGHT } from './isoMath';
import { getReunificationAnniversaryLabel, getSeasonDef } from './seasonEngine';

// ============================================================================
// TRANG TRÍ TƯỜNG 2.5D V3.1.0 (0 VẼ CHỒNG ĐÈN/VÒNG HOA 2D) & HẠT RƠI POOLING ZERO-GC
// ============================================================================

// Phần trang trí tường TĨNH (dây lá thông, cờ, câu đối Tết, băng rôn 30/4, mạng nhện) — bake 1 lần vào World Layer
export function drawSeasonalWallStaticDecor(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  seasonId: SeasonId | null,
  nowDate: Date = new Date()
): void {
  if (!seasonId) return;
  // v3.1.0: Không vẽ chồng dây đèn/dải lá thông vector 2D lên tường Blender 3D (chỉ giữ băng rôn 30/4 & câu đối Tết tinh tế nếu cần)
  if (seasonId !== 'reunification') return;
  const H = WALL_HEIGHT;
  ctx.save();
  const midLeft = gridToWorld(0, gridSize * 0.5);
  const annivText = `★ ${getReunificationAnniversaryLabel(nowDate).toUpperCase()} ★`;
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
}

// v3.1.0: Không vẽ chuỗi bóng đèn 2D chồng lên tường Blender 3D
export function drawSeasonalWallTwinkleBulbs(
  _ctx: CanvasRenderingContext2D,
  _gridSize: GridSize,
  _seasonId: SeasonId | null,
  _timeSec: number,
  _cam: CameraState,
  _viewW: number,
  _viewH: number
): void {
  // v3.1.0: Không vẽ chuỗi bóng đèn 2D đè lên tường Blender 3D (tránh cảm giác dán 2 lớp đồ họa)
}

export function drawSeasonalOuterSidewalkDecor(
  _ctx: CanvasRenderingContext2D,
  _gridSize: GridSize,
  _seasonId: SeasonId | null,
  _cam: CameraState,
  _viewW: number,
  _viewH: number
): void {
  // v3.1.0: Gỡ bỏ prop vỉa hè vector 2D vẽ chồng lên đường phố Blender 3D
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
  timeSec: number,
  quality: GraphicsQualityPreset = 'high'
): void {
  const def = getSeasonDef(seasonId);
  if (!def) return;

  // Bỏ hoàn toàn lớp phủ màu toàn màn hình (def.overlayTint) gây mờ đục như sương — chỉ giữ hạt rơi lễ hội trong trẻo!
  ctx.save();

  const isMed = quality === 'medium';
  const count = def.particleKind === 'snow' ? (isMed ? 12 : 36) : isMed ? 8 : 22;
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
