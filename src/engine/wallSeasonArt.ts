import { KITCHEN_DEPTH } from '../constants/balance';
import type { GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { gridToWorld, WALL_HEIGHT } from './isoMath';

// ============================================================================
// CHI TIẾT KIẾN TRÚC TƯỜNG 2.5D (LAM GỖ CHÂN TƯỜNG, TUYẾT ĐỌNG, VÒNG NGUYỆT QUẾ)
// ============================================================================

export function drawWallWainscotingPanels(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  primaryHex: string,
  accentHex: string
): void {
  const wainH = 29;
  const railH = 4;
  const panelFillL = shadeHex(accentHex, 14);
  const panelFillR = shadeHex(accentHex, 4);
  const railFill = shadeHex(primaryHex, 20);

  const apex = gridToWorld(0, 0);
  const leftEnd = gridToWorld(0, gridSize);
  const rightEnd = gridToWorld(gridSize, 0);

  ctx.save();
  ctx.fillStyle = panelFillL;
  ctx.beginPath();
  ctx.moveTo(apex.wx, apex.wy - wainH);
  ctx.lineTo(leftEnd.wx, leftEnd.wy - wainH);
  ctx.lineTo(leftEnd.wx, leftEnd.wy);
  ctx.lineTo(apex.wx, apex.wy);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = panelFillR;
  ctx.beginPath();
  ctx.moveTo(apex.wx, apex.wy - wainH);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - wainH);
  ctx.lineTo(rightEnd.wx, rightEnd.wy);
  ctx.lineTo(apex.wx, apex.wy);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(74, 46, 27, 0.24)';
  ctx.lineWidth = 1.1;
  for (let i = 0.5; i < gridSize; i += 0.5) {
    const lp = gridToWorld(0, i);
    ctx.beginPath();
    ctx.moveTo(lp.wx, lp.wy - wainH + 2);
    ctx.lineTo(lp.wx, lp.wy - 12);
    ctx.stroke();

    const rp = gridToWorld(i, 0);
    ctx.beginPath();
    ctx.moveTo(rp.wx, rp.wy - wainH + 2);
    ctx.lineTo(rp.wx, rp.wy - 12);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(54, 30, 14, 0.22)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - wainH + 2.5);
  ctx.lineTo(apex.wx, apex.wy - wainH + 2.5);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - wainH + 2.5);
  ctx.stroke();

  ctx.strokeStyle = railFill;
  ctx.lineWidth = railH;
  ctx.beginPath();
  ctx.moveTo(leftEnd.wx, leftEnd.wy - wainH);
  ctx.lineTo(apex.wx, apex.wy - wainH);
  ctx.lineTo(rightEnd.wx, rightEnd.wy - wainH);
  ctx.stroke();

  strokeHandDrawn(ctx, 1.35, ART_PALETTE.outlineDark);
  ctx.restore();
}

export function drawWinterWallSnowCaps(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  wallThick: number
): void {
  const H = WALL_HEIGHT;
  const wt = wallThick;
  ctx.save();

  const drawSnowRun = (isLeft: boolean) => {
    const rightSpan = gridSize + KITCHEN_DEPTH;
    const pStartIn = gridToWorld(0, 0);
    const pEndIn = isLeft ? gridToWorld(0, gridSize) : gridToWorld(rightSpan, 0);
    const pStartOut = isLeft ? gridToWorld(-wt, 0) : gridToWorld(0, -wt);
    const pEndOut = isLeft ? gridToWorld(-wt, gridSize) : gridToWorld(rightSpan, -wt);

    const g = ctx.createLinearGradient(pStartIn.wx, pStartIn.wy - H - 6, pEndIn.wx, pEndIn.wy - H + 4);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.65, '#F0F9FF');
    g.addColorStop(1, '#DBEAFE');
    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.moveTo(pStartOut.wx, pStartOut.wy - H - 2);
    ctx.lineTo(pEndOut.wx, pEndOut.wy - H - 2);
    ctx.lineTo(pEndIn.wx, pEndIn.wy - H - 1);

    const scallops = Math.max(8, (isLeft ? gridSize : rightSpan) * 2);
    for (let i = scallops - 1; i >= 0; i--) {
      const t = i / scallops;
      const sx = pStartIn.wx + (pEndIn.wx - pStartIn.wx) * t;
      const sy = pStartIn.wy + (pEndIn.wy - pStartIn.wy) * t - H;
      const dip = 3 + ((i * 7) % 4) * 1.4;
      ctx.quadraticCurveTo(sx + (isLeft ? -5 : 5), sy + dip, sx, sy + 1);
    }
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.25, '#93C5FD');
  };

  drawSnowRun(true);
  drawSnowRun(false);
  ctx.restore();
}

export function drawDoorwaySeasonalWreath(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  seasonId: SeasonId | null
): void {
  if (seasonId !== 'christmas' && seasonId !== 'tet') return;
  ctx.save();
  ctx.translate(wx, wy);

  if (seasonId === 'christmas') {
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

    ctx.fillStyle = '#8C4F27';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    for (const [bx, by] of [[-5.2, -2], [5.2, -2], [0, 5.2], [-3.5, 3.8], [3.5, 3.8]]) {
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.ellipse(-3.2, -7.2, 3.5, 2, -0.35, 0, Math.PI * 2);
    ctx.ellipse(3.2, -7.2, 3.5, 2, 0.35, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -6.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, -0.6, -7.2, 0.9, 0.6, 0, 0.8);
  } else {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-3.5, -8, 7, 15, 2.5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, '#FACC15');
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawStreetSeasonProp(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  seasonId: SeasonId
): void {
  ctx.save();
  ctx.translate(wx, wy);

  if (seasonId === 'christmas') {
    ctx.fillStyle = 'rgba(42, 30, 18, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350F';
    ctx.fillRect(-3.5, -7, 7, 9);
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
    for (const [y, r] of [[-12, 15], [-22, 12], [-31, 8.5]]) {
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(0, y - 11);
      ctx.lineTo(r, y + 4);
      ctx.lineTo(-r, y + 4);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
      ctx.fillStyle = '#F0F9FF';
      ctx.beginPath();
      ctx.moveTo(0, y - 10);
      ctx.lineTo(r * 0.55, y - 2);
      ctx.lineTo(-r * 0.55, y - 2);
      ctx.closePath();
      ctx.fill();
    }
    for (const [ox, oy, oc] of [[-6, -12, '#EF4444'], [5, -13, '#FACC15'], [-3, -23, '#38BDF8'], [4, -22, '#F472B6']] as const) {
      ctx.fillStyle = oc;
      ctx.beginPath();
      ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    const sg = ctx.createRadialGradient(0, -43, 1, 0, -43, 10);
    sg.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    sg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, -43, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -43, 3.8, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  } else if (seasonId === 'tet') {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-8, -10, 16, 11, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-5, -22, 8, 0, Math.PI * 2);
    ctx.arc(6, -21, 7.5, 0, Math.PI * 2);
    ctx.arc(0, -29, 9, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  } else if (seasonId === 'reunification') {
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -36);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(0, -36, 20, 13, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(10, -29.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonId === 'halloween') {
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.ellipse(0, -8, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-4, -9, 2, 0, Math.PI * 2);
    ctx.arc(4, -9, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonId === 'valentine') {
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.arc(-5, -12, 7, 0, Math.PI * 2);
    ctx.arc(5, -12, 7, 0, Math.PI * 2);
    ctx.arc(0, -18, 7.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  } else if (seasonId === 'mid_autumn') {
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -26);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -30, 8.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#DC2626');
  } else {
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.roundRect(-6, -16, 12, 16, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#FACC15');
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -24, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
