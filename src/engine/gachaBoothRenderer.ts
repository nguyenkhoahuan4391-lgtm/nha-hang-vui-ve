import type { FurnitureCatalogItem, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { getScultaFurnitureSprite, SCULTA_SPRITE_LOGICAL_SIZE } from './furnitureScultaRenderer';
import {
  drawCachedGachaBoothLabel,
  drawRadialSprite,
  getLanternGlowSprite,
  getRarityAuraSprite,
} from './fxSpriteCache';
import { drawGachaBoothFestiveDetails } from './gachaBoothDecor';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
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

  // Nền sân gạch đá tròn + viền ánh vàng dịu quanh gian hàng (sprite cache -> 0 gradient/frame)
  const glowR = isHovered ? 64 : 58;
  drawRadialSprite(
    ctx,
    getRarityAuraSprite(isHovered ? 'booth_hover' : 'booth'),
    0,
    6,
    glowR,
    glowR * 0.52
  );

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

  // Ánh đèn ấm tỏa ra dưới mái bạt gian hàng (sprite cache)
  drawRadialSprite(ctx, getLanternGlowSprite(), 0, -34, 42, 42);

  const scale = isHovered ? 1.18 : 1.12;
  ctx.save();
  ctx.scale(scale, scale);
  if (drawV3Sprite(ctx, 'arch_gacha_booth', 0, 8, 1.0)) {
    // Đã vẽ Gian Hàng Quay Hòm Blender Cycles v3.0.0 sắc nét
  } else if (sprite) {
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

  // Nhãn nổi "🎁 Quay Hòm" đã pre-bake vào sprite cache (0 measureText/gradient mỗi frame)
  const bob = Math.sin(timeSec * 3.4) * 2.5;
  drawCachedGachaBoothLabel(ctx, 0, -96 + bob, isHovered);
  ctx.restore();
}
