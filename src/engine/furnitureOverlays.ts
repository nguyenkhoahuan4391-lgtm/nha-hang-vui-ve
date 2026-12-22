import {
  drawExclusiveDishCounterSparkles,
  resolveLuxuryAuraTier,
} from '../canvas/luxuryAuraRenderer';
import { formatDurationVi } from '../constants/balance';
import { RECIPE_MAP } from '../data/recipes';
import type { FloatingText, FurnitureCatalogItem, PlacedFurniture } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { drawDishOnWorldSurface } from './dishRenderer';
import {
  drawCachedGoldenBellBadge,
  drawCachedStatusBubble,
  drawRadialSprite,
  getCharacterShadowSprite,
} from './fxSpriteCache';
import { drawV3Sprite, getV3FoodAnchor } from './graphics/v3AtlasLoader';
import { resolveFurnitureV3SpriteId } from './graphics/v3SpriteResolver';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W, tileCenterToWorld } from './isoMath';

// ============================================================================
// TÍN HIỆU TƯƠNG TÁC TRÊN SÀN QUÁN V3.1.0:
// Neo đĩa thức ăn 100% theo FoodSocket 3D + bóng tiếp xúc elip + bỏ kính 2D cũ
// ============================================================================

const durationTextCache = new Map<number, string>();
function drawCookingTimerPill(ctx: CanvasRenderingContext2D, cx: number, cy: number, remSec: number): void {
  let label = durationTextCache.get(remSec);
  if (!label) {
    if (durationTextCache.size > 400) durationTextCache.clear();
    label = formatDurationVi(remSec);
    durationTextCache.set(remSec, label);
  }
  drawCachedStatusBubble(ctx, cx, cy, label, '#FFF8EC', '#4A2E1B');
}

function drawDishContactShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number): void {
  drawRadialSprite(ctx, getCharacterShadowSprite(), cx, cy, rx, ry, 0.72);
}

export function renderFurnitureGameplayOverlay(
  ctx: CanvasRenderingContext2D,
  placed: PlacedFurniture,
  catalog: FurnitureCatalogItem,
  nowMs: number,
  timeSec: number,
  isHovered = false,
  isSeoulSpotlight = false,
  enableFoodSteam = true,
  elevationOffsetPx = 0
): void {
  const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, placed.rotation);
  const topOrigin = gridToWorld(placed.gx, placed.gy);
  const footCx = topOrigin.wx + (spanX - spanY) * (HALF_W * 0.5);
  const footCy = topOrigin.wy + (spanX + spanY) * (HALF_H * 0.5) - elevationOffsetPx;
  const spriteId = resolveFurnitureV3SpriteId(catalog, placed.rotation);
  const socket = getV3FoodAnchor(spriteId);

  if (catalog.category === 'stove') {
    const fx = footCx + (socket ? socket[0] : 0);
    const fy = footCy + (socket ? socket[1] : -38);
    renderStoveOverlay(ctx, fx, fy, footCx, footCy, placed, nowMs, timeSec, isHovered);
    return;
  }

  if (catalog.category === 'counter') {
    const fx = footCx + (socket ? socket[0] : 0);
    const fy = footCy + (socket ? socket[1] : -33);
    renderCounterOverlay(ctx, fx, fy, footCx, footCy, placed, spriteId, timeSec, isHovered, isSeoulSpotlight);
    return;
  }

  if (catalog.category === 'table') {
    const fx = footCx + (socket ? socket[0] : 0);
    const fy = footCy + (socket ? socket[1] : -32);
    renderTableOverlay(ctx, fx, fy, placed, spanX, spanY, timeSec, enableFoodSteam);
  }
}

function renderStoveOverlay(
  ctx: CanvasRenderingContext2D,
  foodX: number,
  foodY: number,
  footCx: number,
  footCy: number,
  placed: PlacedFurniture,
  nowMs: number,
  timeSec: number,
  isHovered: boolean
): void {
  const st = placed.stoveState;

  if (!st || st.status === 'idle' || !st.recipeId) {
    const bob = Math.sin(timeSec * 3.8 + placed.gx) * 1.6;
    drawStatusBubble(
      ctx,
      footCx,
      footCy - 55 + bob,
      '+ Nấu',
      isHovered ? '#FDE047' : '#FFFBEB',
      '#9A3412',
      '#EA580C'
    );
    return;
  }

  const recipe = RECIPE_MAP.get(st.recipeId);
  if (!recipe) return;

  drawDishContactShadow(ctx, foodX, foodY + 3, 12, 5.5);
  drawDishOnWorldSurface(ctx, recipe, foodX, foodY, 27, false);

  ctx.save();
  if (st.status === 'cooking' && st.startedAt && st.finishAt) {
    const total = Math.max(1000, st.finishAt - st.startedAt);
    const ratio = Math.min(1, Math.max(0, (nowMs - st.startedAt) / total));
    const remSec = Math.max(0, Math.ceil((st.finishAt - nowMs) / 1000));

    drawBar(ctx, foodX, foodY - 22, 40, ratio, '#16A34A', '#DCFCE7');
    drawCookingTimerPill(ctx, foodX, foodY - 32, remSec);
  } else if (st.status === 'ready') {
    const bounce = Math.sin(timeSec * 6.5) * 2.2;
    const blinkBright = Math.sin(timeSec * 9) > 0;
    drawCachedGoldenBellBadge(ctx, foodX, foodY - 26 + bounce, 'Chín!', blinkBright);
  } else if (st.status === 'leftover') {
    drawCachedStatusBubble(ctx, foodX, foodY - 24, `Chờ bưng ×${st.servingsReady}`, '#E0F2FE', '#0C4A6E', '#0284C7');
  }

  if (st.queuedRecipeId) {
    const qRec = RECIPE_MAP.get(st.queuedRecipeId);
    if (qRec) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.94)';
      ctx.beginPath();
      ctx.arc(foodX + 21, foodY - 12, 10, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, '#0284C7');
      drawDishOnWorldSurface(ctx, qRec, foodX + 21, foodY - 11, 17, false);
    }
  }
  ctx.restore();
}

function renderCounterOverlay(
  ctx: CanvasRenderingContext2D,
  foodX: number,
  foodY: number,
  footCx: number,
  footCy: number,
  placed: PlacedFurniture,
  v3SpriteId: string,
  timeSec: number,
  isHovered: boolean,
  isSeoulSpotlight = false
): void {
  const cs = placed.counterState;
  const glassFrontId = `${v3SpriteId}_glass`;
  if (!cs || !cs.recipeId || cs.servingsRemaining <= 0) {
    // Vẫn vẽ lồng kính mặt trước khi quầy đang trống để khung tủ liền mạch 100%
    drawV3Sprite(ctx, glassFrontId, footCx, footCy);
    if (isHovered) {
      drawStatusBubble(ctx, footCx, footCy - 56, 'Quầy trống', '#FFF8EC', '#7C5134');
    }
    return;
  }
  const recipe = RECIPE_MAP.get(cs.recipeId);
  if (!recipe) {
    drawV3Sprite(ctx, glassFrontId, footCx, footCy);
    return;
  }

  // Thứ tự kẹp 2 lớp v3.1.1: counter_back (đã vẽ) -> bóng đáy đĩa + món ăn bên trong -> counter_glass_front đè lên trên -> badge ở đáy chân quầy!
  drawDishContactShadow(ctx, foodX, foodY + 3.5, 13.5, 6.0);
  drawDishOnWorldSurface(ctx, recipe, foodX, foodY, 31, false);
  drawV3Sprite(ctx, glassFrontId, footCx, footCy);

  const dishAura = resolveLuxuryAuraTier(recipe.gachaRarity, recipe.isAchievementExclusive);
  if (dishAura) {
    drawExclusiveDishCounterSparkles(ctx, dishAura, foodX, foodY + 6, timeSec);
  }

  // Badge số đĩa gọn sát mép chân quầy phía dưới — tuyệt đối không che món hay che mặt kính!
  drawStatusBubble(ctx, footCx, footCy + 8, `×${cs.servingsRemaining}`, '#4A2B18', '#FEF3C7', '#F59E0B');
  if (isSeoulSpotlight) {
    drawStatusBubble(ctx, footCx, foodY - 26, 'NEON ×2.5', '#1E1B4B', '#38BDF8', '#F43F5E');
  }
}

function getTablePlateLayout(
  count: number,
  isBanquet: boolean
): { offsets: readonly [number, number][]; size: number } {
  const sx = isBanquet ? 1.35 : 1;
  if (count <= 1) return { offsets: [[0, 0]], size: 28 };
  if (count === 2) {
    return {
      offsets: [
        [-13 * sx, -3],
        [13 * sx, 2],
      ],
      size: 23,
    };
  }
  if (count === 3) {
    return {
      offsets: [
        [0, -7],
        [-14 * sx, 2],
        [14 * sx, 2],
      ],
      size: 21,
    };
  }
  return {
    offsets: [
      [0, -8],
      [-15 * sx, -1],
      [15 * sx, -1],
      [0, 6],
    ],
    size: 19,
  };
}

function renderTableOverlay(
  ctx: CanvasRenderingContext2D,
  foodX: number,
  foodY: number,
  placed: PlacedFurniture,
  spanX: number,
  spanY: number,
  timeSec: number,
  enableFoodSteam = true
): void {
  const dishes = placed.activeDishes ?? [];
  if (dishes.length > 0) {
    const shown = dishes.slice(0, 4);
    const { offsets, size } = getTablePlateLayout(shown.length, spanX > 1 || spanY > 1);
    for (let i = 0; i < shown.length; i++) {
      const rec = RECIPE_MAP.get(shown[i].recipeId);
      if (!rec) continue;
      const [ox, oy] = offsets[i];
      drawDishContactShadow(ctx, foodX + ox, foodY + oy + size * 0.20, size * 0.40, size * 0.19);
      drawDishOnWorldSurface(ctx, rec, foodX + ox, foodY + oy, size, false);
      if (enableFoodSteam && rec.visual.steamLevel > 0) {
        const sp = (timeSec * 0.7 + i * 0.37) % 1;
        const prevA = ctx.globalAlpha;
        ctx.fillStyle = '#FFFCF5';
        ctx.globalAlpha = prevA * Math.sin(sp * Math.PI) * 0.42;
        ctx.beginPath();
        ctx.arc(foodX + ox + Math.sin(timeSec * 2 + i) * 2.5, foodY + oy - 7 - sp * 11, 2.2 + sp * 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = prevA;
      }
    }
    return;
  }

  const dirty = placed.dirtyPlates ?? 0;
  if (dirty > 0) {
    ctx.save();
    const stackCount = Math.min(4, dirty);
    drawDishContactShadow(ctx, foodX, foodY + 4, 13, 6);
    if (!drawV3Sprite(ctx, 'ui_dirty_plates', foodX, foodY + 4, 0.56)) {
      for (let i = 0; i < stackCount; i++) {
        ctx.fillStyle = i === stackCount - 1 ? '#F8FAFC' : '#E2E8F0';
        ctx.beginPath();
        ctx.ellipse(foodX, foodY - i * 2.8, 10.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.35, ART_PALETTE.outlineDark);
      }
    }
    const bob = Math.sin(timeSec * 5 + placed.gx) * 1.6;
    drawStatusBubble(ctx, foodX, foodY - 16 - stackCount * 1.4 + bob, `Dọn ×${dirty}`, '#E0F2FE', '#0369A1', '#0284C7');
    ctx.restore();
  }
}

export function renderFloatingTexts(
  ctx: CanvasRenderingContext2D,
  items: readonly FloatingText[],
  nowMs: number
): void {
  ctx.save();
  ctx.font = '800 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';

  for (const item of items) {
    const age = (nowMs - item.bornAt) / 1450;
    if (age < 0 || age > 1) continue;
    const eased = 1 - Math.pow(1 - age, 2.4);
    const popScale = age < 0.16 ? 0.8 + (age / 0.16) * 0.34 : 1.14 - Math.min(0.14, (age - 0.16) * 0.45);
    const pos = tileCenterToWorld(item.gx, item.gy);
    const y = pos.wy - 36 - eased * 30;
    ctx.save();
    ctx.translate(pos.wx, y);
    ctx.scale(popScale, popScale);
    ctx.globalAlpha = age > 0.72 ? Math.max(0, 1 - (age - 0.72) / 0.28) : 1;
    ctx.lineWidth = 3.8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#FFFDF5';
    ctx.strokeText(item.text, 0, 0);
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function drawBar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  ratio: number,
  fillCol: string,
  bgCol: string
): void {
  const h = 6.5;
  const x = cx - width * 0.5;
  ctx.fillStyle = bgCol;
  ctx.beginPath();
  ctx.roundRect(x, cy, width, h, 3);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

  const innerW = Math.max(3, (width - 2) * ratio);
  ctx.fillStyle = fillCol;
  ctx.beginPath();
  ctx.roundRect(x + 1, cy + 1, innerW, h - 2, 2);
  ctx.fill();
}

function drawStatusBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bgCol: string,
  textCol: string,
  borderCol: string = ART_PALETTE.outlineDark
): void {
  drawCachedStatusBubble(ctx, cx, cy, text, bgCol, textCol, borderCol);
}
