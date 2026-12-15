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
} from './isoMath';
import { drawSeasonalOuterSidewalkDecor } from './seasonalAtmosphereRenderer';
import { drawDoorPillar, drawSidewalkLampWithPedestal } from './wallFixturesRenderer';

// ============================================================================
// BỜ TƯỜNG THẤP MẶT TIỀN, VỈA HÈ 4 Ô (Ô 1-2 ĐẶT ĐỒ NGOÀI TRỜI, Ô 3-4 PHỐ MÙA)
// ============================================================================

type StreetRowKind = 'patio' | 'sidewalk' | 'road_top' | 'road_bottom' | 'curb_lawn';

function getStreetTileSprite(kind: StreetRowKind, isEven: boolean): HTMLCanvasElement {
  const key = `street_v201:${kind}:${isEven ? '0' : '1'}`;
  const pad = 4;
  return getCachedSprite(key, TILE_W + pad * 2, TILE_H + pad * 2, (ctx) => {
    const cx = HALF_W + pad;
    const topY = pad;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + HALF_W, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H);
    ctx.lineTo(cx - HALF_W, topY + HALF_H);
    ctx.closePath();

    if (kind === 'road_top' || kind === 'road_bottom') {
      ctx.fillStyle = isEven ? '#6E6259' : '#665A51';
      ctx.fill();
      strokeHandDrawn(ctx, 0.9, 'rgba(74, 46, 27, 0.18)');
      if (kind === 'road_top' && isEven) {
        ctx.beginPath();
        ctx.moveTo(cx - 13, topY + HALF_H + 5);
        ctx.lineTo(cx + 9, topY + TILE_H - 4);
        strokeHandDrawn(ctx, 2.4, '#FDE68A');
      }
    } else if (kind === 'patio') {
      ctx.fillStyle = isEven ? '#F9EED8' : '#F0DFBF';
      ctx.fill();
      strokeHandDrawn(ctx, 1.25, 'rgba(124, 81, 52, 0.36)');
      drawGlossHighlight(ctx, cx - 7, topY + HALF_H - 3, 6, 2.2, -0.4, 0.28);
    } else if (kind === 'sidewalk') {
      ctx.fillStyle = isEven ? '#F5E6CB' : '#EAD5B3';
      ctx.fill();
      strokeHandDrawn(ctx, 1.25, 'rgba(124, 81, 52, 0.34)');
      drawGlossHighlight(ctx, cx - 7, topY + HALF_H - 3, 6, 2.2, -0.4, 0.25);
    } else {
      ctx.fillStyle = isEven ? '#99CC6E' : '#8EC264';
      ctx.fill();
      strokeHandDrawn(ctx, 0.9, 'rgba(74, 110, 45, 0.22)');
    }
  });
}

export function drawFrontStreetAndPerimeter(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  doorGx: number,
  wallItem: FurnitureCatalogItem,
  cam: CameraState,
  viewW: number,
  viewH: number,
  buildMode = false,
  seasonId: SeasonId | null = null
): void {
  // Vỉa hè mở rộng đủ 4 ô: Ô 1-2 sát quán (patio đặt đồ), Ô 3-4 sát lòng đường (đi dạo & lễ hội)
  const rows: { gy: number; kind: StreetRowKind }[] = [
    { gy: gridSize, kind: 'patio' },
    { gy: gridSize + 1, kind: 'patio' },
    { gy: gridSize + 2, kind: 'sidewalk' },
    { gy: gridSize + 3, kind: 'sidewalk' },
    { gy: gridSize + 4, kind: 'road_top' },
    { gy: gridSize + 5, kind: 'road_bottom' },
    { gy: gridSize + 6, kind: 'curb_lawn' },
  ];

  const minGx = -18;
  const maxGx = gridSize + 22;

  for (const row of rows) {
    for (let gx = minGx; gx <= maxGx; gx++) {
      const top = gridToWorld(gx, row.gy);
      if (
        !isWorldPointInViewport(
          top.wx, top.wy + HALF_H, HALF_W + 18, HALF_H + 18, HALF_H + 18,
          cam.x, cam.y, cam.zoom, viewW, viewH
        )
      ) {
        continue;
      }
      const isPlayerPatioTile =
        row.kind === 'patio' && gx >= 0 && gx < gridSize;
      const tileKind = isPlayerPatioTile ? 'patio' : row.kind === 'patio' ? 'sidewalk' : row.kind;
      const sprite = getStreetTileSprite(tileKind, (gx + row.gy) % 2 === 0);
      ctx.drawImage(sprite, top.wx - HALF_W - 4, top.wy + 6);

      if (buildMode && isPlayerPatioTile) {
        const isDoorBlocked = gx === doorGx;
        ctx.beginPath();
        ctx.moveTo(top.wx, top.wy + 6);
        ctx.lineTo(top.wx + HALF_W, top.wy + HALF_H + 6);
        ctx.lineTo(top.wx, top.wy + TILE_H + 6);
        ctx.lineTo(top.wx - HALF_W, top.wy + HALF_H + 6);
        ctx.closePath();
        ctx.fillStyle = isDoorBlocked
          ? 'rgba(220, 38, 38, 0.24)'
          : 'rgba(22, 163, 74, 0.14)';
        ctx.fill();
        strokeHandDrawn(ctx, 1.2, isDoorBlocked ? 'rgba(220, 38, 38, 0.7)' : 'rgba(21, 128, 61, 0.55)');
      }
    }
  }

  drawSidewalkCurbs3D(ctx, gridSize, minGx, maxGx);
  drawLowPerimeterWallsWithDoorCutout(ctx, gridSize, doorGx, wallItem);

  // Đẩy đèn đường ra rìa Ô 4 sát lòng đường & trang trí lễ hội dọc Ô 3-4
  for (const lampGx of [-2.4, doorGx - 2.6, doorGx + 3.5, gridSize + 2.5]) {
    const lp = gridToWorld(lampGx, gridSize + 3.45);
    if (isWorldPointInViewport(lp.wx, lp.wy, 55, 75, 35, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      drawSidewalkLampWithPedestal(ctx, lp.wx, lp.wy + 10);
    }
  }
  drawSeasonalOuterSidewalkDecor(ctx, gridSize, doorGx, seasonId, cam, viewW, viewH);
}

function drawSidewalkCurbs3D(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  minGx: number,
  maxGx: number
): void {
  ctx.save();
  const cStart = gridToWorld(minGx, gridSize + 4);
  const cEnd = gridToWorld(maxGx + 1, gridSize + 4);
  ctx.fillStyle = '#C6AE87';
  ctx.beginPath();
  ctx.moveTo(cStart.wx, cStart.wy + 4);
  ctx.lineTo(cEnd.wx, cEnd.wy + 4);
  ctx.lineTo(cEnd.wx, cEnd.wy + 9);
  ctx.lineTo(cStart.wx, cStart.wy + 9);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

  ctx.strokeStyle = '#F7EAD2';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cStart.wx, cStart.wy + 4);
  ctx.lineTo(cEnd.wx, cEnd.wy + 4);
  ctx.stroke();

  for (const [g1, g2] of [
    [minGx, 0],
    [gridSize, maxGx + 1],
  ]) {
    const p1 = gridToWorld(g1, gridSize);
    const p2 = gridToWorld(g2, gridSize);
    ctx.fillStyle = '#D5BE9A';
    ctx.beginPath();
    ctx.moveTo(p1.wx, p1.wy + 2);
    ctx.lineTo(p2.wx, p2.wy + 2);
    ctx.lineTo(p2.wx, p2.wy + 7);
    ctx.lineTo(p1.wx, p1.wy + 7);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineMid);
  }
  ctx.restore();
}

function drawLowPerimeterWallsWithDoorCutout(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  doorGx: number,
  wallItem: FurnitureCatalogItem
): void {
  const t = 0.2;
  const h = 11;

  const doorIn = gridToWorld(doorGx, gridSize - 1);
  const stepL = gridToWorld(doorGx + 0.04, gridSize);
  const stepR = gridToWorld(doorGx + 0.96, gridSize);
  const stepOutL = gridToWorld(doorGx + 0.04, gridSize + 0.34);
  const stepOutR = gridToWorld(doorGx + 0.96, gridSize + 0.34);

  ctx.save();
  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.moveTo(doorIn.wx, doorIn.wy + 6);
  ctx.lineTo(doorIn.wx + HALF_W * 0.78, doorIn.wy + HALF_H * 0.78 + 6);
  ctx.lineTo(doorIn.wx, doorIn.wy + TILE_H * 0.78 + 6);
  ctx.lineTo(doorIn.wx - HALF_W * 0.78, doorIn.wy + HALF_H * 0.78 + 6);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, '#FDE047');

  ctx.fillStyle = '#E5B47B';
  ctx.beginPath();
  ctx.moveTo(stepL.wx, stepL.wy - 1);
  ctx.lineTo(stepR.wx, stepR.wy - 1);
  ctx.lineTo(stepOutR.wx, stepOutR.wy - 1);
  ctx.lineTo(stepOutL.wx, stepOutL.wy - 1);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#B87A44';
  ctx.beginPath();
  ctx.moveTo(stepOutL.wx, stepOutL.wy - 1);
  ctx.lineTo(stepOutR.wx, stepOutR.wy - 1);
  ctx.lineTo(stepOutR.wx, stepOutR.wy + 7);
  ctx.lineTo(stepOutL.wx, stepOutL.wy + 7);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  if (doorGx > 0.2) drawLowWallStripX(ctx, 0, doorGx - 0.04, gridSize, t, h, wallItem);
  if (doorGx + 1.04 < gridSize) drawLowWallStripX(ctx, doorGx + 1.04, gridSize, gridSize, t, h, wallItem);
  drawLowWallStripY(ctx, gridSize, 0, gridSize + t, t, h, wallItem);

  const pLeft = gridToWorld(doorGx - 0.04, gridSize + t * 0.5);
  const pRight = gridToWorld(doorGx + 1.04, gridSize + t * 0.5);
  drawDoorPillar(ctx, pLeft.wx, pLeft.wy + 4);
  drawDoorPillar(ctx, pRight.wx, pRight.wy + 4);
  ctx.restore();
}

function drawLowWallStripX(
  ctx: CanvasRenderingContext2D,
  gx1: number,
  gx2: number,
  gy: number,
  t: number,
  h: number,
  wallItem: FurnitureCatalogItem
): void {
  const in1 = gridToWorld(gx1, gy);
  const in2 = gridToWorld(gx2, gy);
  const out1 = gridToWorld(gx1, gy + t);
  const out2 = gridToWorld(gx2, gy + t);

  ctx.fillStyle = wallItem.primaryColor;
  ctx.beginPath();
  ctx.moveTo(out1.wx, out1.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(out2.wx, out2.wy + 5);
  ctx.lineTo(out1.wx, out1.wy + 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -14);
  ctx.beginPath();
  ctx.moveTo(out2.wx, out2.wy - h);
  ctx.lineTo(in2.wx, in2.wy - h);
  ctx.lineTo(in2.wx, in2.wy + 2);
  ctx.lineTo(out2.wx, out2.wy + 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 22);
  ctx.beginPath();
  ctx.moveTo(in1.wx, in1.wy - h);
  ctx.lineTo(in2.wx, in2.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
}

function drawLowWallStripY(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy1: number,
  gy2: number,
  t: number,
  h: number,
  wallItem: FurnitureCatalogItem
): void {
  const in1 = gridToWorld(gx, gy1);
  const in2 = gridToWorld(gx, gy2);
  const out1 = gridToWorld(gx + t, gy1);
  const out2 = gridToWorld(gx + t, gy2);

  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -10);
  ctx.beginPath();
  ctx.moveTo(out2.wx, out2.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.lineTo(out1.wx, out1.wy + 5);
  ctx.lineTo(out2.wx, out2.wy + 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 18);
  ctx.beginPath();
  ctx.moveTo(in1.wx, in1.wy - h);
  ctx.lineTo(out1.wx, out1.wy - h);
  ctx.lineTo(out2.wx, out2.wy - h);
  ctx.lineTo(in2.wx, in2.wy - h);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
}
