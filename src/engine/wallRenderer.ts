import { KITCHEN_DEPTH } from '../constants/balance';
import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, shadeHex, strokeHandDrawn } from './artPalette';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import { gridToWorld, WALL_HEIGHT } from './isoMath';
import { drawKitchenBackWallExtension } from './kitchenRenderer';
import { drawSeasonalWallStaticDecor } from './seasonalAtmosphereRenderer';
import { drawExtrudedSignboard3D, drawRecessedWindow3D } from './wallFixturesRenderer';
import { drawWallWainscotingPanels, drawWinterWallSnowCaps } from './wallSeasonArt';

// ============================================================================
// TƯỜNG HẬU 2.5D CÓ ĐỘ DÀY KHỐI THẬT (TOP CAP, CỘT TRỤ GÓC, LEN CHÂN TƯỜNG & AO)
// ============================================================================

const WALL_THICK_TILES = 0.34;

export function drawVolumetricBackWalls(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallItem: FurnitureCatalogItem,
  restaurantName = 'VUI VẺ QUÁN',
  seasonId: SeasonId | null = null
): void {
  const wt = WALL_THICK_TILES;
  const H = WALL_HEIGHT;

  const inApex = gridToWorld(0, 0);
  const inLeftEnd = gridToWorld(0, gridSize);
  const outLeftApex = gridToWorld(-wt, 0);
  const outLeftEnd = gridToWorld(-wt, gridSize);

  const inRightEnd = gridToWorld(gridSize, 0);
  const outRightApex = gridToWorld(0, -wt);
  const outRightEnd = gridToWorld(gridSize, -wt);

  const capTopCol = shadeHex(wallItem.accentColor, 24);
  const capSideMid = shadeHex(wallItem.primaryColor, -10);

  ctx.save();

  const leftGrad = ctx.createLinearGradient(0, inApex.wy - H, 0, inLeftEnd.wy);
  leftGrad.addColorStop(0, shadeHex(wallItem.primaryColor, 12));
  leftGrad.addColorStop(1, wallItem.secondaryColor);
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy);
  ctx.lineTo(inApex.wx, inApex.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  const rightGrad = ctx.createLinearGradient(0, inApex.wy - H, 0, inRightEnd.wy);
  rightGrad.addColorStop(0, wallItem.primaryColor);
  rightGrad.addColorStop(1, shadeHex(wallItem.secondaryColor, -8));
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inRightEnd.wx, inRightEnd.wy - H);
  ctx.lineTo(inRightEnd.wx, inRightEnd.wy);
  ctx.lineTo(inApex.wx, inApex.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = capSideMid;
  ctx.beginPath();
  ctx.moveTo(outLeftEnd.wx, outLeftEnd.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy);
  ctx.lineTo(outLeftEnd.wx, outLeftEnd.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = capTopCol;
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inLeftEnd.wx, inLeftEnd.wy - H);
  ctx.lineTo(outLeftEnd.wx, outLeftEnd.wy - H);
  ctx.lineTo(outLeftApex.wx, outLeftApex.wy - H);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(capTopCol, -5);
  ctx.beginPath();
  ctx.moveTo(inApex.wx, inApex.wy - H);
  ctx.lineTo(inRightEnd.wx, inRightEnd.wy - H);
  ctx.lineTo(outRightEnd.wx, outRightEnd.wy - H);
  ctx.lineTo(outRightApex.wx, outRightApex.wy - H);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  // Lam gỗ ốp chân tường (wainscoting) + phủ tường Cycles 3D từng nhịp 1 ô mượt liền mạch
  drawWallWainscotingPanels(ctx, gridSize, wallItem.primaryColor, wallItem.accentColor);
  drawVolumetricBaseboard(ctx, inLeftEnd, inApex, inRightEnd, wallItem);
  for (let i = 0; i < gridSize; i++) {
    const pL = gridToWorld(0, i + 0.5);
    drawV3Sprite(ctx, `arch_${wallItem.id}_l`, pL.wx, pL.wy);
    const pR = gridToWorld(i + 0.5, 0);
    drawV3Sprite(ctx, `arch_${wallItem.id}_r`, pR.wx, pR.wy);
  }

  const signCenterGx = gridSize * 0.5;
  const winSpan = 1.24;
  if (gridSize === 8) {
    drawRecessedWindow3D(ctx, 0, 1.4, true, wallItem, winSpan);
    drawRecessedWindow3D(ctx, 0, 5.15, true, wallItem, winSpan);
    drawRecessedWindow3D(ctx, 1.0, 0, false, wallItem, winSpan);
    drawRecessedWindow3D(ctx, 5.75, 0, false, wallItem, winSpan);
  } else {
    for (let pos = 1.4; pos <= gridSize - 2.3; pos += 3.6) {
      drawRecessedWindow3D(ctx, 0, pos, true, wallItem, winSpan);
      if (Math.abs(pos + winSpan * 0.5 - signCenterGx) >= 1.95) {
        drawRecessedWindow3D(ctx, pos, 0, false, wallItem, winSpan);
      }
    }
  }

  const signPos = gridToWorld(signCenterGx, 0);
  drawExtrudedSignboard3D(ctx, signPos.wx, signPos.wy - 58, restaurantName);

  // Vẽ tiếp tường hậu Nhà bếp liền mạch (đã tích hợp lớp Cycles 3D trước bảng hiệu NHÀ BẾP)
  drawKitchenBackWallExtension(ctx, gridSize, wallItem, wt);

  const pApex = gridToWorld(0, 0);
  const pLeftEnd = gridToWorld(0, gridSize);
  const pKitchenSplit = gridToWorld(gridSize, 0);
  const pKitchenEnd = gridToWorld(gridSize + KITCHEN_DEPTH, 0);
  if (!drawV3Sprite(ctx, 'arch_corner_pillar', pApex.wx, pApex.wy)) drawCornerPillar3D(ctx, -wt, -wt, wt, H + 5, wallItem);
  if (!drawV3Sprite(ctx, 'arch_corner_pillar', pLeftEnd.wx, pLeftEnd.wy)) drawCornerPillar3D(ctx, -wt, gridSize - wt, wt, H + 4, wallItem);
  if (!drawV3Sprite(ctx, 'arch_corner_pillar', pKitchenSplit.wx, pKitchenSplit.wy)) drawCornerPillar3D(ctx, gridSize - wt * 0.5, -wt, wt, H + 4, wallItem);
  if (!drawV3Sprite(ctx, 'arch_corner_pillar', pKitchenEnd.wx, pKitchenEnd.wy)) drawCornerPillar3D(ctx, gridSize + KITCHEN_DEPTH - wt, -wt, wt, H + 4, wallItem);

  if (seasonId === 'christmas') {
    drawWinterWallSnowCaps(ctx, gridSize, wt);
  }
  drawSeasonalWallStaticDecor(ctx, gridSize, seasonId);

  ctx.restore();
}

export function drawWallAmbientOcclusion(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  seasonId: SeasonId | null = null
): void {
  const apex = gridToWorld(0, 0);
  const leftEnd = gridToWorld(0, gridSize);
  const rightEnd = gridToWorld(gridSize, 0);
  // Dải bóng tiếp xúc mềm sâu dọc chân tường trái & tường phải tạo chiều sâu 2.5D rõ rệt
  const aoInApex = gridToWorld(0.72, 0.72);
  const aoLeft = gridToWorld(0.72, gridSize);
  const aoRight = gridToWorld(gridSize, 0.72);

  ctx.save();
  const gLeft = ctx.createLinearGradient(apex.wx, apex.wy, aoInApex.wx, aoInApex.wy);
  gLeft.addColorStop(0, 'rgba(48, 25, 10, 0.42)');
  gLeft.addColorStop(0.42, 'rgba(48, 25, 10, 0.18)');
  gLeft.addColorStop(1, 'rgba(48, 25, 10, 0)');
  ctx.fillStyle = gLeft;
  ctx.beginPath();
  ctx.moveTo(apex.wx, apex.wy);
  ctx.lineTo(leftEnd.wx, leftEnd.wy);
  ctx.lineTo(aoLeft.wx, aoLeft.wy);
  ctx.lineTo(aoInApex.wx, aoInApex.wy);
  ctx.closePath();
  ctx.fill();

  const gRight = ctx.createLinearGradient(apex.wx, apex.wy, aoInApex.wx, aoInApex.wy);
  gRight.addColorStop(0, 'rgba(48, 25, 10, 0.36)');
  gRight.addColorStop(0.42, 'rgba(48, 25, 10, 0.15)');
  gRight.addColorStop(1, 'rgba(48, 25, 10, 0)');
  ctx.fillStyle = gRight;
  ctx.beginPath();
  ctx.moveTo(apex.wx, apex.wy);
  ctx.lineTo(rightEnd.wx, rightEnd.wy);
  ctx.lineTo(aoRight.wx, aoRight.wy);
  ctx.lineTo(aoInApex.wx, aoInApex.wy);
  ctx.closePath();
  ctx.fill();

  // Điểm tối góc phòng (corner AO) tại (0, 0) giúp 2 bức tường bám chặt xuống nền gạch
  const cornerGrad = ctx.createRadialGradient(apex.wx, apex.wy + 10, 2, apex.wx, apex.wy + 10, 52);
  cornerGrad.addColorStop(0, 'rgba(46, 22, 8, 0.30)');
  cornerGrad.addColorStop(1, 'rgba(46, 22, 8, 0)');
  ctx.fillStyle = cornerGrad;
  ctx.beginPath();
  ctx.ellipse(apex.wx, apex.wy + 10, 52, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ánh nắng xiên dịu rõ nét hắt từ các ô cửa sổ tường trái xuống sàn quán
  drawWindowSunlightShafts(ctx, gridSize, seasonId);
  ctx.restore();
}

function drawWindowSunlightShafts(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  seasonId: SeasonId | null
): void {
  const beamColor =
    seasonId === 'halloween'
      ? 'rgba(216, 180, 254, 0.14)'
      : seasonId === 'christmas'
        ? 'rgba(255, 250, 225, 0.22)'
        : seasonId === 'valentine'
          ? 'rgba(255, 228, 230, 0.20)'
          : 'rgba(255, 246, 198, 0.24)';
  const winPositions = gridSize === 8 ? [1.4, 5.15] : [];
  if (gridSize !== 8) {
    for (let pos = 1.4; pos <= gridSize - 2.3; pos += 3.6) winPositions.push(pos);
  }
  const span = 1.24;
  for (const gy of winPositions) {
    const p1 = gridToWorld(0.06, gy + 0.04);
    const p2 = gridToWorld(0.06, gy + span - 0.04);
    const d1 = gridToWorld(2.95, gy + 0.52);
    const d2 = gridToWorld(2.95, gy + span + 0.42);
    const grad = ctx.createLinearGradient(p1.wx, p1.wy, d2.wx, d2.wy);
    grad.addColorStop(0, beamColor);
    grad.addColorStop(0.55, beamColor.replace(/0\.\d+\)/, '0.09)'));
    grad.addColorStop(1, 'rgba(255, 248, 210, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(p1.wx, p1.wy);
    ctx.lineTo(p2.wx, p2.wy);
    ctx.lineTo(d2.wx, d2.wy);
    ctx.lineTo(d1.wx, d1.wy);
    ctx.closePath();
    ctx.fill();
  }
}

function drawVolumetricBaseboard(
  ctx: CanvasRenderingContext2D,
  leftEnd: { wx: number; wy: number },
  apex: { wx: number; wy: number },
  rightEnd: { wx: number; wy: number },
  wallItem: FurnitureCatalogItem
): void {
  const bh = 13;
  ctx.fillStyle = wallItem.accentColor;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - bh);
  ctx.lineTo(apex.wx, apex.wy - bh);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - bh);
  ctx.lineTo(rightEnd.wx, rightEnd.wy);
  ctx.lineTo(apex.wx, apex.wy);
  ctx.lineTo(leftEnd.wx, leftEnd.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.strokeStyle = shadeHex(wallItem.accentColor, 26);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - bh);
  ctx.lineTo(apex.wx, apex.wy - bh);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - bh);
  ctx.stroke();
}

function drawCornerPillar3D(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  span: number,
  height: number,
  wallItem: FurnitureCatalogItem
): void {
  const pTop = gridToWorld(gx, gy);
  const pRight = gridToWorld(gx + span, gy);
  const pBot = gridToWorld(gx + span, gy + span);
  const pLeft = gridToWorld(gx, gy + span);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 6);
  ctx.beginPath();
  ctx.moveTo(pLeft.wx, pLeft.wy - height);
  ctx.lineTo(pBot.wx, pBot.wy - height);
  ctx.lineTo(pBot.wx, pBot.wy);
  ctx.lineTo(pLeft.wx, pLeft.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, -14);
  ctx.beginPath();
  ctx.moveTo(pBot.wx, pBot.wy - height);
  ctx.lineTo(pRight.wx, pRight.wy - height);
  ctx.lineTo(pRight.wx, pRight.wy);
  ctx.lineTo(pBot.wx, pBot.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(wallItem.accentColor, 28);
  ctx.beginPath();
  ctx.moveTo(pTop.wx, pTop.wy - height);
  ctx.lineTo(pRight.wx, pRight.wy - height);
  ctx.lineTo(pBot.wx, pBot.wy - height);
  ctx.lineTo(pLeft.wx, pLeft.wy - height);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
}
