import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from '../artPalette';

// ============================================================================
// HÌNH KHỐI VẼ TAY NHÓM MÓN MẶN (MÌ/PHỞ, CƠM, NƯỚNG, DIMSUM, SUSHI, LẨU, HẢI SẢN)
// ============================================================================

export function drawNoodleSoup(ctx: CanvasRenderingContext2D, cx: number, cy: number, broth: string, noodle: string, meat: string): void {
  ctx.fillStyle = broth;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 34, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineMid);

  ctx.strokeStyle = noodle;
  ctx.lineWidth = 3.2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + i * 2.4);
    ctx.bezierCurveTo(cx - 8, cy - 6 + i * 2, cx + 6, cy + 6 + i * 2, cx + 18, cy - 1 + i * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 3; i++) {
    const lx = cx - 10 + i * 10;
    const ly = cy - 4 + (i % 2) * 2;
    ctx.fillStyle = meat;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 8.5, 5, -0.25 + i * 0.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  }
  drawGlossHighlight(ctx, cx + 12, cy + 5, 7, 2.2, -0.2, 0.72);
}

export function drawRicePlatter(ctx: CanvasRenderingContext2D, cx: number, cy: number, riceCol: string, meatCol: string, sauceCol: string): void {
  ctx.fillStyle = riceCol;
  ctx.beginPath();
  ctx.arc(cx - 10, cy + 2, 16, Math.PI, 0);
  ctx.ellipse(cx - 10, cy + 2, 16, 7.5, 0, 0, Math.PI);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = meatCol;
  ctx.beginPath();
  ctx.ellipse(cx + 12, cy + 1, 16, 9.5, 0.22, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.strokeStyle = sauceCol;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx + 4, cy - 2);
  ctx.lineTo(cx + 18, cy + 3);
  ctx.moveTo(cx + 7, cy - 5);
  ctx.lineTo(cx + 21, cy);
  ctx.stroke();
  drawGlossHighlight(ctx, cx + 11, cy - 3, 6, 2.2, 0.2, 0.78);
}

export function drawGrilledMeat(ctx: CanvasRenderingContext2D, cx: number, cy: number, meat: string, fat: string, charCol: string): void {
  ctx.fillStyle = charCol;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 28, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shadeHex(meat, -16);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 24, 11.5, -0.12, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = meat;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 3.5, 23.5, 10.5, -0.12, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 2;
  for (let x = -12; x <= 12; x += 6) {
    ctx.beginPath();
    ctx.moveTo(cx + x - 3, cy - 9);
    ctx.lineTo(cx + x + 4, cy + 2);
    ctx.stroke();
  }
  ctx.fillStyle = fat;
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 5, 4.5, 0, Math.PI * 2);
  ctx.fill();
  drawGlossHighlight(ctx, cx + 5, cy - 6, 7, 2.4, -0.25, 0.82);
}

export function drawDimsumDumplings(ctx: CanvasRenderingContext2D, cx: number, cy: number, wrapCol: string, fillCol: string): void {
  for (const s of [{ dx: -12, dy: -2 }, { dx: 12, dy: -2 }, { dx: 0, dy: 5 }, { dx: 0, dy: -9 }]) {
    ctx.fillStyle = wrapCol;
    ctx.beginPath();
    ctx.arc(cx + s.dx, cy + s.dy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.arc(cx + s.dx, cy + s.dy - 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, cx + s.dx - 3, cy + s.dy - 3, 3, 1.5, -0.4, 0.75);
  }
}

export function drawSushiSashimi(ctx: CanvasRenderingContext2D, cx: number, cy: number, fishCol: string, stripeCol: string): void {
  for (const offset of [-13, 2, 16]) {
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.roundRect(cx + offset - 8, cy - 4, 15, 11, 5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

    ctx.fillStyle = fishCol;
    ctx.beginPath();
    ctx.ellipse(cx + offset - 0.5, cy - 5, 10, 5.5, -0.22, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

    ctx.strokeStyle = stripeCol;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + offset - 5, cy - 7);
    ctx.lineTo(cx + offset + 2, cy - 2);
    ctx.moveTo(cx + offset - 1, cy - 8);
    ctx.lineTo(cx + offset + 5, cy - 3);
    ctx.stroke();
    drawGlossHighlight(ctx, cx + offset - 2, cy - 7, 4, 1.3, -0.3, 0.8);
  }
}

export function drawSkewersBbq(ctx: CanvasRenderingContext2D, cx: number, cy: number, meatCol: string, vegCol: string): void {
  for (let row = -1; row <= 1; row++) {
    const y = cy + row * 6;
    ctx.beginPath();
    ctx.moveTo(cx - 32, y + 4);
    ctx.lineTo(cx + 30, y - 6);
    strokeHandDrawn(ctx, 2.2, '#B45309');

    for (let k = -2; k <= 1; k++) {
      ctx.fillStyle = k % 2 === 0 ? meatCol : vegCol;
      ctx.beginPath();
      ctx.ellipse(cx + k * 10 + 4, y - k * 1.4, 6.2, 4.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    }
  }
  drawGlossHighlight(ctx, cx, cy - 4, 9, 2, -0.2, 0.65);
}

export function drawCurryStew(ctx: CanvasRenderingContext2D, cx: number, cy: number, brothA: string, brothB: string, chunkCol: string): void {
  ctx.fillStyle = brothA;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 34, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = brothB;
  ctx.beginPath();
  ctx.ellipse(cx + 9, cy, 22, 11.5, 0, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineMid);

  for (const [dx, dy] of [[-13, -1], [-3, 3], [10, -2], [17, 2]]) {
    ctx.fillStyle = chunkCol;
    ctx.beginPath();
    ctx.roundRect(cx + dx - 5, cy + dy - 4, 10, 8, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  }
  drawGlossHighlight(ctx, cx - 12, cy - 5, 7, 2.2, -0.3, 0.78);
}

export function drawWholePoultry(ctx: CanvasRenderingContext2D, cx: number, cy: number, skinCol: string, glazeCol: string): void {
  const grad = ctx.createRadialGradient(cx - 6, cy - 10, 4, cx, cy - 3, 28);
  grad.addColorStop(0, shadeHex(skinCol, 18));
  grad.addColorStop(1, glazeCol);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx - 2, cy - 4, 24, 14, -0.1, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2.3, ART_PALETTE.outlineDark);

  ctx.fillStyle = skinCol;
  ctx.beginPath();
  ctx.ellipse(cx + 12, cy + 1, 13, 8, 0.35, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.arc(cx + 24, cy + 5, 3.8, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx - 7, cy - 10, 9, 3.2, -0.25, 0.85);
}

export function drawBurgerOrPizza(ctx: CanvasRenderingContext2D, cx: number, cy: number, bunOrCrust: string, cheeseCol: string, fillingCol: string): void {
  ctx.fillStyle = shadeHex(bunOrCrust, -10);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.fillStyle = fillingCol;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 23, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  ctx.fillStyle = cheeseCol;
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy - 3);
  ctx.lineTo(cx, cy + 6);
  ctx.lineTo(cx + 19, cy - 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = bunOrCrust;
  ctx.beginPath();
  ctx.arc(cx, cy - 3, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, cx - 7, cy - 14, 6, 2.5, -0.4, 0.72);
}

export function drawSeafoodCurved(ctx: CanvasRenderingContext2D, cx: number, cy: number, shellCol: string, stripeCol: string, sauceCol: string): void {
  ctx.fillStyle = sauceCol;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 29, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 12;
  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 15, Math.PI * 0.2, Math.PI * 1.65);
  ctx.stroke();

  ctx.lineWidth = 8.5;
  ctx.strokeStyle = shellCol;
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 15, Math.PI * 0.2, Math.PI * 1.65);
  ctx.stroke();

  ctx.lineWidth = 2.2;
  ctx.strokeStyle = stripeCol;
  for (const ang of [0.6, 1.0, 1.4]) {
    const sx = cx + Math.cos(Math.PI * ang) * 11;
    const sy = cy - 2 + Math.sin(Math.PI * ang) * 11;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 5, sy + 3);
    ctx.stroke();
  }
  drawGlossHighlight(ctx, cx - 10, cy - 9, 5, 2, -0.5, 0.85);
}
