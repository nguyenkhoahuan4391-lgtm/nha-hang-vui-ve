import { CATALOG_MAP, getDoorGx } from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H, TILE_W } from './isoMath';
import { drawFrontStreetAndPerimeter } from './streetRenderer';
import { drawVolumetricBackWalls, drawWallAmbientOcclusion } from './wallRenderer';

// ============================================================================
// RENDER SÂN VƯỜN PHỐ, NỀN MÓNG KHOÉT CỬA, TƯỜNG 2.5D + AO SHADOW & GẠCH SÀN
// ============================================================================

function getFloorTileSprite(floorItem: FurnitureCatalogItem, isAlt: boolean): HTMLCanvasElement {
  const key = `floor_v211:${floorItem.id}:${isAlt ? '1' : '0'}`;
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
    grad.addColorStop(0, shadeHex(baseFill, 10));
    grad.addColorStop(0.55, baseFill);
    grad.addColorStop(1, shadeHex(baseFill, -8));
    ctx.fillStyle = grad;
    ctx.fill();

    // Vân gạch/gỗ chéo tinh tế bên trong viên gạch (được bake 1 lần vào cache sprite -> 0 cost mỗi frame)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.18)';
    ctx.lineWidth = 1.1;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(cx - 20 + k * 12, topY + HALF_H + 8);
      ctx.lineTo(cx + 12 + k * 12, topY + HALF_H - 8);
      ctx.stroke();
    }
    // Viền sáng vát cạnh trên-trái (top-left bevel highlight) & bóng cạnh dưới-phải
    ctx.strokeStyle = 'rgba(255, 252, 242, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W + 2, topY + HALF_H);
    ctx.lineTo(cx, topY + 1.5);
    ctx.lineTo(cx + HALF_W - 2, topY + HALF_H);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(74, 46, 27, 0.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W + 2, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H - 1.5);
    ctx.lineTo(cx + HALF_W - 2, topY + HALF_H);
    ctx.stroke();
    ctx.restore();

    // Đường ron gạch sắc nét
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + HALF_W, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H);
    ctx.lineTo(cx - HALF_W, topY + HALF_H);
    ctx.closePath();
    strokeHandDrawn(ctx, 1.35, 'rgba(92, 58, 33, 0.38)');

    // Họa tiết tâm viên gạch tinh tế
    ctx.beginPath();
    ctx.moveTo(cx, topY + HALF_H - 5.5);
    ctx.lineTo(cx + 11, topY + HALF_H);
    ctx.lineTo(cx, topY + HALF_H + 5.5);
    ctx.lineTo(cx - 11, topY + HALF_H);
    ctx.closePath();
    ctx.fillStyle = `${floorItem.accentColor}2A`;
    ctx.fill();

    drawGlossHighlight(ctx, cx - 9, topY + HALF_H - 4.5, 7.5, 2.4, -0.42, 0.28);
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
  timeSec = 0
): number {
  let drawnTiles = 0;
  const floorItem = CATALOG_MAP.get(floorId) ?? CATALOG_MAP.get('floor_vn_terracotta')!;
  const wallItem = CATALOG_MAP.get(wallId) ?? CATALOG_MAP.get('wall_vn_cream')!;
  const doorGx = getDoorGx(gridSize);

  drawOutdoorParkScenery(ctx, gridSize, cam, viewW, viewH);
  drawFoundationSlabWithDoorGap(ctx, gridSize, doorGx);
  drawVolumetricBackWalls(ctx, gridSize, wallItem, restaurantName, seasonId, timeSec);

  const padX = HALF_W + 12;
  const padY = HALF_H + 12;
  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = 0; gx < gridSize; gx++) {
      const top = gridToWorld(gx, gy);
      if (
        !isWorldPointInViewport(
          top.wx, top.wy + HALF_H, padX, padY, padY,
          cam.x, cam.y, cam.zoom, viewW, viewH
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

  // Bóng đổ tiếp xúc (Ambient Occlusion) + ánh nắng xiên dịu hắt từ cửa sổ lên mặt gạch
  drawWallAmbientOcclusion(ctx, gridSize, seasonId);

  // Vỉa hè 4 ô, gờ bó vỉa, bờ tường thấp khoét cửa, đèn đường & trang trí lễ hội
  drawFrontStreetAndPerimeter(ctx, gridSize, doorGx, wallItem, cam, viewW, viewH, buildMode, seasonId);
  return drawnTiles;
}

function drawOutdoorParkScenery(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  const trees: { gx: number; gy: number; scale: number; flower: string }[] = [
    { gx: -2.4, gy: 1.2, scale: 1.05, flower: '#FB7185' },
    { gx: -2.6, gy: gridSize - 2.2, scale: 0.95, flower: '#FACC15' },
    { gx: 1.5, gy: -2.5, scale: 0.9, flower: '#F472B6' },
    { gx: gridSize + 1.8, gy: 1.4, scale: 1.05, flower: '#FACC15' },
    { gx: gridSize + 2.0, gy: gridSize - 2.0, scale: 0.95, flower: '#FB7185' },
    { gx: -4.8, gy: 4.0, scale: 1.1, flower: '#FDE047' },
    { gx: gridSize + 4.4, gy: 4.2, scale: 1.1, flower: '#F472B6' },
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

function drawFoundationSlabWithDoorGap(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  doorGx: number
): void {
  const depth = 9;
  ctx.save();

  // Tách phần móng cạnh trái thành 2 đoạn quanh cửa chính để không có nét cắt ngang thảm đỏ
  for (const [g1, g2] of [
    [0, Math.max(0, doorGx - 0.04)],
    [Math.min(gridSize, doorGx + 1.04), gridSize],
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
