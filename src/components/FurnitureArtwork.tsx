import React, { useEffect, useRef, useState } from 'react';
import { FURN_ICON_SIZE, getFurnitureIconSprite } from '../engine/furnitureIconRenderer';
import { subscribeScultaReady } from '../engine/furnitureScultaRenderer';
import { drawV3SpriteFit, subscribeV3AtlasReady } from '../engine/graphics/v3AtlasLoader';
import { resolveFurnitureV3SpriteId } from '../engine/graphics/v3SpriteResolver';
import type { FurnitureCatalogItem } from '../types/game';

// ============================================================================
// HÌNH KHỐI NỘI THẤT BLENDER CYCLES V3.0.0 (ĐỒNG BỘ SÀN QUÁN, CỬA HÀNG & KHO)
// ============================================================================

interface FurnitureArtworkProps {
  item: FurnitureCatalogItem;
  size?: number;
  className?: string;
}

export const FurnitureArtwork: React.FC<FurnitureArtworkProps> = ({
  item,
  size = 48,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [atlasTick, setAtlasTick] = useState(0);

  useEffect(() => {
    const u1 = subscribeV3AtlasReady(() => setAtlasTick((t) => t + 1));
    const u2 = subscribeScultaReady(() => setAtlasTick((t) => t + 1));
    return () => {
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, FURN_ICON_SIZE, FURN_ICON_SIZE);
    const v3Id =
      item.category === 'floor'
        ? `arch_${item.id}`
        : item.category === 'wall'
          ? `arch_${item.id}_l`
          : resolveFurnitureV3SpriteId(item, 0);
    if (drawV3SpriteFit(ctx, v3Id, 0, 0, FURN_ICON_SIZE, FURN_ICON_SIZE, 0.06)) {
      return;
    }
    const sprite = getFurnitureIconSprite(item);
    ctx.drawImage(sprite, 0, 0, FURN_ICON_SIZE, FURN_ICON_SIZE);
  }, [item, atlasTick]);

  return (
    <canvas
      ref={canvasRef}
      width={FURN_ICON_SIZE}
      height={FURN_ICON_SIZE}
      style={{ width: size, height: size }}
      aria-label={item.name}
      className={`shrink-0 pointer-events-none rounded-xl bg-[#FFF8EC] border border-[#5C3A21]/30 ${className}`}
    />
  );
};
