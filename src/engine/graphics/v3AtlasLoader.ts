import type { GraphicsQualityPreset } from '../../types/game';

// ============================================================================
// TRÌNH NẠP & HOT-SWAP WEBP SPRITE ATLAS BLENDER CYCLES V3.1.0 (IMAGEBITMAP + FOODANCHORS)
// Giải mã trước ImageBitmap lên GPU, làm tròn pixel chống nhòe, 0 allocation trong 60 FPS
// ============================================================================

type RawAtlasFrame = readonly [string, number, number, number, number, number, number, number, number];
type DrawableSource = ImageBitmap | HTMLImageElement;

interface RawSheetInfo { group: string; w: number; h: number; highBytes: number; medBytes: number; }
interface RawAtlasIndex { version: string; sheets: Record<string, RawSheetInfo>; frames: Record<string, RawAtlasFrame>; foodAnchors?: Record<string, readonly [number, number]>; }
export interface V3SpriteFrame { sheetId: string; ax: number; ay: number; w: number; h: number; lw: number; lh: number; px: number; py: number; }
interface SheetSlot { highSrc: DrawableSource | null; highMipSrc: DrawableSource | null; medSrc: DrawableSource | null; medMipSrc: DrawableSource | null; highLoading: boolean; medLoading: boolean; }

type AtlasBinaryTier = 'medium' | 'high';
// v3.1.4: Khóa cứng 100% cả 3 mức (Medium / High / Ultra) dùng chung Atlas Full HD sắc nét (không hạ 1x mờ!)
function normalizeAtlasTier(_tier: GraphicsQualityPreset): AtlasBinaryTier {
  return 'high';
}

let activeTier: AtlasBinaryTier = 'high';
let currentCamZoom = 1.0;
let currentDpr = 1.0;
let indexData: RawAtlasIndex | null = null;
let indexLoading = false;
const frameMap = new Map<string, V3SpriteFrame>();
const foodAnchorMap = new Map<string, readonly [number, number]>();
const sheetSlots = new Map<string, SheetSlot>();
const readyListeners = new Set<() => void>();

export function setV3RenderScale(camZoom: number, dpr = 1): void {
  currentCamZoom = camZoom;
  currentDpr = Math.max(1, dpr);
}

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
  const norm = normalizeAtlasTier(tier);
  if (activeTier === norm) return;
  activeTier = norm;
  for (const sheetId of sheetSlots.keys()) {
    ensureSheetLoaded(sheetId, activeTier);
  }
  notifyListeners();
}

export function getV3AtlasQualityTier(): AtlasBinaryTier {
  return activeTier;
}

export function initV3AtlasIndex(initialTier?: GraphicsQualityPreset): void {
  if (initialTier) activeTier = normalizeAtlasTier(initialTier);
  if (indexData || indexLoading || typeof window === 'undefined' || typeof fetch === 'undefined') return;
  indexLoading = true;
  void fetch('./assets/v3/atlases.json')
    .then((res) => (res.ok ? (res.json() as Promise<RawAtlasIndex>) : null))
    .then((parsed) => {
      indexLoading = false;
      if (!parsed || !parsed.frames) return;
      indexData = parsed;
      frameMap.clear();
      foodAnchorMap.clear();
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
      if (parsed.foodAnchors) {
        for (const [id, anchor] of Object.entries(parsed.foodAnchors)) {
          if (Array.isArray(anchor) && anchor.length >= 2) {
            foodAnchorMap.set(id, [anchor[0], anchor[1]]);
          }
        }
      }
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

function buildHalfMipmapAsync(sheetId: string, tier: GraphicsQualityPreset, src: DrawableSource): void {
  if (typeof createImageBitmap !== 'function') return;
  const sw = src.width;
  const sh = src.height;
  if (sw < 64 || sh < 64) return;
  void createImageBitmap(src, {
    resizeWidth: Math.max(2, sw >> 1),
    resizeHeight: Math.max(2, sh >> 1),
    resizeQuality: 'high',
  })
    .then((mip) => {
      const cur = sheetSlots.get(sheetId);
      if (!cur) {
        mip.close();
        return;
      }
      if (tier === 'high') cur.highMipSrc = mip;
      else cur.medMipSrc = mip;
    })
    .catch(() => {
      // Trình duyệt không hỗ trợ resizeQuality -> dùng trực tiếp bản gốc
    });
}

function storeDecodedSheet(sheetId: string, tier: GraphicsQualityPreset, src: DrawableSource): void {
  const cur = sheetSlots.get(sheetId);
  if (!cur) return;
  if (tier === 'high') {
    cur.highSrc = src;
    cur.highLoading = false;
  } else {
    cur.medSrc = src;
    cur.medLoading = false;
  }
  buildHalfMipmapAsync(sheetId, tier, src);
  notifyListeners();
}

function ensureSheetLoaded(sheetId: string, tier: GraphicsQualityPreset): void {
  if (typeof Image === 'undefined') return;
  let slot = sheetSlots.get(sheetId);
  if (!slot) {
    slot = { highSrc: null, highMipSrc: null, medSrc: null, medMipSrc: null, highLoading: false, medLoading: false };
    sheetSlots.set(sheetId, slot);
  }
  if (tier === 'high') {
    if (slot.highSrc || slot.highLoading) return;
    slot.highLoading = true;
  } else {
    if (slot.medSrc || slot.medLoading) return;
    slot.medLoading = true;
  }

  const url = `./assets/v3/${tier}/${sheetId}.webp`;
  if (typeof fetch !== 'undefined' && typeof createImageBitmap === 'function') {
    void fetch(url)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error('HTTP'))))
      .then((blob) => createImageBitmap(blob))
      .then((bmp) => storeDecodedSheet(sheetId, tier, bmp))
      .catch(() => loadViaHtmlImage(sheetId, tier, url));
    return;
  }
  loadViaHtmlImage(sheetId, tier, url);
}

function loadViaHtmlImage(sheetId: string, tier: GraphicsQualityPreset, url: string): void {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => storeDecodedSheet(sheetId, tier, img);
  img.onerror = () => {
    const cur = sheetSlots.get(sheetId);
    if (!cur) return;
    if (tier === 'high') cur.highLoading = false;
    else cur.medLoading = false;
  };
  img.src = url;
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

export function getV3FoodAnchor(spriteId: string): readonly [number, number] | null {
  return foodAnchorMap.get(spriteId) ?? null;
}

function resolveDrawableSheet(sheetId: string): { img: DrawableSource; scaleDiv: number } | null {
  ensureSheetLoaded(sheetId, activeTier);
  const slot = sheetSlots.get(sheetId);
  if (!slot) return null;
  // v3.1.5: KHÓA CHẶT MIPMAP — CHỈ dùng tầng 0.5x khi cả zoom < 0.68 VÀ mật độ vật lý zoom*dpr < 0.72!
  // Trên Mobile @3x / Retina @2x và mọi góc zoom cận trên Desktop LUÔN dùng 100% Atlas gốc siêu nét!
  if (activeTier === 'high') {
    if (currentCamZoom < 0.68 && currentCamZoom * currentDpr < 0.72 && slot.highMipSrc) return { img: slot.highMipSrc, scaleDiv: 2 };
    if (slot.highSrc) return { img: slot.highSrc, scaleDiv: 1 };
    if (slot.medSrc) return { img: slot.medSrc, scaleDiv: 2 };
    return null;
  }
  if (currentCamZoom < 0.55 && slot.medMipSrc) return { img: slot.medMipSrc, scaleDiv: 4 };
  if (slot.medSrc) return { img: slot.medSrc, scaleDiv: 2 };
  if (slot.highMipSrc) return { img: slot.highMipSrc, scaleDiv: 2 };
  if (slot.highSrc) return { img: slot.highSrc, scaleDiv: 1 };
  return null;
}

// Vẽ sprite neo đúng tâm chân đế (pivotX, pivotY) tại tọa độ nguyên Math.round -> sắc nét tuyệt đối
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
  const dx = Math.round(anchorX - frame.px * scale);
  const dy = Math.round(anchorY - frame.py * scale);
  ctx.drawImage(
    resolved.img,
    frame.ax * inv,
    frame.ay * inv,
    frame.w * inv,
    frame.h * inv,
    dx,
    dy,
    frame.lw * scale,
    frame.lh * scale
  );
  return true;
}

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
  const ox = Math.round(dx + (dw - outW) * 0.5);
  const oy = Math.round(dy + (dh - outH) * 0.5);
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
  return activeTier === 'high' ? Boolean(slot.highSrc) : Boolean(slot.medSrc);
}

export function isV3ArchReady(): boolean {
  if (!indexData) return false;
  let hasArch = false;
  for (const [sheetId, info] of Object.entries(indexData.sheets)) {
    if (info.group === 'lot1_arch') {
      hasArch = true;
      if (!isV3SheetLoaded(sheetId)) return false;
    }
  }
  return hasArch;
}

export function getV3AtlasStats(): {
  ready: boolean;
  version: string;
  tier: GraphicsQualityPreset;
  totalFrames: number;
  foodAnchors: number;
  loadedSheets: number;
  totalSheets: number;
} {
  let loadedSheets = 0;
  for (const slot of sheetSlots.values()) {
    if ((activeTier === 'high' && slot.highSrc) || (activeTier === 'medium' && slot.medSrc)) {
      loadedSheets++;
    }
  }
  return {
    ready: Boolean(indexData),
    version: indexData?.version ?? '0.0.0',
    tier: activeTier,
    totalFrames: frameMap.size,
    foodAnchors: foodAnchorMap.size,
    loadedSheets,
    totalSheets: indexData ? Object.keys(indexData.sheets).length : 0,
  };
}

if (typeof window !== 'undefined') {
  initV3AtlasIndex();
}
