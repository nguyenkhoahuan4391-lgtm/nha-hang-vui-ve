import { KITCHEN_DEPTH } from '../constants/balance';
import { getKitchenDoorSpan, isKitchenDoorGy } from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import {
  gridToWorld,
  HALF_H,
  HALF_W,
  isWorldPointInViewport,
  TILE_H,
  TILE_W,
  WALL_HEIGHT,
} from './isoMath';
import { drawLowWallStripX, drawLowWallStripY } from './streetWallGeometry';

// ============================================================================
// PHÒNG NHÀ BẾP GẮN LIỀN BÊN HÔNG PHẢI SẢNH CHÍNH (SÂU 5 Ô × DÀI GRIDSIZE)
// Gạch men trắng–kem sạch bóng, tường hậu có ống hút mùi & cửa thông 2 ô
// ============================================================================

function getKitchenTileSprite(isAlt: boolean): HTMLCanvasElement {
  const key = `kitchen_tile_v220:${isAlt ? '1' : '0'}`;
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

    const grad = ctx.createLinearGradient(cx - HALF_W, topY, cx + HALF_W, topY + TILE_H);
    grad.addColorStop(0, isAlt ? '#F8F4EA' : '#FFFDF8');
    grad.addColorStop(1, isAlt ? '#EAE2D2' : '#F3ECE0');
    ctx.fillStyle = grad;
    ctx.fill();

    // Đường ron men sáng và bóng cạnh tinh tế đặc trưng gạch bếp thương mại
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W + 2, topY + HALF_H);
    ctx.lineTo(cx, topY + 1.5);
    ctx.lineTo(cx + HALF_W - 2, topY + HALF_H);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + HALF_W, topY + HALF_H);
    ctx.lineTo(cx, topY + TILE_H);
    ctx.lineTo(cx - HALF_W, topY + HALF_H);
    ctx.closePath();
    strokeHandDrawn(ctx, 1.15, 'rgba(120, 113, 108, 0.36)');

    drawGlossHighlight(ctx, cx - 8, topY + HALF_H - 4, 9, 2.6, -0.4, 0.42);
  });
}

function drawKitchenBackWallExtension(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem
): void {
  const wt = 0.34;
  const H = WALL_HEIGHT;
  const xStart = gridSize;
  const xEnd = gridSize + KITCHEN_DEPTH;
  const inStart = gridToWorld(xStart, 0);
  const inEnd = gridToWorld(xEnd, 0);
  const outStart = gridToWorld(xStart, -wt);
  const outEnd = gridToWorld(xEnd, -wt);

  ctx.save();
  // Mặt tường hậu Nhà bếp tông men sáng ấm sạch sẽ
  const wallGrad = ctx.createLinearGradient(inStart.wx, inStart.wy - H, inEnd.wx, inEnd.wy);
  wallGrad.addColorStop(0, '#FFF8EE');
  wallGrad.addColorStop(0.55, '#F3E8D6');
  wallGrad.addColorStop(1, '#E5D5BC');
  ctx.fillStyle = wallGrad;
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - H);
  ctx.lineTo(inEnd.wx, inEnd.wy - H);
  ctx.lineTo(inEnd.wx, inEnd.wy);
  ctx.lineTo(inStart.wx, inStart.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  // Dải gạch ốp bếp màu ngọc nhạt chạy ngang lưng tường
  ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - 34);
  ctx.lineTo(inEnd.wx, inEnd.wy - 34);
  ctx.lineTo(inEnd.wx, inEnd.wy - 8);
  ctx.lineTo(inStart.wx, inStart.wy - 8);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.1, 'rgba(92, 58, 33, 0.35)');

  // Mặt đỉnh tường & cạnh phải 3D dày khối
  ctx.fillStyle = shadeHex(wallItem.accentColor, 20);
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - H);
  ctx.lineTo(inEnd.wx, inEnd.wy - H);
  ctx.lineTo(outEnd.wx, outEnd.wy - H);
  ctx.lineTo(outStart.wx, outStart.wy - H);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -14);
  ctx.beginPath();
  ctx.moveTo(inEnd.wx, inEnd.wy - H);
  ctx.lineTo(outEnd.wx, outEnd.wy - H);
  ctx.lineTo(outEnd.wx, outEnd.wy);
  ctx.lineTo(inEnd.wx, inEnd.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  // 2 ống hút mùi inox + bảng hiệu "NHÀ BẾP" gắn gọn trên tường hậu Nhà bếp
  for (const offset of [1.1, 3.3]) {
    const pL = gridToWorld(xStart + offset, 0);
    const pR = gridToWorld(xStart + offset + 0.9, 0);
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.moveTo(pL.wx, pL.wy - 68);
    ctx.lineTo(pR.wx, pR.wy - 68);
    ctx.lineTo(pR.wx + 3, pR.wy - 50);
    ctx.lineTo(pL.wx - 3, pL.wy - 50);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  }

  const midWall = gridToWorld(xStart + KITCHEN_DEPTH * 0.5, 0);
  ctx.save();
  ctx.translate(midWall.wx, midWall.wy - 56);
  ctx.rotate(Math.atan2(HALF_H, HALF_W));
  ctx.fillStyle = '#7C2D12';
  ctx.beginPath();
  ctx.roundRect(-42, -11, 84, 22, 6);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, '#FACC15');
  ctx.fillStyle = '#FEF9C3';
  ctx.font = '800 11px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★ NHÀ BẾP ★', 0, 1);
  ctx.restore();

  ctx.restore();
}

export function renderKitchenRoom(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem,
  buildMode: boolean,
  cam: CameraState,
  viewW: number,
  viewH: number,
  activeDraftCategory: FurnitureCatalogItem['category'] | null
): number {
  let drawn = 0;
  const xStart = gridSize;
  const xEnd = gridSize + KITCHEN_DEPTH;
  const door = getKitchenDoorSpan(gridSize);

  // 1. Nền móng 3D dưới phòng Nhà bếp
  const fBotL = gridToWorld(xStart, gridSize);
  const fBotR = gridToWorld(xEnd, gridSize);
  const fTopR = gridToWorld(xEnd, 0);
  ctx.save();
  ctx.fillStyle = '#A8794F';
  ctx.beginPath();
  ctx.moveTo(fBotL.wx, fBotL.wy);
  ctx.lineTo(fBotR.wx, fBotR.wy);
  ctx.lineTo(fBotR.wx, fBotR.wy + 9);
  ctx.lineTo(fBotL.wx, fBotL.wy + 9);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#8A5B36';
  ctx.beginPath();
  ctx.moveTo(fBotR.wx, fBotR.wy);
  ctx.lineTo(fTopR.wx, fTopR.wy);
  ctx.lineTo(fTopR.wx, fTopR.wy + 9);
  ctx.lineTo(fBotR.wx, fBotR.wy + 9);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  ctx.restore();

  // 2. Tường hậu phòng Nhà bếp nối tiếp tường phải
  drawKitchenBackWallExtension(ctx, gridSize, wallItem);

  // 3. Lát gạch men trắng-kem + highlight Sắp xếp quán (xanh cho Bếp, đỏ cho đồ khác / 2 ô cửa thông)
  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = xStart; gx < xEnd; gx++) {
      const top = gridToWorld(gx, gy);
      if (
        !isWorldPointInViewport(
          top.wx,
          top.wy + HALF_H,
          HALF_W + 16,
          HALF_H + 16,
          HALF_H + 16,
          cam.x,
          cam.y,
          cam.zoom,
          viewW,
          viewH
        )
      ) {
        continue;
      }
      const sprite = getKitchenTileSprite((gx + gy) % 2 === 1);
      ctx.drawImage(sprite, top.wx - HALF_W - 4, top.wy - 4);
      drawn++;

      if (buildMode) {
        const isDoorEntry = gx === xStart && isKitchenDoorGy(gridSize, gy);
        ctx.beginPath();
        ctx.moveTo(top.wx, top.wy);
        ctx.lineTo(top.wx + HALF_W, top.wy + HALF_H);
        ctx.lineTo(top.wx, top.wy + TILE_H);
        ctx.lineTo(top.wx - HALF_W, top.wy + HALF_H);
        ctx.closePath();
        if (isDoorEntry) {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.25)';
          ctx.fill();
        } else if (activeDraftCategory === 'stove' || activeDraftCategory === null) {
          ctx.fillStyle = 'rgba(22, 163, 74, 0.16)';
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.12)';
          ctx.fill();
        }
        strokeHandDrawn(
          ctx,
          1.15,
          isDoorEntry ? 'rgba(220, 38, 38, 0.72)' : 'rgba(92, 58, 33, 0.4)'
        );
      }
    }
  }

  // 4. Bóng đổ tiếp xúc AO dọc chân tường hậu & tường ngăn Nhà bếp
  const ao0 = gridToWorld(xStart, 0);
  const aoR = gridToWorld(xEnd, 0);
  const aoRIn = gridToWorld(xEnd, 0.65);
  const ao0In = gridToWorld(xStart, 0.65);
  ctx.save();
  const gTop = ctx.createLinearGradient(ao0.wx, ao0.wy, ao0In.wx, ao0In.wy);
  gTop.addColorStop(0, 'rgba(48, 25, 10, 0.34)');
  gTop.addColorStop(1, 'rgba(48, 25, 10, 0)');
  ctx.fillStyle = gTop;
  ctx.beginPath();
  ctx.moveTo(ao0.wx, ao0.wy);
  ctx.lineTo(aoR.wx, aoR.wy);
  ctx.lineTo(aoRIn.wx, aoRIn.wy);
  ctx.lineTo(ao0In.wx, ao0In.wy);
  ctx.closePath();
  ctx.fill();

  // 5. Vách ngăn Sảnh chính <-> Nhà bếp có cửa thông rộng 2 ô cân đối chính giữa + thảm gỗ lối qua
  const pass1 = gridToWorld(xStart - 0.16, door.topGy + 0.08);
  const pass2 = gridToWorld(xStart + 0.16, door.topGy + 0.08);
  const pass3 = gridToWorld(xStart + 0.16, door.bottomGy + 0.92);
  const pass4 = gridToWorld(xStart - 0.16, door.bottomGy + 0.92);
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.moveTo(pass1.wx, pass1.wy);
  ctx.lineTo(pass2.wx, pass2.wy);
  ctx.lineTo(pass3.wx, pass3.wy);
  ctx.lineTo(pass4.wx, pass4.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  const divT = 0.18;
  const divH = 18;
  if (door.topGy > 0.1) {
    drawLowWallStripY(ctx, xStart - divT * 0.5, 0, door.topGy - 0.04, divT, divH, wallItem);
  }
  if (door.bottomGy + 1.04 < gridSize) {
    drawLowWallStripY(ctx, xStart - divT * 0.5, door.bottomGy + 1.04, gridSize, divT, divH, wallItem);
  }

  // 6. Bờ tường bao ngoài của phòng Nhà bếp (mặt phải ngoài & mặt trước Nhà bếp)
  drawLowWallStripX(ctx, xStart, xEnd, gridSize, 0.2, 11, wallItem);
  drawLowWallStripY(ctx, xEnd, 0, gridSize + 0.2, 0.2, 11, wallItem);
  ctx.restore();

  return drawn;
}
