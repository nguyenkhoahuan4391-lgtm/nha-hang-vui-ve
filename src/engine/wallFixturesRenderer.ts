import type { FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { gridToWorld } from './isoMath';

// ============================================================================
// CỬA SỔ 3D CÓ HỐC SÂU & BỆ CỬA, BẢNG HIỆU NỔI KHỐI & ĐÈN ĐƯỜNG CHÂN ĐẾ TRÒN
// ============================================================================

export function drawRecessedWindow3D(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  isLeftWall: boolean,
  wallItem: FurnitureCatalogItem,
  span: number
): void {
  const p1 = gridToWorld(gx, gy);
  const p2 = isLeftWall ? gridToWorld(gx, gy + span) : gridToWorld(gx + span, gy);
  const botOff = 27;
  const topOff = 65;
  const revX = isLeftWall ? -5 : 5;
  const revY = -2.5;

  ctx.save();
  // Hốc tường sâu (recessed reveal)
  ctx.fillStyle = shadeHex(wallItem.secondaryColor, -22);
  ctx.beginPath();
  ctx.moveTo(p1.wx, p1.wy - topOff);
  ctx.lineTo(p2.wx, p2.wy - topOff);
  ctx.lineTo(p2.wx, p2.wy - botOff);
  ctx.lineTo(p1.wx, p1.wy - botOff);
  ctx.closePath();
  ctx.fill();

  const g1x = p1.wx + revX * 0.6;
  const g2x = p2.wx + revX * 0.6;
  const g1Top = p1.wy - topOff - revY;
  const g2Top = p2.wy - topOff - revY;
  const g1Bot = p1.wy - botOff + revY * 0.4;
  const g2Bot = p2.wy - botOff + revY * 0.4;

  const glassGrad = ctx.createLinearGradient(g1x, g1Top, g2x, g2Bot);
  glassGrad.addColorStop(0, '#BAE6FD');
  glassGrad.addColorStop(0.55, '#E0F2FE');
  glassGrad.addColorStop(1, '#FEF9C3');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.moveTo(g1x, g1Top);
  ctx.lineTo(g2x, g2Top);
  ctx.lineTo(g2x, g2Bot);
  ctx.lineTo(g1x, g1Bot);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineMid);

  // Vệt phản chiếu chéo trên kính
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(g1x + (g2x - g1x) * 0.22, g1Top + 10);
  ctx.lineTo(g1x + (g2x - g1x) * 0.38, g1Top + 3);
  ctx.moveTo(g1x + (g2x - g1x) * 0.62, g2Bot - 5);
  ctx.lineTo(g1x + (g2x - g1x) * 0.78, g2Bot - 13);
  ctx.stroke();

  // Đố cửa chữ thập gỗ
  const midX = (g1x + g2x) * 0.5;
  ctx.beginPath();
  ctx.moveTo(midX, (g1Top + g2Top) * 0.5);
  ctx.lineTo(midX, (g1Bot + g2Bot) * 0.5);
  ctx.moveTo(g1x, (g1Top + g1Bot) * 0.5);
  ctx.lineTo(g2x, (g2Top + g2Bot) * 0.5);
  strokeHandDrawn(ctx, 1.8, wallItem.accentColor);

  // Khung gỗ nổi bao ngoài
  ctx.beginPath();
  ctx.moveTo(p1.wx, p1.wy - topOff);
  ctx.lineTo(p2.wx, p2.wy - topOff);
  ctx.lineTo(p2.wx, p2.wy - botOff);
  ctx.lineTo(p1.wx, p1.wy - botOff);
  ctx.closePath();
  strokeHandDrawn(ctx, 3.4, wallItem.accentColor);
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  // Bệ cửa sổ nhô nhẹ (Windowsill 3D) + bóng đổ mềm
  const sillOutX = isLeftWall ? 4 : -4;
  ctx.fillStyle = 'rgba(58, 33, 16, 0.24)';
  ctx.beginPath();
  ctx.moveTo(p1.wx, p1.wy - botOff + 3);
  ctx.lineTo(p2.wx, p2.wy - botOff + 3);
  ctx.lineTo(p2.wx, p2.wy - botOff + 7);
  ctx.lineTo(p1.wx, p1.wy - botOff + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = shadeHex(wallItem.accentColor, 20);
  ctx.beginPath();
  ctx.moveTo(p1.wx - sillOutX * 0.2, p1.wy - botOff);
  ctx.lineTo(p2.wx - sillOutX * 0.2, p2.wy - botOff);
  ctx.lineTo(p2.wx + sillOutX, p2.wy - botOff + 2.2);
  ctx.lineTo(p1.wx + sillOutX, p1.wy - botOff + 2.2);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  ctx.restore();
}

export function drawExtrudedSignboard3D(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  rawTitle: string
): void {
  const clean = rawTitle.trim().toUpperCase().slice(0, 20) || 'VUI VẺ QUÁN';
  const label = `${clean} ★`;

  ctx.save();
  ctx.translate(wx, wy);
  ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.font = '800 8.5px "Segoe UI", sans-serif';
  const halfW = Math.max(44, Math.ceil(ctx.measureText(label).width * 0.5) + 12);
  const ropeX = Math.max(24, halfW - 16);

  ctx.fillStyle = 'rgba(48, 25, 10, 0.30)';
  ctx.beginPath();
  ctx.roundRect(-halfW + 2, -10, halfW * 2, 27, 7);
  ctx.fill();

  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-ropeX, -22);
  ctx.lineTo(-ropeX, -13);
  ctx.moveTo(ropeX, -22);
  ctx.lineTo(ropeX, -13);
  ctx.stroke();

  ctx.fillStyle = '#4A220D';
  ctx.beginPath();
  ctx.roundRect(-halfW + 2.5, -16.5, halfW * 2, 26, 7);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#7C3F1D';
  ctx.beginPath();
  ctx.roundRect(-halfW, -14, halfW * 2, 26, 7);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(-(halfW - 4), -11, (halfW - 4) * 2, 20, 5);
  ctx.stroke();

  drawGlossHighlight(ctx, -halfW + 14, -9, 9, 1.8, 0, 0.25);

  ctx.fillStyle = '#FEF3C7';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 2);
  ctx.restore();
}

export function drawDoorPillar(ctx: CanvasRenderingContext2D, wx: number, wy: number): void {
  ctx.fillStyle = ART_PALETTE.shadowAmbient;
  ctx.beginPath();
  ctx.ellipse(wx, wy + 2, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8C4F27';
  ctx.beginPath();
  ctx.roundRect(wx - 5, wy - 27, 10, 27, 3);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(wx, wy - 32, 6.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, wx - 2, wy - 34, 2.2, 1.4, -0.4, 0.85);
}

export function drawSidewalkLampWithPedestal(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(45, 33, 22, 0.34)';
  ctx.beginPath();
  ctx.ellipse(wx + 2, wy + 2.5, 13, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(wx, wy + 1, 9.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.ellipse(wx, wy - 2.2, 6.2, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.roundRect(wx - 2.2, wy - 44, 4.4, 42, 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
  ctx.beginPath();
  ctx.arc(wx, wy - 48, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(wx, wy - 48, 6.8, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, wx - 2, wy - 50, 2.2, 1.3, -0.35, 0.85);
  ctx.restore();
}
