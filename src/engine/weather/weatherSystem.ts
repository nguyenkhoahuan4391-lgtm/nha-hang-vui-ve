import { KITCHEN_DEPTH } from '../../constants/balance';
import type { GraphicsQualityPreset, GridSize } from '../../types/game';
import type { CameraState } from '../camera';
import { getGraphicsQualityConfig } from '../graphics/qualityPreset';
import { gridToWorld } from '../isoMath';
import { rainAudioEngine } from './rainAudio';

// ============================================================================
// HỆ THỐNG THỜI TIẾT TỰ ĐỘNG V3.0.0 — KHÓA TỶ LỆ 75% NẮNG / 25% MƯA
// Chu kỳ 12 phút = 9 phút Nắng ấm (75%) + 3 phút Mưa chuyển pha mượt (25%)
// KHÔNG có nút bấm chuyển tay trên UI; KHÔNG có chế độ Ngày/Đêm
// ============================================================================

export const WEATHER_CYCLE_TOTAL_SEC = 720; // 12 phút
export const WEATHER_SUNNY_DURATION_SEC = 540; // 9 phút (75%)
export const WEATHER_RAIN_DURATION_SEC = 180; // 3 phút (25%)

export type WeatherStage = 'sunny' | 'rain_onset_heavy' | 'rain_moderate' | 'rain_tapering' | 'rain_clearing';

export interface WeatherSnapshot {
  stage: WeatherStage;
  isRaining: boolean;
  /** Cường độ hạt mưa rơi 0..1 */
  rainIntensity: number;
  /** Lớp phủ mây dịu mát 0..1 (alpha tối đa 0.14 — tuyệt đối không tối thành ban đêm) */
  cloudVeil: number;
  /** Cường độ tia nắng ấm 0..1 */
  sunWarmth: number;
  /** Mốc thời gian hiện tại trong chu kỳ 0..720s */
  cycleSec: number;
}

// Offset phiên cố định để vào game lần đầu luôn khởi đầu giữa pha Nắng ấm rực rỡ
const SESSION_EPOCH_OFFSET_SEC = 120;
let qaTimeOverrideSec: number | null = null;

// Chỉ phục vụ kiểm định tự động (không gắn lên bất kỳ nút UI nào)
export function setWeatherAuditOverrideSec(cycleSec: number | null): void {
  qaTimeOverrideSec = cycleSec;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function evaluateWeatherAt(nowMs: number): WeatherSnapshot {
  const rawSec =
    qaTimeOverrideSec !== null
      ? qaTimeOverrideSec
      : (nowMs * 0.001 + SESSION_EPOCH_OFFSET_SEC) % WEATHER_CYCLE_TOTAL_SEC;
  const cycleSec = ((rawSec % WEATHER_CYCLE_TOTAL_SEC) + WEATHER_CYCLE_TOTAL_SEC) % WEATHER_CYCLE_TOTAL_SEC;

  if (cycleSec < WEATHER_SUNNY_DURATION_SEC) {
    // 540s Nắng đẹp (75%)
    const preCloud = smoothstep(WEATHER_SUNNY_DURATION_SEC - 14, WEATHER_SUNNY_DURATION_SEC, cycleSec);
    return {
      stage: 'sunny',
      isRaining: false,
      rainIntensity: 0,
      cloudVeil: preCloud * 0.25,
      sunWarmth: 1 - preCloud * 0.45,
      cycleSec,
    };
  }

  // Pha Mưa 180s (25%) chia 4 diễn biến chuyển pha tự nhiên:
  // 1) 0..50s: Chuyển mây & đổ mưa lớn
  // 2) 50..105s (55s): Mưa vừa ổn định
  // 3) 105..150s (45s): Mưa nhỏ dần & thưa dần
  // 4) 150..180s (30s): Tạnh hẳn & hửng nắng
  const rSec = cycleSec - WEATHER_SUNNY_DURATION_SEC;

  if (rSec < 50) {
    const ramp = smoothstep(0, 26, rSec);
    const rainIntensity = 0.28 + ramp * 0.72;
    const cloudVeil = 0.25 + smoothstep(0, 18, rSec) * 0.75;
    return {
      stage: 'rain_onset_heavy',
      isRaining: true,
      rainIntensity,
      cloudVeil,
      sunWarmth: Math.max(0, 0.55 - ramp * 0.55),
      cycleSec,
    };
  }

  if (rSec < 105) {
    const wave = Math.sin((rSec - 50) * 0.14) * 0.04;
    return {
      stage: 'rain_moderate',
      isRaining: true,
      rainIntensity: 0.70 + wave,
      cloudVeil: 0.90,
      sunWarmth: 0,
      cycleSec,
    };
  }

  if (rSec < 150) {
    const fade = smoothstep(105, 150, rSec);
    return {
      stage: 'rain_tapering',
      isRaining: true,
      rainIntensity: Math.max(0.08, 0.68 * (1 - fade)),
      cloudVeil: 0.88 - fade * 0.34,
      sunWarmth: fade * 0.22,
      cycleSec,
    };
  }

  // 150..180s: Tạnh hẳn & hửng nắng rực rỡ trở lại
  const clear = smoothstep(150, 180, rSec);
  return {
    stage: 'rain_clearing',
    isRaining: false,
    rainIntensity: 0,
    cloudVeil: 0.54 * (1 - clear),
    sunWarmth: 0.22 + clear * 0.78,
    cycleSec,
  };
}

// ============================================================================
// BỘ HỒ HẠT ZERO-GC CHO MƯA ĐA LỚP, GỢN NƯỚC VĂNG RÌA QUÁN & TIA NẮNG ẤM
// ============================================================================

interface RainDropSlot {
  nx: number;
  ny: number;
  speed: number;
  len: number;
  layer: 0 | 1;
}

interface SplashSlot {
  edgeIdx: number;
  tAlong: number;
  phase: number;
  speed: number;
  maxR: number;
}

interface DustMoteSlot {
  nx: number;
  ny: number;
  phase: number;
  size: number;
}

const MAX_RAIN_DROPS = 210;
const MAX_SPLASHES = 44;
const MAX_DUST_MOTES = 34;

const rainPool: RainDropSlot[] = Array.from({ length: MAX_RAIN_DROPS }, (_, i) => ({
  nx: ((i * 73.13) % 100) / 100,
  ny: ((i * 39.71) % 100) / 100,
  speed: i % 3 === 0 ? 1.25 : 0.92 + (i % 5) * 0.06,
  len: i % 3 === 0 ? 22 : 14 + (i % 4) * 2.5,
  layer: (i % 3 === 0 ? 1 : 0) as 0 | 1,
}));

const splashPool: SplashSlot[] = Array.from({ length: MAX_SPLASHES }, (_, i) => ({
  edgeIdx: i % 4,
  tAlong: ((i * 29.37) % 100) / 100,
  phase: (i * 0.173) % 1,
  speed: 1.35 + (i % 5) * 0.16,
  maxR: 6.5 + (i % 4) * 2.2,
}));

const dustPool: DustMoteSlot[] = Array.from({ length: MAX_DUST_MOTES }, (_, i) => ({
  nx: ((i * 61.8) % 100) / 100,
  ny: ((i * 41.3) % 100) / 100,
  phase: i * 0.87,
  size: 1.5 + (i % 3) * 0.85,
}));

export function updateAndRenderWeather(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  cam: CameraState,
  gridSize: GridSize,
  timeSec: number,
  nowMs: number,
  qualityPreset: GraphicsQualityPreset
): WeatherSnapshot {
  const snap = evaluateWeatherAt(nowMs);
  rainAudioEngine.updateIntensity(snap.rainIntensity);
  const cfg = getGraphicsQualityConfig(qualityPreset);

  // 1. Lớp phủ dịu mát khi có mây/mưa (alpha <= 0.14 — tuyệt đối không tối sầm thành ban đêm!)
  if (snap.cloudVeil > 0.01) {
    const alpha = Math.min(0.14, snap.cloudVeil * 0.135);
    ctx.save();
    ctx.fillStyle = `rgba(116, 158, 198, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  // 2. Vòng gợn nước văng tinh tế quanh rìa sân/mái quán trong không gian thế giới
  if (snap.rainIntensity > 0.05 && cfg.splashDensityScale > 0) {
    drawWorldPerimeterRainSplashes(ctx, viewW, viewH, cam, gridSize, timeSec, snap.rainIntensity, cfg.splashDensityScale);
  }

  // 3. Hạt mưa rơi chéo đa lớp trên không gian màn hình
  if (snap.rainIntensity > 0.03) {
    drawScreenRainStreaks(ctx, viewW, viewH, timeSec, snap.rainIntensity, cfg.rainDensityScale, qualityPreset === 'high');
  }

  // 4. Khi Nắng rực rỡ (mức High): tia nắng ấm chéo dịu & hạt bụi ánh sáng lơ lửng
  if (snap.sunWarmth > 0.25 && (cfg.enableSunbeams || cfg.enableDustMotes)) {
    drawSunnyAtmosphereHigh(ctx, viewW, viewH, timeSec, snap.sunWarmth, cfg.enableSunbeams, cfg.enableDustMotes);
  }
  return snap;
}

function drawWorldPerimeterRainSplashes(
  ctx: CanvasRenderingContext2D, viewW: number, viewH: number, cam: CameraState,
  gridSize: GridSize, timeSec: number, intensity: number, densityScale: number
): void {
  const count = Math.max(4, Math.floor(MAX_SPLASHES * intensity * densityScale));
  const totalRight = gridSize + KITCHEN_DEPTH;
  ctx.save();
  ctx.translate(viewW * 0.5, viewH * 0.5);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  ctx.lineWidth = 1.15;
  for (let i = 0; i < count; i++) {
    const s = splashPool[i];
    const p = (timeSec * s.speed + s.phase) % 1;
    let gx = 0;
    let gy = 0;
    if (s.edgeIdx === 0) { gx = -1.5 + s.tAlong * (totalRight + 3); gy = gridSize + 0.6 + ((i * 19) % 34) * 0.11; }
    else if (s.edgeIdx === 1) { gx = -3.4 + ((i * 7) % 10) * 0.24; gy = s.tAlong * (gridSize + 2); }
    else if (s.edgeIdx === 2) { gx = totalRight + 0.4 + ((i * 11) % 10) * 0.22; gy = s.tAlong * (gridSize + 1); }
    else { gx = s.tAlong * totalRight; gy = -0.7 - ((i * 13) % 8) * 0.14; }
    const wPos = gridToWorld(gx, gy);
    const rx = 2.0 + p * s.maxR;
    const alpha = (1 - p) * (0.28 + intensity * 0.34);
    ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(wPos.wx, wPos.wy, rx, rx * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawScreenRainStreaks(
  ctx: CanvasRenderingContext2D, viewW: number, viewH: number,
  timeSec: number, intensity: number, densityScale: number, multiLayer: boolean
): void {
  const activeCount = Math.max(12, Math.floor(MAX_RAIN_DROPS * intensity * densityScale));
  const speedMul = 0.65 + intensity * 0.72;
  const slant = -0.22;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(219, 238, 255, ${(0.22 + intensity * 0.26).toFixed(3)})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = 0; i < activeCount; i++) {
    const d = rainPool[i];
    if (multiLayer && d.layer === 1) continue;
    const fall = (d.ny + timeSec * d.speed * speedMul) % 1.12;
    const y = fall * (viewH + 40) - 24;
    const x = ((d.nx + fall * slant * 0.45 + 1) % 1) * (viewW + 60) - 30;
    const len = d.len * (0.65 + intensity * 0.55);
    ctx.moveTo(x, y);
    ctx.lineTo(x + len * slant, y + len);
  }
  ctx.stroke();
  if (multiLayer) {
    ctx.strokeStyle = `rgba(235, 247, 255, ${(0.26 + intensity * 0.32).toFixed(3)})`;
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const d = rainPool[i];
      if (d.layer !== 1) continue;
      const fall = (d.ny + timeSec * d.speed * speedMul * 1.18) % 1.14;
      const y = fall * (viewH + 50) - 30;
      const x = ((d.nx + fall * slant * 0.52 + 1) % 1) * (viewW + 80) - 40;
      const len = d.len * (0.85 + intensity * 0.55);
      ctx.moveTo(x, y);
      ctx.lineTo(x + len * slant, y + len);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawSunnyAtmosphereHigh(
  ctx: CanvasRenderingContext2D, viewW: number, viewH: number,
  timeSec: number, sunWarmth: number, enableSunbeams: boolean, enableDustMotes: boolean
): void {
  ctx.save();
  if (enableSunbeams) {
    for (let i = 0; i < 3; i++) {
      const x0 = viewW * (0.08 + i * 0.27) + Math.sin(timeSec * 0.25 + i * 1.7) * 18;
      const beamW = viewW * 0.14;
      const grad = ctx.createLinearGradient(x0, 0, x0 + viewH * 0.42, viewH * 0.78);
      grad.addColorStop(0, `rgba(255, 247, 204, ${(0.10 * sunWarmth).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(255, 244, 196, ${(0.045 * sunWarmth).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 244, 196, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x0, 0); ctx.lineTo(x0 + beamW, 0);
      ctx.lineTo(x0 + beamW + viewH * 0.42, viewH * 0.85);
      ctx.lineTo(x0 + viewH * 0.42, viewH * 0.85);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (enableDustMotes) {
    for (let i = 0; i < MAX_DUST_MOTES; i++) {
      const m = dustPool[i];
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 0.85 + m.phase));
      const x = ((m.nx + Math.sin(timeSec * 0.22 + m.phase) * 0.03 + 1) % 1) * viewW;
      const y = ((m.ny - timeSec * 0.012 + 10) % 1) * viewH;
      ctx.fillStyle = `rgba(255, 250, 214, ${(0.34 * pulse * sunWarmth).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
