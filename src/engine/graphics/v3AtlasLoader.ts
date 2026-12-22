import type { GraphicsQualityPreset } from '../../types/game';

// ============================================================================
// TRÌNH NẠP & HOT-SWAP WEBP SPRITE ATLAS BLENDER CYCLES V3.0.0 (MEDIUM 1x / HIGH 2x)
// Tải lười theo nhóm sheet, chuyển đổi mượt không gián đoạn game, 0 allocation trong 60 FPS
// ============================================================================

// Format nén của atlases.json: [sheetId, ax, ay, w, h, logicalW, logicalH, pivotX, pivotY]
type RawAtlasFrame = readonly [string, number, number, number, number, number, number, number, number];

interface RawSheetInfo {
  group: string;
  w: number;
  h: number;
  highBytes: number;
  medBytes: number;
}

interface RawAtlasIndex {
  version: string;
  sheets: Record<string, RawSheetInfo>;
  frames: Record<string, RawAtlasFrame>;
}

export interface V3SpriteFrame {
  sheetId: string;
  ax: number;
  ay: number;
  w: number;
  h: number;
  lw: number;
  lh: number;
  px: number;
  py: number;
}

interface SheetSlot {
  highImg: HTMLImageElement | null;
  medImg: HTMLImageElement | null;
  highLoading: boolean;
  medLoading: boolean;
}

let activeTier: GraphicsQualityPreset = 'high';
let indexData: RawAtlasIndex | null = null;
let indexLoading = false;
const frameMap = new Map<string, V3SpriteFrame>();
const sheetSlots = new Map<string, SheetSlot>();
const readyListeners = new Set<() => void>();

function notifyListeners(): void {
  for (const cb of readyListeners) cb();
}

export function subscribeV3AtlasReady(cb: () => void): () => void {
  readyListeners.add(cb);
  return () => {
    readyListeners.delete(cb);
  };
}

export function setV3AtlasQualityTier(tier: GraphicsQualityPreset): void {
  if (activeTier === tier) return;
  activeTier = tier;
  // Tự động nâng cấp/tải trước toàn bộ các sheet đã được kích hoạt sang tier mới (hot-swap không chớp)
  for (const sheetId of sheetSlots.keys()) {
    ensureSheetLoaded(sheetId, activeTier);
  }
  notifyListeners();
}

export function getV3AtlasQualityTier(): GraphicsQualityPreset {
  return activeTier;
}

export function initV3AtlasIndex(initialTier?: GraphicsQualityPreset): void {
  if (initialTier) activeTier = initialTier;
  if (indexData || indexLoading || typeof window === 'undefined' || typeof fetch === 'undefined') return;
  indexLoading = true;
  void fetch('./assets/v3/atlases.json')
    .then((res) => (res.ok ? (res.json() as Promise<RawAtlasIndex>) : null))
    .then((parsed) => {
      indexLoading = false;
      if (!parsed || !parsed.frames) return;
      indexData = parsed;
      frameMap.clear();
      for (const [id, raw] of Object.entries(parsed.frames)) {
        frameMap.set(id, {
          sheetId: raw[0],
          ax: raw[1],
          ay: raw[2],
          w: raw[3],
          h: raw[4],
          lw: raw[5],
          lh: raw[6],
          px: raw[7],
          py: raw[8],
        });
      }
      // Tải trước ngay lớp kiến trúc, nhân vật và biểu tượng cốt lõi cho màn chơi đầu tiên
      preloadAtlasGroup('lot1_arch');
      preloadAtlasGroup('lot2_staff');
      preloadAtlasGroup('lot2_guests');
      preloadAtlasGroup('lot6_icons');
      notifyListeners();
    })
    .catch(() => {
      indexLoading = false;
    });
}

function ensureSheetLoaded(sheetId: string, tier: GraphicsQualityPreset): void {
  if (typeof Image === 'undefined') return;
  let slot = sheetSlots.get(sheetId);
  if (!slot) {
    slot = { highImg: null, medImg: null, highLoading: false, medLoading: false };
    sheetSlots.set(sheetId, slot);
  }
  if (tier === 'high') {
    if (slot.highImg || slot.highLoading) return;
    slot.highLoading = true;
  } else {
    if (slot.medImg || slot.medLoading) return;
    slot.medLoading = true;
  }

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const cur = sheetSlots.get(sheetId);
    if (!cur) return;
    if (tier === 'high') {
      cur.highImg = img;
      cur.highLoading = false;
    } else {
      cur.medImg = img;
      cur.medLoading = false;
    }
    notifyListeners();
  };
  img.onerror = () => {
    const cur = sheetSlots.get(sheetId);
    if (!cur) return;
    if (tier === 'high') cur.highLoading = false;
    else cur.medLoading = false;
  };
  img.src = `./assets/v3/${tier}/${sheetId}.webp`;
}

export function preloadAtlasGroup(groupName: string): void {
  if (!indexData) return;
  for (const [sheetId, info] of Object.entries(indexData.sheets)) {
    if (info.group === groupName) {
      ensureSheetLoaded(sheetId, activeTier);
    }
  }
}

export function getV3SpriteFrame(spriteId: string): V3SpriteFrame | null {
  if (!indexData) {
    initV3AtlasIndex();
    return null;
  }
  return frameMap.get(spriteId) ?? null;
}

function resolveDrawableSheet(sheetId: string): { img: HTMLImageElement; scaleDiv: number } | null {
  ensureSheetLoaded(sheetId, activeTier);
  const slot = sheetSlots.get(sheetId);
  if (!slot) return null;
  if (activeTier === 'high') {
    if (slot.highImg) return { img: slot.highImg, scaleDiv: 1 };
    if (slot.medImg) return { img: slot.medImg, scaleDiv: 2 };
    return null;
  }
  if (slot.medImg) return { img: slot.medImg, scaleDiv: 2 };
  if (slot.highImg) return { img: slot.highImg, scaleDiv: 1 };
  return null;
}

// Vẽ sprite neo đúng tâm chân đế (pivotX, pivotY) tại (anchorX, anchorY) với độ nét chuẩn
export function drawV3Sprite(
  ctx: CanvasRenderingContext2D,
  spriteId: string,
  anchorX: number,
  anchorY: number,
  scale = 1
): boolean {
  const frame = getV3SpriteFrame(spriteId);
  if (!frame) return false;
  const resolved = resolveDrawableSheet(frame.sheetId);
  if (!resolved) return false;
  const inv = 1 / resolved.scaleDiv;
  ctx.drawImage(
    resolved.img,
    frame.ax * inv,
    frame.ay * inv,
    frame.w * inv,
    frame.h * inv,
    anchorX - frame.px * scale,
    anchorY - frame.py * scale,
    frame.lw * scale,
    frame.lh * scale
  );
  return true;
}

// Vẽ sprite căn vừa gọn vào hộp chữ nhật (dùng cho thẻ Thực đơn, Cửa hàng, Kho đồ, Thành tựu)
export function drawV3SpriteFit(
  ctx: CanvasRenderingContext2D,
  spriteId: string,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  paddingRatio = 0.06
): boolean {
  const frame = getV3SpriteFrame(spriteId);
  if (!frame) return false;
  const resolved = resolveDrawableSheet(frame.sheetId);
  if (!resolved) return false;
  const inv = 1 / resolved.scaleDiv;
  const innerW = dw * (1 - paddingRatio * 2);
  const innerH = dh * (1 - paddingRatio * 2);
  const ratio = Math.min(innerW / Math.max(1, frame.lw), innerH / Math.max(1, frame.lh));
  const outW = frame.lw * ratio;
  const outH = frame.lh * ratio;
  const ox = dx + (dw - outW) * 0.5;
  const oy = dy + (dh - outH) * 0.5;
  ctx.drawImage(
    resolved.img,
    frame.ax * inv,
    frame.ay * inv,
    frame.w * inv,
    frame.h * inv,
    ox,
    oy,
    outW,
    outH
  );
  return true;
}

export function isV3SheetLoaded(sheetId: string): boolean {
  const slot = sheetSlots.get(sheetId);
  if (!slot) return false;
  return activeTier === 'high' ? Boolean(slot.highImg) : Boolean(slot.medImg);
}

export function getV3AtlasStats(): {
  ready: boolean;
  tier: GraphicsQualityPreset;
  totalFrames: number;
  loadedSheets: number;
  totalSheets: number;
} {
  let loadedSheets = 0;
  for (const slot of sheetSlots.values()) {
    if ((activeTier === 'high' && slot.highImg) || (activeTier === 'medium' && slot.medImg)) {
      loadedSheets++;
    }
  }
  return {
    ready: Boolean(indexData),
    tier: activeTier,
    totalFrames: frameMap.size,
    loadedSheets,
    totalSheets: indexData ? Object.keys(indexData.sheets).length : 0,
  };
}

if (typeof window !== 'undefined') {
  initV3AtlasIndex();
}
