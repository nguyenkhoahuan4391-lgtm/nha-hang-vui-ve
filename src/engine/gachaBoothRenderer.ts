import type { GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { drawCachedGachaBoothLabel } from './fxSpriteCache';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import { gridToWorld } from './isoMath';

export { drawSeasonalDecorSprite } from './seasonalDecorArtwork';

// ============================================================================
// GIAN HÀNG QUAY HÒM CS2 V3.1.0 — 1 LỚP SPRITE BLENDER 3D ĐỒNG NHẤT (0 ĐÈ VECTOR 2D)
// ============================================================================

export function getGachaBoothWorldAnchor(gridSize: GridSize): { wx: number; wy: number } {
  return gridToWorld(-2.35, gridSize - 0.15);
}

export function isWorldPointOnGachaBooth(wx: number, wy: number, gridSize: GridSize): boolean {
  const anchor = getGachaBoothWorldAnchor(gridSize);
  const dx = wx - anchor.wx;
  const dy = wy - (anchor.wy - 48);
  return Math.abs(dx) <= 68 && Math.abs(dy) <= 76;
}

export function renderOutdoorGachaBooth(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  timeSec: number,
  isHovered: boolean,
  _seasonId: SeasonId | null = null
): void {
  const anchor = getGachaBoothWorldAnchor(gridSize);

  ctx.save();
  ctx.translate(Math.round(anchor.wx), Math.round(anchor.wy));

  const scale = isHovered ? 1.18 : 1.12;
  ctx.save();
  ctx.scale(scale, scale);
  if (!drawV3Sprite(ctx, 'arch_gacha_booth', 0, 8, 1.0)) {
    // Fallback siêu gọn chỉ khi WebP sheet chưa tải xong (< 100ms đầu tiên)
    ctx.fillStyle = '#7C3F1D';
    ctx.beginPath();
    ctx.roundRect(-34, -22, 68, 30, 6);
    ctx.fill();
    strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.moveTo(-40, -48);
    ctx.lineTo(0, -72);
    ctx.lineTo(40, -48);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 2, '#F59E0B');
  }
  ctx.restore();

  // Nhãn nổi "🎁 Quay Hòm" sắc nét trên đỉnh mái — không vẽ bất kỳ vòng 2D/vòng hoa 2D nào chồng lên ảnh Blender!
  const bob = Math.sin(timeSec * 3.4) * 2.4;
  drawCachedGachaBoothLabel(ctx, 0, Math.round(-100 + bob), isHovered);
  ctx.restore();
}
