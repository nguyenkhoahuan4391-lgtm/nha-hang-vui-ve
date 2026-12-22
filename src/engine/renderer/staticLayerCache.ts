import { KITCHEN_DEPTH, SIDEWALK_TOTAL_ROWS } from '../../constants/balance';
import { CATALOG_MAP } from '../../constants/starterData';
import type { ArchitectLayout } from '../../types/architect';
import type { GridSize, SeasonId } from '../../types/game';
import { renderCustomizedArchitectWorld } from '../architect/architectRenderer';
import type { CameraState } from '../camera';
import { renderStaticRestaurantWorld } from '../environmentRenderer';
import { type CachedCanvas, createOffscreenOrCanvas } from '../fxSpriteCache';
import { getV3AtlasQualityTier, isV3ArchReady } from '../graphics/v3AtlasLoader';
import { gridToWorld, TILE_H, TILE_W, WALL_HEIGHT } from '../isoMath';

// ============================================================================
// SINGLE-OFFSCREENCANVAS STATIC LAYER CACHE V3.1.2 — FULL HD ZOOM SẮC NÉT 60 FPS
// - Zoom cận (> 1.25x): vẽ trực tiếp từ Atlas gốc độ nét cao (0 phóng giãn mờ!)
// - Zoom toàn cảnh (<= 1.25x): tự thích ứng tỷ lệ zoom*DPR (debounce 120ms) -> 1 drawImage/frame
// ============================================================================

const MAX_STATIC_TEX_W_HIGH = 4096;
const MAX_STATIC_TEX_H_HIGH = 2560;
const MAX_STATIC_TEX_W_MED = 2048;
const MAX_STATIC_TEX_H_MED = 1408;
const ZOOM_REBAKE_DEBOUNCE_MS = 120;

interface BakedWorldSurface {
  signature: string;
  baseSignature: string;
  source: ImageBitmap | CachedCanvas;
  mipSource: ImageBitmap | CachedCanvas | null;
  isBitmap: boolean;
  originWx: number;
  originWy: number;
  worldW: number;
  worldH: number;
  bakeScale: number;
  mipScale: number;
  pixelW: number;
  pixelH: number;
}

let cachedSurface: BakedWorldSurface | null = null;
let lastRebuildCount = 0;
let pendingScaleBucket = -1;
let pendingScaleSinceMs = 0;

function releaseCachedSurface(): void {
  if (cachedSurface?.isBitmap) {
    if ('close' in cachedSurface.source) (cachedSurface.source as ImageBitmap).close();
    if (cachedSurface.mipSource && 'close' in cachedSurface.mipSource) {
      (cachedSurface.mipSource as ImageBitmap).close();
    }
  }
  cachedSurface = null;
}

export function invalidateStaticLayerCache(): void {
  releaseCachedSurface();
}

export function getStaticLayerCacheStats(): {
  signature: string;
  chunks: number;
  rebuilds: number;
  texSize: string;
} {
  return {
    signature: cachedSurface?.signature ?? '',
    chunks: cachedSurface ? 1 : 0,
    rebuilds: lastRebuildCount,
    texSize: cachedSurface ? `${cachedSurface.pixelW}x${cachedSurface.pixelH}` : '0x0',
  };
}

function computeStaticWorldBounds(gridSize: GridSize, architectLayout?: ArchitectLayout | null): {
  minWx: number;
  minWy: number;
  worldW: number;
  worldH: number;
} {
  const maxGx = Math.max(gridSize + KITCHEN_DEPTH, architectLayout?.customized ? architectLayout.campusSize : 0);
  const maxGy = Math.max(gridSize + SIDEWALK_TOTAL_ROWS + 4, architectLayout?.customized ? architectLayout.campusSize + 4 : 0);
  const pTop = gridToWorld(-5, -5);
  const pRight = gridToWorld(maxGx + 6, -4);
  const pLeft = gridToWorld(-6, maxGy + 2);
  const pBot = gridToWorld(maxGx + 4, maxGy + 4);

  const minWx = Math.floor(Math.min(pTop.wx, pLeft.wx) - TILE_W * 2);
  const maxWx = Math.ceil(Math.max(pRight.wx, pBot.wx) + TILE_W * 2);
  const minWy = Math.floor(pTop.wy - WALL_HEIGHT - TILE_H * 3);
  const maxWy = Math.ceil(pBot.wy + TILE_H * 3);

  return {
    minWx,
    minWy,
    worldW: Math.max(512, maxWx - minWx),
    worldH: Math.max(512, maxWy - minWy),
  };
}

function rebuildStaticWorldSurface(
  signature: string,
  baseSignature: string,
  targetEffectiveScale: number,
  gridSize: GridSize,
  floorId: string,
  wallId: string,
  restaurantName: string,
  seasonId: SeasonId | null,
  architectLayout?: ArchitectLayout | null
): BakedWorldSurface {
  const bounds = computeStaticWorldBounds(gridSize, architectLayout);
  const tier = getV3AtlasQualityTier();
  const maxTexW = tier === 'medium' ? MAX_STATIC_TEX_W_MED : MAX_STATIC_TEX_W_HIGH;
  const maxTexH = tier === 'medium' ? MAX_STATIC_TEX_H_MED : MAX_STATIC_TEX_H_HIGH;
  const desiredScale = tier === 'medium' ? Math.min(1.25, targetEffectiveScale) : Math.min(2.0, Math.max(0.75, targetEffectiveScale));
  const fitScaleW = maxTexW / bounds.worldW;
  const fitScaleH = maxTexH / bounds.worldH;
  const bakeScale = Math.max(0.50, Math.min(desiredScale, fitScaleW, fitScaleH));

  const pixelW = Math.max(64, Math.ceil(bounds.worldW * bakeScale));
  const pixelH = Math.max(64, Math.ceil(bounds.worldH * bakeScale));
  const useOffscreenForBitmap = typeof OffscreenCanvas !== 'undefined';
  const canvas: CachedCanvas = useOffscreenForBitmap
    ? new OffscreenCanvas(pixelW, pixelH)
    : createOffscreenOrCanvas(pixelW, pixelH);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;

  if (ctx) {
    ctx.save();
    ctx.scale(bakeScale, bakeScale);
    ctx.translate(-bounds.minWx, -bounds.minWy);
    const fullCam: CameraState = {
      x: bounds.minWx + bounds.worldW * 0.5,
      y: bounds.minWy + bounds.worldH * 0.5,
      zoom: 1,
    };
    const floorItem = CATALOG_MAP.get(floorId) ?? CATALOG_MAP.get('floor_vn_terracotta')!;
    const wallItem = CATALOG_MAP.get(wallId) ?? CATALOG_MAP.get('wall_vn_cream')!;

    if (architectLayout?.customized) {
      renderCustomizedArchitectWorld(
        ctx,
        architectLayout,
        gridSize,
        wallItem,
        restaurantName,
        seasonId,
        fullCam,
        bounds.worldW + 256,
        bounds.worldH + 256
      );
    } else {
      renderStaticRestaurantWorld(
        ctx,
        gridSize,
        floorItem,
        wallItem,
        fullCam,
        bounds.worldW + 256,
        bounds.worldH + 256,
        restaurantName,
        seasonId
      );
    }
    ctx.restore();
  }

  lastRebuildCount += 1;
  // Tạo sẵn tầng Mipmap 0.5x bằng nội suy mịn high-quality -> zoom xa 16×16..46×46 mượt mịn tuyệt đối, 0 moiré!
  const mipW = Math.max(32, Math.floor(pixelW * 0.5));
  const mipH = Math.max(32, Math.floor(pixelH * 0.5));
  const mipCanvas: CachedCanvas = useOffscreenForBitmap
    ? new OffscreenCanvas(mipW, mipH)
    : createOffscreenOrCanvas(mipW, mipH);
  const mipCtx = mipCanvas.getContext('2d') as CanvasRenderingContext2D | null;
  if (mipCtx) {
    mipCtx.imageSmoothingEnabled = true;
    mipCtx.imageSmoothingQuality = 'high';
    mipCtx.drawImage(canvas, 0, 0, pixelW, pixelH, 0, 0, mipW, mipH);
  }

  let source: ImageBitmap | CachedCanvas = canvas;
  let mipSource: ImageBitmap | CachedCanvas | null = mipCanvas;
  let isBitmap = false;
  if (useOffscreenForBitmap && canvas instanceof OffscreenCanvas && typeof canvas.transferToImageBitmap === 'function') {
    source = canvas.transferToImageBitmap();
    mipSource = mipCanvas instanceof OffscreenCanvas ? mipCanvas.transferToImageBitmap() : mipCanvas;
    isBitmap = true;
  }
  return {
    signature,
    baseSignature,
    source,
    mipSource,
    isBitmap,
    originWx: bounds.minWx,
    originWy: bounds.minWy,
    worldW: bounds.worldW,
    worldH: bounds.worldH,
    bakeScale,
    mipScale: bakeScale * (mipW / pixelW),
    pixelW,
    pixelH,
  };
}

// Vẽ toàn bộ lớp thế giới tĩnh (Direct High-Res Atlas khi zoom cận > 1.25x | Single-Blit thích ứng khi <= 1.25x)
export function drawStaticLayerSingleBlit(
  ctx: CanvasRenderingContext2D,
  dpr: number,
  gridSize: GridSize,
  floorId: string,
  wallId: string,
  restaurantName: string,
  seasonId: SeasonId | null,
  cam: CameraState,
  viewW: number,
  viewH: number,
  architectLayout?: ArchitectLayout | null
): void {
  // Khi zoom cận (> 1.25x): vẽ trực tiếp từ Atlas gốc High (đã frustum-cull cực ít ô) -> SẮC NÉT 1080p/4K TUYỆT ĐỐI!
  if (cam.zoom > 1.25) {
    const floorItem = CATALOG_MAP.get(floorId) ?? CATALOG_MAP.get('floor_vn_terracotta')!;
    const wallItem = CATALOG_MAP.get(wallId) ?? CATALOG_MAP.get('wall_vn_cream')!;
    if (architectLayout?.customized) {
      renderCustomizedArchitectWorld(ctx, architectLayout, gridSize, wallItem, restaurantName, seasonId, cam, viewW, viewH);
    } else {
      renderStaticRestaurantWorld(ctx, gridSize, floorItem, wallItem, cam, viewW, viewH, restaurantName, seasonId);
    }
    return;
  }

  const tier = getV3AtlasQualityTier();
  const archReady = isV3ArchReady() ? 1 : 0;
  const archKey = architectLayout?.customized ? `c1_r${architectLayout.revision}` : 'c0';
  const baseSig = `v312|${tier}|a${archReady}|g${gridSize}|${floorId}|${wallId}|${restaurantName}|${seasonId ?? 'n'}|${archKey}`;

  const rawEffScale = Math.max(0.75, Math.min(2.0, cam.zoom * dpr));
  const scaleBucket = Math.round(rawEffScale * 4) / 4;
  const sig = `${baseSig}|s${scaleBucket.toFixed(2)}`;

  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const needBaseRebuild = !cachedSurface || cachedSurface.baseSignature !== baseSig;
  if (needBaseRebuild) {
    pendingScaleBucket = scaleBucket;
    pendingScaleSinceMs = nowMs;
    releaseCachedSurface();
    cachedSurface = rebuildStaticWorldSurface(sig, baseSig, scaleBucket, gridSize, floorId, wallId, restaurantName, seasonId, architectLayout);
  } else if (cachedSurface && cachedSurface.signature !== sig) {
    // Debounce 120ms sau khi ngừng cuộn zoom mới tái tạo cache theo đúng tỷ lệ mới -> kéo zoom mượt 60 FPS!
    if (pendingScaleBucket !== scaleBucket) {
      pendingScaleBucket = scaleBucket;
      pendingScaleSinceMs = nowMs;
    } else if (nowMs - pendingScaleSinceMs >= ZOOM_REBAKE_DEBOUNCE_MS) {
      releaseCachedSurface();
      cachedSurface = rebuildStaticWorldSurface(sig, baseSig, scaleBucket, gridSize, floorId, wallId, restaurantName, seasonId, architectLayout);
    }
  }

  const surf = cachedSurface;
  if (!surf) return;
  const halfW = (viewW * 0.5) / cam.zoom + 32;
  const halfH = (viewH * 0.5) / cam.zoom + 32;
  const visX0 = Math.max(surf.originWx, cam.x - halfW);
  const visY0 = Math.max(surf.originWy, cam.y - halfH);
  const visX1 = Math.min(surf.originWx + surf.worldW, cam.x + halfW);
  const visY1 = Math.min(surf.originWy + surf.worldH, cam.y + halfH);
  if (visX1 <= visX0 || visY1 <= visY0) return;

  const localX = visX0 - surf.originWx;
  const localY = visY0 - surf.originWy;
  const localW = visX1 - visX0;
  const localH = visY1 - visY0;

  // Khóa chặt Mipmap 0.5x: CHỈ dùng khi thực sự zoom out < 0.70x
  const useMip = Boolean(surf.mipSource && cam.zoom < 0.70 && cam.zoom * dpr < surf.bakeScale * 0.70);
  const activeSrc = useMip && surf.mipSource ? surf.mipSource : surf.source;
  const activeScale = useMip ? surf.mipScale : surf.bakeScale;

  ctx.drawImage(
    activeSrc,
    localX * activeScale,
    localY * activeScale,
    localW * activeScale,
    localH * activeScale,
    visX0,
    visY0,
    localW,
    localH
  );
}
