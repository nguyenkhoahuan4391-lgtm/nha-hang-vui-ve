import type { FurnitureCatalogItem } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from './artPalette';
import { drawRadialSprite, getKyotoMoonGlowSprite } from './fxSpriteCache';
import { drawV222LuxurySurfaceMotif } from './gachaLuxuryMotifsV222';

// ============================================================================
// HỌA TIẾT LUXURY TINH TẾ (REFINED LUXURY — KHÔNG CHÓI, KHÔNG LỐ) CHO 10 NỘI THẤT HÒM
// ============================================================================

export function drawGachaLuxurySurfaceMotif(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  cx: number,
  cy: number,
  spanX: number,
  spanY: number,
  timeSec: number,
  isGoldenHour = false
): void {
  if (!item.gachaRarity && !item.isAchievementExclusive) return;
  const v = item.visualVariant;
  ctx.save();

  // Viền chân đế ánh kim/ngọc bích mảnh rất tiết chế (thay cho vầng hào quang mờ dày)
  const rimCol = item.isAchievementExclusive
    ? 'rgba(16, 185, 129, 0.45)'
    : item.gachaRarity === 'gold'
      ? 'rgba(217, 119, 6, 0.42)'
      : item.gachaRarity === 'red'
        ? 'rgba(190, 18, 60, 0.34)'
        : 'rgba(126, 34, 206, 0.30)';
  const rx = (spanX > 1 || spanY > 1 ? 36 : 24);
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3, rx, rx * 0.48, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (drawV222LuxurySurfaceMotif(ctx, item, cx, cy, spanX, spanY, timeSec)) {
    ctx.restore();
    return;
  }

  if (v === 'gacha_table_imperial') {
    // Khăn nhung đỏ viền chỉ vàng 24K đôi & 4 đinh hoa góc cổ điển
    const w = spanX > 1 || spanY > 1 ? 34 : 21;
    const h = w * 0.48;
    const ty = cy - 17;
    ctx.fillStyle = 'rgba(153, 27, 27, 0.86)';
    ctx.beginPath();
    ctx.moveTo(cx, ty - h * 0.62);
    ctx.lineTo(cx + w * 0.62, ty);
    ctx.lineTo(cx, ty + h * 0.62);
    ctx.lineTo(cx - w * 0.62, ty);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.35, '#F59E0B');

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(cx, ty - h * 0.44);
    ctx.lineTo(cx + w * 0.44, ty);
    ctx.lineTo(cx, ty + h * 0.44);
    ctx.lineTo(cx - w * 0.44, ty);
    ctx.closePath();
    ctx.stroke();

    for (const [dx, dy] of [[0, -h * 0.52], [w * 0.52, 0], [0, h * 0.52], [-w * 0.52, 0]]) {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cx + dx, ty + dy, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (v === 'gacha_fountain_lion') {
    // Vành đá cẩm thạch khảm chỉ vàng + giọt nước pha lê rơi êm vào lòng hồ
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 11, 18.5, 8.8, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 12, 14.5, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E0F2FE';
    for (let i = 0; i < 3; i++) {
      const p = (timeSec * 0.9 + i * 0.33) % 1;
      const side = i === 1 ? 0 : i === 0 ? -1 : 1;
      const wx = cx + side * (3 + p * 8.5);
      const wy = cy - 30 + p * p * 18;
      ctx.globalAlpha = 0.85 - p * 0.55;
      ctx.beginPath();
      ctx.arc(wx, wy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Báo hiệu Giờ Vàng dịu mắt CHỈ xoay quanh riêng phạm vi Đài Phun Nước (không phủ vàng sàn)
    if (isGoldenHour) {
      for (let i = 0; i < 5; i++) {
        const ang = timeSec * 1.45 + i * ((Math.PI * 2) / 5);
        const sx = cx + Math.cos(ang) * 23;
        const sy = cy - 22 + Math.sin(ang * 1.2) * 11;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(254, 249, 195, 0.9)';
        ctx.beginPath();
        ctx.arc(sx, sy, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (v === 'gacha_stove_dragon') {
    // Khung chỉ vàng chạm mây rồng mảnh & đinh đồng bóng trên thân bếp
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 10);
    ctx.quadraticCurveTo(cx, cy - 15, cx + 13, cy - 10);
    ctx.stroke();
    for (const [dx, dy] of [[-12, -13], [12, -13], [0, -6]]) {
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 1.5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 0.7, ART_PALETTE.outlineDark);
    }
  } else if (v === 'gacha_counter_coral') {
    // Đường chỉ vàng ngọc trai viền khung kính + chấm san hô góc tinh tế
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 12);
    ctx.lineTo(cx, cy - 4);
    ctx.lineTo(cx + 16, cy - 12);
    ctx.stroke();
    for (const [dx, dy] of [[-15, -12], [15, -12], [0, -4]]) {
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (v === 'gacha_table_crystal') {
    // Khảm pha lê ngọc trai hình thoi mảnh trên mặt bàn đại dương
    const w = spanX > 1 || spanY > 1 ? 30 : 19;
    const h = w * 0.46;
    const ty = cy - 16;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(cx, ty - h * 0.55);
    ctx.lineTo(cx + w * 0.55, ty);
    ctx.lineTo(cx, ty + h * 0.55);
    ctx.lineTo(cx - w * 0.55, ty);
    ctx.closePath();
    ctx.stroke();
    drawGlossHighlight(ctx, cx - 5, ty - 2, 7, 2.2, -0.35, 0.42);
  } else if (v === 'gacha_table_mosaic') {
    // Hoa văn gạch bông khảm xà cừ đối xứng thanh lịch trên mặt bàn
    const ty = cy - 15;
    ctx.strokeStyle = 'rgba(243, 232, 255, 0.82)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx, ty - 7);
    ctx.lineTo(cx + 13, ty);
    ctx.lineTo(cx, ty + 7);
    ctx.lineTo(cx - 13, ty);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.beginPath();
    ctx.arc(cx, ty, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (v === 'gacha_table_parasol') {
    // Đường viền chỉ vàng mảnh dọc mép tán dù sân vườn
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 42, 18.5, 8.5, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else if (v === 'gacha_arch_lantern') {
    // Hai tua rua chỉ vàng nhỏ dưới cặp đèn lồng phố cổ
    for (const dx of [-10, 10]) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 35, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - 32.5);
      ctx.lineTo(cx + dx, cy - 28.5);
      ctx.stroke();
    }
  } else if (v === 'gacha_koi_rockery') {
    // Hai chú cá Koi đỏ-vàng bơi dịu nhẹ trong mặt nước tiểu cảnh
    const a1 = timeSec * 1.5;
    const a2 = a1 + Math.PI;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 5, 12.5, 5.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (const [ang, col] of [[a1, '#EA580C'], [a2, '#FACC15']] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(ang) * 9.5, cy - 5 + Math.sin(ang) * 4, 3.1, 1.5, ang + Math.PI * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (v === 'gacha_trellis_bougainvillea') {
    // 2 cánh hoa giấy tím rơi chậm, nhẹ nhàng tự nhiên
    ctx.fillStyle = '#D946EF';
    for (let i = 0; i < 2; i++) {
      const p = (timeSec * 0.35 + i * 0.5) % 1;
      const px = cx - 9 + i * 18 + Math.sin(timeSec * 1.8 + i) * 4;
      const py = cy - 35 + p * 30;
      ctx.globalAlpha = 0.72 - p * 0.6;
      ctx.beginPath();
      ctx.ellipse(px, py, 2.2, 1.3, timeSec + i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (v === 'gacha_stove_paris_clock') {
    // Mặt đồng hồ đồng thau Paris nhỏ sắc nét & kim quay êm trên thân lò men xanh navy
    const clkX = cx + 9;
    const clkY = cy - 11;
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    ctx.arc(clkX, clkY, 5.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.25, '#D97706');
    const a1 = timeSec * 0.9;
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(clkX, clkY);
    ctx.lineTo(clkX + Math.cos(a1) * 3.4, clkY + Math.sin(a1) * 3.4);
    ctx.moveTo(clkX, clkY);
    ctx.lineTo(clkX, clkY - 2.6);
    ctx.stroke();
  } else if (v === 'gacha_counter_paris_glass') {
    // Viền chỉ đồng thau mảnh & vệt phản chiếu pha lê vòm cong kiểu Champs-Élysées
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.78)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 13);
    ctx.lineTo(cx, cy - 5);
    ctx.lineTo(cx + 16, cy - 13);
    ctx.stroke();
    drawGlossHighlight(ctx, cx - 5, cy - 29, 7, 2.2, -0.35, 0.48);
  } else if (v === 'gacha_lantern_kyoto_moon') {
    // Ánh trăng bạc-vàng dịu bên trong lồng đèn đá (sprite cache -> 0 gradient/frame) + 1 lá phong đỏ
    drawRadialSprite(ctx, getKyotoMoonGlowSprite(), cx, cy - 29, 14, 14);
    const p = (timeSec * 0.32) % 1;
    ctx.fillStyle = '#DC2626';
    ctx.globalAlpha = 0.85 - p * 0.65;
    ctx.beginPath();
    ctx.ellipse(cx + 10 + Math.sin(timeSec * 2) * 3, cy - 38 + p * 28, 2.5, 1.4, timeSec, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (v === 'gacha_table_kyoto_omakase') {
    // Chỉ vàng khảm dọc mặt gỗ Hinoki & ánh men bộ trà gốm thanh nhã
    const w = spanX > 1 || spanY > 1 ? 30 : 19;
    const ty = cy - 16;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.52, ty - w * 0.24);
    ctx.lineTo(cx + w * 0.52, ty + w * 0.24);
    ctx.stroke();
    drawGlossHighlight(ctx, cx, ty - 2, 5, 2, -0.3, 0.42);
  }

  ctx.restore();
}
