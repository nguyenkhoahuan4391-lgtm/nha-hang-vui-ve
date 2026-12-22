import type { GraphicsQualityPreset, GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { drawCachedGachaBoothLabel, drawRadialSprite, getLanternGlowSprite } from './fxSpriteCache';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import { gridToWorld } from './isoMath';
import { drawWaterSunGlint } from './vfx/livingWaterVfx';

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
  _seasonId: SeasonId | null = null,
  quality: GraphicsQualityPreset = 'high'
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

  // Living World v3.1.2: 2 đèn lồng đỏ/vàng nhỏ đung đưa nhẹ dưới mái hiên (tắt ở Medium để giữ 60 FPS)
  if (quality !== 'medium') {
    const glowSprite = getLanternGlowSprite();
    for (let i = 0; i < 2; i++) {
      const lx = i === 0 ? -36 : 36;
      const ly = -50;
      const swing = Math.sin(timeSec * 2.35 + i * 1.4) * 0.14;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(swing);
      drawRadialSprite(ctx, glowSprite, 0, 9, 13, 13, 0.24 + Math.sin(timeSec * 3.1 + i) * 0.08);
      ctx.strokeStyle = '#7C3F1D';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 5);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.ellipse(0, 8.5, 3.8, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 13);
      ctx.lineTo(0, 17);
      ctx.stroke();
      ctx.restore();
    }
    drawWaterSunGlint(ctx, -20, -76, timeSec * 2.8, 4.5);
    drawWaterSunGlint(ctx, 22, -68, timeSec * 3.3 + 1.9, 4.2);
  }

  // Nhãn nổi "🎁 Quay Hòm" sắc nét trên đỉnh mái
  const bob = quality === 'medium' ? 0 : Math.sin(timeSec * 3.4) * 2.4;
  drawCachedGachaBoothLabel(ctx, 0, Math.round(-100 + bob), isHovered);
  ctx.restore();
}
