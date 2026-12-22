import { KITCHEN_DEPTH } from '../constants/balance';
import { getKitchenDoorSpan, isKitchenDoorGy } from '../constants/starterData';
import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import {
  gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H, TILE_W, WALL_HEIGHT,
} from './isoMath';
import {
  drawLowWallJointPost, drawLowWallStripY, LOW_WALL_HEIGHT, LOW_WALL_THICK,
} from './streetWallGeometry';

// ============================================================================
// PHÒNG NHÀ BẾP GẮN LIỀN BÊN HÔNG PHẢI SẢNH CHÍNH (SÂU 5 Ô × DÀI GRIDSIZE)
// V2.2.3: Tường ốp men sạch, bảng gỗ NHÀ BẾP nâng cao sắc nét & vách ngăn đồng khớp
// ============================================================================

function getKitchenTileSprite(isAlt: boolean): HTMLCanvasElement {
  const key = `kitchen_tile_v223:${isAlt ? '1' : '0'}`;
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

// Bảng hiệu gỗ nâu đậm viền đồng mỏng + biểu tượng mũ bếp mini nâng sát đỉnh tường (0 che nhãn Bếp)
function drawKitchenSignboard3D(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number
): void {
  ctx.save();
  ctx.translate(wx, wy);
  ctx.transform(1, 0.5, 0, 1, 0, 0);

  const halfW = 46;
  const h = 20;

  // Bóng đổ mềm phía dưới bảng gỗ
  ctx.fillStyle = 'rgba(48, 25, 10, 0.28)';
  ctx.beginPath();
  ctx.roundRect(-halfW + 2, -7.5, halfW * 2, h + 1, 5.5);
  ctx.fill();

  // Độ dày khối gỗ 3D phía sau
  ctx.fillStyle = '#4A220D';
  ctx.beginPath();
  ctx.roundRect(-halfW + 2.2, -12, halfW * 2, h, 5.5);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  // Mặt trước gỗ nâu đậm ấm đồng bộ hoàn toàn bảng tên Sảnh chính
  const boardGrad = ctx.createLinearGradient(0, -10.5, 0, 9.5);
  boardGrad.addColorStop(0, '#8A4520');
  boardGrad.addColorStop(0.55, '#6F3416');
  boardGrad.addColorStop(1, '#52250F');
  ctx.fillStyle = boardGrad;
  ctx.beginPath();
  ctx.roundRect(-halfW, -10.5, halfW * 2, h, 5.5);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  // Viền chỉ đồng mảnh bên trong + 4 đinh tán góc
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-(halfW - 3.5), -7.6, (halfW - 3.5) * 2, h - 5.6, 3.8);
  ctx.stroke();

  ctx.fillStyle = '#FDE047';
  for (const [rx, ry] of [[-(halfW - 6.5), -5], [halfW - 6.5, -5], [-(halfW - 6.5), 4], [halfW - 6.5, 4]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 1.2, 0, Math.PI * 2); ctx.fill();
  }

  // Biểu tượng mũ đầu bếp mini bên trái chữ "NHÀ BẾP"
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.arc(-28.5, -3.2, 3, 0, Math.PI * 2);
  ctx.arc(-25, -4.1, 3.2, 0, Math.PI * 2);
  ctx.arc(-21.5, -3.2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-29.2, -1.3, 8.6, 4);
  strokeHandDrawn(ctx, 1, ART_PALETTE.outlineDark);

  drawGlossHighlight(ctx, -18, -6.5, 11, 1.4, 0, 0.28);

  ctx.fillStyle = '#FEF3C7';
  ctx.font = '800 9.5px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NHÀ BẾP', 7, -0.3);
  ctx.restore();
}

export function drawKitchenBackWallExtension(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem,
  wallThick = 0.34
): void {
  const wt = wallThick;
  const H = WALL_HEIGHT;
  const xStart = gridSize;
  const xEnd = gridSize + KITCHEN_DEPTH;
  const inStart = gridToWorld(xStart, 0);
  const inEnd = gridToWorld(xEnd, 0);
  const outStart = gridToWorld(xStart, -wt);
  const outEnd = gridToWorld(xEnd, -wt);

  ctx.save();
  // 1. Mặt tường hậu Nhà bếp tông kem sứ sạch sẽ liền mạch cùng Sảnh chính
  const wallGrad = ctx.createLinearGradient(inStart.wx, inStart.wy - H, inEnd.wx, inEnd.wy);
  wallGrad.addColorStop(0, '#FFF8EE');
  wallGrad.addColorStop(0.55, '#F4E9D8');
  wallGrad.addColorStop(1, '#E6D6BE');
  ctx.fillStyle = wallGrad;
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - H);
  ctx.lineTo(inEnd.wx, inEnd.wy - H);
  ctx.lineTo(inEnd.wx, inEnd.wy);
  ctx.lineTo(inStart.wx, inStart.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  // 2. Dải gạch men ốp lưng tường tinh tế (y = -29..0) & nẹp gỗ đồng độ cao với Sảnh chính
  const wainH = 29;
  ctx.fillStyle = '#EFE6D5';
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - wainH);
  ctx.lineTo(inEnd.wx, inEnd.wy - wainH);
  ctx.lineTo(inEnd.wx, inEnd.wy);
  ctx.lineTo(inStart.wx, inStart.wy);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(92, 58, 33, 0.20)';
  ctx.lineWidth = 1;
  for (let gx = xStart + 0.5; gx < xEnd; gx += 0.5) {
    const p = gridToWorld(gx, 0);
    ctx.beginPath();
    ctx.moveTo(p.wx, p.wy - wainH + 2);
    ctx.lineTo(p.wx, p.wy - 12);
    ctx.stroke();
  }
  ctx.strokeStyle = shadeHex(wallItem.primaryColor, 18);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - wainH);
  ctx.lineTo(inEnd.wx, inEnd.wy - wainH);
  ctx.stroke();
  strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);

  // Len chân tường đồng màu & đồng chiều cao (13px) với Sảnh chính
  ctx.fillStyle = wallItem.accentColor;
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - 13);
  ctx.lineTo(inEnd.wx, inEnd.wy - 13);
  ctx.lineTo(inEnd.wx, inEnd.wy);
  ctx.lineTo(inStart.wx, inStart.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  // 3. Mặt đỉnh tường & cạnh phải 3D dày khối đồng bộ màu với Sảnh chính
  const capTopCol = shadeHex(wallItem.accentColor, 24);
  ctx.fillStyle = shadeHex(capTopCol, -5);
  ctx.beginPath();
  ctx.moveTo(inStart.wx, inStart.wy - H);
  ctx.lineTo(inEnd.wx, inEnd.wy - H);
  ctx.lineTo(outEnd.wx, outEnd.wy - H);
  ctx.lineTo(outStart.wx, outStart.wy - H);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -16);
  ctx.beginPath();
  ctx.moveTo(inEnd.wx, inEnd.wy - H);
  ctx.lineTo(outEnd.wx, outEnd.wy - H);
  ctx.lineTo(outEnd.wx, outEnd.wy);
  ctx.lineTo(inEnd.wx, inEnd.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  // 3b. Phủ lớp tường hậu Nhà bếp Blender Cycles v3.0.0 trước lưới thông gió & bảng hiệu NHÀ BẾP
  for (let k = 0; k < KITCHEN_DEPTH; k++) {
    const pK = gridToWorld(xStart + k + 0.5, 0);
    drawV3Sprite(ctx, 'arch_wall_kitchen_r', pK.wx, pK.wy);
  }

  // 4. Lưới thông gió đồng nhỏ gọn đặt tách hẳn sang góc xa bên phải (không đè bảng hiệu)
  const ventPos = gridToWorld(xEnd - 0.72, 0);
  ctx.save();
  ctx.translate(ventPos.wx, ventPos.wy - 46);
  ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.fillStyle = '#D6C7B2';
  ctx.beginPath();
  ctx.roundRect(-8, -7, 16, 14, 3);
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
  ctx.strokeStyle = '#7C5134';
  ctx.lineWidth = 1.1;
  for (const ly of [-3, 0, 3]) {
    ctx.beginPath();
    ctx.moveTo(-5.5, ly);
    ctx.lineTo(5.5, ly);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Bảng hiệu NHÀ BẾP căn chuẩn dưới dây lá thông (-71) & cao hẳn trên nhãn Chín!/timer Bếp (-38)
  const midWall = gridToWorld(xStart + KITCHEN_DEPTH * 0.5, 0);
  drawKitchenSignboard3D(ctx, midWall.wx, midWall.wy - 55);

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

  // 1. Lát gạch men trắng-kem Cycles 3D + highlight Sắp xếp quán
  for (let gy = 0; gy < gridSize; gy++) {
    for (let gx = xStart; gx < xEnd; gx++) {
      const top = gridToWorld(gx, gy);
      if (!isWorldPointInViewport(top.wx, top.wy + HALF_H, HALF_W + 16, HALF_H + 16, HALF_H + 16, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;
      const isAlt = (gx + gy) % 2 === 1;
      if (!drawV3Sprite(ctx, isAlt ? 'arch_kitchen_tile_b' : 'arch_kitchen_tile_a', top.wx, top.wy + HALF_H)) {
        ctx.drawImage(getKitchenTileSprite(isAlt), top.wx - HALF_W - 4, top.wy - 4);
      }
      drawn++;
      if (buildMode) {
        const isDoorEntry = gx === xStart && isKitchenDoorGy(gridSize, gy);
        ctx.beginPath();
        ctx.moveTo(top.wx, top.wy); ctx.lineTo(top.wx + HALF_W, top.wy + HALF_H);
        ctx.lineTo(top.wx, top.wy + TILE_H); ctx.lineTo(top.wx - HALF_W, top.wy + HALF_H);
        ctx.closePath();
        ctx.fillStyle = isDoorEntry ? 'rgba(220, 38, 38, 0.25)' : activeDraftCategory === 'stove' || activeDraftCategory === null ? 'rgba(22, 163, 74, 0.16)' : 'rgba(220, 38, 38, 0.12)';
        ctx.fill();
        strokeHandDrawn(ctx, 1.15, isDoorEntry ? 'rgba(220, 38, 38, 0.72)' : 'rgba(92, 58, 33, 0.4)');
      }
    }
  }

  // 2. Bóng đổ tiếp xúc AO dọc chân tường hậu Nhà bếp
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

  // 3. Thảm gỗ lối thông 2 ô giữa Sảnh chính <-> Nhà bếp
  const pass1 = gridToWorld(xStart - 0.18, door.topGy + 0.08);
  const pass2 = gridToWorld(xStart + 0.18, door.topGy + 0.08);
  const pass3 = gridToWorld(xStart + 0.18, door.bottomGy + 0.92);
  const pass4 = gridToWorld(xStart - 0.18, door.bottomGy + 0.92);
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.moveTo(pass1.wx, pass1.wy);
  ctx.lineTo(pass2.wx, pass2.wy);
  ctx.lineTo(pass3.wx, pass3.wy);
  ctx.lineTo(pass4.wx, pass4.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  // 4. Vách ngăn Sảnh <-> Nhà bếp ĐỒNG CHIỀU CAO (LOW_WALL_HEIGHT) & ĐỒNG ĐỘ DÀY (LOW_WALL_THICK)
  const divT = LOW_WALL_THICK;
  const divH = LOW_WALL_HEIGHT;
  const divGx = xStart - divT * 0.5;
  if (door.topGy > 0.1) {
    drawLowWallStripY(ctx, divGx, 0, door.topGy - 0.04, divT, divH, wallItem, true);
    drawLowWallJointPost(ctx, divGx, door.topGy - 0.04 - divT, divT, divH + 1, wallItem);
  }
  if (door.bottomGy + 1.04 < gridSize) {
    drawLowWallJointPost(ctx, divGx, door.bottomGy + 1.04, divT, divH + 1, wallItem);
    drawLowWallStripY(ctx, divGx, door.bottomGy + 1.04, gridSize, divT, divH, wallItem, false);
  }
  ctx.restore();

  return drawn;
}
