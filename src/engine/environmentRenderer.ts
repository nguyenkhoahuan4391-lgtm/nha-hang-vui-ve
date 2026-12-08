import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H, TILE_W } from './isoMath';
import { drawBackWalls, drawFrontStreetAndSidewalk } from './wallAndStreetRenderer';

// ============================================================================
// RENDER SÂN VƯỜN PHỐ SÁNG SỦA, CÂY XANH/BỤI HOA, NỀN MÓNG & SÀN QUÁN CACHED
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
  viewH: number,
  restaurantName = 'VUI VẺ QUÁN'
): number {
  let drawnTiles = 0;
  const floorItem = CATALOG_MAP.get(floorId) ?? CATALOG_MAP.get('floor_vn_terracotta')!;
  const wallItem = CATALOG_MAP.get(wallId) ?? CATALOG_MAP.get('wall_vn_cream')!;
  const doorGx = getDoorGx(gridSize);

  drawOutdoorParkScenery(ctx, gridSize, cam, viewW, viewH);
  drawFoundationSlab(ctx, gridSize);
  drawBackWalls(ctx, gridSize, wallItem, restaurantName);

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
        strokeHandDrawn(ctx, 1.15, 'rgba(74, 46, 27, 0.45)');
      }
    }
  }

  drawFrontStreetAndSidewalk(ctx, gridSize, doorGx, cam, viewW, viewH);
  return drawnTiles;
}

function drawOutdoorParkScenery(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  // Bụi cỏ hoa & cây xanh quanh khuôn viên quán tạo bối cảnh phố ấm sáng sủa
  const trees: { gx: number; gy: number; scale: number; flower: string }[] = [
    { gx: -2.2, gy: 1.2, scale: 1.05, flower: '#FB7185' },
    { gx: -2.5, gy: gridSize - 2.2, scale: 0.95, flower: '#FACC15' },
    { gx: 1.5, gy: -2.3, scale: 0.9, flower: '#F472B6' },
    { gx: gridSize + 1.6, gy: 1.4, scale: 1.05, flower: '#FACC15' },
    { gx: gridSize + 1.8, gy: gridSize - 2.0, scale: 0.95, flower: '#FB7185' },
    { gx: -4.8, gy: 4.0, scale: 1.1, flower: '#FDE047' },
    { gx: gridSize + 4.2, gy: 4.2, scale: 1.1, flower: '#F472B6' },
  ];

  for (const t of trees) {
    const p = gridToWorld(t.gx, t.gy);
    if (!isWorldPointInViewport(p.wx, p.wy, 80, 90, 60, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    drawParkTreeAndBush(ctx, p.wx, p.wy, t.scale, t.flower);
  }
}

function drawParkTreeAndBush(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  scale: number,
  flowerColor: string
): void {
  ctx.save();
  ctx.translate(wx, wy);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(65, 98, 38, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Thân cây gỗ ấm
  ctx.fillStyle = '#8C532B';
  ctx.beginPath();
  ctx.roundRect(-5, -24, 10, 26, 4);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  // Tán lá tròn 3 lớp vẽ tay
  const puffs = [
    { x: -13, y: -28, r: 14, col: '#65A30D' },
    { x: 13, y: -27, r: 13.5, col: '#65A30D' },
    { x: 0, y: -39, r: 17.5, col: '#84CC16' },
  ];
  for (const pf of puffs) {
    ctx.fillStyle = pf.col;
    ctx.beginPath();
    ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, pf.x - 4, pf.y - 5, pf.r * 0.34, pf.r * 0.18, -0.4, 0.42);
  }

  // Bụi hoa nhỏ dưới gốc
  for (const [bx, by] of [
    [-16, 1],
    [15, 2],
    [-4, -36],
    [9, -29],
  ]) {
    ctx.fillStyle = flowerColor;
    ctx.beginPath();
    ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  }
  ctx.restore();
}

function drawFoundationSlab(ctx: CanvasRenderingContext2D, gridSize: GridSize): void {
  const left = gridToWorld(0, gridSize);
  const bottom = gridToWorld(gridSize, gridSize);
  const right = gridToWorld(gridSize, 0);
  const depth = 13;

  ctx.save();
  ctx.fillStyle = 'rgba(58, 85, 32, 0.28)';
  ctx.beginPath();
  ctx.moveTo(left.wx - 8, left.wy + depth + 5);
  ctx.lineTo(bottom.wx, bottom.wy + depth + 10);
  ctx.lineTo(right.wx + 8, right.wy + depth + 5);
  ctx.lineTo(right.wx, right.wy);
  ctx.lineTo(left.wx, left.wy);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#B07A4F';
  ctx.beginPath();
  ctx.moveTo(left.wx, left.wy);
  ctx.lineTo(bottom.wx, bottom.wy);
  ctx.lineTo(bottom.wx, bottom.wy + depth);
  ctx.lineTo(left.wx, left.wy + depth);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#8F5F38';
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
