import type { DishVessel } from '../../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from '../artPalette';

// ============================================================================
// BỘ VẼ TAY 10 LOẠI TÔ, ĐĨA, NIÊU ĐẤT, CHẢO GANG, NỒI LẨU 2 NGĂN, LY, MÂM VÀNG
// Toàn bộ dùng nét cọ nâu ấm #4A2E1B / #5C3A21, đổ bóng nền + 3 lớp men bóng
// ============================================================================

export function drawDishVesselBase(
  ctx: CanvasRenderingContext2D,
  vessel: DishVessel,
  isSpoiled: boolean,
  isLegendaryGlow = false
): { foodCx: number; foodCy: number; scale: number } {
  const cx = 64;
  const cy = 74;

  // Hào quang hoàng kim lấp lánh nhẹ cho 12 Món Đại Tiệc Bí Truyền
  if (isLegendaryGlow && !isSpoiled) {
    const aura = ctx.createRadialGradient(cx, cy - 8, 12, cx, cy - 8, 58);
    aura.addColorStop(0, 'rgba(250, 204, 21, 0.48)');
    aura.addColorStop(0.6, 'rgba(245, 158, 11, 0.18)');
    aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 58, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lớp 1: Bóng đổ nền mềm dưới tô/đĩa
  ctx.fillStyle = ART_PALETTE.shadowDeep;
  ctx.beginPath();
  if (vessel === 'tall_glass') {
    ctx.ellipse(cx, 106, 22, 9, 0, 0, Math.PI * 2);
  } else if (vessel === 'cake_stand') {
    ctx.ellipse(cx, 106, 26, 10, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(cx, cy + 19, 44, 18, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  switch (vessel) {
    case 'tall_glass':
      drawTallGlassUnderlay(ctx, cx);
      return { foodCx: cx, foodCy: 66, scale: 0.95 };

    case 'cake_stand':
      drawCakeStand(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 10, scale: 0.95 };

    case 'wooden_tray':
      drawWoodenTray(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 2, scale: 1 };

    case 'cast_skillet':
      drawCastSkillet(ctx, cx, cy);
      return { foodCx: cx - 2, foodCy: cy - 1, scale: 0.96 };

    case 'clay_pot':
      drawClayPot(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 4, scale: 0.94 };

    case 'hotpot_twin':
      drawTwinHotpot(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 5, scale: 0.96 };

    case 'bamboo_steamer':
      drawBambooSteamer(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 5, scale: 0.95 };

    case 'golden_banquet':
      drawGoldenBanquetTray(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 4, scale: 1.06 };

    case 'ceramic_bowl':
      drawCeramicBowl(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 5, scale: 0.95 };

    case 'porcelain_plate':
    default:
      drawPorcelainPlate(ctx, cx, cy, isSpoiled);
      return { foodCx: cx, foodCy: cy - 1, scale: 1 };
  }
}

export function drawTallGlassOverlay(ctx: CanvasRenderingContext2D): void {
  const cx = 64;
  // Viền thành ly thủy tinh trong suốt + vệt phản quang dọc sắc nét
  ctx.beginPath();
  ctx.moveTo(cx - 21, 34);
  ctx.lineTo(cx - 15, 98);
  ctx.quadraticCurveTo(cx, 105, cx + 15, 98);
  ctx.lineTo(cx + 21, 34);
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);

  ctx.beginPath();
  ctx.ellipse(cx, 34, 21, 7.5, 0, 0, Math.PI * 2);
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);

  drawGlossHighlight(ctx, cx - 12, 64, 3, 22, -0.08, 0.55);
}

function drawTallGlassUnderlay(ctx: CanvasRenderingContext2D, cx: number): void {
  // Đế ly dày thủy tinh ấm
  ctx.fillStyle = 'rgba(240, 249, 255, 0.78)';
  ctx.beginPath();
  ctx.ellipse(cx, 101, 17, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(cx - 21, 34);
  ctx.lineTo(cx - 15, 98);
  ctx.quadraticCurveTo(cx, 105, cx + 15, 98);
  ctx.lineTo(cx + 21, 34);
  ctx.closePath();
  ctx.fill();
}

function drawPorcelainPlate(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  const rimGrad = ctx.createLinearGradient(cx, cy - 22, cx, cy + 24);
  rimGrad.addColorStop(0, spoiled ? '#CFCAC4' : '#FFFDF8');
  rimGrad.addColorStop(1, spoiled ? '#9E978E' : '#E7D8C1');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 46, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = spoiled ? '#B8B1A8' : '#FFF9EE';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 35, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, '#C4A47C');
  drawGlossHighlight(ctx, cx - 22, cy - 11, 10, 3, -0.35, 0.7);
}

function drawCeramicBowl(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  // Thân tô sứ sâu lòng có hoa văn lam cổ truyền
  const bodyGrad = ctx.createLinearGradient(cx - 38, cy - 10, cx + 38, cy + 25);
  bodyGrad.addColorStop(0, spoiled ? '#A8A29E' : '#FFF8EB');
  bodyGrad.addColorStop(1, spoiled ? '#78716C' : '#D6C3A5');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 41, cy - 5);
  ctx.bezierCurveTo(cx - 38, cy + 26, cx + 38, cy + 26, cx + 41, cy - 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.5, ART_PALETTE.outlineDark);

  // Đường viền hoa văn quanh bụng tô
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 34, 0.22, Math.PI - 0.22);
  strokeHandDrawn(ctx, 2, spoiled ? '#57534E' : '#B45309');

  ctx.fillStyle = spoiled ? '#8C857E' : '#FFFDF7';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 5, 41, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);
}

function drawClayPot(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  const base = spoiled ? '#6B635C' : '#A84B24';
  // Hai quai đất nung
  for (const side of [-42, 42]) {
    ctx.fillStyle = shadeHex(base, -15);
    ctx.beginPath();
    ctx.ellipse(cx + side, cy - 2, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);
  }

  const grad = ctx.createLinearGradient(cx - 36, cy - 10, cx + 36, cy + 24);
  grad.addColorStop(0, shadeHex(base, 14));
  grad.addColorStop(1, shadeHex(base, -22));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - 39, cy - 4);
  ctx.bezierCurveTo(cx - 42, cy + 25, cx + 42, cy + 25, cx + 39, cy - 4);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(base, -28);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 5, 39, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx - 20, cy + 10, 8, 3, 0.3, 0.38);
}

function drawCastSkillet(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  // Tay cầm chảo gang bọc gỗ
  ctx.fillStyle = '#92400E';
  ctx.beginPath();
  ctx.moveTo(cx + 34, cy - 6);
  ctx.lineTo(cx + 58, cy - 18);
  ctx.lineTo(cx + 61, cy - 11);
  ctx.lineTo(cx + 38, cy + 1);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#44403C';
  ctx.beginPath();
  ctx.ellipse(cx - 2, cy + 3, 42, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.ellipse(cx - 2, cy - 1, 37, 16.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, '#57534E');
}

function drawTwinHotpot(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  for (const side of [-45, 45]) {
    ctx.beginPath();
    ctx.arc(cx + side, cy - 4, 6, 0, Math.PI * 2);
    strokeHandDrawn(ctx, 3, '#D97706');
  }
  ctx.fillStyle = spoiled ? '#78716C' : '#D97706';
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy - 5);
  ctx.bezierCurveTo(cx - 38, cy + 23, cx + 38, cy + 23, cx + 42, cy - 5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 5, 42, 18.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);
}

function drawWoodenTray(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  const topCol = spoiled ? '#8C8278' : '#D99B56';
  const sideCol = spoiled ? '#635B54' : '#9C622B';
  ctx.fillStyle = sideCol;
  ctx.beginPath();
  ctx.roundRect(cx - 46, cy - 12, 92, 30, 10);
  ctx.fill();
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);

  ctx.fillStyle = topCol;
  ctx.beginPath();
  ctx.roundRect(cx - 46, cy - 18, 92, 28, 10);
  ctx.fill();
  strokeHandDrawn(ctx, 2.3, ART_PALETTE.outlineDark);
}

function drawCakeStand(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  ctx.fillStyle = spoiled ? '#A8A29E' : '#FDE68A';
  ctx.beginPath();
  ctx.ellipse(cx, 102, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);

  ctx.fillStyle = spoiled ? '#A8A29E' : '#FCD34D';
  ctx.beginPath();
  ctx.roundRect(cx - 6, cy + 4, 12, 24, 4);
  ctx.fill();
  strokeHandDrawn(ctx, 2.1, ART_PALETTE.outlineDark);

  ctx.fillStyle = spoiled ? '#D6D3D1' : '#FFFDF8';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 41, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);
}

function drawBambooSteamer(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  const bamboo = spoiled ? '#8A8178' : '#E0A96D';
  ctx.fillStyle = shadeHex(bamboo, -16);
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy - 6);
  ctx.lineTo(cx - 40, cy + 12);
  ctx.ellipse(cx, cy + 12, 40, 17, 0, Math.PI, 0, true);
  ctx.lineTo(cx + 40, cy - 6);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);

  // Đai mây đan ngang thân xửng
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 40, 17, 0, 0.1, Math.PI - 0.1);
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineMid);

  ctx.fillStyle = shadeHex(bamboo, -28);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 6, 40, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.4, ART_PALETTE.outlineDark);
}

function drawGoldenBanquetTray(ctx: CanvasRenderingContext2D, cx: number, cy: number, spoiled: boolean): void {
  const gold = spoiled ? '#78716C' : '#F59E0B';
  const bright = spoiled ? '#A8A29E' : '#FEF08A';
  ctx.fillStyle = shadeHex(gold, -15);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 50, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.6, ART_PALETTE.outlineDark);

  const grad = ctx.createRadialGradient(cx - 10, cy - 6, 6, cx, cy, 48);
  grad.addColorStop(0, bright);
  grad.addColorStop(1, gold);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 47, 20.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.3, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx - 22, cy - 10, 12, 3.5, -0.35, 0.8);
}
