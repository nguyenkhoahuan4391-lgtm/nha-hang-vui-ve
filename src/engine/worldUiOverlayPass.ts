import { CATALOG_MAP } from '../constants/starterData';
import type { ArchitectLayout } from '../types/architect';
import { ELEVATION_STEP_PX } from '../types/architect';
import type { PlacedFurniture } from '../types/game';
import { getTileElevation } from './architect/architectGrid';
import type { CameraState } from './camera';
import { getRotatedSpan, gridToWorld, HALF_H, HALF_W, isWorldPointInViewport } from './isoMath';

// ============================================================================
// WORLD UI OVERLAY PASS V3.1.2 — NHÃN SỐ LƯỢNG QUẦY LINE LUÔN NỔI TRÊN CÙNG
// Vẽ SAU CÙNG (sau toàn bộ nội thất & nhân vật) -> TUYỆT ĐỐI KHÔNG BỊ CHE/CẮT!
// ============================================================================

const badgeCanvasCache = new Map<string, HTMLCanvasElement>();

function getOrBakeCounterBadgeCapsule(text: string, isLowStock: boolean): HTMLCanvasElement {
  const key = `${text}|${isLowStock ? 1 : 0}`;
  const hit = badgeCanvasCache.get(key);
  if (hit) return hit;

  const scale = 2;
  const padX = 7;
  const h = 17;
  const canvas = document.createElement('canvas');
  const measureCtx = canvas.getContext('2d');
  let textW = text.length * 7;
  if (measureCtx) {
    measureCtx.font = '800 10.5px "Nunito", "Segoe UI", sans-serif';
    textW = Math.ceil(measureCtx.measureText(text).width);
  }
  const w = Math.max(26, textW + padX * 2);
  canvas.width = (w + 6) * scale;
  canvas.height = (h + 6) * scale;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(scale, scale);
    const ox = 3;
    const oy = 3;

    // Bóng đổ mềm tạo chiều sâu nổi sạch trên mép kính
    ctx.fillStyle = 'rgba(42, 22, 10, 0.34)';
    ctx.beginPath();
    ctx.roundRect(ox, oy + 1.4, w, h, h * 0.5);
    ctx.fill();

    // Nền viên nang kem ấm / nâu ca-cao có viền sáng sắc nét
    const grad = ctx.createLinearGradient(ox, oy, ox, oy + h);
    if (isLowStock) {
      grad.addColorStop(0, '#B91C1C');
      grad.addColorStop(1, '#7F1D1D');
    } else {
      grad.addColorStop(0, '#5C351C');
      grad.addColorStop(1, '#3D2110');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(ox, oy, w, h, h * 0.5);
    ctx.fill();

    ctx.strokeStyle = isLowStock ? '#FCA5A5' : '#FDE68A';
    ctx.lineWidth = 1.65;
    ctx.stroke();

    // Vệt bóng mảnh ở mép trên viên nang
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.roundRect(ox + 3, oy + 1.5, w - 6, 3.2, 2);
    ctx.fill();

    ctx.font = '800 10.5px "Nunito", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFDF5';
    ctx.fillText(text, ox + w * 0.5, oy + h * 0.54);
  }

  if (badgeCanvasCache.size > 260) badgeCanvasCache.clear();
  badgeCanvasCache.set(key, canvas);
  return canvas;
}

export function renderWorldCounterBadgesPass(
  ctx: CanvasRenderingContext2D,
  furniture: readonly PlacedFurniture[],
  cam: CameraState,
  viewW: number,
  viewH: number,
  activeSpotlightUid: string | null,
  activeArchLayout: ArchitectLayout | null | undefined,
  hiddenMoveUid: string | null = null
): void {
  for (let i = 0; i < furniture.length; i++) {
    const placed = furniture[i];
    if (hiddenMoveUid && placed.uid === hiddenMoveUid) continue;
    const cs = placed.counterState;
    if (!cs || !cs.recipeId || cs.servingsRemaining <= 0) continue;
    const meta = CATALOG_MAP.get(placed.itemId);
    if (!meta || meta.category !== 'counter') continue;

    const { spanX, spanY } = getRotatedSpan(meta.width, meta.depth, placed.rotation);
    const elevPx = getTileElevation(activeArchLayout, placed.gx, placed.gy) * ELEVATION_STEP_PX;
    const topOrigin = gridToWorld(placed.gx, placed.gy);
    const nx = placed.nudge === 'left' ? -8 : placed.nudge === 'right' ? 8 : 0;
    const ny = placed.nudge === 'left' ? 4 : placed.nudge === 'right' ? -4 : placed.nudge === 'wall' ? -8 : 0;
    const footCx = topOrigin.wx + (spanX - spanY) * (HALF_W * 0.5) + nx;
    const footCy = topOrigin.wy + (spanX + spanY) * (HALF_H * 0.5) - elevPx + ny;

    if (!isWorldPointInViewport(footCx, footCy - 20, 70, 75, 40, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }

    // Đặt gọn gàng ngay góc dưới-phải mặt trước lồng kính -> không che món ăn & KHÔNG bị quầy khác che!
    const badgeX = Math.round(footCx + 19);
    const badgeY = Math.round(footCy - 17);
    const capsule = getOrBakeCounterBadgeCapsule(`×${cs.servingsRemaining}`, cs.servingsRemaining <= 5);
    const lw = capsule.width * 0.5;
    const lh = capsule.height * 0.5;
    ctx.drawImage(capsule, badgeX - lw * 0.5, badgeY - lh * 0.5, lw, lh);

    if (activeSpotlightUid === placed.uid) {
      const neon = getOrBakeCounterBadgeCapsule('NEON ×2.5', false);
      const nw = neon.width * 0.5;
      const nh = neon.height * 0.5;
      ctx.drawImage(neon, Math.round(footCx - nw * 0.5), Math.round(footCy - 66 - nh * 0.5), nw, nh);
    }
  }
}
