import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { getScultaFurnitureSprite, SCULTA_SPRITE_LOGICAL_SIZE } from './furnitureScultaRenderer';
import { drawGachaBoothFestiveDetails } from './gachaBoothDecor';
import { gridToWorld } from './isoMath';

export { drawSeasonalDecorSprite } from './seasonalDecorArtwork';

// ============================================================================
// GIAN HÀNG QUAY HÒM CS2 KHU ĐẤT BÊN TRÁI (SCULTA-3D) & HÀO QUANG NỘI THẤT HÒM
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
  // Neo bám sát rìa trái góc mặt tiền quán ở mọi quy mô (8×8 ➔ 46×46), không bị tường hay vỉa hè đè
  return gridToWorld(-2.35, gridSize - 0.15);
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
  isHovered: boolean,
  seasonId: SeasonId | null = null
): void {
  const anchor = getGachaBoothWorldAnchor(gridSize);
  const sprite = getScultaFurnitureSprite(GACHA_BOOTH_CATALOG, 0);

  ctx.save();
  ctx.translate(anchor.wx, anchor.wy);

  // Nền sân gạch đá tròn + viền ánh vàng dịu quanh gian hàng Quay Hòm
  const glowR = isHovered ? 64 : 58;
  const auraGrad = ctx.createRadialGradient(0, 6, 12, 0, 6, glowR);
  auraGrad.addColorStop(0, isHovered ? 'rgba(250, 204, 21, 0.44)' : 'rgba(251, 191, 36, 0.24)');
  auraGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.ellipse(0, 6, glowR, glowR * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isHovered ? 'rgba(254, 240, 138, 0.78)' : 'rgba(248, 236, 212, 0.88)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 54, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, isHovered ? 2.4 : 1.7, isHovered ? '#D97706' : ART_PALETTE.outlineDark);

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 8, 46, 22.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Ánh đèn ấm tỏa ra dưới mái bạt gian hàng
  const lampGrad = ctx.createRadialGradient(0, -34, 4, 0, -34, 42);
  lampGrad.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
  lampGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = lampGrad;
  ctx.beginPath();
  ctx.arc(0, -34, 42, 0, Math.PI * 2);
  ctx.fill();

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
  drawGachaBoothFestiveDetails(ctx, timeSec, seasonId === 'christmas');
  ctx.restore();

  // Hạt lấp lánh vàng xoay dịu quanh gian hàng giúp dễ nhận diện từ cái nhìn đầu tiên
  for (let i = 0; i < 4; i++) {
    const ang = timeSec * 1.35 + i * (Math.PI * 0.5);
    const sx = Math.cos(ang) * 44;
    const sy = -36 + Math.sin(ang * 1.4) * 16;
    const r = 1.8 + Math.sin(timeSec * 4 + i * 1.7) * 0.8;
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#F472B6';
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.8, r), 0, Math.PI * 2);
    ctx.fill();
  }

  // Nhãn nổi "🎁 Quay Hòm" nhấp nháy nhẹ kèm viền vàng nổi bật
  const bob = Math.sin(timeSec * 3.4) * 2.5;
  const label = '🎁 Quay Hòm';
  ctx.font = '800 11px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  const tw = ctx.measureText(label).width;
  const pw = tw + 20;
  const ph = 22;
  const py = -96 + bob;

  ctx.fillStyle = 'rgba(58, 33, 16, 0.25)';
  ctx.beginPath();
  ctx.roundRect(-pw * 0.5 + 1, py - ph * 0.5 + 2.5, pw, ph, 11);
  ctx.fill();

  const pillGrad = ctx.createLinearGradient(0, py - ph * 0.5, 0, py + ph * 0.5);
  pillGrad.addColorStop(0, isHovered ? '#FEF08A' : '#FFFDF5');
  pillGrad.addColorStop(1, isHovered ? '#FACC15' : '#FDECC8');
  ctx.fillStyle = pillGrad;
  ctx.beginPath();
  ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 11);
  ctx.fill();
  strokeHandDrawn(ctx, 1.9, isHovered ? '#B45309' : ART_PALETTE.outlineDark);

  ctx.fillStyle = '#4A2E1B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, py + 0.5);
  ctx.restore();
}

// Hào quang & hoạt ảnh vi mô sắc nét cho toàn bộ nội thất Độc quyền Hòm báu (Tím / Đỏ / Vàng)
export function drawGachaFurnitureAuraVfx(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  cx: number,
  cy: number,
  timeSec: number
): void {
  if (!item.gachaRarity) return;
  const glowHex =
    item.gachaRarity === 'gold'
      ? '250, 204, 21'
      : item.gachaRarity === 'red'
        ? '239, 68, 68'
        : '168, 85, 247';

  ctx.save();
  const pulse = 0.2 + Math.sin(timeSec * 2.8) * 0.08;
  const g = ctx.createRadialGradient(cx, cy + 4, 4, cx, cy + 4, 34);
  g.addColorStop(0, `rgba(${glowHex}, ${(pulse + 0.12).toFixed(3)})`);
  g.addColorStop(1, `rgba(${glowHex}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 34, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  if (item.visualVariant === 'gacha_koi_rockery') {
    const koiAng = timeSec * 1.9;
    const kx = cx + Math.cos(koiAng) * 11;
    const ky = cy - 4 + Math.sin(koiAng) * 4.5;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 13 + (timeSec * 4) % 5, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.ellipse(kx, ky, 3.6, 1.8, koiAng + Math.PI * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.visualVariant === 'gacha_trellis_bougainvillea') {
    for (let i = 0; i < 3; i++) {
      const p = (timeSec * 0.45 + i * 0.33) % 1;
      const px = cx - 14 + i * 14 + Math.sin(timeSec * 2.5 + i) * 5;
      const py = cy - 38 + p * 36;
      ctx.fillStyle = `rgba(244, 63, 94, ${(1 - p * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 2.5, 1.5, timeSec + i, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const p = (timeSec * 0.55 + i * 0.33) % 1;
      const px = cx + Math.sin(timeSec * 1.9 + i * 2.2) * 18;
      const py = cy - 6 - p * 34;
      ctx.fillStyle = `rgba(${glowHex}, ${((1 - p) * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.7 + (1 - p) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
