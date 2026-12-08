import type { FloorHazard } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';
import { tileCenterToWorld } from './isoMath';

// ============================================================================
// VẼ TAY RÁC & GIÁN BÒ TRÊN SÀN NHÀ HÀNG (CHUẨN PHONG CÁCH ZING ME 2009 HD)
// ============================================================================

export function renderFloorHazard(
  ctx: CanvasRenderingContext2D,
  hazard: FloorHazard,
  timeSec: number
): void {
  const pos = tileCenterToWorld(hazard.gx, hazard.gy);

  ctx.save();
  if (hazard.kind === 'trash') {
    drawTrashPile(ctx, pos.wx, pos.wy, timeSec + hazard.seed);
  } else {
    drawScurryingRoach(ctx, pos.wx, pos.wy, timeSec + hazard.seed);
  }
  ctx.restore();
}

function drawTrashPile(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  phase: number
): void {
  // Bóng nền dưới cụm rác
  ctx.fillStyle = ART_PALETTE.shadowAmbient;
  ctx.beginPath();
  ctx.ellipse(wx, wy + 3, 15, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Giấy gói vo tròn màu kem nhàu
  ctx.fillStyle = '#F5ECE0';
  ctx.beginPath();
  ctx.moveTo(wx - 11, wy + 1);
  ctx.lineTo(wx - 8, wy - 7);
  ctx.lineTo(wx - 1, wy - 9);
  ctx.lineTo(wx + 5, wy - 4);
  ctx.lineTo(wx + 2, wy + 3);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Vỏ chuối vàng cong bên cạnh
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(wx + 2, wy - 3);
  ctx.quadraticCurveTo(wx + 12, wy - 8, wx + 13, wy + 3);
  ctx.quadraticCurveTo(wx + 6, wy + 1, wx + 1, wy + 4);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  // Hạt bụi bay lơ lửng
  const floatY = Math.sin(phase * 3.2) * 2.5;
  ctx.fillStyle = 'rgba(120, 113, 108, 0.55)';
  ctx.beginPath();
  ctx.arc(wx - 4, wy - 13 + floatY, 2, 0, Math.PI * 2);
  ctx.arc(wx + 7, wy - 11 - floatY, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawScurryingRoach(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  phase: number
): void {
  // Chuyển động bò lắc lư tròn nhỏ trên viên gạch
  const dx = Math.cos(phase * 3.6) * 5.5;
  const dy = Math.sin(phase * 3.6) * 2.8;
  const angle = Math.atan2(Math.cos(phase * 3.6) * 2.8, -Math.sin(phase * 3.6) * 5.5);

  ctx.translate(wx + dx, wy + dy);
  ctx.rotate(angle * 0.35);

  ctx.fillStyle = ART_PALETTE.shadowAmbient;
  ctx.beginPath();
  ctx.ellipse(0, 2, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 6 chân nhỏ ngoe nguẩy
  const wiggle = Math.sin(phase * 18) * 2;
  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 1.4;
  for (const lx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(lx, -3);
    ctx.lineTo(lx + wiggle, -8);
    ctx.moveTo(lx, 3);
    ctx.lineTo(lx - wiggle, 8);
    ctx.stroke();
  }

  // Thân gián nâu cánh gián bóng
  ctx.fillStyle = '#7C2D12';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
  drawGlossHighlight(ctx, -2, -1.5, 3.5, 1.3, -0.2, 0.65);

  // Râu dài phía trước
  ctx.beginPath();
  ctx.moveTo(8, -1);
  ctx.quadraticCurveTo(14, -6, 16, -4 + wiggle * 0.5);
  ctx.moveTo(8, 1);
  ctx.quadraticCurveTo(14, 6, 16, 4 - wiggle * 0.5);
  ctx.stroke();
}

export function findHazardAtTile(
  hazards: readonly FloorHazard[],
  gx: number,
  gy: number
): FloorHazard | null {
  return hazards.find((h) => h.gx === gx && h.gy === gy) ?? null;
}
