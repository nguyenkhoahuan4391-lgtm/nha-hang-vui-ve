import type { RecipeDef } from '../../types/game';
import { getCachedSprite } from '../artPalette';
import { drawDishGarnishes } from './garnishes';
import { drawDishMainSculpture } from './mains';
import { drawDishVesselBase, drawTallGlassOverlay } from './vessels';

// ============================================================================
// BỘ CACHE SPRITE 128x128PX CHO 200 MÓN ĂN (60 FPS TRÊN COOKBOOK, BẾP, QUẦY, BÀN)
// ============================================================================

export const DISH_SPRITE_SIZE = 128;

export function getDishSprite(recipe: RecipeDef, isSpoiled = false): HTMLCanvasElement {
  const key = `dish128:${recipe.id}:${isSpoiled ? 'spoiled' : 'fresh'}`;
  return getCachedSprite(key, DISH_SPRITE_SIZE, DISH_SPRITE_SIZE, (ctx) => {
    const { visual } = recipe;
    const { foodCx, foodCy } = drawDishVesselBase(
      ctx,
      visual.vessel,
      isSpoiled,
      Boolean(visual.isLegendaryGlow || recipe.isLegendary)
    );

    drawDishMainSculpture(ctx, visual, foodCx, foodCy, isSpoiled);
    drawDishGarnishes(ctx, visual.garnishes, foodCx, foodCy, isSpoiled);

    if (visual.vessel === 'tall_glass') {
      drawTallGlassOverlay(ctx);
    }

    // Làn hơi nóng trắng dịu bốc lên cho các món nóng mới ra lò
    if (!isSpoiled && visual.steamLevel > 0) {
      ctx.strokeStyle = 'rgba(255, 252, 245, 0.62)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < visual.steamLevel; i++) {
        const sx = foodCx + (i - 1) * 11;
        ctx.beginPath();
        ctx.moveTo(sx, foodCy - 14);
        ctx.quadraticCurveTo(sx - 5, foodCy - 24, sx + 2, foodCy - 34);
        ctx.stroke();
      }
    }
  });
}

export function drawDishOnWorldSurface(
  ctx: CanvasRenderingContext2D,
  recipe: RecipeDef,
  wx: number,
  wy: number,
  displaySize = 36,
  isSpoiled = false
): void {
  const sprite = getDishSprite(recipe, isSpoiled);
  const half = displaySize * 0.5;
  ctx.drawImage(sprite, wx - half, wy - half - 2, displaySize, displaySize);
}
