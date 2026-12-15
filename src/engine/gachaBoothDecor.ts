import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';

// ============================================================================
// CHI TIẾT MỸ THUẬT GIAN HÀNG QUAY HÒM (MÁI SỌC VẢI DIỀM, ĐÈN LỒNG, RƯƠNG BÁU)
// ============================================================================

export function drawGachaBoothFestiveDetails(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isChristmas: boolean
): void {
  ctx.save();

  // 1. Ba rương kho báu Tím / Đỏ / Vàng đặt khít ngay mặt bàn quầy phía dưới mái bạt (0 nổi lơ lửng)
  const chests: readonly { x: number; y: number; body: string; lid: string; trim: string }[] = [
    { x: -13, y: -14, body: '#7E22CE', lid: '#A855F7', trim: '#FDE047' },
    { x: 0, y: -9, body: '#B91C1C', lid: '#EF4444', trim: '#FACC15' },
    { x: 13, y: -14, body: '#B45309', lid: '#FACC15', trim: '#FFFBEB' },
  ];
  for (const ch of chests) {
    ctx.fillStyle = ch.body;
    ctx.beginPath();
    ctx.roundRect(ch.x - 5.5, ch.y - 3.5, 11, 7.2, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.25, ART_PALETTE.outlineDark);

    ctx.fillStyle = ch.lid;
    ctx.beginPath();
    ctx.roundRect(ch.x - 6, ch.y - 6.8, 12, 4.1, [2.5, 2.5, 1, 1]);
    ctx.fill();
    strokeHandDrawn(ctx, 1.15, ART_PALETTE.outlineDark);

    ctx.fillStyle = ch.trim;
    ctx.fillRect(ch.x - 1.4, ch.y - 4.2, 2.8, 3.2);
    drawGlossHighlight(ctx, ch.x - 2, ch.y - 5.4, 2.1, 0.8, -0.2, 0.72);
  }

  // 2. Mái bạt sọc Đỏ – Kem bọc khít hoàn toàn mái Sculta (loại bỏ hoàn toàn lỗi mái 2 tầng)
  const apexX = 0;
  const apexY = -66;
  const leftX = -44;
  const leftY = -41;
  const midX = 0;
  const midY = -27;
  const rightX = 44;
  const rightY = -41;

  const stripes = 4;
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const x0 = leftX + (midX - leftX) * t0;
    const y0 = leftY + (midY - leftY) * t0;
    const x1 = leftX + (midX - leftX) * t1;
    const y1 = leftY + (midY - leftY) * t1;
    ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#FFF8EC';
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const x0 = midX + (rightX - midX) * t0;
    const y0 = midY + (rightY - midY) * t0;
    const x1 = midX + (rightX - midX) * t1;
    const y1 = midY + (rightY - midY) * t1;
    ctx.fillStyle = i % 2 === 0 ? '#FDE6C4' : '#B91C1C';
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.closePath();
    ctx.fill();
  }

  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(leftX, leftY);
  ctx.lineTo(midX, midY);
  ctx.lineTo(rightX, rightY);
  ctx.closePath();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  const drawScallops = (ax: number, ay: number, bx: number, by: number) => {
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) / 4;
      const sx = ax + (bx - ax) * t;
      const sy = ay + (by - ay) * t;
      ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#FACC15';
      ctx.beginPath();
      ctx.arc(sx, sy + 1.8, 5, 0, Math.PI);
      ctx.fill();
      strokeHandDrawn(ctx, 1.15, ART_PALETTE.outlineDark);
    }
  };
  drawScallops(leftX, leftY, midX, midY);
  drawScallops(midX, midY, rightX, rightY);

  if (isChristmas) {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(apexX, apexY - 2);
    ctx.lineTo(apexX - 18, apexY + 9);
    ctx.quadraticCurveTo(apexX, apexY + 14, apexX + 18, apexY + 9);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, '#93C5FD');
  }
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(apexX, apexY - 2.5, 4, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.35, ART_PALETTE.outlineDark);

  // 3. Hai đèn lồng vàng treo gọn dưới mép 2 góc mái bạt tỏa ánh sáng ấm
  const pulse = 0.78 + 0.22 * Math.sin(timeSec * 3.8);
  for (const [lx, ly] of [[-35, -35], [35, -35]]) {
    const glow = ctx.createRadialGradient(lx, ly + 4, 1, lx, ly + 4, 15);
    glow.addColorStop(0, `rgba(254, 240, 138, ${(0.62 * pulse).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly + 4, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 4, 4.1, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.25, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(lx - 1, ly + 3, 1.6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
