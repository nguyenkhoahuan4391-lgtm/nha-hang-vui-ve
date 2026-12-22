import { ART_PALETTE, shadeHex, strokeHandDrawn } from './artPalette';

// ============================================================================
// CACHE SPRITE HIỆU ỨNG, BÓNG ĐỔ TIẾP XÚC & NHÃN PILL (ZERO PER-FRAME GRADIENT/TEXT)
// ============================================================================

export type CachedCanvas = OffscreenCanvas | HTMLCanvasElement;

export function createOffscreenOrCanvas(w: number, h: number): CachedCanvas {
  // Trên trình duyệt chính (Windows D3D11/Skia), HTMLCanvasElement dùng chung GPU context với main canvas -> 0 stall!
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return new OffscreenCanvas(w, h);
}

function get2dCtx(c: CachedCanvas): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null {
  return c.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
}

const radialSpriteMap = new Map<string, CachedCanvas>();

export function getSoftRadialSprite(
  key: string,
  r: number,
  g: number,
  b: number,
  innerAlpha: number,
  midAlpha: number,
  midStop = 0.62
): CachedCanvas {
  const hit = radialSpriteMap.get(key);
  if (hit) return hit;

  const size = 96;
  const half = size * 0.5;
  const canvas = createOffscreenOrCanvas(size, size);
  const ctx = get2dCtx(canvas);
  if (ctx) {
    const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${innerAlpha})`);
    grad.addColorStop(midStop, `rgba(${r}, ${g}, ${b}, ${midAlpha})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  radialSpriteMap.set(key, canvas);
  return canvas;
}

export function drawRadialSprite(
  ctx: CanvasRenderingContext2D,
  sprite: CachedCanvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  alpha = 1
): void {
  if (alpha < 1) {
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * alpha;
    ctx.drawImage(sprite, cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.globalAlpha = prev;
  } else {
    ctx.drawImage(sprite, cx - rx, cy - ry, rx * 2, ry * 2);
  }
}

export function getFurnitureShadowSprite(): CachedCanvas {
  return getSoftRadialSprite('sh_furn', 54, 30, 14, 0.30, 0.14, 0.62);
}
export function getCharacterShadowSprite(): CachedCanvas {
  return getSoftRadialSprite('sh_char', 54, 30, 14, 0.36, 0.16, 0.65);
}
export function getFlameGlowSprite(): CachedCanvas {
  return getSoftRadialSprite('fx_flame', 251, 146, 60, 0.45, 0.18, 0.55);
}
export function getLanternGlowSprite(): CachedCanvas {
  return getSoftRadialSprite('fx_lantern', 253, 224, 71, 0.38, 0.14, 0.58);
}
export function getBulbHaloSprite(): CachedCanvas {
  return getSoftRadialSprite('fx_bulb_halo', 254, 240, 138, 0.68, 0.25, 0.52);
}
export function getKyotoMoonGlowSprite(): CachedCanvas {
  return getSoftRadialSprite('fx_kyoto_moon', 254, 249, 195, 0.72, 0.26, 0.52);
}

export function getRarityAuraSprite(kind: 'owner' | 'gold' | 'red' | 'purple' | 'blue' | 'booth' | 'booth_hover'): CachedCanvas {
  switch (kind) {
    case 'owner': return getSoftRadialSprite('au_owner', 250, 204, 21, 0.34, 0.12, 0.58);
    case 'gold': return getSoftRadialSprite('au_gold', 250, 204, 21, 0.48, 0.18, 0.55);
    case 'red': return getSoftRadialSprite('au_red', 239, 68, 68, 0.48, 0.18, 0.55);
    case 'purple': return getSoftRadialSprite('au_purple', 168, 85, 247, 0.48, 0.18, 0.55);
    case 'blue': return getSoftRadialSprite('au_blue', 56, 189, 248, 0.48, 0.18, 0.55);
    case 'booth': return getSoftRadialSprite('au_booth', 251, 191, 36, 0.24, 0.1, 0.6);
    case 'booth_hover': return getSoftRadialSprite('au_booth_h', 250, 204, 21, 0.44, 0.18, 0.6);
  }
}

// Cache mặt tròn Chibi (da chuyển sắc + viền nâu) theo mã màu da -> 0 gradient/frame
const skinHeadCache = new Map<string, CachedCanvas>();
const HEAD_SPRITE_LOGICAL = 36;
const HEAD_SPRITE_SCALE = 2;

export function drawCachedChibiHeadBase(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  skinColor: string
): void {
  let sprite = skinHeadCache.get(skinColor);
  if (!sprite) {
    const px = HEAD_SPRITE_LOGICAL * HEAD_SPRITE_SCALE;
    sprite = createOffscreenOrCanvas(px, px);
    const sCtx = get2dCtx(sprite);
    if (sCtx) {
      sCtx.scale(HEAD_SPRITE_SCALE, HEAD_SPRITE_SCALE);
      const h = HEAD_SPRITE_LOGICAL * 0.5;
      const skinGrad = sCtx.createRadialGradient(h - 3.5, h - 4.5, 2, h, h, 15);
      skinGrad.addColorStop(0, shadeHex(skinColor, 10));
      skinGrad.addColorStop(0.7, skinColor);
      skinGrad.addColorStop(1, shadeHex(skinColor, -10));
      sCtx.fillStyle = skinGrad;
      sCtx.beginPath();
      sCtx.arc(h, h, 13.8, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.lineWidth = 2;
      sCtx.lineJoin = 'round';
      sCtx.lineCap = 'round';
      sCtx.strokeStyle = ART_PALETTE.outlineDark;
      sCtx.stroke();
    }
    if (skinHeadCache.size > 48) skinHeadCache.clear();
    skinHeadCache.set(skinColor, sprite);
  }
  const half = HEAD_SPRITE_LOGICAL * 0.5;
  ctx.drawImage(sprite, cx - half, cy - half, HEAD_SPRITE_LOGICAL, HEAD_SPRITE_LOGICAL);
}

// Cache pill nhãn trạng thái ("+ Nấu", "Chín!", "×N", "Chờ bưng ×N", đồng hồ đếm ngược 1s, tên Chủ quán)
interface CachedPillEntry {
  canvas: CachedCanvas;
  logicalW: number;
  logicalH: number;
}

const MAX_PILL_CACHE = 320;
const pillCache = new Map<string, CachedPillEntry>();
let measureCanvasCtx: CanvasRenderingContext2D | null = null;

function measurePillText(font: string, text: string): number {
  if (!measureCanvasCtx && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    measureCanvasCtx = c.getContext('2d');
  }
  if (!measureCanvasCtx) return text.length * 6;
  measureCanvasCtx.font = font;
  return measureCanvasCtx.measureText(text).width;
}

function storePill(key: string, entry: CachedPillEntry): CachedPillEntry {
  if (pillCache.size >= MAX_PILL_CACHE) {
    const first = pillCache.keys().next().value;
    if (first) pillCache.delete(first);
  }
  pillCache.set(key, entry);
  return entry;
}

export function drawCachedStatusBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bgCol: string,
  textCol: string,
  borderCol: string = ART_PALETTE.outlineDark
): void {
  const key = `sb:${text}|${bgCol}|${textCol}|${borderCol}`;
  let entry = pillCache.get(key);
  if (!entry) {
    const font = '800 8.5px "Segoe UI", sans-serif';
    const w = Math.ceil(measurePillText(font, text) + 11);
    const h = 15;
    const pad = 2;
    const lw = w + pad * 2;
    const lh = h + pad * 2;
    const scale = 2;
    const canvas = createOffscreenOrCanvas(lw * scale, lh * scale);
    const sCtx = get2dCtx(canvas);
    if (sCtx) {
      sCtx.scale(scale, scale);
      sCtx.fillStyle = bgCol;
      sCtx.beginPath();
      sCtx.roundRect(pad, pad + 1, w, 13, 5.5);
      sCtx.fill();
      strokeHandDrawn(sCtx as unknown as CanvasRenderingContext2D, 1.3, borderCol);
      sCtx.font = font;
      sCtx.fillStyle = textCol;
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'alphabetic';
      sCtx.fillText(text, lw * 0.5, pad + 10.2);
    }
    entry = storePill(key, { canvas, logicalW: lw, logicalH: lh });
  }
  ctx.drawImage(entry.canvas, cx - entry.logicalW * 0.5, cy - entry.logicalH * 0.5 - 0.5, entry.logicalW, entry.logicalH);
}

export function drawCachedGoldenBellBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bright: boolean
): void {
  const key = `bell:${text}|${bright ? 1 : 0}`;
  let entry = pillCache.get(key);
  if (!entry) {
    const font = '800 8.5px "Segoe UI", sans-serif';
    const totalW = Math.ceil(measurePillText(font, text) + 20);
    const pad = 2;
    const lw = totalW + pad * 2;
    const lh = 18;
    const scale = 2;
    const canvas = createOffscreenOrCanvas(lw * scale, lh * scale);
    const sCtx = get2dCtx(canvas);
    if (sCtx) {
      sCtx.scale(scale, scale);
      const midY = lh * 0.5;
      sCtx.fillStyle = bright ? '#FDE047' : '#FACC15';
      sCtx.beginPath();
      sCtx.roundRect(pad, midY - 7, totalW, 14, 6);
      sCtx.fill();
      strokeHandDrawn(sCtx as unknown as CanvasRenderingContext2D, 1.4, ART_PALETTE.outlineDark);
      const bx = pad + 8;
      sCtx.fillStyle = '#EA580C';
      sCtx.beginPath();
      sCtx.arc(bx, midY - 0.5, 3.2, Math.PI, 0);
      sCtx.lineTo(bx + 3.8, midY + 3.1);
      sCtx.lineTo(bx - 3.8, midY + 3.1);
      sCtx.closePath();
      sCtx.fill();
      sCtx.font = font;
      sCtx.fillStyle = '#4A2E1B';
      sCtx.textAlign = 'left';
      sCtx.fillText(text, pad + 14.5, midY + 2.7);
    }
    entry = storePill(key, { canvas, logicalW: lw, logicalH: lh });
  }
  ctx.drawImage(entry.canvas, cx - entry.logicalW * 0.5, cy - entry.logicalH * 0.5, entry.logicalW, entry.logicalH);
}

export function drawCachedOwnerNameplate(ctx: CanvasRenderingContext2D, cx: number, cy: number, rawName: string): void {
  const cleanName = rawName.trim() || 'Chủ Quán';
  const label = `★ ${cleanName.length > 18 ? `${cleanName.slice(0, 17)}…` : cleanName}`;
  drawGradientPill(ctx, `owner_plate:${label}`, cx, cy, label, '800 10px "Plus Jakarta Sans", "Segoe UI", sans-serif', 14, 16, 8, '#FFFDF7', '#FDECC8', ART_PALETTE.outlineDark, 1.7);
}

export function drawCachedGachaBoothLabel(ctx: CanvasRenderingContext2D, cx: number, cy: number, isHovered: boolean): void {
  drawGradientPill(
    ctx,
    `gacha_lbl:${isHovered ? 1 : 0}`,
    cx,
    cy,
    '🎁 Quay Hòm',
    '800 11px "Plus Jakarta Sans", "Segoe UI", sans-serif',
    20,
    22,
    11,
    isHovered ? '#FEF08A' : '#FFFDF5',
    isHovered ? '#FACC15' : '#FDECC8',
    isHovered ? '#B45309' : ART_PALETTE.outlineDark,
    1.9
  );
}

function drawGradientPill(
  ctx: CanvasRenderingContext2D, key: string, cx: number, cy: number, label: string,
  font: string, extraW: number, pillH: number, radius: number,
  topCol: string, botCol: string, borderCol: string, lineW: number
): void {
  let entry = pillCache.get(key);
  if (!entry) {
    const pw = Math.ceil(measurePillText(font, label) + extraW);
    const pad = 4;
    const lw = pw + pad * 2;
    const lh = pillH + pad * 2;
    const canvas = createOffscreenOrCanvas(lw * 2, lh * 2);
    const sCtx = get2dCtx(canvas);
    if (sCtx) {
      sCtx.scale(2, 2);
      sCtx.fillStyle = 'rgba(54, 30, 14, 0.23)';
      sCtx.beginPath();
      sCtx.roundRect(pad + 1, pad + 2.2, pw, pillH, radius);
      sCtx.fill();
      const grad = sCtx.createLinearGradient(0, pad, 0, pad + pillH);
      grad.addColorStop(0, topCol);
      grad.addColorStop(1, botCol);
      sCtx.fillStyle = grad;
      sCtx.beginPath();
      sCtx.roundRect(pad, pad, pw, pillH, radius);
      sCtx.fill();
      strokeHandDrawn(sCtx as unknown as CanvasRenderingContext2D, lineW, borderCol);
      sCtx.font = font;
      sCtx.fillStyle = '#4A2E1B';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText(label, lw * 0.5, lh * 0.5 + 0.5);
    }
    entry = storePill(key, { canvas, logicalW: lw, logicalH: lh });
  }
  ctx.drawImage(entry.canvas, cx - entry.logicalW * 0.5, cy - entry.logicalH * 0.5, entry.logicalW, entry.logicalH);
}
