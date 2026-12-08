import { formatDurationVi, FRESHNESS_WARNING_RATIO } from '../constants/balance';
import { RECIPE_MAP } from '../data/recipes';
import type { FloatingText, FurnitureCatalogItem, PlacedFurniture } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import { drawDishOnWorldSurface } from './dishRenderer';
import { gridToWorld, tileCenterToWorld } from './isoMath';

// ============================================================================
// HIỂN THỊ MÓN ĂN VẼ TAY TRỰC TIẾP TRÊN BẾP, QUẦY, BÀN ĂN & CHỮ NỔI +XU/+EXP
// ============================================================================

export function renderFurnitureGameplayOverlay(
  ctx: CanvasRenderingContext2D,
  placed: PlacedFurniture,
  catalog: FurnitureCatalogItem,
  nowMs: number,
  timeSec: number
): void {
  const topOrigin = gridToWorld(placed.gx, placed.gy);

  if (catalog.category === 'stove' && placed.stoveState?.recipeId) {
    renderStoveOverlay(ctx, topOrigin.wx, topOrigin.wy, placed, nowMs, timeSec);
    return;
  }

  if (catalog.category === 'counter' && placed.counterState?.recipeId && placed.counterState.servingsRemaining > 0) {
    renderCounterOverlay(ctx, topOrigin.wx, topOrigin.wy, placed);
    return;
  }

  if (catalog.category === 'table') {
    renderTableOverlay(ctx, topOrigin.wx, topOrigin.wy, placed);
  }
}

function renderStoveOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  placed: PlacedFurniture,
  nowMs: number,
  timeSec: number
): void {
  const st = placed.stoveState!;
  const recipe = st.recipeId ? RECIPE_MAP.get(st.recipeId) : undefined;
  if (!recipe) return;

  const isSpoiled = st.status === 'spoiled';
  drawDishOnWorldSurface(ctx, recipe, wx, wy - 18, 36, isSpoiled);

  ctx.save();
  if (st.status === 'cooking' && st.startedAt && st.finishAt) {
    const total = Math.max(1000, st.finishAt - st.startedAt);
    const ratio = Math.min(1, Math.max(0, (nowMs - st.startedAt) / total));
    const remSec = Math.max(0, Math.ceil((st.finishAt - nowMs) / 1000));

    drawBar(ctx, wx, wy - 44, 46, ratio, '#16A34A', '#DCFCE7');
    drawTinyLabel(ctx, wx, wy - 53, formatDurationVi(remSec), '#FFF8EC', '#4A2E1B');
  } else if (st.status === 'ready') {
    // Chuông vàng nhấp nhô báo món chín + Thanh đếm ngược thời gian tươi (<25% đổi vàng cảnh báo)
    const bounce = Math.sin(timeSec * 6) * 2.5;
    let freshRatio = 1;
    if (!st.antiSpoilProtected && st.finishAt && st.spoilAt) {
      const windowMs = Math.max(1000, st.spoilAt - st.finishAt);
      freshRatio = Math.min(1, Math.max(0, (st.spoilAt - nowMs) / windowMs));
    }
    const isWarning = !st.antiSpoilProtected && freshRatio <= FRESHNESS_WARNING_RATIO;
    const barFill = st.antiSpoilProtected ? '#0EA5E9' : isWarning ? '#F59E0B' : '#22C55E';

    drawBar(ctx, wx, wy - 43, 46, freshRatio, barFill, '#FFFBEB');
    drawTinyLabel(
      ctx,
      wx,
      wy - 55 + bounce,
      st.antiSpoilProtected ? '🔔 Bưng! (Khóa tươi)' : isWarning ? '🔔 Sắp nguội!' : '🔔 Chín! Bưng ngay',
      isWarning ? '#FEF08A' : '#FACC15',
      '#4A2E1B'
    );
  } else if (st.status === 'spoiled') {
    drawTinyLabel(ctx, wx, wy - 48, '💨 Cháy! Chạm dọn', '#FEE2E2', '#991B1B');
  }
  ctx.restore();
}

function renderCounterOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  placed: PlacedFurniture
): void {
  const cs = placed.counterState!;
  const recipe = cs.recipeId ? RECIPE_MAP.get(cs.recipeId) : undefined;
  if (!recipe) return;

  drawDishOnWorldSurface(ctx, recipe, wx, wy - 14, 38, false);
  drawTinyLabel(ctx, wx + 15, wy - 29, `×${cs.servingsRemaining}`, '#FFFBEB', '#4A2E1B');
}

function renderTableOverlay(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  placed: PlacedFurniture
): void {
  if (placed.activeDishId) {
    const recipe = RECIPE_MAP.get(placed.activeDishId);
    if (recipe) {
      drawDishOnWorldSurface(ctx, recipe, wx, wy - 6, 30, false);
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
    drawTinyLabel(ctx, wx + 12, wy - 16, `Đĩa bẩn ×${dirty}`, '#E0F2FE', '#0369A1');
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
  const h = 6;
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

function drawTinyLabel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bgCol: string,
  textCol: string
): void {
  ctx.save();
  ctx.font = '700 9.5px "Segoe UI", sans-serif';
  const padX = 5;
  const w = ctx.measureText(text).width + padX * 2;
  ctx.fillStyle = bgCol;
  ctx.beginPath();
  ctx.roundRect(cx - w * 0.5, cy - 8, w, 14, 5);
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

  ctx.fillStyle = textCol;
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + 2.5);
  ctx.restore();
}
