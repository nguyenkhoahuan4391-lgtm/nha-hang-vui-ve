import React, { useEffect, useRef, useState } from 'react';
import { FURN_ICON_SIZE, getFurnitureIconSprite } from '../engine/furnitureIconRenderer';
import { subscribeScultaReady } from '../engine/furnitureScultaRenderer';
import type { FurnitureCatalogItem } from '../types/game';

// ============================================================================
// HÌNH KHỐI NỘI THẤT ISOMETRIC SCULTA-3D 1:1 (ĐỒNG BỘ GIỮA SÀN QUÁN, CỬA HÀNG & KHO)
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
  const [scultaTick, setScultaTick] = useState(0);

  useEffect(() => subscribeScultaReady(() => setScultaTick((t) => t + 1)), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, FURN_ICON_SIZE, FURN_ICON_SIZE);
    const sprite = getFurnitureIconSprite(item);
    ctx.drawImage(sprite, 0, 0, FURN_ICON_SIZE, FURN_ICON_SIZE);
  }, [item, scultaTick]);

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
