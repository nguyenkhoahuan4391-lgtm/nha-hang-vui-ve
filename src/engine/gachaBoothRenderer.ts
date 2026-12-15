import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';
import { getScultaFurnitureSprite, SCULTA_SPRITE_LOGICAL_SIZE } from './furnitureScultaRenderer';
import { gridToWorld } from './isoMath';

// ============================================================================
// GIAN HÀNG QUAY HÒM CS2 KHU ĐẤT BÊN TRÁI (SCULTA-3D) & 14 ĐỒ TRANG TRÍ 7 MÙA
// ============================================================================

const GACHA_BOOTH_CATALOG: FurnitureCatalogItem = {
  id: '__gacha_booth_outdoor__',
  name: 'Gian Hàng Quay Hòm Kho Báu',
  category: 'decor',
  theme: 'festive',
  priceCoins: 0,
  unlockLevel: 1,
  luxury: 0,
  width: 1,
  depth: 1,
  visualVariant: 'gacha_booth',
  primaryColor: '#9333EA',
  secondaryColor: '#92400E',
  accentColor: '#FACC15',
  description: 'Khu quay hòm kho báu CS:GO / CS2.',
};

export function getGachaBoothWorldAnchor(gridSize: GridSize): { wx: number; wy: number } {
  // Nằm gọn ở khu đất bên trái góc mặt tiền quán (gx = -2.2, gy = gridSize - 0.1), ngoài 2 ô vỉa hè người chơi
  return gridToWorld(-2.2, gridSize - 0.1);
}

export function isWorldPointOnGachaBooth(wx: number, wy: number, gridSize: GridSize): boolean {
  const anchor = getGachaBoothWorldAnchor(gridSize);
  const dx = wx - anchor.wx;
  const dy = wy - (anchor.wy - 46);
  return Math.abs(dx) <= 68 && Math.abs(dy) <= 74;
}

export function renderOutdoorGachaBooth(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  timeSec: number,
  isHovered: boolean
): void {
  const anchor = getGachaBoothWorldAnchor(gridSize);
  const sprite = getScultaFurnitureSprite(GACHA_BOOTH_CATALOG, 0);

  ctx.save();
  ctx.translate(anchor.wx, anchor.wy);

  // Nền gạch đá tròn nhỏ dưới chân gian hàng tạo không gian riêng
  ctx.fillStyle = isHovered ? 'rgba(250, 204, 21, 0.32)' : 'rgba(245, 230, 203, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 56, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, isHovered ? 2.4 : 1.6, isHovered ? '#F59E0B' : ART_PALETTE.outlineDark);

  const scale = isHovered ? 1.18 : 1.12;
  ctx.save();
  ctx.scale(scale, scale);
  if (sprite) {
    ctx.drawImage(
      sprite,
      -SCULTA_SPRITE_LOGICAL_SIZE * 0.5,
      -128,
      SCULTA_SPRITE_LOGICAL_SIZE,
      SCULTA_SPRITE_LOGICAL_SIZE
    );
  } else {
    // Fallback Canvas 2D gọn ấm trong vài mili-giây chờ SVG load
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.roundRect(-34, -22, 68, 30, 6);
    ctx.fill();
    strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-40, -48);
    ctx.lineTo(0, -72);
    ctx.lineTo(40, -48);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 2, '#FACC15');
  }
  ctx.restore();

  // Nhãn nổi "🎁 Quay Hòm" nhấp nháy nhẹ
  const bob = Math.sin(timeSec * 3.4) * 2.5;
  const label = '🎁 Quay Hòm';
  ctx.font = '800 11px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const tw = ctx.measureText(label).width;
  const pw = tw + 18;
  const ph = 20;
  const py = -96 + bob;

  ctx.fillStyle = isHovered ? '#FACC15' : 'rgba(255, 248, 236, 0.96)';
  ctx.beginPath();
  ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 10);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  ctx.fillStyle = '#4A2E1B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, py + 0.5);
  ctx.restore();
}

// Vẽ tay 2.5D riêng cho 14 Đồ trang trí bán theo 7 mùa lễ hội (dùng trên sàn + Cửa hàng + Kho + Catalog)
export function drawSeasonalDecorSprite(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem
): void {
  const id = item.id;
  ctx.save();

  // Bệ đế chung ấm áp
  ctx.fillStyle = item.secondaryColor;
  ctx.beginPath();
  ctx.ellipse(0, 6, 19, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  if (id === 'sdec_xmas_tree') {
    for (const [y, r] of [[-4, 18], [-16, 14], [-26, 10]]) {
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(0, y - 12);
      ctx.lineTo(r, y + 6);
      ctx.lineTo(-r, y + 6);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    }
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -40, 4.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  } else if (id === 'sdec_xmas_snowman') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, -6, 13, 0, Math.PI * 2);
    ctx.arc(0, -23, 9.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-10, -16, 20, 4.5);
    ctx.fillRect(-8, -35, 16, 6);
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  } else if (id === 'sdec_hal_pumpkin') {
    for (const [ox, oy, r] of [[-8, -2, 10], [8, -2, 10], [0, -11, 12]]) {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.ellipse(ox, oy, r, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    }
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-4, -12, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -12, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'sdec_304_flag') {
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-6, -42);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-5, -42, 25, 16, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(7.5, -34, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'sdec_val_arch') {
    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -12, 18, Math.PI, 0);
    ctx.stroke();
    strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(0, -30, 6.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  } else {
    // Các vật phẩm mùa còn lại (Mai Đào, Đồng hồ, Pháo hoa, Đèn ông sao, Trăng rằm, Sen, Câu đối, Nến, Đèn phù thủy)
    ctx.fillStyle = item.primaryColor;
    ctx.beginPath();
    ctx.roundRect(-11, -32, 22, 34, 9);
    ctx.fill();
    strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.arc(0, -24, 9, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    drawGlossHighlight(ctx, -3, -27, 4, 2, -0.3, 0.55);
  }
  ctx.restore();
}
