import type { Direction, FurnitureCatalogItem, GraphicsQualityPreset, OrbitalAuraQuality, PlacedFurniture } from '../types/game';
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
import { drawScultaFurnitureTrimmed } from './furnitureScultaRenderer';
import {
  drawRadialSprite,
  getFlameGlowSprite,
  getLanternGlowSprite,
} from './fxSpriteCache';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import { resolveFurnitureV3SpriteId } from './graphics/v3SpriteResolver';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W } from './isoMath';
import { drawPlatinumFameFurniture, isPlatinumCanvas2DVariant } from './platinumCanvasArt';
import { detectWaterFeatureKind, renderWaterFeatureLivingVfx } from './vfx/livingWaterVfx';
import { drawSilkySteamRibbon, drawStoveCracklingSparks } from './vfx/livingWorldVfx';

const SWAY_FOLIAGE_VARIANTS = new Set<string>([
  'bonsai_pot', 'blossom_tree', 'gacha_trellis_bougainvillea', 'plat_fame_sakura_arch', 'seasonal_decor',
]);

function getFurnitureNudgePx(nudge: PlacedFurniture['nudge']): { nx: number; ny: number } {
  if (nudge === 'left') return { nx: -8, ny: 4 };
  if (nudge === 'right') return { nx: 8, ny: -4 };
  if (nudge === 'wall') return { nx: 0, ny: -8 };
  return { nx: 0, ny: 0 };
}

// ============================================================================
// RENDER NỘI THẤT V2.0 + HIGHLIGHT TƯƠNG TÁC + DỊCH GHẾ SÁT BÀN + LỬA BẾP ĐỘNG
// ============================================================================

const SPRITE_W = 196;
const SPRITE_H = 196;
const SPRITE_HI_DPI = 2;

export interface FurnitureRenderOptions {
  isSelected?: boolean;
  isHovered?: boolean;
  isTutorialTarget?: boolean;
  isGoldenHour?: boolean;
  isSeoulSpotlight?: boolean;
  offsetGx?: number;
  offsetGy?: number;
  effectiveRotation?: Direction;
  camZoom?: number;
  orbitalAuraQuality?: OrbitalAuraQuality;
  graphicsQuality?: GraphicsQualityPreset;
  enableFoodSteam?: boolean;
  elevationOffsetPx?: number;
  isOccupiedChair?: boolean;
  fadeEmptyBackrest?: boolean;
  suppressGameplayOverlay?: boolean;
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
    drawFootprintOutline(ctx, placed.gx, placed.gy, spanX, spanY, '#EA580C', `rgba(250, 204, 21, ${pulse.toFixed(3)})`);
  } else if (opts.isSelected) {
    drawFootprintOutline(ctx, placed.gx, placed.gy, spanX, spanY, '#F59E0B', 'rgba(245, 158, 11, 0.28)');
  } else if (opts.isSeoulSpotlight) {
    const pulse = 0.24 + Math.abs(Math.sin(timeSec * 4.5)) * 0.2;
    drawFootprintOutline(ctx, placed.gx, placed.gy, spanX, spanY, '#38BDF8', `rgba(244, 63, 94, ${pulse.toFixed(3)})`);
  } else if (opts.isHovered) {
    drawFootprintOutline(ctx, placed.gx, placed.gy, spanX, spanY, '#FACC15', 'rgba(254, 240, 138, 0.28)');
  }

  const elevPx = opts.elevationOffsetPx ?? 0;
  const nudgePx = getFurnitureNudgePx(placed.nudge);
  const drawOrigin = gridToWorld(placed.gx + offGx, placed.gy + offGy);
  const footCx = drawOrigin.wx + (spanX - spanY) * (HALF_W * 0.5) + nudgePx.nx;
  const footCy = drawOrigin.wy + (spanX + spanY) * (HALF_H * 0.5) - elevPx + nudgePx.ny;

  const gfxQ: GraphicsQualityPreset = opts.graphicsQuality ?? 'high';
  const isHighGfx = gfxQ !== 'medium';
  const isUltra = gfxQ === 'ultra';

  const drawX = drawOrigin.wx - FURN_ANCHOR_X + nudgePx.nx;
  const drawY = drawOrigin.wy - FURN_ANCHOR_Y - elevPx + nudgePx.ny;
  const v3FurnId = resolveFurnitureV3SpriteId(catalog, rot);
  // v3.1.5: Tắt chuyển động đung đưa tán lá (sway transform) ở mức Medium để tối ưu 60 FPS!
  const shouldSway = isHighGfx && !opts.suppressGameplayOverlay && SWAY_FOLIAGE_VARIANTS.has(catalog.visualVariant);
  let drewV3 = false;
  if (shouldSway) {
    // Đung đưa tán lá nhẹ theo gió, neo chặt tại chân chậu/gốc cây (footCx, footCy) -> không trượt đáy!
    const sway = Math.sin(timeSec * 1.65 + placed.gx * 1.3 + placed.gy * 0.9) * 0.028;
    ctx.save();
    ctx.translate(footCx, footCy);
    ctx.transform(1, 0, sway, 1, 0, 0);
    drewV3 = drawV3Sprite(ctx, v3FurnId, 0, 0);
    ctx.restore();
  } else {
    drewV3 = drawV3Sprite(ctx, v3FurnId, footCx, footCy);
    // Ghế quay lưng về camera (rot 2/3) khi TRỐNG vẽ liền lớp tựa lưng 3D (hạ nhẹ alpha nếu ngay phía sau có khách đang ngồi -> 0 che mặt!)
    if (drewV3 && catalog.category === 'chair' && !opts.isOccupiedChair && (rot === 2 || rot === 3) && catalog.visualVariant !== 'bamboo_stool') {
      if (opts.fadeEmptyBackrest) {
        const prevA = ctx.globalAlpha;
        ctx.globalAlpha = prevA * 0.36;
        drawV3Sprite(ctx, `${v3FurnId}_back`, footCx, footCy);
        ctx.globalAlpha = prevA;
      } else {
        drawV3Sprite(ctx, `${v3FurnId}_back`, footCx, footCy);
      }
    }
  }
  if (!drewV3 && !drawScultaFurnitureTrimmed(ctx, catalog, rot, drawX, drawY)) {
    const spriteKey = `furn_v213:${catalog.id}:rot${rot}`;
    const sprite = getCachedSprite(spriteKey, SPRITE_W * SPRITE_HI_DPI, SPRITE_H * SPRITE_HI_DPI, (sCtx) => {
      sCtx.save(); sCtx.scale(SPRITE_HI_DPI, SPRITE_HI_DPI); drawFurnitureSprite(sCtx, catalog, rot); sCtx.restore();
    });
    ctx.drawImage(sprite, drawX, drawY, SPRITE_W, SPRITE_H);
  }

  if (opts.suppressGameplayOverlay) {
    if (drewV3 && catalog.category === 'counter') {
      drawV3Sprite(ctx, `${v3FurnId}_glass`, footCx, footCy);
    }
    return;
  }

  const waterKind = detectWaterFeatureKind(catalog);
  if (waterKind) {
    renderWaterFeatureLivingVfx(ctx, placed, catalog, waterKind, timeSec, isHighGfx, elevPx, isUltra);
  }

  const allowSteam = opts.enableFoodSteam ?? true;
  const steamLayers = isUltra ? 3 : isHighGfx ? 2 : 1;
  if (catalog.category === 'stove' && placed.stoveState?.status === 'cooking') {
    drawAnimatedCookingFlames(ctx, drawOrigin.wx + nudgePx.nx, drawOrigin.wy - 1 - elevPx + nudgePx.ny, timeSec);
    if (isHighGfx) {
      drawStoveCracklingSparks(ctx, footCx, footCy - 34, timeSec, placed.gx + placed.gy, isHighGfx, isUltra);
    }
    if (allowSteam) drawSilkySteamRibbon(ctx, footCx, footCy - 40, timeSec, placed.gx * 1.4 + placed.gy, 1.12, 1.0, steamLayers);
  } else if (allowSteam && catalog.category === 'stove' && placed.stoveState?.status === 'ready') {
    drawSilkySteamRibbon(ctx, footCx, footCy - 38, timeSec * 0.82, placed.gx * 1.4 + placed.gy, 0.95, 0.85, steamLayers);
  } else if (isHighGfx && catalog.visualVariant === 'lantern_stand') {
    drawLanternGlow(ctx, drawOrigin.wx + nudgePx.nx, drawOrigin.wy - 46 - elevPx + nudgePx.ny, timeSec);
  }

  renderFurnitureGameplayOverlay(
    ctx, placed, catalog, nowMs, timeSec, Boolean(opts.isHovered), Boolean(opts.isSeoulSpotlight), allowSteam, elevPx
  );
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
  const footCx = topOrigin.wx + (spanX - spanY) * (HALF_W * 0.5);
  const footCy = topOrigin.wy + (spanX + spanY) * (HALF_H * 0.5);
  const drawX = topOrigin.wx - FURN_ANCHOR_X;
  const drawY = topOrigin.wy - FURN_ANCHOR_Y;

  ctx.save();
  ctx.globalAlpha = isValid ? 0.85 : 0.48;
  const v3GhostId = resolveFurnitureV3SpriteId(catalog, rotation);
  if (drawV3Sprite(ctx, v3GhostId, footCx, footCy)) {
    if (catalog.category === 'counter') drawV3Sprite(ctx, `${v3GhostId}_glass`, footCx, footCy);
    else if (catalog.category === 'chair' && (rotation === 2 || rotation === 3)) drawV3Sprite(ctx, `${v3GhostId}_back`, footCx, footCy);
  } else if (!drawScultaFurnitureTrimmed(ctx, catalog, rotation, drawX, drawY)) {
    const spriteKey = `furn_v213:${catalog.id}:rot${rotation}`;
    const sprite = getCachedSprite(spriteKey, SPRITE_W * SPRITE_HI_DPI, SPRITE_H * SPRITE_HI_DPI, (sCtx) => {
      sCtx.save();
      sCtx.scale(SPRITE_HI_DPI, SPRITE_HI_DPI);
      drawFurnitureSprite(sCtx, catalog, rotation);
      sCtx.restore();
    });
    ctx.drawImage(sprite, drawX, drawY, SPRITE_W, SPRITE_H);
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

  if (isPlatinumCanvas2DVariant(item.visualVariant)) {
    drawPlatinumFameFurniture(ctx, centerX, centerY, item, rot, spanX, spanY);
    return;
  }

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
  drawRadialSprite(ctx, getFlameGlowSprite(), wx, wy, 19, 9.5);

  // Gom 5 ngọn lửa ngoài + 5 lõi sáng vàng thành 2 lượt fill thay vì 10 lượt riêng lẻ
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  for (let i = -2; i <= 2; i++) {
    const flick = Math.sin(timeSec * 15 + i * 1.9) * 2.2;
    const fx = wx + i * 4.8;
    const fy = wy + Math.abs(i) * 0.7 - 2;
    ctx.moveTo(fx + 2.7, fy);
    ctx.ellipse(fx, fy, 2.7, 4.1 + flick * 0.45, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  for (let i = -2; i <= 2; i++) {
    const flick = Math.sin(timeSec * 15 + i * 1.9) * 2.2;
    const fx = wx + i * 4.8;
    const fy = wy + Math.abs(i) * 0.7 - 1.2;
    ctx.moveTo(fx + 1.3, fy);
    ctx.ellipse(fx, fy, 1.3, 2.1 + flick * 0.25, 0, 0, Math.PI * 2);
  }
  ctx.fill();
}

function drawLanternGlow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  timeSec: number
): void {
  const pulse = 24 + Math.sin(timeSec * 2.4) * 3;
  drawRadialSprite(ctx, getLanternGlowSprite(), wx, wy, pulse, pulse);
}

export function drawFootprintOutline(
  ctx: CanvasRenderingContext2D, gx: number, gy: number, spanX: number, spanY: number,
  strokeColor: string, fillColor: string
): void {
  const pTop = gridToWorld(gx, gy), pRight = gridToWorld(gx + spanX, gy);
  const pBottom = gridToWorld(gx + spanX, gy + spanY), pLeft = gridToWorld(gx, gy + spanY);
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
  ctx: CanvasRenderingContext2D, gx: number, gy: number, spanX: number, spanY: number,
  rot: Direction, color: string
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
