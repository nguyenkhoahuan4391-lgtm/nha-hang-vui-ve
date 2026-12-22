import {
  drawExclusiveDishCounterSparkles,
  resolveLuxuryAuraTier,
} from '../canvas/luxuryAuraRenderer';
import { formatDurationVi } from '../constants/balance';
import { RECIPE_MAP } from '../data/recipes';
import type { FloatingText, FurnitureCatalogItem, PlacedFurniture } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { drawDishOnWorldSurface } from './dishRenderer';
import { drawCachedGoldenBellBadge, drawCachedStatusBubble } from './fxSpriteCache';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W, tileCenterToWorld } from './isoMath';

// Cache chuỗi đồng hồ theo giây nguyên + blit pill cache -> 0 fillText trong vòng lặp 60 FPS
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

// ============================================================================
// TÍN HIỆU TƯƠNG TÁC TRÊN SÀN QUÁN V2.0.2: KHÔNG THIU/CHÁY & VẼ ĐỦ 1-4 MÓN TRÊN BÀN
// ============================================================================

export function renderFurnitureGameplayOverlay(
  ctx: CanvasRenderingContext2D,
  placed: PlacedFurniture,
  catalog: FurnitureCatalogItem,
  nowMs: number,
  timeSec: number,
  isHovered = false,
  isSeoulSpotlight = false,
  enableFoodSteam = true
): void {
  const topOrigin = gridToWorld(placed.gx, placed.gy);

  if (catalog.category === 'stove') {
    renderStoveOverlay(ctx, topOrigin.wx, topOrigin.wy, placed, nowMs, timeSec, isHovered);
    return;
  }

  if (catalog.category === 'counter') {
    renderCounterOverlay(ctx, topOrigin.wx, topOrigin.wy, placed, timeSec, isHovered, isSeoulSpotlight);
    return;
  }

  if (catalog.category === 'table') {
    const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, placed.rotation);
    const tableCx = topOrigin.wx + (spanX - spanY) * (HALF_W * 0.5);
    const tableCy = topOrigin.wy + (spanX + spanY - 2) * (HALF_H * 0.5);
    renderTableOverlay(ctx, tableCx, tableCy, placed, spanX, spanY, timeSec, enableFoodSteam);
  }
}

function renderStoveOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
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
      wx,
      wy - 35 + bob,
      '+ Nấu',
      isHovered ? '#FDE047' : '#FFFBEB',
      '#9A3412',
      '#EA580C'
    );
    return;
  }

  const recipe = RECIPE_MAP.get(st.recipeId);
  if (!recipe) return;

  drawDishOnWorldSurface(ctx, recipe, wx, wy - 7, 27, false);

  ctx.save();
  if (st.status === 'cooking' && st.startedAt && st.finishAt) {
    const total = Math.max(1000, st.finishAt - st.startedAt);
    const ratio = Math.min(1, Math.max(0, (nowMs - st.startedAt) / total));
    const remSec = Math.max(0, Math.ceil((st.finishAt - nowMs) / 1000));

    drawBar(ctx, wx, wy - 36, 40, ratio, '#16A34A', '#DCFCE7');
    drawCookingTimerPill(ctx, wx, wy - 46, remSec);
  } else if (st.status === 'ready') {
    const bounce = Math.sin(timeSec * 6.5) * 2.2;
    const blinkBright = Math.sin(timeSec * 9) > 0;
    drawCachedGoldenBellBadge(ctx, wx, wy - 39 + bounce, 'Chín!', blinkBright);
  } else if (st.status === 'leftover') {
    drawCachedStatusBubble(ctx, wx, wy - 37, `Chờ bưng ×${st.servingsReady}`, '#E0F2FE', '#0C4A6E', '#0284C7');
  }

  // Biểu tượng món chờ nhỏ của Bếp Nướng Đá Liên Hoàn Hanok (1-Slot Auto-Queue)
  if (st.queuedRecipeId) {
    const qRec = RECIPE_MAP.get(st.queuedRecipeId);
    if (qRec) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.94)';
      ctx.beginPath();
      ctx.arc(wx + 21, wy - 20, 10, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, '#0284C7');
      drawDishOnWorldSurface(ctx, qRec, wx + 21, wy - 19, 17, false);
    }
  }
  ctx.restore();
}

function renderCounterOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  placed: PlacedFurniture,
  timeSec: number,
  isHovered: boolean,
  isSeoulSpotlight = false
): void {
  const cs = placed.counterState;
  if (!cs || !cs.recipeId || cs.servingsRemaining <= 0) {
    if (isHovered) {
      drawStatusBubble(ctx, wx, wy - 38, 'Quầy trống', '#FFF8EC', '#7C5134');
    }
    return;
  }
  const recipe = RECIPE_MAP.get(cs.recipeId);
  if (!recipe) return;

  drawDishOnWorldSurface(ctx, recipe, wx, wy - 11, 32, false);
  const dishAura = resolveLuxuryAuraTier(recipe.gachaRarity, recipe.isAchievementExclusive);
  if (dishAura) {
    drawExclusiveDishCounterSparkles(ctx, dishAura, wx, wy, timeSec);
  }

  // Lớp phản chiếu kính trong suốt nhẹ lên mặt quầy trưng bày thức ăn
  ctx.save();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
  ctx.beginPath();
  ctx.moveTo(wx - 17, wy - 17);
  ctx.lineTo(wx + 17, wy - 17);
  ctx.lineTo(wx + 13, wy - 3);
  ctx.lineTo(wx - 13, wy - 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(wx - 10, wy - 15);
  ctx.lineTo(wx - 4, wy - 6);
  ctx.moveTo(wx - 3, wy - 15);
  ctx.lineTo(wx + 1, wy - 9);
  ctx.stroke();
  ctx.restore();

  // Đặt badge số đĩa chính giữa mặt đáy quầy -> không đè bảng hiệu và không bị quầy kề bên che mép
  drawStatusBubble(ctx, wx, wy + 12, `×${cs.servingsRemaining}`, '#4A2E1B', '#FEF3C7', '#F59E0B');
  if (isSeoulSpotlight) {
    drawStatusBubble(ctx, wx, wy - 40, 'NEON ×2.5', '#1E1B4B', '#38BDF8', '#F43F5E');
  }
}

function getTablePlateLayout(
  count: number,
  isBanquet: boolean
): { offsets: readonly [number, number][]; size: number } {
  const sx = isBanquet ? 1.35 : 1;
  if (count <= 1) {
    return { offsets: [[0, -5]], size: 28 };
  }
  if (count === 2) {
    return {
      offsets: [
        [-13 * sx, -7],
        [13 * sx, -3],
      ],
      size: 23,
    };
  }
  if (count === 3) {
    return {
      offsets: [
        [0, -11],
        [-14 * sx, -2],
        [14 * sx, -2],
      ],
      size: 21,
    };
  }
  return {
    offsets: [
      [0, -12],
      [-15 * sx, -5],
      [15 * sx, -5],
      [0, 2],
    ],
    size: 19,
  };
}

function renderTableOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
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
      // Bóng đĩa tiếp xúc mềm + hơi ấm nhẹ bay lên từ đĩa món nóng trên bàn (bật ở mức High)
      ctx.fillStyle = 'rgba(58, 33, 16, 0.22)';
      ctx.beginPath();
      ctx.ellipse(wx + ox, wy + oy + size * 0.22, size * 0.38, size * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      drawDishOnWorldSurface(ctx, rec, wx + ox, wy + oy, size, false);
      if (enableFoodSteam && rec.visual.steamLevel > 0) {
        const sp = (timeSec * 0.7 + i * 0.37) % 1;
        const prevA = ctx.globalAlpha;
        ctx.fillStyle = '#FFFCF5';
        ctx.globalAlpha = prevA * Math.sin(sp * Math.PI) * 0.42;
        ctx.beginPath();
        ctx.arc(wx + ox + Math.sin(timeSec * 2 + i) * 2.5, wy + oy - 7 - sp * 11, 2.2 + sp * 1.8, 0, Math.PI * 2);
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
    if (!drawV3Sprite(ctx, 'ui_dirty_plates', wx, wy + 2, 0.56)) {
      for (let i = 0; i < stackCount; i++) {
        ctx.fillStyle = i === stackCount - 1 ? '#F8FAFC' : '#E2E8F0';
        ctx.beginPath();
        ctx.ellipse(wx, wy - 3 - i * 2.8, 10.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.35, ART_PALETTE.outlineDark);
      }
    }
    const bob = Math.sin(timeSec * 5 + placed.gx) * 1.6;
    drawStatusBubble(ctx, wx, wy - 17 - stackCount * 1.4 + bob, `Dọn ×${dirty}`, '#E0F2FE', '#0369A1', '#0284C7');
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
