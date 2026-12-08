import { formatDurationVi, FRESHNESS_WARNING_RATIO } from '../constants/balance';
import { RECIPE_MAP } from '../data/recipes';
import type { FloatingText, FurnitureCatalogItem, PlacedFurniture } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { drawDishOnWorldSurface } from './dishRenderer';
import { gridToWorld, tileCenterToWorld } from './isoMath';

// ============================================================================
// TÍN HIỆU TƯƠNG TÁC TRÊN SÀN QUÁN V2.0: "+ NẤU", CHUÔNG VÀNG, ĐỘ TƯƠI & DỌN ĐĨA
// ============================================================================

export function renderFurnitureGameplayOverlay(
  ctx: CanvasRenderingContext2D,
  placed: PlacedFurniture,
  catalog: FurnitureCatalogItem,
  nowMs: number,
  timeSec: number,
  isHovered = false
): void {
  const topOrigin = gridToWorld(placed.gx, placed.gy);

  if (catalog.category === 'stove') {
    renderStoveOverlay(ctx, topOrigin.wx, topOrigin.wy, placed, nowMs, timeSec, isHovered);
    return;
  }

  if (catalog.category === 'counter') {
    renderCounterOverlay(ctx, topOrigin.wx, topOrigin.wy, placed, isHovered);
    return;
  }

  if (catalog.category === 'table') {
    renderTableOverlay(ctx, topOrigin.wx, topOrigin.wy, placed, timeSec);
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

  // Bếp trống: luôn hiện bong bóng "+ Nấu" nhấp nhô mời người chơi chạm vào
  if (!st || st.status === 'idle' || !st.recipeId) {
    const bob = Math.sin(timeSec * 3.8 + placed.gx) * 2;
    drawStatusBubble(
      ctx,
      wx,
      wy - 42 + bob,
      '+ Nấu',
      isHovered ? '#FDE047' : '#FFFBEB',
      '#9A3412',
      '#EA580C'
    );
    return;
  }

  const recipe = RECIPE_MAP.get(st.recipeId);
  if (!recipe) return;

  const isSpoiled = st.status === 'spoiled';
  drawDishOnWorldSurface(ctx, recipe, wx, wy - 15, 32, isSpoiled);

  ctx.save();
  if (st.status === 'cooking' && st.startedAt && st.finishAt) {
    const total = Math.max(1000, st.finishAt - st.startedAt);
    const ratio = Math.min(1, Math.max(0, (nowMs - st.startedAt) / total));
    const remSec = Math.max(0, Math.ceil((st.finishAt - nowMs) / 1000));

    drawBar(ctx, wx, wy - 44, 48, ratio, '#16A34A', '#DCFCE7');
    drawStatusBubble(ctx, wx, wy - 55, formatDurationVi(remSec), '#FFF8EC', '#4A2E1B');
  } else if (st.status === 'ready') {
    // Chuông vàng nhấp nháy + Thanh đếm ngược độ tươi
    const bounce = Math.sin(timeSec * 6.5) * 2.8;
    const blinkBright = Math.sin(timeSec * 9) > 0;
    let freshRatio = 1;
    if (!st.antiSpoilProtected && st.finishAt && st.spoilAt) {
      const windowMs = Math.max(1000, st.spoilAt - st.finishAt);
      freshRatio = Math.min(1, Math.max(0, (st.spoilAt - nowMs) / windowMs));
    }
    const isWarning = !st.antiSpoilProtected && freshRatio <= FRESHNESS_WARNING_RATIO;
    const barFill = st.antiSpoilProtected ? '#0EA5E9' : isWarning ? '#F59E0B' : '#22C55E';

    drawBar(ctx, wx, wy - 43, 48, freshRatio, barFill, '#FFFBEB');
    drawGoldenBellBadge(
      ctx,
      wx,
      wy - 57 + bounce,
      st.antiSpoilProtected ? 'Bưng! (Khóa tươi)' : isWarning ? 'Sắp nguội!' : 'Chín! Bưng ra',
      blinkBright
    );
  } else if (st.status === 'spoiled') {
    const bob = Math.sin(timeSec * 4) * 1.8;
    drawStatusBubble(ctx, wx, wy - 49 + bob, 'Cháy! Chạm dọn', '#FEE2E2', '#991B1B', '#DC2626');
  }
  ctx.restore();
}

function renderCounterOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  placed: PlacedFurniture,
  isHovered: boolean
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

  drawDishOnWorldSurface(ctx, recipe, wx, wy - 11, 34, false);
  drawStatusBubble(ctx, wx + 15, wy - 31, `×${cs.servingsRemaining}`, '#FEF3C7', '#9A3412', '#D97706');
}

function renderTableOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  placed: PlacedFurniture,
  timeSec: number
): void {
  if (placed.activeDishId) {
    const recipe = RECIPE_MAP.get(placed.activeDishId);
    if (recipe) {
      drawDishOnWorldSurface(ctx, recipe, wx, wy - 5, 29, false);
      return;
    }
  }

  const dirty = placed.dirtyPlates ?? 0;
  if (dirty > 0) {
    ctx.save();
    for (let i = 0; i < Math.min(3, dirty); i++) {
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.ellipse(wx, wy - 3 - i * 3, 10, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
    }
    const bob = Math.sin(timeSec * 5 + placed.gx) * 2.2;
    drawStatusBubble(
      ctx,
      wx,
      wy - 26 + bob,
      `Dọn đĩa ×${dirty}`,
      '#E0F2FE',
      '#0369A1',
      '#0284C7'
    );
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
    const age = (nowMs - item.bornAt) / 1400;
    if (age < 0 || age > 1) continue;
    const pos = tileCenterToWorld(item.gx, item.gy);
    const y = pos.wy - 34 - age * 26;
    ctx.globalAlpha = 1 - age * age;
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#FFF8EC';
    ctx.strokeText(item.text, pos.wx, y);
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, pos.wx, y);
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

function drawGoldenBellBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bright: boolean
): void {
  ctx.save();
  ctx.font = '800 9.5px "Segoe UI", sans-serif';
  const textW = ctx.measureText(text).width;
  const totalW = textW + 24;
  const left = cx - totalW * 0.5;

  ctx.fillStyle = bright ? '#FDE047' : '#FACC15';
  ctx.beginPath();
  ctx.roundRect(left, cy - 9, totalW, 16, 7);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Quả chuông vàng vẽ tay bên trái nhãn
  const bx = left + 9;
  ctx.fillStyle = '#EA580C';
  ctx.beginPath();
  ctx.arc(bx, cy - 1, 3.8, Math.PI, 0);
  ctx.lineTo(bx + 4.5, cy + 3);
  ctx.lineTo(bx - 4.5, cy + 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#4A2E1B';
  ctx.textAlign = 'left';
  ctx.fillText(text, left + 16, cy + 2.5);
  ctx.restore();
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
  ctx.save();
  ctx.font = '800 9.5px "Segoe UI", sans-serif';
  const padX = 6.5;
  const w = ctx.measureText(text).width + padX * 2;
  ctx.fillStyle = bgCol;
  ctx.beginPath();
  ctx.roundRect(cx - w * 0.5, cy - 8.5, w, 15, 6);
  ctx.fill();
  strokeHandDrawn(ctx, 1.4, borderCol);

  ctx.fillStyle = textCol;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + 2.5);
  ctx.restore();
}
