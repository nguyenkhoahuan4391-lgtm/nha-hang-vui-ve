import type { FurnitureCatalogItem, PlacedFurniture } from '../../types/game';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W } from '../isoMath';

// ============================================================================
// HIỆU ỨNG NƯỚC SỐNG ĐỘNG (THÁC NƯỚC, ĐÀI PHUN NƯỚC & HỒ KOI) — ZERO-GC 60 FPS
// Tia nước parabol, bọt nước trắng, vòng gợn sóng đồng tâm & hạt sương ánh nắng
// ============================================================================

export type WaterFeatureKind = 'fountain_tall' | 'koi_pond' | 'ice_prism' | null;

export function detectWaterFeatureKind(catalog: FurnitureCatalogItem): WaterFeatureKind {
  const v = catalog.visualVariant;
  const id = catalog.id;
  if (
    v === 'gacha_fountain_lion' ||
    v === 'plat_fame_jade_fountain' ||
    v === 'shop_decor_t5_fountain' ||
    id.includes('fountain') ||
    id.includes('waterfall')
  ) {
    return 'fountain_tall';
  }
  if (v === 'gacha_koi_rockery' || id.includes('koi') || id.includes('pond') || id.includes('lotus')) {
    return 'koi_pond';
  }
  if (v === 'shop_decor_t5_ice_sculpture') {
    return 'ice_prism';
  }
  return null;
}

export function renderWaterFeatureLivingVfx(
  ctx: CanvasRenderingContext2D,
  placed: PlacedFurniture,
  catalog: FurnitureCatalogItem,
  kind: Exclude<WaterFeatureKind, null>,
  timeSec: number,
  isHighQuality: boolean,
  elevPx = 0,
  isUltraQuality = false
): void {
  const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, placed.rotation);
  const topOrigin = gridToWorld(placed.gx, placed.gy);
  const footCx = topOrigin.wx + (spanX - spanY) * (HALF_W * 0.5);
  const footCy = topOrigin.wy + (spanX + spanY) * (HALF_H * 0.5) - elevPx;
  const seed = placed.gx * 1.37 + placed.gy * 2.13;

  ctx.save();
  if (kind === 'fountain_tall') {
    drawAnimatedFountainWater(ctx, footCx, footCy, timeSec, seed, isHighQuality, catalog.primaryColor, isUltraQuality);
  } else if (kind === 'koi_pond') {
    drawAnimatedKoiPondWater(ctx, footCx, footCy, timeSec, seed, isHighQuality, isUltraQuality);
  } else {
    drawIceSculptureGlints(ctx, footCx, footCy, timeSec, seed, isHighQuality, isUltraQuality);
  }
  ctx.restore();
}

function drawAnimatedFountainWater(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  timeSec: number,
  seed: number,
  isHigh: boolean,
  primaryColor: string,
  isUltra: boolean
): void {
  const isGold = primaryColor.toUpperCase().includes('EAB') || primaryColor.toUpperCase().includes('F59') || primaryColor.toUpperCase().includes('D97');
  const nozzleY = cy - 52;
  const midBasinY = cy - 28;
  const lowBasinY = cy - 11;

  // 1. Vòng gợn sóng đồng tâm mở rộng mềm mại trên mặt bể nước
  const rippleCount = isUltra ? 5 : isHigh ? 4 : 1;
  ctx.lineWidth = 1.3;
  for (let i = 0; i < rippleCount; i++) {
    const p = (timeSec * 0.85 + seed + i / rippleCount) % 1;
    const rx = 8 + p * 23;
    const ry = rx * 0.46;
    const alpha = Math.sin(p * Math.PI) * 0.62;
    ctx.strokeStyle = `rgba(224, 247, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, lowBasinY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 2. Gom toàn bộ tia nước parabol & giọt nước vào ít lệnh draw call nhất -> khóa cứng 60 FPS!
  const jets = isUltra ? 8 : isHigh ? 6 : 2;
  const dropsPerJet = isUltra ? 6 : isHigh ? 5 : 2;
  const spreadMid = 14.5;
  const spreadLow = 22.5;

  // 2a. Toàn bộ cung nước tầng trên (1 lần stroke)
  ctx.strokeStyle = 'rgba(186, 236, 255, 0.62)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  for (let j = 0; j < jets; j++) {
    const angle = (j / jets) * Math.PI * 2 + 0.32;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle) * 0.46;
    const peakLift = 11 + (j % 2) * 3;
    ctx.moveTo(cx, nozzleY);
    ctx.quadraticCurveTo(cx + dirX * spreadMid * 0.55, nozzleY - peakLift, cx + dirX * spreadMid, midBasinY + dirY * 6);
  }
  ctx.stroke();

  // 2b. Toàn bộ cung nước tầng dưới (1 lần stroke)
  ctx.strokeStyle = 'rgba(214, 245, 255, 0.54)';
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  for (let j = 0; j < jets; j++) {
    const angle = (j / jets) * Math.PI * 2 + 0.32;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle) * 0.46;
    ctx.moveTo(cx + dirX * spreadMid * 0.92, midBasinY + dirY * 6);
    ctx.quadraticCurveTo(cx + dirX * spreadLow * 0.92, midBasinY + 4 + dirY * 7, cx + dirX * spreadLow, lowBasinY + dirY * 10);
  }
  ctx.stroke();

  // 2c. Toàn bộ giọt nước trắng sáng + bọt nước + chùm đỉnh vòi (1 lần fill duy nhất!)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
  ctx.beginPath();
  const topPlume = 3.2 + Math.sin(timeSec * 9.5 + seed) * 1.1;
  ctx.ellipse(cx, nozzleY - 1.5, 4.0, topPlume, 0, 0, Math.PI * 2);
  for (let j = 0; j < jets; j++) {
    const angle = (j / jets) * Math.PI * 2 + 0.32;
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle) * 0.46;
    const peakLift = 11 + (j % 2) * 3;
    for (let d = 0; d < dropsPerJet; d++) {
      const t = (timeSec * 1.75 + seed + j * 0.19 + d / dropsPerJet) % 1;
      const omt = 1 - t;
      const px = omt * omt * cx + 2 * omt * t * (cx + dirX * spreadMid * 0.55) + t * t * (cx + dirX * spreadMid);
      const py = omt * omt * nozzleY + 2 * omt * t * (nozzleY - peakLift) + t * t * (midBasinY + dirY * 6);
      const r1 = 1.6 - t * 0.35;
      ctx.moveTo(px + r1, py);
      ctx.arc(px, py, r1, 0, Math.PI * 2);

      const t2 = (t + 0.45) % 1;
      const x2 = cx + dirX * (spreadMid + (spreadLow - spreadMid) * t2);
      const y2 = midBasinY + dirY * 6 + t2 * t2 * (lowBasinY - midBasinY + dirY * 4);
      ctx.moveTo(x2 + 1.4, y2);
      ctx.arc(x2, y2, 1.4, 0, Math.PI * 2);
    }
    const foamR = 3.1 + Math.sin(timeSec * 7.5 + j * 1.4) * 0.9;
    const fx = cx + dirX * spreadLow;
    const fy = lowBasinY + dirY * 10;
    ctx.moveTo(fx + foamR, fy);
    ctx.ellipse(fx, fy, foamR, 1.45, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // 3. Hạt sương nước bắn nhẹ quanh chân thác (tắt ở Medium để giữ 60 FPS)
  const mistCount = isUltra ? 13 : isHigh ? 8 : 0;
  if (mistCount > 0) {
    ctx.fillStyle = isGold ? 'rgba(254, 249, 195, 0.68)' : 'rgba(224, 247, 255, 0.72)';
    ctx.beginPath();
    for (let m = 0; m < mistCount; m++) {
      const mp = (timeSec * 0.95 + seed + m * 0.31) % 1;
      const ang = m * 1.25 + timeSec * 0.4;
      const mx = cx + Math.cos(ang) * (12 + mp * 15);
      const my = lowBasinY + Math.sin(ang) * 6 - Math.sin(mp * Math.PI) * 11;
      const mr = (1.15 + (m % 2) * 0.55) * Math.sin(mp * Math.PI);
      if (mr < 0.2) continue;
      ctx.moveTo(mx + mr, my);
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  // Tia lấp lánh ánh nắng mặt nước hình ngôi sao 4 cánh
  drawWaterSunGlint(ctx, cx - 10, lowBasinY + 2, timeSec * 3.4 + seed, isUltra ? 5.2 : 4.4);
  if (isHigh || isUltra) drawWaterSunGlint(ctx, cx + 11, midBasinY + 1, timeSec * 3.9 + seed + 2.1, isUltra ? 4.6 : 3.8);
  if (isUltra) drawWaterSunGlint(ctx, cx, nozzleY - 4, timeSec * 4.5 + seed + 0.9, 4.4);
}

function drawAnimatedKoiPondWater(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  timeSec: number,
  seed: number,
  isHigh: boolean,
  isUltra: boolean
): void {
  const pondY = cy - 9;
  const count = isUltra ? 4 : isHigh ? 3 : 1;
  ctx.lineWidth = 1.25;
  for (let i = 0; i < count; i++) {
    const p = (timeSec * 0.65 + seed + i / count) % 1;
    const ox = Math.cos(seed + i * 2.1) * 9;
    const oy = Math.sin(seed + i * 2.1) * 4;
    const rx = 4 + p * 14;
    ctx.strokeStyle = `rgba(224, 247, 255, ${(Math.sin(p * Math.PI) * 0.64).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx + ox, pondY + oy, rx, rx * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Thác nhỏ chảy từ hòn non bộ xuống mặt hồ
  ctx.strokeStyle = 'rgba(204, 245, 255, 0.72)';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy - 28);
  ctx.quadraticCurveTo(cx + 1, cy - 20, cx + 3, pondY - 2);
  ctx.stroke();

  // Cá Koi nhỏ bơi lượn uốn cong dưới mặt nước
  const koiCount = isUltra ? 3 : isHigh ? 2 : 1;
  for (let k = 0; k < koiCount; k++) {
    const ang = timeSec * (0.85 + k * 0.25) + seed + k * Math.PI;
    const kx = cx + Math.cos(ang) * 14;
    const ky = pondY + Math.sin(ang) * 6.2;
    const heading = Math.atan2(Math.cos(ang) * 6.2, -Math.sin(ang) * 14);
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(heading);
    ctx.fillStyle = k === 0 ? 'rgba(249, 115, 22, 0.88)' : 'rgba(254, 243, 199, 0.88)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.6, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  drawWaterSunGlint(ctx, cx + 6, pondY + 1, timeSec * 3.1 + seed, 3.8);
}

function drawIceSculptureGlints(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  timeSec: number,
  seed: number,
  isHigh: boolean,
  isUltra: boolean
): void {
  drawWaterSunGlint(ctx, cx - 7, cy - 36, timeSec * 2.8 + seed, isUltra ? 5.4 : 4.4);
  if (isHigh || isUltra) {
    drawWaterSunGlint(ctx, cx + 8, cy - 22, timeSec * 3.5 + seed + 1.8, isUltra ? 4.8 : 3.8);
  }
  if (isUltra) drawWaterSunGlint(ctx, cx + 1, cy - 46, timeSec * 4.2 + seed + 3.1, 4.5);
}

export function drawWaterSunGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  phase: number,
  maxR: number
): void {
  const pulse = Math.max(0, Math.sin(phase));
  if (pulse < 0.25) return;
  const r = maxR * ((pulse - 0.25) / 0.75);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = `rgba(255, 255, 255, ${(pulse * 0.92).toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0.8, -0.8, r, 0);
  ctx.quadraticCurveTo(0.8, 0.8, 0, r);
  ctx.quadraticCurveTo(-0.8, 0.8, -r, 0);
  ctx.quadraticCurveTo(-0.8, -0.8, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
