import { KITCHEN_DEPTH } from '../constants/balance';
import { CATALOG_MAP, isDoorGx, isKitchenDoorGy } from '../constants/starterData';
import type { ArchitectLayout } from '../types/architect';
import type { FurnitureCatalogItem, GraphicsQualityPreset, GridSize, SeasonId } from '../types/game';
import { strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H } from './isoMath';
import {
  drawStaticLayerSingleBlit,
  getStaticLayerCacheStats,
  invalidateStaticLayerCache,
} from './renderer/staticLayerCache';
import { drawFrontStreetAndPerimeter } from './streetRenderer';

// ============================================================================
// CẦU NỐI WORLD LAYER CACHE V3.1.0 -> SINGLE-BLIT OFFSCREENCANVAS (60 FPS)
// ============================================================================

export function invalidateWorldLayerCache(): void {
  invalidateStaticLayerCache();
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
  viewH: number,
  architectLayout?: ArchitectLayout | null,
  quality: GraphicsQualityPreset = 'high'
): void {
  drawStaticLayerSingleBlit(
    ctx,
    dpr,
    gridSize,
    floorId,
    wallId,
    restaurantName,
    seasonId,
    cam,
    viewW,
    viewH,
    architectLayout,
    quality
  );
}

export function getWorldLayerCacheStats(): {
  signature: string;
  chunks: number;
  rebuilds: number;
  texSize: string;
} {
  return getStaticLayerCacheStats();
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
