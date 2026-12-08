import React, { useEffect, useRef } from 'react';
import { DISH_SPRITE_SIZE, getDishSprite } from '../engine/dishRenderer';
import type { RecipeDef } from '../types/game';

// ============================================================================
// ICON MÓN ĂN VẼ TAY (BLIT O(1) TỪ OFFSCREENCANVAS CACHE 128x128PX)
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, DISH_SPRITE_SIZE, DISH_SPRITE_SIZE);
    const cached = getDishSprite(recipe, spoiled);
    ctx.drawImage(cached, 0, 0);
  }, [recipe, spoiled]);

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
