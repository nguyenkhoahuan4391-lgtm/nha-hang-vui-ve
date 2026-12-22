import React, { useEffect, useRef, useState } from 'react';
import { DISH_SPRITE_SIZE, getDishSprite } from '../engine/dishRenderer';
import { drawV3SpriteFit, subscribeV3AtlasReady } from '../engine/graphics/v3AtlasLoader';
import { resolveDishV3SpriteId } from '../engine/graphics/v3SpriteResolver';
import type { RecipeDef } from '../types/game';

// ============================================================================
// ICON MÓN ĂN BLENDER CYCLES V3.0.0 (WEBP ATLAS HIGH/MEDIUM + FALLBACK AN TOÀN)
// ============================================================================

interface DishArtworkProps {
  recipe: RecipeDef;
  size?: number;
  spoiled?: boolean;
  className?: string;
}

export const DishArtwork: React.FC<DishArtworkProps> = ({
  recipe,
  size = 56,
  spoiled = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [atlasTick, setAtlasTick] = useState(0);

  useEffect(() => subscribeV3AtlasReady(() => setAtlasTick((t) => t + 1)), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, DISH_SPRITE_SIZE, DISH_SPRITE_SIZE);
    if (!spoiled && drawV3SpriteFit(ctx, resolveDishV3SpriteId(recipe.id), 0, 0, DISH_SPRITE_SIZE, DISH_SPRITE_SIZE, 0.05)) {
      return;
    }
    const cached = getDishSprite(recipe, spoiled);
    ctx.drawImage(cached, 0, 0);
  }, [recipe, spoiled, atlasTick]);

  return (
    <canvas
      ref={canvasRef}
      width={DISH_SPRITE_SIZE}
      height={DISH_SPRITE_SIZE}
      style={{ width: size, height: size }}
      aria-label={recipe.name}
      className={`shrink-0 pointer-events-none ${className}`}
    />
  );
};
