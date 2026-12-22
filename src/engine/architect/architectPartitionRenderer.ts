import type { ArchitectPaletteDef } from '../../data/architectPalettesAndPresets';
import type { ArchitectEdgeSide } from '../../types/architect';
import { ART_PALETTE, strokeHandDrawn } from '../artPalette';
import { gridToWorld } from '../isoMath';

// ============================================================================
// RENDER TƯỜNG THEO ĐOẠN (GẠCH THÔ, LAM GỖ NHẬT, KÍNH ĐEN, BÌNH PHONG, VÒM)
// & 4 KIỂU LAN CAN BỤC +1 (KÍNH, SẮT MỸ THUẬT, GỖ, BỒN HOA XANH) V3.1.5
// ============================================================================

export function drawCreativePartitionSegment(
  ctx: CanvasRenderingContext2D,
  kind: string,
  side: ArchitectEdgeSide,
  gx: number,
  gy: number,
  elevPx: number,
  palette: ArchitectPaletteDef,
  cutawayAlpha = 1
): boolean {
  const isCustom =
    kind === 'brick' || kind === 'wood_slat' || kind === 'shoji_screen' || kind === 'glass' ||
    kind === 'arch' || kind.startsWith('railing_');
  if (!isCustom) return false;

  const p1 = gridToWorld(gx, gy);
  const p2 = side === 'W' ? gridToWorld(gx, gy + 1) : gridToWorld(gx + 1, gy);
  const y1 = p1.wy - elevPx;
  const y2 = p2.wy - elevPx;

  ctx.save();
  if (cutawayAlpha < 0.99) ctx.globalAlpha = cutawayAlpha;

  if (kind.startsWith('railing_')) {
    drawRailingEdge(ctx, kind, p1.wx, y1, p2.wx, y2, palette);
    ctx.restore();
    return true;
  }

  const h = 72;
  const drawQuad = (fill: string, strokeCol: string = ART_PALETTE.outlineDark, lw = 1.4) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(p1.wx, y1 - h); ctx.lineTo(p2.wx, y2 - h);
    ctx.lineTo(p2.wx, y2); ctx.lineTo(p1.wx, y1);
    ctx.closePath();
    ctx.fill();
    if (lw > 0) strokeHandDrawn(ctx, lw, strokeCol);
  };

  if (kind === 'brick') {
    drawQuad(side === 'W' ? '#C77A57' : '#B36746');
    ctx.strokeStyle = 'rgba(255, 241, 224, 0.45)';
    ctx.lineWidth = 1;
    for (let row = 1; row <= 5; row++) {
      const f = row / 6;
      ctx.beginPath(); ctx.moveTo(p1.wx, y1 - h * f); ctx.lineTo(p2.wx, y2 - h * f); ctx.stroke();
      for (let s = 1; s < 3; s++) {
        const u = (s + (row % 2) * 0.45) / 3;
        if (u >= 0.95) continue;
        const bx = p1.wx + (p2.wx - p1.wx) * u;
        const by = y1 + (y2 - y1) * u;
        ctx.beginPath(); ctx.moveTo(bx, by - h * f); ctx.lineTo(bx, by - h * ((row - 1) / 6)); ctx.stroke();
      }
    }
    drawWallTopCap(ctx, p1.wx, y1 - h, p2.wx, y2 - h, '#E7D5C0');
  } else if (kind === 'wood_slat') {
    drawQuad('rgba(62, 37, 20, 0.22)', 'transparent', 0);
    const slats = 6;
    for (let i = 0; i < slats; i++) {
      const u0 = (i + 0.14) / slats;
      const u1 = (i + 0.72) / slats;
      const sx0 = p1.wx + (p2.wx - p1.wx) * u0; const sy0 = y1 + (y2 - y1) * u0;
      const sx1 = p1.wx + (p2.wx - p1.wx) * u1; const sy1 = y1 + (y2 - y1) * u1;
      ctx.fillStyle = side === 'W' ? '#B97A45' : '#9E6234';
      ctx.beginPath();
      ctx.moveTo(sx0, sy0 - h); ctx.lineTo(sx1, sy1 - h);
      ctx.lineTo(sx1, sy1); ctx.lineTo(sx0, sy0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5C3418'; ctx.lineWidth = 0.9; ctx.stroke();
    }
    drawWallTopCap(ctx, p1.wx, y1 - h, p2.wx, y2 - h, palette.frameColor);
  } else if (kind === 'shoji_screen') {
    drawQuad('rgba(255, 250, 236, 0.86)', palette.frameColor, 2.0);
    ctx.strokeStyle = palette.frameColor;
    ctx.lineWidth = 1.1;
    for (let r = 1; r <= 4; r++) {
      const ry = (h * r) / 5;
      ctx.beginPath(); ctx.moveTo(p1.wx, y1 - ry); ctx.lineTo(p2.wx, y2 - ry); ctx.stroke();
    }
    for (let c = 1; c <= 2; c++) {
      const u = c / 3;
      const cx = p1.wx + (p2.wx - p1.wx) * u; const cy = y1 + (y2 - y1) * u;
      ctx.beginPath(); ctx.moveTo(cx, cy - h); ctx.lineTo(cx, cy); ctx.stroke();
    }
  } else if (kind === 'glass') {
    drawQuad('rgba(186, 230, 253, 0.28)', palette.frameColor, 2.5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 2.0;
    const mx = (p1.wx + p2.wx) * 0.5; const my = (y1 + y2) * 0.5;
    ctx.beginPath(); ctx.moveTo(mx - 8, my - h * 0.78); ctx.lineTo(mx + 6, my - h * 0.42); ctx.stroke();
    ctx.strokeStyle = palette.frameColor; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(mx, my - h); ctx.lineTo(mx, my); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p1.wx, y1 - h * 0.25); ctx.lineTo(p2.wx, y2 - h * 0.25); ctx.stroke();
  } else if (kind === 'arch') {
    const mx = (p1.wx + p2.wx) * 0.5; const my = (y1 + y2) * 0.5;
    ctx.fillStyle = side === 'W' ? palette.wallFace : palette.wallShade;
    ctx.beginPath();
    ctx.moveTo(p1.wx, y1);
    ctx.lineTo(p1.wx, y1 - h);
    ctx.lineTo(p2.wx, y2 - h);
    ctx.lineTo(p2.wx, y2);
    ctx.lineTo(p1.wx + (p2.wx - p1.wx) * 0.84, y1 + (y2 - y1) * 0.84);
    ctx.lineTo(p1.wx + (p2.wx - p1.wx) * 0.84, y1 + (y2 - y1) * 0.84 - h * 0.56);
    ctx.quadraticCurveTo(mx, my - h * 0.94, p1.wx + (p2.wx - p1.wx) * 0.16, y1 + (y2 - y1) * 0.16 - h * 0.56);
    ctx.lineTo(p1.wx + (p2.wx - p1.wx) * 0.16, y1 + (y2 - y1) * 0.16);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, palette.frameColor);
    drawWallTopCap(ctx, p1.wx, y1 - h, p2.wx, y2 - h, palette.wallCap);
  }
  ctx.restore();
  return true;
}

function drawWallTopCap(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = 'rgba(74, 46, 27, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
}

function drawRailingEdge(
  ctx: CanvasRenderingContext2D, kind: string, x1: number, y1: number, x2: number, y2: number, palette: ArchitectPaletteDef
): void {
  const h = kind === 'railing_planter' ? 18 : 22;
  if (kind === 'railing_glass') {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.beginPath(); ctx.moveTo(x1, y1 - h); ctx.lineTo(x2, y2 - h); ctx.lineTo(x2, y2); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = palette.trimColor; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x1, y1 - h); ctx.lineTo(x2, y2 - h); ctx.stroke();
    ctx.strokeStyle = palette.frameColor; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x1, y1 - h - 2); ctx.lineTo(x1, y1); ctx.moveTo(x2, y2 - h - 2); ctx.lineTo(x2, y2); ctx.stroke();
  } else if (kind === 'railing_iron') {
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x1, y1 - h); ctx.lineTo(x2, y2 - h); ctx.moveTo(x1, y1 - 4); ctx.lineTo(x2, y2 - 4); ctx.stroke();
    ctx.lineWidth = 1.4;
    for (let i = 0; i <= 4; i++) {
      const u = i / 4; const bx = x1 + (x2 - x1) * u; const by = y1 + (y2 - y1) * u;
      ctx.beginPath(); ctx.moveTo(bx, by - h); ctx.lineTo(bx, by); ctx.stroke();
    }
    const mx = (x1 + x2) * 0.5; const my = (y1 + y2) * 0.5 - h * 0.52;
    ctx.beginPath(); ctx.arc(mx, my, 4.2, 0, Math.PI * 2); ctx.stroke();
  } else if (kind === 'railing_wood') {
    ctx.strokeStyle = palette.railingColor; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(x1, y1 - h); ctx.lineTo(x2, y2 - h); ctx.stroke();
    ctx.lineWidth = 2.0;
    for (let i = 0; i <= 3; i++) {
      const u = i / 3; const bx = x1 + (x2 - x1) * u; const by = y1 + (y2 - y1) * u;
      ctx.beginPath(); ctx.moveTo(bx, by - h); ctx.lineTo(bx, by); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#B47B4D';
    ctx.beginPath(); ctx.moveTo(x1, y1 - 12); ctx.lineTo(x2, y2 - 12); ctx.lineTo(x2, y2); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
    for (let i = 0; i < 4; i++) {
      const u = (i + 0.5) / 4; const fx = x1 + (x2 - x1) * u; const fy = y1 + (y2 - y1) * u - 14;
      ctx.fillStyle = i % 2 === 0 ? '#4D9E38' : '#65B848';
      ctx.beginPath(); ctx.arc(fx, fy, 6.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#FB7185' : '#FDE047';
      ctx.beginPath(); ctx.arc(fx + (i % 2 ? 2 : -2), fy - 2, 2.0, 0, Math.PI * 2); ctx.fill();
    }
  }
}
