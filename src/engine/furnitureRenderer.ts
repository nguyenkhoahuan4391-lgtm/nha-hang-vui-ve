import type { Direction, FurnitureCatalogItem, PlacedFurniture } from '../types/game';
import { ART_PALETTE, getCachedSprite, strokeHandDrawn } from './artPalette';
import {
  drawCounterBody,
  drawStoveBody,
  drawTableBody,
  FURN_ANCHOR_X,
  FURN_ANCHOR_Y,
} from './furnitureCoreShapes';
import { drawChairBody, drawDecorBody, drawWcBooth } from './furnitureDecorShapes';
import { renderFurnitureGameplayOverlay } from './furnitureOverlays';
import { getScultaFurnitureSprite } from './furnitureScultaRenderer';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W } from './isoMath';

// ============================================================================
// RENDER NỘI THẤT V2.0 + HIGHLIGHT TƯƠNG TÁC + DỊCH GHẾ SÁT BÀN + LỬA BẾP ĐỘNG
// ============================================================================

const SPRITE_W = 196;
const SPRITE_H = 196;

export interface FurnitureRenderOptions {
  isSelected?: boolean;
  isHovered?: boolean;
  isTutorialTarget?: boolean;
  offsetGx?: number;
  offsetGy?: number;
  effectiveRotation?: Direction;
}

export function renderPlacedFurniture(
  ctx: CanvasRenderingContext2D,
  placed: PlacedFurniture,
  catalog: FurnitureCatalogItem,
  timeSec: number,
  nowMs: number = Date.now(),
  opts: FurnitureRenderOptions = {}
): void {
  const offGx = opts.offsetGx ?? 0;
  const offGy = opts.offsetGy ?? 0;
  const rot = opts.effectiveRotation ?? placed.rotation;
  const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, placed.rotation);

  if (opts.isTutorialTarget) {
    const pulse = 0.25 + Math.abs(Math.sin(timeSec * 5)) * 0.22;
    drawFootprintOutline(
      ctx,
      placed.gx,
      placed.gy,
      spanX,
      spanY,
      '#EA580C',
      `rgba(250, 204, 21, ${pulse.toFixed(3)})`
    );
  } else if (opts.isSelected) {
    drawFootprintOutline(
      ctx,
      placed.gx,
      placed.gy,
      spanX,
      spanY,
      '#F59E0B',
      'rgba(245, 158, 11, 0.28)'
    );
  } else if (opts.isHovered) {
    drawFootprintOutline(
      ctx,
      placed.gx,
      placed.gy,
      spanX,
      spanY,
      '#FACC15',
      'rgba(254, 240, 138, 0.28)'
    );
  }

  const drawOrigin = gridToWorld(placed.gx + offGx, placed.gy + offGy);
  const scultaSprite = getScultaFurnitureSprite(catalog, rot);
  if (scultaSprite) {
    ctx.drawImage(
      scultaSprite,
      drawOrigin.wx - FURN_ANCHOR_X,
      drawOrigin.wy - FURN_ANCHOR_Y,
      SPRITE_W,
      SPRITE_H
    );
  } else {
    const spriteKey = `furn_v201:${catalog.id}:rot${rot}`;
    const sprite = getCachedSprite(spriteKey, SPRITE_W, SPRITE_H, (sCtx) => {
      drawFurnitureSprite(sCtx, catalog, rot);
    });
    ctx.drawImage(sprite, drawOrigin.wx - FURN_ANCHOR_X, drawOrigin.wy - FURN_ANCHOR_Y);
  }

  if (catalog.category === 'stove' && placed.stoveState?.status === 'cooking') {
    drawAnimatedCookingFlames(ctx, drawOrigin.wx, drawOrigin.wy - 1, timeSec);
    drawAnimatedStoveSteam(ctx, drawOrigin.wx, drawOrigin.wy - 16, timeSec);
  } else if (catalog.visualVariant === 'lantern_stand') {
    drawLanternGlow(ctx, drawOrigin.wx, drawOrigin.wy - 46, timeSec);
  }

  renderFurnitureGameplayOverlay(ctx, placed, catalog, nowMs, timeSec, Boolean(opts.isHovered));
}

export function renderBuildGhost(
  ctx: CanvasRenderingContext2D,
  catalog: FurnitureCatalogItem,
  gx: number,
  gy: number,
  rotation: Direction,
  isValid: boolean
): void {
  const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, rotation);
  const stroke = isValid ? '#16A34A' : '#DC2626';
  const fill = isValid ? 'rgba(34, 197, 94, 0.28)' : 'rgba(239, 68, 68, 0.34)';

  drawFootprintOutline(ctx, gx, gy, spanX, spanY, stroke, fill);

  const topOrigin = gridToWorld(gx, gy);
  const scultaSprite = getScultaFurnitureSprite(catalog, rotation);

  ctx.save();
  ctx.globalAlpha = isValid ? 0.85 : 0.48;
  if (scultaSprite) {
    ctx.drawImage(
      scultaSprite,
      topOrigin.wx - FURN_ANCHOR_X,
      topOrigin.wy - FURN_ANCHOR_Y,
      SPRITE_W,
      SPRITE_H
    );
  } else {
    const spriteKey = `furn_v201:${catalog.id}:rot${rotation}`;
    const sprite = getCachedSprite(spriteKey, SPRITE_W, SPRITE_H, (sCtx) => {
      drawFurnitureSprite(sCtx, catalog, rotation);
    });
    ctx.drawImage(sprite, topOrigin.wx - FURN_ANCHOR_X, topOrigin.wy - FURN_ANCHOR_Y);
  }
  ctx.restore();

  drawDirectionIndicator(ctx, gx, gy, spanX, spanY, rotation, stroke);
}

function drawFurnitureSprite(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  const { spanX, spanY } = getRotatedSpan(item.width, item.depth, rot);
  const centerX = FURN_ANCHOR_X + (spanX - spanY) * (HALF_W * 0.5);
  const centerY = FURN_ANCHOR_Y + (spanX + spanY) * (HALF_H * 0.5);

  ctx.fillStyle = ART_PALETTE.shadowAmbient;
  ctx.beginPath();
  ctx.ellipse(
    centerX,
    centerY + 3,
    (item.category === 'chair' ? 17 : 25) * Math.max(spanX, spanY),
    (item.category === 'chair' ? 9 : 13) * Math.max(spanX, spanY),
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  switch (item.category) {
    case 'stove':
      drawStoveBody(ctx, centerX, centerY, item, rot);
      break;
    case 'counter':
      drawCounterBody(ctx, centerX, centerY, item, rot);
      break;
    case 'table':
      drawTableBody(ctx, item, spanX, spanY);
      break;
    case 'chair':
      drawChairBody(ctx, centerX, centerY, item, rot);
      break;
    case 'wc':
      drawWcBooth(ctx, centerX, centerY, item, rot);
      break;
    default:
      drawDecorBody(ctx, centerX, centerY, item, rot);
      break;
  }
}

function drawAnimatedCookingFlames(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  timeSec: number
): void {
  ctx.save();
  for (let i = -2; i <= 2; i++) {
    const flick = Math.sin(timeSec * 14 + i * 1.9) * 2.2;
    const fx = wx + i * 5.2;
    const fy = wy + Math.abs(i) * 0.8;
    ctx.fillStyle = i % 2 === 0 ? '#F97316' : '#FACC15';
    ctx.beginPath();
    ctx.ellipse(fx, fy - 2, 2.6, 3.8 + flick * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAnimatedStoveSteam(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  timeSec: number
): void {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = (timeSec * 0.95 + i * 0.33) % 1;
    const y = wy - 12 - phase * 24;
    const x = wx + Math.sin(timeSec * 2.8 + i * 2) * 5.5;
    const alpha = (1 - phase) * 0.62;
    ctx.fillStyle = `rgba(255, 252, 244, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 4.2 + phase * 5.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLanternGlow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  timeSec: number
): void {
  const pulse = 24 + Math.sin(timeSec * 2.4) * 3;
  const grad = ctx.createRadialGradient(wx, wy, 3, wx, wy, pulse);
  grad.addColorStop(0, 'rgba(253, 224, 71, 0.38)');
  grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(wx, wy, pulse, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFootprintOutline(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  spanX: number,
  spanY: number,
  strokeColor: string,
  fillColor: string
): void {
  const pTop = gridToWorld(gx, gy);
  const pRight = gridToWorld(gx + spanX, gy);
  const pBottom = gridToWorld(gx + spanX, gy + spanY);
  const pLeft = gridToWorld(gx, gy + spanY);

  ctx.save();
  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.moveTo(pTop.wx, pTop.wy);
  ctx.lineTo(pRight.wx, pRight.wy);
  ctx.lineTo(pBottom.wx, pBottom.wy);
  ctx.lineTo(pLeft.wx, pLeft.wy);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.5, strokeColor);
  ctx.restore();
}

function drawDirectionIndicator(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  spanX: number,
  spanY: number,
  rot: Direction,
  color: string
): void {
  const center = gridToWorld(gx + spanX * 0.5, gy + spanY * 0.5);
  const dirOffsets: Record<Direction, { dx: number; dy: number }> = {
    0: { dx: HALF_W * 0.55, dy: HALF_H * 0.55 },
    1: { dx: -HALF_W * 0.55, dy: HALF_H * 0.55 },
    2: { dx: -HALF_W * 0.55, dy: -HALF_H * 0.55 },
    3: { dx: HALF_W * 0.55, dy: -HALF_H * 0.55 },
  };
  const d = dirOffsets[rot];
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(center.wx, center.wy);
  ctx.lineTo(center.wx + d.dx, center.wy + d.dy);
  strokeHandDrawn(ctx, 2.6, color);

  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(center.wx + d.dx, center.wy + d.dy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
  ctx.restore();
}
