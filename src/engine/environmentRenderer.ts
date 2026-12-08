import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H, TILE_W } from './isoMath';
import { drawBackWalls, drawFrontStreetAndSidewalk } from './wallAndStreetRenderer';

// ============================================================================
// ĐIỀU PHỐI RENDER NỀN MÓNG, GẠCH SÀN (OFFSCREENCANVAS CACHE) & VIEWPORT CULLING
// ============================================================================

function getFloorTileSprite(floorItem: FurnitureCatalogItem, isAlt: boolean): HTMLCanvasElement {
  const key = `floor:${floorItem.id}:${isAlt ? '1' : '0'}`;
  const pad = 4;
  return getCachedSprite(key, TILE_W + pad * 2, TILE_H + pad * 2, (ctx) => {
    const cx = HALF_W + pad;
    const topY = pad;
    const baseFill = isAlt ? floorItem.secondaryColor : floorItem.primaryColor;

    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + HALF_W, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H);
    ctx.lineTo(cx - HALF_W, topY + HALF_H);
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - HALF_W, topY, cx + HALF_W, topY + TILE_H);
    grad.addColorStop(0, shadeHex(baseFill, 7));
    grad.addColorStop(1, shadeHex(baseFill, -5));
    ctx.fillStyle = grad;
    ctx.fill();
    strokeHandDrawn(ctx, 1.35, 'rgba(92, 58, 33, 0.34)');

    ctx.beginPath();
    ctx.moveTo(cx, topY + HALF_H - 5);
    ctx.lineTo(cx + 10, topY + HALF_H);
    ctx.lineTo(cx, topY + HALF_H + 5);
    ctx.lineTo(cx - 10, topY + HALF_H);
    ctx.closePath();
    ctx.fillStyle = `${floorItem.accentColor}26`;
    ctx.fill();

    drawGlossHighlight(ctx, cx - 8, topY + HALF_H - 4, 7, 2.5, -0.42, 0.25);
  });
}

export function renderRestaurantEnvironment(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  floorId: string,
  wallId: string,
  buildMode: boolean,
  cam: CameraState,
  viewW: number,
  viewH: number
): number {
  let drawnTiles = 0;
  const floorItem = CATALOG_MAP.get(floorId) ?? CATALOG_MAP.get('floor_vn_terracotta')!;
  const wallItem = CATALOG_MAP.get(wallId) ?? CATALOG_MAP.get('wall_vn_cream')!;
  const doorGx = getDoorGx(gridSize);

  drawFoundationSlab(ctx, gridSize);
  drawBackWalls(ctx, gridSize, wallItem);

  const padX = HALF_W + 12;
  const padY = HALF_H + 12;
  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = 0; gx < gridSize; gx++) {
      const top = gridToWorld(gx, gy);
      if (
        !isWorldPointInViewport(
          top.wx,
          top.wy + HALF_H,
          padX,
          padY,
          padY,
          cam.x,
          cam.y,
          cam.zoom,
          viewW,
          viewH
        )
      ) {
        continue;
      }
      const sprite = getFloorTileSprite(floorItem, (gx + gy) % 2 === 1);
      ctx.drawImage(sprite, top.wx - HALF_W - 4, top.wy - 4);
      drawnTiles++;

      if (buildMode) {
        ctx.beginPath();
        ctx.moveTo(top.wx, top.wy);
        ctx.lineTo(top.wx + HALF_W, top.wy + HALF_H);
        ctx.lineTo(top.wx, top.wy + TILE_H);
        ctx.lineTo(top.wx - HALF_W, top.wy + HALF_H);
        ctx.closePath();
        strokeHandDrawn(ctx, 1.1, 'rgba(74, 46, 27, 0.42)');
      }
    }
  }

  drawFrontStreetAndSidewalk(ctx, gridSize, doorGx, cam, viewW, viewH);
  return drawnTiles;
}

function drawFoundationSlab(ctx: CanvasRenderingContext2D, gridSize: GridSize): void {
  const left = gridToWorld(0, gridSize);
  const bottom = gridToWorld(gridSize, gridSize);
  const right = gridToWorld(gridSize, 0);
  const depth = 14;

  ctx.save();
  ctx.fillStyle = 'rgba(25, 13, 6, 0.36)';
  ctx.beginPath();
  ctx.moveTo(left.wx - 8, left.wy + depth + 6);
  ctx.lineTo(bottom.wx, bottom.wy + depth + 12);
  ctx.lineTo(right.wx + 8, right.wy + depth + 6);
  ctx.lineTo(right.wx, right.wy);
  ctx.lineTo(left.wx, left.wy);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#9C6B43';
  ctx.beginPath();
  ctx.moveTo(left.wx, left.wy);
  ctx.lineTo(bottom.wx, bottom.wy);
  ctx.lineTo(bottom.wx, bottom.wy + depth);
  ctx.lineTo(left.wx, left.wy + depth);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#7D5231';
  ctx.beginPath();
  ctx.moveTo(bottom.wx, bottom.wy);
  ctx.lineTo(right.wx, right.wy);
  ctx.lineTo(right.wx, right.wy + depth);
  ctx.lineTo(bottom.wx, bottom.wy + depth);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);
  ctx.restore();
}
