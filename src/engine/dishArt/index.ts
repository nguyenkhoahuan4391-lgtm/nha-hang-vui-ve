import type { RecipeDef } from '../../types/game';
import { drawGlossHighlight, getCachedSprite } from '../artPalette';
import { drawV3SpriteFit } from '../graphics/v3AtlasLoader';
import { resolveDishV3SpriteId } from '../graphics/v3SpriteResolver';
import { drawEndgameDishArtA } from './endgameDishArtA';
import { drawEndgameDishArtB } from './endgameDishArtB';
import { drawEndgameDishArtC } from './endgameDishArtC';
import { drawDishGarnishes } from './garnishes';
import { drawDishMainSculpture } from './mains';
import { drawV222DishArt } from './v222DishArt';
import { drawV224DishArt } from './v224DishArt';
import { drawDishVesselBase, drawTallGlassOverlay } from './vessels';

// ============================================================================
// BỘ CACHE SPRITE HIGH-DPI 192x192PX CHO 258 MÓN ĂN (SẮC NÉT DPR 3, 60 FPS)
// ============================================================================

export const DISH_SPRITE_SIZE = 192;
const DISH_LOGICAL_BASE = 128;

export function getDishSprite(recipe: RecipeDef, isSpoiled = false): HTMLCanvasElement {
  const key = `dish192_v222:${recipe.id}:${isSpoiled ? 'spoiled' : 'fresh'}`;
  return getCachedSprite(key, DISH_SPRITE_SIZE, DISH_SPRITE_SIZE, (ctx) => {
    const scale = DISH_SPRITE_SIZE / DISH_LOGICAL_BASE;
    ctx.save();
    ctx.scale(scale, scale);

    // Hào quang dịu riêng cho món Độc quyền Hòm, Quà Bạch Kim & 21 món Signature Lễ hội
    if (!isSpoiled && (recipe.isAchievementExclusive || recipe.gachaRarity || recipe.seasonId)) {
      const auraRgb = recipe.isAchievementExclusive
        ? '16, 185, 129'
        : recipe.gachaRarity === 'diamond'
          ? '56, 189, 248'
          : recipe.gachaRarity === 'gold'
            ? '250, 204, 21'
            : recipe.gachaRarity === 'red'
              ? '239, 68, 68'
              : recipe.gachaRarity === 'purple'
                ? '168, 85, 247'
                : '245, 158, 11';
      const glow = ctx.createRadialGradient(64, 68, 12, 64, 68, 54);
      glow.addColorStop(0, `rgba(${auraRgb}, 0.28)`);
      glow.addColorStop(1, `rgba(${auraRgb}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(64, 68, 54, 0, Math.PI * 2);
      ctx.fill();
    }

    const { visual } = recipe;
    const { foodCx, foodCy } = drawDishVesselBase(
      ctx,
      visual.vessel,
      isSpoiled,
      Boolean(visual.isLegendaryGlow || recipe.isLegendary || recipe.gachaRarity === 'gold' || recipe.gachaRarity === 'diamond')
    );

    const drewBespoke =
      !isSpoiled &&
      (drawV224DishArt(ctx, recipe.id, foodCx, foodCy) ||
        drawV222DishArt(ctx, recipe.id, foodCx, foodCy) ||
        drawEndgameDishArtA(ctx, recipe.id, foodCx, foodCy) ||
        drawEndgameDishArtB(ctx, recipe.id, foodCx, foodCy) ||
        drawEndgameDishArtC(ctx, recipe.id, foodCx, foodCy));
    if (!drewBespoke) {
      drawDishMainSculpture(ctx, visual, foodCx, foodCy, isSpoiled);
    }
    drawDishGarnishes(ctx, visual.garnishes, foodCx, foodCy, isSpoiled);

    // Điểm nhấn ánh bóng (specular highlight) làm món ăn bóng bẩy ngon mắt hơn
    if (!isSpoiled) {
      drawGlossHighlight(ctx, foodCx - 11, foodCy - 8, 8.5, 3.2, -0.35, 0.36);
      if (recipe.gachaRarity || recipe.seasonId) {
        ctx.fillStyle = '#FEF08A';
        for (const [sx, sy, sr] of [
          [foodCx - 30, foodCy - 24, 2.8],
          [foodCx + 32, foodCy - 18, 2.4],
          [foodCx + 24, foodCy - 32, 1.9],
        ]) {
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (visual.vessel === 'tall_glass') {
      drawTallGlassOverlay(ctx);
    }

    // Làn hơi nóng trắng dịu bốc lên cho các món nóng mới ra lò
    if (!isSpoiled && visual.steamLevel > 0) {
      ctx.strokeStyle = 'rgba(255, 252, 245, 0.64)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < visual.steamLevel; i++) {
        const sx = foodCx + (i - 1) * 11;
        ctx.beginPath();
        ctx.moveTo(sx, foodCy - 14);
        ctx.quadraticCurveTo(sx - 5, foodCy - 24, sx + 2, foodCy - 34);
        ctx.stroke();
      }
    }
    ctx.restore();
  });
}

const DISH_FLOOR_MIP_SIZE = 64;

function getDishFloorMipSprite(recipe: RecipeDef, isSpoiled: boolean): HTMLCanvasElement {
  const key = `dish64_v222:${recipe.id}:${isSpoiled ? 'spoiled' : 'fresh'}`;
  return getCachedSprite(key, DISH_FLOOR_MIP_SIZE, DISH_FLOOR_MIP_SIZE, (ctx) => {
    const full = getDishSprite(recipe, isSpoiled);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(full, 0, 0, DISH_FLOOR_MIP_SIZE, DISH_FLOOR_MIP_SIZE);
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
  const half = displaySize * 0.5;
  if (!isSpoiled && drawV3SpriteFit(ctx, resolveDishV3SpriteId(recipe.id), wx - half, wy - half - 2, displaySize, displaySize, 0.04)) {
    return;
  }
  // Fallback tạm trong vài mili-giây chờ WebP Atlas tải xong
  const sprite = displaySize <= 40 ? getDishFloorMipSprite(recipe, isSpoiled) : getDishSprite(recipe, isSpoiled);
  ctx.drawImage(sprite, wx - half, wy - half - 2, displaySize, displaySize);
}
