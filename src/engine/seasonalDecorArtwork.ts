import type { FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';
import { drawFivePointStarPath, drawOtherSeasonalDecorSprite } from './seasonalDecorOthers';

// ============================================================================
// ĐỒ HỌA VẼ TAY SẮC NÉT 2× CHO CÂY THÔNG NOEL & NGƯỜI TUYẾT (ZOOM 2.5× DPR 3)
// ============================================================================

function drawCrispChristmasTree(ctx: CanvasRenderingContext2D): void {
  // Bóng tiếp xúc mềm dưới chậu gỗ
  const sh = ctx.createRadialGradient(0, 6, 3, 0, 6, 23);
  sh.addColorStop(0, 'rgba(42, 26, 12, 0.34)');
  sh.addColorStop(1, 'rgba(42, 26, 12, 0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 6, 23, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chậu gỗ ấm viền đai đồng
  const potGrad = ctx.createLinearGradient(-11, -4, 11, 6);
  potGrad.addColorStop(0, '#B45309');
  potGrad.addColorStop(0.55, '#92400E');
  potGrad.addColorStop(1, '#6B2F0E');
  ctx.fillStyle = potGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -5);
  ctx.lineTo(11, -5);
  ctx.lineTo(8.5, 6);
  ctx.quadraticCurveTo(0, 9.5, -8.5, 6);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(-10.5, -2.2, 21, 2.4, 1);
  ctx.fill();
  ctx.fillStyle = '#5C3A21';
  ctx.beginPath();
  ctx.ellipse(0, -5, 11, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

  // Thân gỗ vững chắc
  const trGrad = ctx.createLinearGradient(-4, -14, 4, -5);
  trGrad.addColorStop(0, '#8C4E27');
  trGrad.addColorStop(1, '#5A2E14');
  ctx.fillStyle = trGrad;
  ctx.beginPath();
  ctx.roundRect(-3.8, -14, 7.6, 10, 1.5);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  // 4 tầng tán lá thông nhiều lớp sắc độ + viền tuyết đọng tự nhiên
  const tiers = [
    { topY: -26, baseY: -9, halfW: 21.5, cTop: '#16A34A', cBot: '#14532D' },
    { topY: -36, baseY: -19, halfW: 17.5, cTop: '#22C55E', cBot: '#15803D' },
    { topY: -45, baseY: -30, halfW: 13.5, cTop: '#22C55E', cBot: '#166534' },
    { topY: -53, baseY: -40, halfW: 9.2, cTop: '#4ADE80', cBot: '#15803D' },
  ];
  for (const t of tiers) {
    const fg = ctx.createLinearGradient(-t.halfW, t.topY, t.halfW, t.baseY);
    fg.addColorStop(0, t.cTop);
    fg.addColorStop(0.55, '#15803D');
    fg.addColorStop(1, t.cBot);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, t.topY);
    ctx.lineTo(t.halfW, t.baseY);
    ctx.quadraticCurveTo(t.halfW * 0.52, t.baseY + 4.4, 0, t.baseY + 2.2);
    ctx.quadraticCurveTo(-t.halfW * 0.52, t.baseY + 4.4, -t.halfW, t.baseY);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

    ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
    ctx.beginPath();
    ctx.moveTo(0, t.topY + 0.8);
    ctx.lineTo(t.halfW * 0.44, t.topY + (t.baseY - t.topY) * 0.46);
    ctx.quadraticCurveTo(t.halfW * 0.16, t.topY + (t.baseY - t.topY) * 0.34, 0, t.topY + (t.baseY - t.topY) * 0.52);
    ctx.quadraticCurveTo(-t.halfW * 0.16, t.topY + (t.baseY - t.topY) * 0.34, -t.halfW * 0.44, t.topY + (t.baseY - t.topY) * 0.46);
    ctx.closePath();
    ctx.fill();
  }

  // Dây kim tuyến vàng lượn mềm ngang 3 tầng tán
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  for (const [lx, ly, rx, ry, sag] of [
    [-14.5, -14, 15.5, -12, 4.5],
    [-11.5, -24.5, 12.2, -23, 3.8],
    [-7.8, -35, 8.2, -34, 2.8],
  ]) {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.quadraticCurveTo(0, (ly + ry) * 0.5 + sag, rx, ry);
    ctx.stroke();
  }

  // Quả châu nhiều màu bóng loáng (đỏ / vàng / xanh dương / hồng / trắng)
  const ornaments: readonly [number, number, string, number][] = [
    [-11, -13, '#EF4444', 2.7], [0.5, -11.5, '#FACC15', 2.8], [11.5, -13.5, '#38BDF8', 2.6],
    [-6.5, -22, '#F472B6', 2.5], [6.5, -21, '#EF4444', 2.6], [-1, -26.5, '#FFFFFF', 2.2],
    [-7.5, -32.5, '#FACC15', 2.3], [6.2, -33.5, '#38BDF8', 2.3], [0, -40.5, '#EF4444', 2.2],
  ];
  for (const [ox, oy, col, r] of ornaments) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 0.9, ART_PALETTE.outlineDark);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(ox - r * 0.32, oy - r * 0.34, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ngôi sao 5 cánh vàng phát sáng rực rỡ trên đỉnh
  const halo = ctx.createRadialGradient(0, -56.5, 1.5, 0, -56.5, 11.5);
  halo.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
  halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -56.5, 11.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FACC15';
  drawFivePointStarPath(ctx, 0, -56.5, 6.4, 2.8);
  ctx.fill();
  strokeHandDrawn(ctx, 1.25, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, -1.2, -58, 1.8, 1.1, -0.3, 0.75);
}

function drawCrispSnowman(ctx: CanvasRenderingContext2D): void {
  // Đế tuyết mềm gọn sát mặt đất
  const baseGrad = ctx.createRadialGradient(-3, 2, 2, 0, 4, 20);
  baseGrad.addColorStop(0, '#FFFFFF');
  baseGrad.addColorStop(0.7, '#E2E8F0');
  baseGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.ellipse(0, 5, 19, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, '#64748B');

  // Hai tay cành cây mảnh sắc nét
  ctx.strokeStyle = '#6B3D1D';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.lineTo(-22.5, -21);
  ctx.moveTo(-18.5, -18.5);
  ctx.lineTo(-21, -24.5);
  ctx.moveTo(11, -14);
  ctx.lineTo(22.5, -20.5);
  ctx.moveTo(18.5, -18.2);
  ctx.lineTo(22.5, -15.5);
  ctx.stroke();

  // Cầu tuyết thân dưới (tách path sạch sẽ, tuyệt đối không lệch nét)
  const bodyGrad = ctx.createRadialGradient(-5, -15, 2, 0, -10, 16);
  bodyGrad.addColorStop(0, '#FFFFFF');
  bodyGrad.addColorStop(0.65, '#F1F5F9');
  bodyGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(0, -10, 14.2, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.65, ART_PALETTE.outlineDark);

  for (const by of [-14.5, -9.5, -4.5]) {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(0, by, 1.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-0.55, by - 0.55, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cầu tuyết đầu tròn (path độc lập)
  const headGrad = ctx.createRadialGradient(-3.5, -33, 1.5, 0, -29.5, 11.5);
  headGrad.addColorStop(0, '#FFFFFF');
  headGrad.addColorStop(0.7, '#F1F5F9');
  headGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, -29.5, 10.2, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Khăn choàng đỏ ôm khít cổ + đuôi khăn bay nhẹ
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(4, -21);
  ctx.lineTo(10.5, -19.5);
  ctx.lineTo(12.2, -10.5);
  ctx.lineTo(5.8, -11.5);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.35, ART_PALETTE.outlineDark);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(6.2, -13.5, 5.2, 1.5);

  const scarfGrad = ctx.createLinearGradient(-10, -23, 10, -19);
  scarfGrad.addColorStop(0, '#EF4444');
  scarfGrad.addColorStop(1, '#B91C1C');
  ctx.fillStyle = scarfGrad;
  ctx.beginPath();
  ctx.roundRect(-10.5, -22.8, 21, 5.2, 2.6);
  ctx.fill();
  strokeHandDrawn(ctx, 1.45, ART_PALETTE.outlineDark);

  // Khuôn mặt: má hồng, mắt than có điểm sáng, mũi cà rốt, nụ cười
  ctx.fillStyle = 'rgba(251, 113, 133, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-5.8, -28.4, 2.3, 1.4, 0, 0, Math.PI * 2);
  ctx.ellipse(5.8, -28.4, 2.3, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const ex of [-3.6, 3.6]) {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(ex, -31.2, 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 0.45, -31.7, 0.52, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.moveTo(-0.5, -30.2);
  ctx.lineTo(6.8, -28.2);
  ctx.lineTo(-0.5, -27.4);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#1E293B';
  for (const [sx, sy] of [[-4, -26.2], [-2, -25.2], [0, -24.9], [2, -25.2], [4, -26.2]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mũ len đỏ ôm khít đỉnh đầu + viền trắng + quả bông đỉnh mũ
  const hatGrad = ctx.createLinearGradient(-9, -46, 9, -36);
  hatGrad.addColorStop(0, '#EF4444');
  hatGrad.addColorStop(1, '#B91C1C');
  ctx.fillStyle = hatGrad;
  ctx.beginPath();
  ctx.moveTo(-9.5, -36);
  ctx.quadraticCurveTo(-8, -46.5, 1, -47.5);
  ctx.quadraticCurveTo(9.5, -45.5, 9.5, -36);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(-10.8, -38.4, 21.6, 4.4, 2.2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(1.2, -48.2, 3.6, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.35, ART_PALETTE.outlineDark);
}

export function drawSeasonalDecorSprite(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem
): void {
  const id = item.id;
  ctx.save();
  if (id === 'sdec_xmas_tree' || id === 'decor_festive_xmas_tree') {
    drawCrispChristmasTree(ctx);
  } else if (id === 'sdec_xmas_snowman' || id === 'decor_festive_snowman') {
    drawCrispSnowman(ctx);
  } else {
    drawOtherSeasonalDecorSprite(ctx, item);
  }
  ctx.restore();
}
