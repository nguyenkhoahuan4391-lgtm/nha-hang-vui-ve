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
import { drawDoorwaySeasonalWreath } from './wallSeasonArt';

// ============================================================================
// BỜ TƯỜNG THẤP MẶT TIỀN, VỈA HÈ 4 Ô (Ô 1-2 ĐẶT ĐỒ NGOÀI TRỜI, Ô 3-4 PHỐ MÙA)
// ============================================================================

type StreetRowKind = 'patio' | 'sidewalk' | 'road_top' | 'road_bottom' | 'curb_lawn';

function getStreetTileSprite(kind: StreetRowKind, isEven: boolean): HTMLCanvasElement {
  const key = `street_v211:${kind}:${isEven ? '0' : '1'}`;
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
      ctx.fillStyle = isEven ? '#6B6058' : '#61564E';
      ctx.fill();
      strokeHandDrawn(ctx, 0.85, 'rgba(54, 34, 20, 0.16)');
      if (kind === 'road_top' && isEven) {
        ctx.beginPath();
        ctx.moveTo(cx - 14, topY + HALF_H + 5);
        ctx.lineTo(cx + 10, topY + TILE_H - 4);
        strokeHandDrawn(ctx, 2.8, '#FEF08A');
      }
    } else if (kind === 'patio') {
      // Gạch sân hiên Ô 1-2 sắc ấm rõ đường viền chìm giúp phân biệt tinh tế vùng đặt bàn ngoài trời
      const g = ctx.createLinearGradient(cx - HALF_W, topY, cx + HALF_W, topY + TILE_H);
      g.addColorStop(0, isEven ? '#FDF4E3' : '#F6E7CC');
      g.addColorStop(1, isEven ? '#F5E4C6' : '#EBD4B0');
      ctx.fillStyle = g;
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, 'rgba(124, 81, 52, 0.4)');
      ctx.beginPath();
      ctx.moveTo(cx, topY + 5);
      ctx.lineTo(cx + HALF_W - 10, topY + HALF_H);
      ctx.lineTo(cx, topY + TILE_H - 5);
      ctx.lineTo(cx - HALF_W + 10, topY + HALF_H);
      ctx.closePath();
      strokeHandDrawn(ctx, 0.85, 'rgba(180, 128, 72, 0.28)');
      drawGlossHighlight(ctx, cx - 8, topY + HALF_H - 3.5, 7, 2.2, -0.4, 0.34);
    } else if (kind === 'sidewalk') {
      ctx.fillStyle = isEven ? '#EFE1C7' : '#E3D0B1';
      ctx.fill();
      strokeHandDrawn(ctx, 1.2, 'rgba(110, 74, 48, 0.34)');
      drawGlossHighlight(ctx, cx - 7, topY + HALF_H - 3, 6, 2, -0.4, 0.2);
    } else {
      ctx.fillStyle = isEven ? '#99CC6E' : '#8CC260';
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
  drawLowPerimeterWallsWithDoorCutout(ctx, gridSize, doorGx, wallItem, seasonId);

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
  // Đường viền đá nổi tinh tế ngăn cách vùng 2 ô sân hiên đặt đồ (Ô 1-2) với 2 ô đi bộ ngoài (Ô 3-4)
  const sep1 = gridToWorld(0, gridSize + 2);
  const sep2 = gridToWorld(gridSize, gridSize + 2);
  ctx.strokeStyle = 'rgba(146, 98, 52, 0.55)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(sep1.wx, sep1.wy + 6);
  ctx.lineTo(sep2.wx, sep2.wy + 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sep1.wx, sep1.wy + 4.5);
  ctx.lineTo(sep2.wx, sep2.wy + 4.5);
  ctx.stroke();

  ctx.restore();
}

function drawLowPerimeterWallsWithDoorCutout(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  doorGx: number,
  wallItem: FurnitureCatalogItem,
  seasonId: SeasonId | null
): void {
  const t = 0.2;
  const h = 11;

  const doorIn = gridToWorld(doorGx, gridSize - 1);
  const stepL = gridToWorld(doorGx + 0.04, gridSize);
  const stepR = gridToWorld(doorGx + 0.96, gridSize);
  const stepOutL = gridToWorld(doorGx + 0.04, gridSize + 0.34);
  const stepOutR = gridToWorld(doorGx + 0.96, gridSize + 0.34);

  ctx.save();
  ctx.fillStyle = '#BE123C';
  ctx.beginPath();
  ctx.moveTo(doorIn.wx, doorIn.wy + 6);
  ctx.lineTo(doorIn.wx + HALF_W * 0.78, doorIn.wy + HALF_H * 0.78 + 6);
  ctx.lineTo(doorIn.wx, doorIn.wy + TILE_H * 0.78 + 6);
  ctx.lineTo(doorIn.wx - HALF_W * 0.78, doorIn.wy + HALF_H * 0.78 + 6);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, '#FDE047');

  // Đường thêu vàng viền trong trên thảm chào đón
  ctx.beginPath();
  ctx.moveTo(doorIn.wx, doorIn.wy + 10);
  ctx.lineTo(doorIn.wx + HALF_W * 0.58, doorIn.wy + HALF_H * 0.58 + 10);
  ctx.lineTo(doorIn.wx, doorIn.wy + TILE_H * 0.58 + 10);
  ctx.lineTo(doorIn.wx - HALF_W * 0.58, doorIn.wy + HALF_H * 0.58 + 10);
  ctx.closePath();
  strokeHandDrawn(ctx, 1, 'rgba(253, 224, 71, 0.75)');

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
  drawDoorwaySeasonalWreath(ctx, pLeft.wx, pLeft.wy - 10, seasonId);
  drawDoorwaySeasonalWreath(ctx, pRight.wx, pRight.wy - 10, seasonId);
  ctx.restore();
}

function drawLowWallStripX(
  ctx: CanvasRenderingContext2D,
  gx1: number, gx2: number, gy: number, t: number, h: number, wallItem: FurnitureCatalogItem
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
  gx: number, gy1: number, gy2: number, t: number, h: number, wallItem: FurnitureCatalogItem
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
