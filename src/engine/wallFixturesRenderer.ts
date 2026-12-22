import type { FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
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
  const midPos = isLeftWall ? gridToWorld(gx, gy + span * 0.5) : gridToWorld(gx + span * 0.5, gy);
  if (drawV3Sprite(ctx, isLeftWall ? 'arch_window_l' : 'arch_window_r', midPos.wx, midPos.wy)) {
    return;
  }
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
  glassGrad.addColorStop(0, '#7DD3FC');
  glassGrad.addColorStop(0.45, '#E0F2FE');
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

  // Vệt phản chiếu kính trong sáng nhiều lớp
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(g1x + (g2x - g1x) * 0.18, g1Top + 13);
  ctx.lineTo(g1x + (g2x - g1x) * 0.4, g1Top + 3);
  ctx.moveTo(g1x + (g2x - g1x) * 0.58, g2Bot - 4);
  ctx.lineTo(g1x + (g2x - g1x) * 0.82, g2Bot - 15);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(g1x + (g2x - g1x) * 0.28, g1Top + 17);
  ctx.lineTo(g1x + (g2x - g1x) * 0.46, g1Top + 8);
  ctx.stroke();

  // Rèm vải mềm 2 bên góc trên trong ô cửa sổ tạo không khí tiệm ăn ấm cúng
  ctx.fillStyle = 'rgba(254, 215, 170, 0.85)';
  ctx.beginPath();
  ctx.moveTo(g1x, g1Top);
  ctx.lineTo(g1x + (g2x - g1x) * 0.28, g1Top + (g2Top - g1Top) * 0.28);
  ctx.quadraticCurveTo(g1x + (g2x - g1x) * 0.12, (g1Top + g1Bot) * 0.46, g1x, g1Top + 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(g2x, g2Top);
  ctx.lineTo(g2x - (g2x - g1x) * 0.28, g2Top - (g2Top - g1Top) * 0.28);
  ctx.quadraticCurveTo(g2x - (g2x - g1x) * 0.12, (g2Top + g2Bot) * 0.46, g2x, g2Top + 16);
  ctx.closePath();
  ctx.fill();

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

  const boardGrad = ctx.createLinearGradient(0, -14, 0, 12);
  boardGrad.addColorStop(0, '#924C24');
  boardGrad.addColorStop(0.55, '#7C3F1D');
  boardGrad.addColorStop(1, '#5E2E14');
  ctx.fillStyle = boardGrad;
  ctx.beginPath();
  ctx.roundRect(-halfW, -14, halfW * 2, 26, 7);
  ctx.fill();
  strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-(halfW - 4), -11, (halfW - 4) * 2, 20, 5);
  ctx.stroke();

  // 4 đinh tán đồng 4 góc bảng gỗ tăng độ nổi khối thủ công
  ctx.fillStyle = '#FDE047';
  for (const [rx, ry] of [
    [-(halfW - 7.5), -7.5],
    [halfW - 7.5, -7.5],
    [-(halfW - 7.5), 5.5],
    [halfW - 7.5, 5.5],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  drawGlossHighlight(ctx, -halfW + 14, -9, 10, 1.9, 0, 0.32);

  // Hai đèn rọi đồng mini trên đỉnh bảng hiệu hắt luồng sáng ấm xuống chữ tên quán
  for (const lx of [-ropeX, ropeX]) {
    const cone = ctx.createRadialGradient(lx, -14, 1, lx, -2, 26);
    cone.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
    cone.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.ellipse(lx, -2, 24, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(lx, -15, 3.2, Math.PI, 0);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  }

  ctx.fillStyle = '#FEF3C7';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 2);
  ctx.restore();
}

export function drawDoorPillar(ctx: CanvasRenderingContext2D, wx: number, wy: number): void {
  if (drawV3Sprite(ctx, 'arch_door_pillar', wx, wy + 2)) return;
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
  if (drawV3Sprite(ctx, 'arch_street_lamp', wx, wy + 2)) return;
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

  // Quầng sáng vàng ấm đa lớp quanh bóng đèn đường & ánh phản chiếu dịu trên vỉa hè
  const poolGrad = ctx.createRadialGradient(wx, wy + 2, 2, wx, wy + 2, 26);
  poolGrad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
  poolGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(wx, wy + 2, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const haloGrad = ctx.createRadialGradient(wx, wy - 48, 3, wx, wy - 48, 22);
  haloGrad.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
  haloGrad.addColorStop(0.55, 'rgba(253, 224, 71, 0.18)');
  haloGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(wx, wy - 48, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.arc(wx, wy - 48, 6.8, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, wx - 2, wy - 50, 2.3, 1.4, -0.35, 0.9);
  ctx.restore();
}
