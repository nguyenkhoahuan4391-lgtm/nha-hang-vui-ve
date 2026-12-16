import type { FurnitureCatalogItem } from '../types/game';
import { drawGlossHighlight, strokeHandDrawn } from './artPalette';

// ============================================================================
// HỌA TIẾT LUXURY & BẠCH KIM TINH TẾ V2.2.2 (4 QUÀ BẠCH KIM + 8 NỘI THẤT 4 HÒM MỚI)
// Tiết chế, sắc nét, không chói gắt, hài hòa phong cách vẽ tay 2.5D
// ============================================================================

export function drawV222LuxurySurfaceMotif(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  cx: number,
  cy: number,
  spanX: number,
  spanY: number,
  timeSec: number
): boolean {
  const v = item.visualVariant;

  if (v === 'ach_counter_platinum_crystal') {
    // Chỉ ngọc bích viền khung pha lê bạch kim + ánh bóng kính
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 13);
    ctx.lineTo(cx, cy - 5);
    ctx.lineTo(cx + 16, cy - 13);
    ctx.stroke();
    drawGlossHighlight(ctx, cx - 5, cy - 28, 7.5, 2.2, -0.35, 0.5);
    return true;
  }

  if (v === 'ach_stove_eternal_flame') {
    // Đốm lửa xanh ngọc dịu trên miệng bếp đá hắc diện
    const pulse = 0.72 + Math.sin(timeSec * 3.5) * 0.22;
    ctx.fillStyle = `rgba(52, 211, 153, ${pulse})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 24, 6.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 10);
    ctx.lineTo(cx, cy - 14);
    ctx.lineTo(cx + 12, cy - 10);
    ctx.stroke();
    return true;
  }

  if (v === 'ach_decor_michelin_trophy') {
    // Vòng sao bạch kim & ánh ngọc nhẹ trên đỉnh cúp Michelin
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 20, 11, 4.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawGlossHighlight(ctx, cx - 2, cy - 39, 4.2, 1.8, -0.3, 0.7);
    return true;
  }

  if (v === 'ach_table_triumph_marble') {
    // Khảm chỉ ngọc bích & vân cẩm thạch trên mặt bàn 6 chỗ
    const w = spanX > 1 || spanY > 1 ? 32 : 20;
    const ty = cy - 16;
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.78)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.52, ty - w * 0.24);
    ctx.lineTo(cx + w * 0.52, ty + w * 0.24);
    ctx.stroke();
    drawGlossHighlight(ctx, cx - 4, ty - 2, 7, 2.2, -0.35, 0.45);
    return true;
  }

  if (v === 'gacha_decor_bangkok_cart') {
    // 3 bóng đèn chợ đêm Thái nhấp nháy nhẹ vàng-tím-san hô
    const cols = ['#FDE047', '#F472B6', '#38BDF8'];
    for (let i = 0; i < 3; i++) {
      const bx = cx - 9 + i * 9;
      const by = cy - 35 + (i === 1 ? 2 : 0);
      ctx.fillStyle = cols[i];
      ctx.globalAlpha = 0.7 + 0.28 * Math.sin(timeSec * 3.2 + i * 2);
      ctx.beginPath();
      ctx.arc(bx, by, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return true;
  }

  if (v === 'gacha_stove_bangkok_wok') {
    // Viền đồng ấm trên chảo gang Bangkok
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.78)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy - 23, 9.5, 4.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    return true;
  }

  if (v === 'gacha_stove_seoul_hanok') {
    // Vỉ nướng đá nóng ánh hổ phách + khay chờ bên hông
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy - 22, 8.5, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    return true;
  }

  if (v === 'gacha_decor_seoul_neon') {
    // 2 thanh Neon đỏ-xanh thanh mảnh trên biển hiệu Hẻm Nướng Seoul
    const pulse = 0.78 + Math.sin(timeSec * 4) * 0.18;
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#FB7185';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 36);
    ctx.lineTo(cx + 11, cy - 28);
    ctx.stroke();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 29);
    ctx.lineTo(cx + 10, cy - 21);
    ctx.stroke();
    ctx.globalAlpha = 1;
    return true;
  }

  if (v === 'gacha_counter_santorini') {
    // Viền lam ngọc Địa Trung Hải & ánh bóng mái vòm Santorini
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.8)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 12);
    ctx.lineTo(cx, cy - 4);
    ctx.lineTo(cx + 16, cy - 12);
    ctx.stroke();
    drawGlossHighlight(ctx, cx - 3, cy - 35, 6, 2.2, -0.3, 0.55);
    return true;
  }

  if (v === 'gacha_table_santorini_dome') {
    // Khăn bàn lam ngọc viền vàng hoàng hôn trên mặt bàn 6 chỗ
    const w = spanX > 1 || spanY > 1 ? 32 : 20;
    const ty = cy - 16;
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.5, ty - w * 0.22);
    ctx.lineTo(cx + w * 0.5, ty + w * 0.22);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(cx, ty - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 0.8, '#0369A1');
    return true;
  }

  if (v === 'gacha_stove_phoenix_kiln') {
    // Chỉ vàng đôi cánh phượng hoàng trên lò gốm hoàng gia
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 11);
    ctx.quadraticCurveTo(cx, cy - 17, cx + 13, cy - 11);
    ctx.stroke();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(cx, cy - 15, 2, 0, Math.PI * 2);
    ctx.fill();
    return true;
  }

  if (v === 'gacha_decor_phoenix_screen') {
    // Huy hiệu phượng hoàng vàng 24K trên tấm bình phong sơn mài
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.88)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 5.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 2.2, 0, Math.PI * 2);
    ctx.fill();
    return true;
  }

  if (v === 'gacha_counter_venice_murano') {
    // Khảm thủy tinh Murano lam-vàng & biểu tượng mặt nạ dạ hội Venice
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 12);
    ctx.lineTo(cx, cy - 4);
    ctx.lineTo(cx + 15, cy - 12);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 13, 4.2, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGlossHighlight(ctx, cx - 4, cy - 29, 7, 2.2, -0.35, 0.58);
    return true;
  }

  if (v === 'gacha_decor_venice_chandelier') {
    // Tia sáng pha lê Murano ấm dịu trên tháp đèn chùm Venice
    const shimmer = 0.72 + 0.24 * Math.sin(timeSec * 3.1);
    ctx.fillStyle = `rgba(254, 240, 138, ${shimmer})`;
    for (const [dx, dy] of [[-9, -31], [9, -31], [0, -44]] as const) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGlossHighlight(ctx, cx - 2, cy - 44, 4.5, 2, -0.3, 0.7);
    return true;
  }

  return false;
}
