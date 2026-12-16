import { KITCHEN_DEPTH } from '../constants/balance';
import { CATALOG_MAP, getDoorSpan, isDoorGx, isKitchenDoorGy } from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import {
  gridToWorld,
  HALF_H,
  HALF_W,
  isWorldPointInViewport,
  TILE_H,
  TILE_W,
  worldToGridFloat,
} from './isoMath';
import { renderKitchenRoom } from './kitchenRenderer';
import { drawFrontStreetAndPerimeter } from './streetRenderer';
import { drawVolumetricBackWalls, drawWallAmbientOcclusion } from './wallRenderer';

// ============================================================================
// RENDER SÂN VƯỜN PHỐ, NỀN MÓNG KHOÉT CỬA, TƯỜNG 2.5D + AO SHADOW & GẠCH SÀN
// ============================================================================

function getFloorTileSprite(floorItem: FurnitureCatalogItem, variantIdx: number): HTMLCanvasElement {
  const key = `floor_v212:${floorItem.id}:v${variantIdx}`;
  const pad = 4;
  return getCachedSprite(key, TILE_W + pad * 2, TILE_H + pad * 2, (ctx) => {
    const cx = HALF_W + pad;
    const topY = pad;
    const isAlt = variantIdx >= 2;
    const toneShift = variantIdx % 2 === 0 ? 4 : -4;
    const baseFill = shadeHex(isAlt ? floorItem.secondaryColor : floorItem.primaryColor, toneShift);

    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + HALF_W, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H);
    ctx.lineTo(cx - HALF_W, topY + HALF_H);
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - HALF_W, topY, cx + HALF_W, topY + TILE_H);
    grad.addColorStop(0, shadeHex(baseFill, 12));
    grad.addColorStop(0.52, baseFill);
    grad.addColorStop(1, shadeHex(baseFill, -9));
    ctx.fillStyle = grad;
    ctx.fill();

    // Vân gạch/gỗ chéo tinh tế bên trong viên gạch (bake 1 lần vào cache sprite -> 0 cost mỗi frame)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.22)';
    ctx.lineWidth = 1.15;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(cx - 22 + k * 13, topY + HALF_H + 9);
      ctx.lineTo(cx + 14 + k * 13, topY + HALF_H - 9);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 252, 242, 0.48)';
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W + 2, topY + HALF_H);
    ctx.lineTo(cx, topY + 1.5);
    ctx.lineTo(cx + HALF_W - 2, topY + HALF_H);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(74, 46, 27, 0.18)';
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W + 2, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H - 1.5);
    ctx.lineTo(cx + HALF_W - 2, topY + HALF_H);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + HALF_W, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H);
    ctx.lineTo(cx - HALF_W, topY + HALF_H);
    ctx.closePath();
    strokeHandDrawn(ctx, 1.35, 'rgba(92, 58, 33, 0.42)');

    ctx.beginPath();
    ctx.moveTo(cx, topY + HALF_H - 5.5);
    ctx.lineTo(cx + 11, topY + HALF_H);
    ctx.lineTo(cx, topY + HALF_H + 5.5);
    ctx.lineTo(cx - 11, topY + HALF_H);
    ctx.closePath();
    ctx.fillStyle = `${floorItem.accentColor}2D`;
    ctx.fill();

    drawGlossHighlight(ctx, cx - 9, topY + HALF_H - 4.5, 7.5, 2.4, -0.42, 0.3);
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
  restaurantName = 'VUI VẺ QUÁN',
  seasonId: SeasonId | null = null,
  timeSec = 0,
  activeDraftCategory: FurnitureCatalogItem['category'] | null = null
): number {
  let drawnTiles = 0;
  const floorItem = CATALOG_MAP.get(floorId) ?? CATALOG_MAP.get('floor_vn_terracotta')!;
  const wallItem = CATALOG_MAP.get(wallId) ?? CATALOG_MAP.get('wall_vn_cream')!;

  drawOutdoorParkScenery(ctx, gridSize, cam, viewW, viewH, seasonId);
  drawFoundationSlabWithDoorGap(ctx, gridSize);
  drawVolumetricBackWalls(ctx, gridSize, wallItem, restaurantName, seasonId, timeSec);

  // Viewport culling theo 4 góc màn hình (O(ô nhìn thấy), giữ mượt 60 FPS kể cả mốc 46×46)
  const halfWWorld = (viewW * 0.5) / cam.zoom + TILE_W;
  const halfHWorld = (viewH * 0.5) / cam.zoom + TILE_H * 2;
  const corners = [
    worldToGridFloat(cam.x - halfWWorld, cam.y - halfHWorld),
    worldToGridFloat(cam.x + halfWWorld, cam.y - halfHWorld),
    worldToGridFloat(cam.x - halfWWorld, cam.y + halfHWorld),
    worldToGridFloat(cam.x + halfWWorld, cam.y + halfHWorld),
  ];
  const minGx = Math.max(0, Math.floor(Math.min(...corners.map((c) => c.gx))) - 1);
  const maxGx = Math.min(gridSize - 1, Math.ceil(Math.max(...corners.map((c) => c.gx))) + 1);
  const minGy = Math.max(0, Math.floor(Math.min(...corners.map((c) => c.gy))) - 1);
  const maxGy = Math.min(gridSize - 1, Math.ceil(Math.max(...corners.map((c) => c.gy))) + 1);

  for (let gy = minGy; gy <= maxGy; gy++) {
    for (let gx = minGx; gx <= maxGx; gx++) {
      const top = gridToWorld(gx, gy);
      const variantIdx = ((gx + gy) % 2) * 2 + ((gx * 3 + gy * 7) & 1);
      const sprite = getFloorTileSprite(floorItem, variantIdx);
      ctx.drawImage(sprite, top.wx - HALF_W - 4, top.wy - 4);
      drawnTiles++;

      if (buildMode) {
        const isDoorMat =
          (gy === gridSize - 1 && isDoorGx(gridSize, gx)) ||
          (gx === gridSize - 1 && isKitchenDoorGy(gridSize, gy));
        ctx.beginPath();
        ctx.moveTo(top.wx, top.wy);
        ctx.lineTo(top.wx + HALF_W, top.wy + HALF_H);
        ctx.lineTo(top.wx, top.wy + TILE_H);
        ctx.lineTo(top.wx - HALF_W, top.wy + HALF_H);
        ctx.closePath();
        if (isDoorMat) {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
          ctx.fill();
        } else if (activeDraftCategory === 'stove') {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.1)';
          ctx.fill();
        } else if (activeDraftCategory) {
          ctx.fillStyle = 'rgba(22, 163, 74, 0.08)';
          ctx.fill();
        }
        strokeHandDrawn(ctx, 1.15, isDoorMat ? 'rgba(220, 38, 38, 0.65)' : 'rgba(74, 46, 27, 0.45)');
      }
    }
  }

  drawWallAmbientOcclusion(ctx, gridSize, seasonId);
  drawnTiles += renderKitchenRoom(ctx, gridSize, wallItem, buildMode, cam, viewW, viewH, activeDraftCategory);
  drawFrontStreetAndPerimeter(ctx, gridSize, wallItem, cam, viewW, viewH, buildMode, seasonId, activeDraftCategory);
  return drawnTiles;
}

function drawOutdoorParkScenery(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  cam: CameraState,
  viewW: number,
  viewH: number,
  seasonId: SeasonId | null
): void {
  // Đồi cỏ / bãi tuyết mềm ngoài trời tạo lớp chiều sâu thay cho nền phẳng trơn
  const patches: readonly [number, number, number, number][] = [
    [-3.2, 2.4, 96, 42],
    [gridSize + KITCHEN_DEPTH + 2.6, 2.6, 118, 52],
    [gridSize + KITCHEN_DEPTH + 2.8, gridSize - 1.2, 108, 46],
    [1.8, -3.1, 102, 44],
  ];
  const isSnow = seasonId === 'christmas';
  for (const [gx, gy, rx, ry] of patches) {
    const p = gridToWorld(gx, gy);
    if (!isWorldPointInViewport(p.wx, p.wy, rx, ry, ry, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
    // Dùng radialGradient mờ dần tự nhiên để bãi tuyết/thảm cỏ hòa mượt vào nền, không bị viền elip cứng
    const pg = ctx.createRadialGradient(p.wx, p.wy, rx * 0.12, p.wx, p.wy, rx);
    if (isSnow) {
      pg.addColorStop(0, 'rgba(248, 252, 255, 0.56)');
      pg.addColorStop(0.58, 'rgba(232, 246, 255, 0.24)');
      pg.addColorStop(1, 'rgba(232, 246, 255, 0)');
    } else {
      pg.addColorStop(0, 'rgba(174, 224, 120, 0.36)');
      pg.addColorStop(0.62, 'rgba(156, 208, 102, 0.14)');
      pg.addColorStop(1, 'rgba(156, 208, 102, 0)');
    }
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(p.wx, p.wy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const trees: { gx: number; gy: number; scale: number; flower: string }[] = [
    { gx: -2.4, gy: 1.2, scale: 1.05, flower: '#FB7185' },
    { gx: -2.6, gy: gridSize - 2.2, scale: 0.95, flower: '#FACC15' },
    { gx: 1.5, gy: -2.5, scale: 0.9, flower: '#F472B6' },
    { gx: gridSize + KITCHEN_DEPTH + 1.9, gy: 1.4, scale: 1.05, flower: '#FACC15' },
    { gx: gridSize + KITCHEN_DEPTH + 2.1, gy: gridSize - 2.0, scale: 0.95, flower: '#FB7185' },
    { gx: -4.8, gy: 4.0, scale: 1.1, flower: '#FDE047' },
    { gx: gridSize + KITCHEN_DEPTH + 4.5, gy: 4.2, scale: 1.1, flower: '#F472B6' },
  ];

  for (const t of trees) {
    const p = gridToWorld(t.gx, t.gy);
    if (!isWorldPointInViewport(p.wx, p.wy, 80, 90, 60, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    drawParkTreeAndBush(ctx, p.wx, p.wy, t.scale, t.flower, isSnow);
  }
}

function drawParkTreeAndBush(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  scale: number,
  flowerColor: string,
  snowCapped: boolean
): void {
  ctx.save();
  ctx.translate(wx, wy);
  ctx.scale(scale, scale);

  // Bóng cây nhiều lớp mềm trên cỏ
  const shGrad = ctx.createRadialGradient(2, 6, 3, 2, 6, 30);
  shGrad.addColorStop(0, 'rgba(42, 74, 24, 0.36)');
  shGrad.addColorStop(0.65, 'rgba(55, 88, 32, 0.18)');
  shGrad.addColorStop(1, 'rgba(55, 88, 32, 0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(2, 6, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Thân cây có chuyển sắc sáng-tối
  const trunkGrad = ctx.createLinearGradient(-5, -24, 6, 2);
  trunkGrad.addColorStop(0, '#A16236');
  trunkGrad.addColorStop(1, '#6B3D1D');
  ctx.fillStyle = trunkGrad;
  ctx.beginPath();
  ctx.roundRect(-5, -24, 10, 26, 4);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  // Tán cây 4 lớp sắc độ (tầng bóng dưới -> 2 tán giữa -> đỉnh đón nắng)
  for (const pf of [
    { x: 0, y: -23, r: 15, col: '#4D7C0F' },
    { x: -13.5, y: -28, r: 14.2, col: '#65A30D' },
    { x: 13.5, y: -27, r: 13.8, col: '#5C960C' },
    { x: -1, y: -39.5, r: 17.8, col: '#84CC16' },
  ]) {
    ctx.fillStyle = pf.col;
    ctx.beginPath();
    ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.75, ART_PALETTE.outlineDark);
    if (pf.y < -25) {
      drawGlossHighlight(ctx, pf.x - 4.5, pf.y - 5.5, pf.r * 0.36, pf.r * 0.19, -0.4, 0.44);
    }
  }

  // Mũ tuyết đọng tự nhiên trên đỉnh tán cây vào mùa Noel
  if (snowCapped) {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(-1, -43.5, 14.5, Math.PI * 1.08, Math.PI * 1.92);
    ctx.quadraticCurveTo(5, -36, -1, -39);
    ctx.quadraticCurveTo(-8, -36, -14.5, -41);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.25, '#93C5FD');
  }

  for (const [bx, by] of [
    [-16, 1],
    [15, 2],
    [-4, -36],
    [9, -29],
  ]) {
    ctx.fillStyle = snowCapped ? '#EF4444' : flowerColor;
    ctx.beginPath();
    ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  }
  ctx.restore();
}

function drawFoundationSlabWithDoorGap(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize
): void {
  const depth = 9;
  const door = getDoorSpan(gridSize);
  ctx.save();

  // Tách phần móng mặt tiền quanh cửa đôi 2 ô để không có nét cắt ngang thảm đỏ
  for (const [g1, g2] of [
    [0, Math.max(0, door.leftGx - 0.04)],
    [Math.min(gridSize, door.rightGx + 1.04), gridSize],
  ]) {
    if (g2 <= g1) continue;
    const p1 = gridToWorld(g1, gridSize);
    const p2 = gridToWorld(g2, gridSize);
    ctx.fillStyle = '#B07A4F';
    ctx.beginPath();
    ctx.moveTo(p1.wx, p1.wy);
    ctx.lineTo(p2.wx, p2.wy);
    ctx.lineTo(p2.wx, p2.wy + depth);
    ctx.lineTo(p1.wx, p1.wy + depth);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  }

  const bottom = gridToWorld(gridSize, gridSize);
  const right = gridToWorld(gridSize, 0);
  ctx.fillStyle = '#8F5F38';
  ctx.beginPath();
  ctx.moveTo(bottom.wx, bottom.wy);
  ctx.lineTo(right.wx, right.wy);
  ctx.lineTo(right.wx, right.wy + depth);
  ctx.lineTo(bottom.wx, bottom.wy + depth);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  ctx.restore();
}
