import { KITCHEN_DEPTH } from '../constants/balance';
import { CATALOG_MAP, isDoorGx, isKitchenDoorGy } from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { renderStaticRestaurantWorld } from './environmentRenderer';
import { type CachedCanvas, createOffscreenOrCanvas } from './fxSpriteCache';
import { getV3AtlasQualityTier, isV3SheetLoaded } from './graphics/v3AtlasLoader';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H } from './isoMath';
import { drawFrontStreetAndPerimeter } from './streetRenderer';

// ============================================================================
// CACHE LỚP NỀN TĨNH 2.5D (WORLD LAYER BAKING) BẰNG OFFSCREENCANVAS CHUNKED
// Giữ nguyên 100% chi tiết gạch, tường 2.5D, cửa sổ, bóng AO, cây phố & vỉa hè
// ============================================================================

const CHUNK_WORLD_SIZE = 1024;
const CHUNK_PAD = 4;
const MAX_CACHED_CHUNKS = 48; // Đủ chứa toàn bộ chunk 46×46 (5×4..6×5) không bao giờ bị thrash LRU!

interface BakedChunk {
  key: string;
  cx: number;
  cy: number;
  canvas: CachedCanvas;
}

let activeSignature = '';
let activeBakeScale = 1;
const chunkCache = new Map<string, BakedChunk>();

export function invalidateWorldLayerCache(): void {
  activeSignature = '';
  chunkCache.clear();
}

function getOrBakeChunk(
  cx: number,
  cy: number,
  gridSize: GridSize,
  floorItem: FurnitureCatalogItem,
  wallItem: FurnitureCatalogItem,
  restaurantName: string,
  seasonId: SeasonId | null,
  bakeScale: number
): BakedChunk {
  const key = `${cx},${cy}`;
  const hit = chunkCache.get(key);
  if (hit) return hit;

  const logicalSpan = CHUNK_WORLD_SIZE + CHUNK_PAD * 2;
  const pxSpan = Math.round(logicalSpan * bakeScale);
  const canvas = createOffscreenOrCanvas(pxSpan, pxSpan);
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;

  if (ctx) {
    ctx.save();
    ctx.scale(bakeScale, bakeScale);
    const originWx = cx * CHUNK_WORLD_SIZE - CHUNK_PAD;
    const originWy = cy * CHUNK_WORLD_SIZE - CHUNK_PAD;
    ctx.translate(-originWx, -originWy);

    const chunkCam: CameraState = {
      x: cx * CHUNK_WORLD_SIZE + CHUNK_WORLD_SIZE * 0.5,
      y: cy * CHUNK_WORLD_SIZE + CHUNK_WORLD_SIZE * 0.5,
      zoom: 1,
    };
    renderStaticRestaurantWorld(
      ctx,
      gridSize,
      floorItem,
      wallItem,
      chunkCam,
      logicalSpan + 160,
      logicalSpan + 160,
      restaurantName,
      seasonId
    );
    ctx.restore();
  }

  if (chunkCache.size >= MAX_CACHED_CHUNKS) {
    const oldest = chunkCache.keys().next().value;
    if (oldest) chunkCache.delete(oldest);
  }
  const created: BakedChunk = { key, cx, cy, canvas };
  chunkCache.set(key, created);
  return created;
}

export function drawCachedStaticWorldLayer(
  ctx: CanvasRenderingContext2D,
  dpr: number,
  gridSize: GridSize,
  floorId: string,
  wallId: string,
  restaurantName: string,
  seasonId: SeasonId | null,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  // Khóa bakeScale sắc nét theo DPR, chất lượng đồ họa & riêng sheet kiến trúc lot1_arch_0 (tránh rebake khi tải món/nhân vật)
  const tier = getV3AtlasQualityTier();
  const bakeScale = tier === 'medium' ? 1 : (dpr >= 1.5 ? (gridSize >= 32 ? 1.25 : 2) : 1);
  const archReady = isV3SheetLoaded('lot1_arch_0') ? 1 : 0;
  const sig = `v300|${tier}|arch${archReady}|${gridSize}|${floorId}|${wallId}|${restaurantName}|${seasonId ?? 'none'}|s${bakeScale}`;

  if (sig !== activeSignature) {
    activeSignature = sig;
    activeBakeScale = bakeScale;
    chunkCache.clear();
  }

  const floorItem = CATALOG_MAP.get(floorId) ?? CATALOG_MAP.get('floor_vn_terracotta')!;
  const wallItem = CATALOG_MAP.get(wallId) ?? CATALOG_MAP.get('wall_vn_cream')!;

  const halfW = (viewW * 0.5) / cam.zoom + 32;
  const halfH = (viewH * 0.5) / cam.zoom + 32;
  const minWx = cam.x - halfW;
  const maxWx = cam.x + halfW;
  const minWy = cam.y - halfH;
  const maxWy = cam.y + halfH;

  const minCx = Math.floor(minWx / CHUNK_WORLD_SIZE);
  const maxCx = Math.floor(maxWx / CHUNK_WORLD_SIZE);
  const minCy = Math.floor(minWy / CHUNK_WORLD_SIZE);
  const maxCy = Math.floor(maxWy / CHUNK_WORLD_SIZE);

  const srcPad = CHUNK_PAD * activeBakeScale;
  const overlap = 0.6 / Math.max(0.25, cam.zoom);

  for (let cy = minCy; cy <= maxCy; cy++) {
    const chunkY0 = cy * CHUNK_WORLD_SIZE;
    const chunkY1 = chunkY0 + CHUNK_WORLD_SIZE;
    const visY0 = Math.max(chunkY0, minWy);
    const visY1 = Math.min(chunkY1, maxWy);
    if (visY1 <= visY0) continue;

    for (let cx = minCx; cx <= maxCx; cx++) {
      const chunkX0 = cx * CHUNK_WORLD_SIZE;
      const chunkX1 = chunkX0 + CHUNK_WORLD_SIZE;
      const visX0 = Math.max(chunkX0, minWx);
      const visX1 = Math.min(chunkX1, maxWx);
      if (visX1 <= visX0) continue;

      const chunk = getOrBakeChunk(
        cx,
        cy,
        gridSize,
        floorItem,
        wallItem,
        restaurantName,
        seasonId,
        activeBakeScale
      );
      const localX = visX0 - chunkX0;
      const localY = visY0 - chunkY0;
      const localW = visX1 - visX0;
      const localH = visY1 - visY0;
      ctx.drawImage(
        chunk.canvas,
        srcPad + localX * activeBakeScale,
        srcPad + localY * activeBakeScale,
        localW * activeBakeScale,
        localH * activeBakeScale,
        visX0,
        visY0,
        localW + overlap,
        localH + overlap
      );
    }
  }
}

export function getWorldLayerCacheStats(): { signature: string; chunks: number } {
  return { signature: activeSignature, chunks: chunkCache.size };
}

// Chỉ vẽ lớp lưới phân vùng đặt đồ khi mở Sắp xếp quán (không re-bake lớp nền tĩnh)
export function renderBuildGridOverlay(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  cam: CameraState,
  viewW: number,
  viewH: number,
  activeDraftCategory: FurnitureCatalogItem['category'] | null
): void {
  const drawDiamond = (wx: number, wy: number, fill: string, stroke: string) => {
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + HALF_W, wy + HALF_H);
    ctx.lineTo(wx, wy + TILE_H);
    ctx.lineTo(wx - HALF_W, wy + HALF_H);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    strokeHandDrawn(ctx, 1.15, stroke);
  };

  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = 0; gx < gridSize + KITCHEN_DEPTH; gx++) {
      const top = gridToWorld(gx, gy);
      if (!isWorldPointInViewport(top.wx, top.wy + HALF_H, HALF_W + 8, HALF_H + 8, HALF_H + 8, cam.x, cam.y, cam.zoom, viewW, viewH)) {
        continue;
      }
      if (gx < gridSize) {
        const isDoorMat =
          (gy === gridSize - 1 && isDoorGx(gridSize, gx)) ||
          (gx === gridSize - 1 && isKitchenDoorGy(gridSize, gy));
        const fill = isDoorMat
          ? 'rgba(220, 38, 38, 0.22)'
          : activeDraftCategory === 'stove'
            ? 'rgba(220, 38, 38, 0.1)'
            : activeDraftCategory
              ? 'rgba(22, 163, 74, 0.08)'
              : '';
        drawDiamond(top.wx, top.wy, fill, isDoorMat ? 'rgba(220, 38, 38, 0.65)' : 'rgba(74, 46, 27, 0.45)');
      } else {
        const isDoorEntry = gx === gridSize && isKitchenDoorGy(gridSize, gy);
        const fill = isDoorEntry
          ? 'rgba(220, 38, 38, 0.25)'
          : activeDraftCategory === 'stove' || activeDraftCategory === null
            ? 'rgba(22, 163, 74, 0.16)'
            : 'rgba(220, 38, 38, 0.12)';
        drawDiamond(top.wx, top.wy, fill, isDoorEntry ? 'rgba(220, 38, 38, 0.72)' : 'rgba(92, 58, 33, 0.4)');
      }
    }
  }
  const dummyWall = CATALOG_MAP.get('wall_vn_cream')!;
  drawFrontStreetAndPerimeter(ctx, gridSize, dummyWall, cam, viewW, viewH, true, null, activeDraftCategory, true);
}
