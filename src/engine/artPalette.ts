// ============================================================================
// BẢNG MÀU & NÉT CỌ VẼ TAY ẨM THỰC 2.5D (HAND-DRAWN CEL-SHADED ILLUSTRATION)
// Không dùng viền đen #000000; khóa cứng viền nâu ấm #4A2E1B / #5C3A21
// ============================================================================

export const ART_PALETTE = {
  outlineDark: '#4A2E1B', // Viền cọ chính nâu cà phê rang ấm
  outlineMid: '#5C3A21', // Viền cọ chi tiết phụ
  outlineSoft: '#7C5134', // Viền vân gỗ / nếp áo nhẹ
  shadowAmbient: 'rgba(74, 46, 27, 0.22)',
  shadowDeep: 'rgba(58, 33, 16, 0.34)',
  glossStrong: 'rgba(255, 253, 245, 0.86)',
  glossSoft: 'rgba(255, 248, 230, 0.48)',

  // Bảng màu không gian phố & nhà hàng ấm cúng
  skyEveningTop: '#3A2316',
  sidewalkLight: '#EAD7B7',
  sidewalkTileStroke: '#C8AE86',
  curbStone: '#D5BE9A',
  asphaltWarm: '#635247',
  asphaltLine: '#F3D9A4',
  grassWarm: '#8CBF69',
  grassDark: '#6A9C4B',

  // Bảng màu món cháy / thiu
  burntAsh: '#58534E',
  burntChar: '#3B3632',
  spoiledSmoke: 'rgba(132, 188, 108, 0.62)',
} as const;

// Bộ nhớ đệm OffscreenCanvas (hoặc HTMLCanvasElement) giữ cứng 60 FPS cho bản đồ 26x26
const spriteCache = new Map<string, HTMLCanvasElement>();
const MAX_SPRITE_CACHE_ENTRIES = 600;

export function getCachedSprite(
  key: string,
  width: number,
  height: number,
  drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): HTMLCanvasElement {
  const existing = spriteCache.get(key);
  if (existing) return existing;

  if (spriteCache.size >= MAX_SPRITE_CACHE_ENTRIES) {
    const oldestKey = spriteCache.keys().next().value;
    if (oldestKey) spriteCache.delete(oldestKey);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawFn(ctx, width, height);
  }
  spriteCache.set(key, canvas);
  return canvas;
}

export function clearSpriteCache(): void {
  spriteCache.clear();
}

// Nét cọ vẽ tay mềm mại với đầu tròn và độ dày linh hoạt
export function strokeHandDrawn(
  ctx: CanvasRenderingContext2D,
  width = 2,
  color: string = ART_PALETTE.outlineDark
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// Vẽ đốm sáng bóng loáng (Appetizing Glossy Highlight) cho men sứ, gỗ vecni, nước sốt
export function drawGlossHighlight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angleRad = -0.35,
  alpha = 0.78
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.fillStyle = `rgba(255, 252, 242, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Pha sáng/tối mã màu Hex phục vụ đổ khối 3 lớp Cel-Shaded
export function shadeHex(hex: string, percent: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
