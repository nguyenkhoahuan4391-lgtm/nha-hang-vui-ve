import type { Direction, FurnitureCatalogItem, FurnitureVisualVariant } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { drawIsoBox, FURN_ANCHOR_X, FURN_ANCHOR_Y } from './furnitureCoreShapes';
import { HALF_H, HALF_W } from './isoMath';

// ============================================================================
// BỘ VẼ CANVAS 2D THUẦN CHO 6 PHẦN THƯỞNG BẠCH KIM DANH VỌNG (V2.2.6)
// Đồng bộ 100% phong cách Isometric 2:1 viền nâu ấm #4A2E1B — không dùng Blender
// ============================================================================

const PLATINUM_VARIANTS: ReadonlySet<FurnitureVisualVariant> = new Set<FurnitureVisualVariant>([
  'plat_fame_star_pedestal',
  'plat_fame_sakura_arch',
  'plat_fame_jade_fountain',
  'plat_fame_imperial_table',
  'plat_fame_crystal_vitrine',
  'plat_fame_phoenix_hearth',
]);

export function isPlatinumCanvas2DVariant(variant: FurnitureVisualVariant): boolean {
  return PLATINUM_VARIANTS.has(variant);
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rOuter: number,
  rInner: number,
  fill: string
): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
}

export function drawPlatinumFameFurniture(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction,
  spanX: number,
  spanY: number
): boolean {
  switch (item.visualVariant) {
    case 'plat_fame_star_pedestal':
      drawStarPedestal(ctx, cx, cy, item);
      return true;
    case 'plat_fame_sakura_arch':
      drawSakuraMoonArch(ctx, cx, cy, item);
      return true;
    case 'plat_fame_jade_fountain':
      drawJadeFountain(ctx, cx, cy, item);
      return true;
    case 'plat_fame_imperial_table':
      drawImperialPlatinumTable(ctx, item, spanX, spanY);
      return true;
    case 'plat_fame_crystal_vitrine':
      drawCrystalWingsVitrine(ctx, cx, cy, item, rot);
      return true;
    case 'plat_fame_phoenix_hearth':
      drawPhoenixPlatinumHearth(ctx, cx, cy, item, rot);
      return true;
    default:
      return false;
  }
}

function drawStarPedestal(ctx: CanvasRenderingContext2D, cx: number, cy: number, item: FurnitureCatalogItem): void {
  drawIsoBox(ctx, cx, cy, 24, 12, 8, '#F8FAFC', '#E2E8F0', '#CBD5E1');
  drawIsoBox(ctx, cx, cy - 8, 14, 7, 26, '#FFFFFF', '#E2E8F0', '#94A3B8');
  drawIsoBox(ctx, cx, cy - 34, 18, 9, 5, '#E0F2FE', '#BAE6FD', '#7DD3FC');

  // Vòng quỹ đạo bạc chéo
  ctx.save();
  ctx.strokeStyle = item.accentColor;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 55, 17, 7.5, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy - 55, 17, 7.5, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  drawFourPointStar(ctx, cx, cy - 55, 13, 4.5, '#FFFFFF');
  drawFourPointStar(ctx, cx, cy - 55, 7, 2.5, '#7DD3FC');
  drawGlossHighlight(ctx, cx - 3, cy - 59, 3, 1.5, -0.3, 0.85);
}

function drawSakuraMoonArch(ctx: CanvasRenderingContext2D, cx: number, cy: number, item: FurnitureCatalogItem): void {
  drawIsoBox(ctx, cx - 18, cy + 1, 7, 3.8, 44, '#FFF1F2', '#FBCFE8', '#F472B6');
  drawIsoBox(ctx, cx + 18, cy + 1, 7, 3.8, 44, '#FFF1F2', '#FBCFE8', '#F472B6');

  // Vòm trăng bạch kim & ánh vàng champagne
  ctx.strokeStyle = ART_PALETTE.outlineDark;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.arc(cx, cy - 42, 20, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#FCE7F3';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(cx, cy - 42, 20, Math.PI, 0);
  ctx.stroke();

  // Trăng lưỡi liềm vàng treo chính giữa vòm
  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.arc(cx, cy - 50, 7.5, 0.35, Math.PI * 1.65);
  ctx.arc(cx + 3, cy - 50, 5.8, Math.PI * 1.55, 0.45, true);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);

  // Cụm hoa anh đào hồng phấn tinh tế
  for (const [ox, oy, r] of [[-17, -48, 7], [17, -48, 7], [-9, -60, 6.2], [9, -60, 6.2], [0, -64, 6.8]] as const) {
    ctx.fillStyle = '#FBCFE8';
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawJadeFountain(ctx: CanvasRenderingContext2D, cx: number, cy: number, item: FurnitureCatalogItem): void {
  // Bể bát giác cẩm thạch bạch kim + mặt nước ngọc bích
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 5, 28, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 22, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.2, '#047857');

  // Trụ ngọc 2 tầng & dòng nước trắng ngọc trai
  drawIsoBox(ctx, cx, cy - 8, 8, 4.2, 22, '#F8FAFC', '#D1FAE5', '#10B981');
  ctx.fillStyle = '#ECFDF5';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 31, 15, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  drawIsoBox(ctx, cx, cy - 31, 5.5, 2.8, 16, '#FFFFFF', '#A7F3D0', item.secondaryColor);
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(cx, cy - 51, 5.5, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  ctx.strokeStyle = 'rgba(240, 253, 250, 0.88)';
  ctx.lineWidth = 2.0;
  for (const s of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 3, cy - 49);
    ctx.quadraticCurveTo(cx + s * 14, cy - 36, cx + s * 13, cy - 11);
    ctx.stroke();
  }
}

function drawImperialPlatinumTable(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  spanX: number,
  spanY: number
): void {
  const ox = FURN_ANCHOR_X;
  const oy = FURN_ANCHOR_Y;
  const pTop = { x: ox, y: oy };
  const pRight = { x: ox + spanX * HALF_W, y: oy + spanX * HALF_H };
  const pBottom = { x: ox + (spanX - spanY) * HALF_W, y: oy + (spanX + spanY) * HALF_H };
  const pLeft = { x: ox - spanY * HALF_W, y: oy + spanY * HALF_H };
  const cx = (pTop.x + pBottom.x) * 0.5;
  const cy = (pTop.y + pBottom.y) * 0.5;
  const tableH = 25;

  // Hai trụ chân hoàng kim chạm chỉ bạch kim
  const dx = (pRight.x - pTop.x) * 0.25;
  const dy = (pRight.y - pTop.y) * 0.25;
  drawIsoBox(ctx, cx - dx, cy - dy + 2, 11, 5.5, tableH - 4, '#FDE68A', '#D97706', '#92400E');
  drawIsoBox(ctx, cx + dx, cy + dy + 2, 11, 5.5, tableH - 4, '#FDE68A', '#D97706', '#92400E');

  // Mặt bàn cẩm thạch kem + viền vàng ròng 2 lớp
  const inset = 0.08;
  const lerpPt = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const t0 = lerpPt(pTop, { x: cx, y: cy }, inset);
  const t1 = lerpPt(pRight, { x: cx, y: cy }, inset);
  const t2 = lerpPt(pBottom, { x: cx, y: cy }, inset);
  const t3 = lerpPt(pLeft, { x: cx, y: cy }, inset);

  // Yếm bàn vàng ánh kim
  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.moveTo(t3.x, t3.y - tableH);
  ctx.lineTo(t2.x, t2.y - tableH);
  ctx.lineTo(t1.x, t1.y - tableH);
  ctx.lineTo(t1.x, t1.y - tableH + 7);
  ctx.lineTo(t2.x, t2.y - tableH + 7);
  ctx.lineTo(t3.x, t3.y - tableH + 7);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

  // Mặt bàn phủ khăn lụa bạch kim
  ctx.fillStyle = item.primaryColor;
  ctx.beginPath();
  ctx.moveTo(t0.x, t0.y - tableH);
  ctx.lineTo(t1.x, t1.y - tableH);
  ctx.lineTo(t2.x, t2.y - tableH);
  ctx.lineTo(t3.x, t3.y - tableH);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, ART_PALETTE.outlineDark);

  // Dải lụa vàng chạy dọc giữa bàn
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - dx * 1.1, cy - dy * 1.1 - tableH);
  ctx.lineTo(cx + dx * 1.1, cy + dy * 1.1 - tableH);
  ctx.stroke();
  drawFourPointStar(ctx, cx, cy - tableH, 6.2, 2.4, '#FDE047');
}

function drawCrystalWingsVitrine(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  drawIsoBox(ctx, cx, cy, 34, 17, 22, '#F8FAFC', '#BAE6FD', '#0369A1');
  drawIsoBox(ctx, cx, cy - 22, 36, 18, 4, '#FFFFFF', '#E0F2FE', '#38BDF8');

  // Lồng kính pha lê trong suốt
  ctx.save();
  ctx.globalAlpha = 0.52;
  drawIsoBox(ctx, cx, cy - 26, 30, 15, 17, '#FFFFFF', '#E0F2FE', '#7DD3FC');
  ctx.restore();

  // Khung viền pha lê & biểu tượng cánh băng nhỏ trên mặt trước
  const frontSign = rot === 0 || rot === 3 ? 1 : -1;
  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.moveTo(cx + frontSign * 14, cy - 11);
  ctx.lineTo(cx + frontSign * 22, cy - 16);
  ctx.lineTo(cx + frontSign * 18, cy - 7);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  drawFourPointStar(ctx, cx, cy - 45, 7, 2.5, '#E0F2FE');
  drawGlossHighlight(ctx, cx - 10, cy - 35, 9, 2.2, -0.42, 0.7);
}

function drawPhoenixPlatinumHearth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  drawIsoBox(ctx, cx, cy, 33, 16.5, 25, '#991B1B', item.primaryColor, item.secondaryColor);
  drawIsoBox(ctx, cx, cy - 25, 35, 17.5, 4.5, '#F8FAFC', '#E2E8F0', '#94A3B8');

  // Vòng hỏa lò hổ phách chính giữa mặt bếp
  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 28.5, 15, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 28.5, 10, 5.0, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tấm chắn cánh phượng hoàng bạch kim phía sau mặt bếp
  const backSign = rot === 0 || rot === 1 ? -1 : 1;
  ctx.fillStyle = shadeHex(item.accentColor, 18);
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 33);
  ctx.quadraticCurveTo(cx + backSign * 2, cy - 52, cx + 12, cy - 33);
  ctx.lineTo(cx, cy - 39);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  drawFourPointStar(ctx, cx, cy - 44, 6.2, 2.2, '#FEF08A');
}
