import type { FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, getCachedSprite, shadeHex, strokeHandDrawn } from './artPalette';
import {
  drawCounterBody,
  drawStoveBody,
  drawTableBody,
  FURN_ANCHOR_X,
  FURN_ANCHOR_Y,
} from './furnitureCoreShapes';
import { drawChairBody, drawDecorBody, drawWcBooth } from './furnitureDecorShapes';
import { drawGachaLuxurySurfaceMotif } from './gachaLuxuryMotifs';
import { getScultaFurnitureSprite, isScultaHardSurfaceVariant } from './furnitureScultaRenderer';
import { HALF_H, HALF_W } from './isoMath';
import { drawPlatinumFameFurniture, isPlatinumCanvas2DVariant } from './platinumCanvasArt';

// ============================================================================
// BỘ VẼ HÌNH THẬT NỘI THẤT 96x96 ĐỒNG BỘ 1:1 VỚI SCULTA-3D SVG (O(1) CACHE)
// ============================================================================

export const FURN_ICON_SIZE = 128;

export function getFurnitureIconSprite(item: FurnitureCatalogItem): HTMLCanvasElement {
  if (isScultaHardSurfaceVariant(item.visualVariant)) {
    const scultaSprite = getScultaFurnitureSprite(item, 0);
    if (scultaSprite) {
      return getCachedSprite(`furn_sculta_icon_v215:${item.id}`, FURN_ICON_SIZE, FURN_ICON_SIZE, (ctx) => {
        ctx.clearRect(0, 0, FURN_ICON_SIZE, FURN_ICON_SIZE);
        const isBanquet = item.width > 1 || item.depth > 1;
        const isTall =
          item.visualVariant === 'lantern_stand' ||
          item.visualVariant === 'blossom_tree' ||
          item.visualVariant === 'wc_booth' ||
          item.visualVariant === 'gacha_arch_lantern' ||
          item.visualVariant === 'gacha_trellis_bougainvillea' ||
          item.visualVariant === 'gacha_table_parasol' ||
          item.visualVariant === 'gacha_fountain_lion' ||
          item.visualVariant === 'gacha_booth';
        if (isBanquet) {
          ctx.drawImage(scultaSprite, 74, 210, 290, 178, 4, 24, 120, 82);
        } else if (isTall) {
          ctx.drawImage(scultaSprite, 108, 128, 176, 216, 12, 4, 104, 120);
        } else if (item.category === 'chair') {
          ctx.drawImage(scultaSprite, 134, 198, 124, 146, 14, 10, 100, 112);
        } else {
          ctx.drawImage(scultaSprite, 108, 182, 176, 168, 8, 8, 112, 112);
        }
        // Đồng bộ họa tiết Luxury mảnh tinh tế vào icon Kho đồ / Quay hòm / Inspect
        if (item.gachaRarity) {
          ctx.save();
          ctx.translate(FURN_ICON_SIZE * 0.5, isTall ? 104 : isBanquet ? 86 : 92);
          ctx.scale(isBanquet ? 1.15 : 1.25, isBanquet ? 1.15 : 1.25);
          drawGachaLuxurySurfaceMotif(ctx, item, 0, 0, item.width, item.depth, 0.5, false);
          ctx.restore();
        }
      });
    }
  }

  return getCachedSprite(`furn_icon_v213:${item.id}`, FURN_ICON_SIZE, FURN_ICON_SIZE, (ctx) => {
    ctx.clearRect(0, 0, FURN_ICON_SIZE, FURN_ICON_SIZE);
    ctx.save();
    ctx.scale(FURN_ICON_SIZE / 96, FURN_ICON_SIZE / 96);

    if (item.category === 'floor') {
      drawFloorPreviewIcon(ctx, item);
      ctx.restore();
      return;
    }
    if (item.category === 'wall') {
      drawWallPreviewIcon(ctx, item);
      ctx.restore();
      return;
    }

    ctx.save();
    if (isPlatinumCanvas2DVariant(item.visualVariant)) {
      if (item.category === 'table') {
        const spanX = item.width;
        const spanY = item.depth;
        const origCx = FURN_ANCHOR_X + (spanX - spanY) * (HALF_W * 0.5);
        const origCy = FURN_ANCHOR_Y + (spanX + spanY) * (HALF_H * 0.5);
        ctx.translate(48, 56);
        ctx.scale(0.72, 0.72);
        ctx.translate(-origCx, -origCy + 8);
        drawShadow(ctx, origCx, origCy + 2, 26 * Math.max(spanX, spanY), 12);
        drawPlatinumFameFurniture(ctx, origCx, origCy, item, 0, spanX, spanY);
      } else {
        const isTallDecor = item.category === 'decor';
        ctx.translate(48, isTallDecor ? 78 : 66);
        ctx.scale(isTallDecor ? 1.04 : 1.02, isTallDecor ? 1.04 : 1.02);
        drawShadow(ctx, 0, 3, 24, 11);
        drawPlatinumFameFurniture(ctx, 0, 0, item, 0, item.width, item.depth);
      }
    } else if (item.category === 'table') {
      const spanX = item.width;
      const spanY = item.depth;
      const scale = spanX > 1 || spanY > 1 ? 0.72 : 0.96;
      const origCx = FURN_ANCHOR_X + (spanX - spanY) * (HALF_W * 0.5);
      const origCy = FURN_ANCHOR_Y + (spanX + spanY) * (HALF_H * 0.5);
      ctx.translate(48, 56);
      ctx.scale(scale, scale);
      ctx.translate(-origCx, -origCy + 8);
      drawShadow(ctx, origCx, origCy + 2, 26 * Math.max(spanX, spanY), 12);
      drawTableBody(ctx, item, spanX, spanY);
    } else if (item.category === 'stove') {
      ctx.translate(48, 66);
      ctx.scale(1.06, 1.06);
      drawShadow(ctx, 0, 3, 25, 11);
      drawStoveBody(ctx, 0, 0, item, 0);
    } else if (item.category === 'counter') {
      ctx.translate(48, 67);
      ctx.scale(1.02, 1.02);
      drawShadow(ctx, 0, 3, 27, 12);
      drawCounterBody(ctx, 0, 0, item, 0);
    } else if (item.category === 'chair') {
      ctx.translate(48, 66);
      ctx.scale(1.26, 1.26);
      drawShadow(ctx, 0, 3, 15, 7.5);
      drawChairBody(ctx, 0, 0, item, 0);
    } else if (item.category === 'wc') {
      ctx.translate(48, 79);
      ctx.scale(0.95, 0.95);
      drawShadow(ctx, 0, 3, 22, 10);
      drawWcBooth(ctx, 0, 0, item, 0);
    } else {
      const isTall =
        item.visualVariant === 'lantern_stand' ||
        item.visualVariant === 'blossom_tree' ||
        item.visualVariant === 'seasonal_decor';
      ctx.translate(48, isTall ? 80 : 74);
      ctx.scale(isTall ? 1.0 : 1.08, isTall ? 1.0 : 1.08);
      drawShadow(ctx, 0, 3, 18, 9);
      drawDecorBody(ctx, 0, 0, item, 0);
    }
    ctx.restore();
    ctx.restore();
  });
}

function drawShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): void {
  ctx.fillStyle = ART_PALETTE.shadowAmbient;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFloorPreviewIcon(ctx: CanvasRenderingContext2D, item: FurnitureCatalogItem): void {
  const cx = 48;
  const topY = 22;
  const rx = 36;
  const ry = 18;
  const thick = 7;

  drawShadow(ctx, cx, topY + ry * 2 + 6, 32, 10);

  // Độ dày viên gạch sàn 3D
  ctx.fillStyle = shadeHex(item.secondaryColor, -14);
  ctx.beginPath();
  ctx.moveTo(cx - rx, topY + ry);
  ctx.lineTo(cx, topY + ry * 2);
  ctx.lineTo(cx + rx, topY + ry);
  ctx.lineTo(cx + rx, topY + ry + thick);
  ctx.lineTo(cx, topY + ry * 2 + thick);
  ctx.lineTo(cx - rx, topY + ry + thick);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // 4 ô gạch bàn cờ thu nhỏ
  const subRx = rx * 0.5;
  const subRy = ry * 0.5;
  const tiles = [
    { x: cx, y: topY, alt: false },
    { x: cx + subRx, y: topY + subRy, alt: true },
    { x: cx - subRx, y: topY + subRy, alt: true },
    { x: cx, y: topY + ry, alt: false },
  ];
  for (const t of tiles) {
    ctx.fillStyle = t.alt ? item.secondaryColor : item.primaryColor;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + subRx, t.y + subRy);
    ctx.lineTo(t.x, t.y + subRy * 2);
    ctx.lineTo(t.x - subRx, t.y + subRy);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, 'rgba(92, 58, 33, 0.42)');
  }

  ctx.fillStyle = `${item.accentColor}4D`;
  ctx.beginPath();
  ctx.moveTo(cx, topY + ry - 6);
  ctx.lineTo(cx + 12, topY + ry);
  ctx.lineTo(cx, topY + ry + 6);
  ctx.lineTo(cx - 12, topY + ry);
  ctx.closePath();
  ctx.fill();
  drawGlossHighlight(ctx, cx - 8, topY + ry - 4, 7, 2.5, -0.4, 0.38);
}

function drawWallPreviewIcon(ctx: CanvasRenderingContext2D, item: FurnitureCatalogItem): void {
  drawShadow(ctx, 48, 81, 30, 8);

  // Tấm tường 2.5D có mặt đỉnh dày, len chân tường & ô cửa sổ nhỏ
  ctx.fillStyle = item.primaryColor;
  ctx.beginPath();
  ctx.moveTo(20, 26);
  ctx.lineTo(74, 34);
  ctx.lineTo(74, 78);
  ctx.lineTo(20, 70);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

  // Mặt đỉnh tường dày 3D + Cạnh hồi
  ctx.fillStyle = shadeHex(item.accentColor, 22);
  ctx.beginPath();
  ctx.moveTo(20, 26);
  ctx.lineTo(28, 19);
  ctx.lineTo(82, 27);
  ctx.lineTo(74, 34);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  ctx.fillStyle = shadeHex(item.secondaryColor, -14);
  ctx.beginPath();
  ctx.moveTo(74, 34);
  ctx.lineTo(82, 27);
  ctx.lineTo(82, 71);
  ctx.lineTo(74, 78);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Len chân tường
  ctx.fillStyle = item.accentColor;
  ctx.beginPath();
  ctx.moveTo(20, 62);
  ctx.lineTo(74, 70);
  ctx.lineTo(74, 78);
  ctx.lineTo(20, 70);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

  // Cửa sổ kính xanh thu nhỏ
  ctx.fillStyle = '#BAE6FD';
  ctx.beginPath();
  ctx.moveTo(35, 36);
  ctx.lineTo(58, 40);
  ctx.lineTo(58, 57);
  ctx.lineTo(35, 53);
  ctx.closePath();
  ctx.fill();
  strokeHandDrawn(ctx, 2.2, item.accentColor);
}
