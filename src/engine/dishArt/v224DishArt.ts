import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from '../artPalette';

// ============================================================================
// MỸ THUẬT VẼ TAY ĐỘC BẢN DPR 3 CHO 5 MÓN BÍ TRUYỀN V2.2.4
// (Mekong, Fiesta Mexico, Ma-rốc Tagine, Cá Hồi Bắc Âu & Beluga Wagyu Kim Cương)
// ============================================================================

export function drawV224DishArt(
  ctx: CanvasRenderingContext2D,
  recipeId: string,
  cx: number,
  cy: number
): boolean {
  switch (recipeId) {
    case 'gacha_mekong_dish': {
      // Cá Lóc Nướng Trui Mỡ Hành trên lá chuối xanh kèm đậu phộng & hành lá
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 30, 16, -0.06, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

      // Thân cá nướng rơm vàng cháy xém bóng mượt
      const fishG = ctx.createLinearGradient(cx - 24, cy - 6, cx + 24, cy + 8);
      fishG.addColorStop(0, '#B45309');
      fishG.addColorStop(0.5, '#78350F');
      fishG.addColorStop(1, '#451A03');
      ctx.fillStyle = fishG;
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy + 1, 22, 9.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);
      // Đuôi cá xòe
      ctx.beginPath();
      ctx.moveTo(cx + 18, cy);
      ctx.lineTo(cx + 28, cy - 7);
      ctx.lineTo(cx + 26, cy + 7);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

      // Mỡ hành xanh bóng & hạt đậu phộng rang dọc thân cá
      ctx.fillStyle = '#22C55E';
      for (const [ox, oy] of [[-12, -1], [-4, -3], [4, -2], [11, 0], [-7, 2], [2, 2]]) {
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, 3.6, 2.2, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FDE047';
      for (const [px, py] of [[-10, 0], [0, -2], [8, 1], [-2, 3]]) {
        ctx.beginPath();
        ctx.arc(cx + px, cy + py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlossHighlight(ctx, cx - 6, cy - 4, 11, 2.2, -0.1, 0.42);
      return true;
    }

    case 'gacha_fiesta_dish': {
      // Tacos Tôm Hùm Sốt Bơ Cay (2 vỏ taco vàng giòn kẹp thịt tôm hùm đỏ + guacamole xanh + salsa)
      for (const offset of [-9, 9]) {
        const tx = cx + offset;
        const ty = cy + 3;
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(tx, ty + 3, 15, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(tx + 14, ty + 9, tx, ty + 8);
        ctx.quadraticCurveTo(tx - 14, ty + 9, tx - 15, ty + 3);
        ctx.closePath();
        ctx.fill();
        strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

        // Nhân bơ guacamole & thịt tôm hùm đỏ au
        ctx.fillStyle = '#84CC16';
        ctx.beginPath();
        ctx.ellipse(tx, ty - 5, 11, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EA580C';
        for (const ox of [-5, 0, 5]) {
          ctx.beginPath();
          ctx.arc(tx + ox, ty - 7, 4.2, 0, Math.PI * 2);
          ctx.fill();
          strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
        }
        // Vệt sốt kem cay rưới zig-zag
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx - 8, ty - 8);
        ctx.lineTo(tx - 2, ty - 5);
        ctx.lineTo(tx + 4, ty - 9);
        ctx.lineTo(tx + 8, ty - 6);
        ctx.stroke();
      }
      return true;
    }

    case 'gacha_morocco_dish': {
      // Cừu Hầm Tagine Nghệ Tây (nồi đất nung vàng nghệ tây, miếng cừu hầm óng & chóp nắp mở hé)
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, 25, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

      // Nước hầm nghệ tây vàng cam sóng sánh
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 20, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Thịt cừu hầm mềm + mơ khô + hạnh nhân rang
      ctx.fillStyle = '#7C2D12';
      for (const [mx, my] of [[-7, 0], [5, -1], [0, 4]]) {
        ctx.beginPath();
        ctx.ellipse(cx + mx, cy + my, 7.5, 4.8, 0.2, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
      }
      // Chóp nắp Tagine chạm hoa văn đặt nghiêng sang phải trên
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy - 3);
      ctx.lineTo(cx + 22, cy - 23);
      ctx.lineTo(cx + 27, cy - 2);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, '#FACC15');
      drawGlossHighlight(ctx, cx - 5, cy - 3, 9, 2.2, -0.2, 0.4);
      return true;
    }

    case 'gacha_nordic_dish': {
      // Cá Hồi Na Uy Xông Khói (4 lát phi-lê cam vân mỡ trắng trên thớt gỗ + lát chanh + thì là)
      for (let i = 0; i < 4; i++) {
        const sx = cx - 15 + i * 9.5;
        const sy = cy + 2 - (i % 2) * 3;
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 9.5, 5.8, -0.35, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);

        // Vân mỡ trắng đặc trưng cá hồi Na Uy
        ctx.strokeStyle = '#FFF7ED';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx - 5, sy - 2);
        ctx.lineTo(sx + 5, sy + 2);
        ctx.moveTo(sx - 4, sy + 2);
        ctx.lineTo(sx + 4, sy - 2);
        ctx.stroke();
      }
      // Lát chanh vàng & nhánh thì là xanh tươi
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cx + 18, cy + 6, 6.2, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy - 8);
      ctx.quadraticCurveTo(cx, cy - 13, cx + 14, cy - 7);
      ctx.stroke();
      return true;
    }

    case 'gacha_diamond_dish': {
      // Trứng Cá Beluga & Wagyu Băng Tuyết (đĩa pha lê lam băng + lát Wagyu A5 + hũ trứng cá Beluga đen óng)
      // Khối băng pha lê lam trong suốt lót đáy
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 15);
      ctx.lineTo(cx + 28, cy + 1);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx - 28, cy + 1);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, '#0284C7');

      // 3 lát bò Wagyu A5 áp chảo viền hồng vân cẩm thạch
      for (let i = 0; i < 3; i++) {
        const wx = cx - 14 + i * 7;
        const wy = cy + 3 - i * 2.5;
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.ellipse(wx, wy, 9.5, 5.2, -0.25, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
        ctx.fillStyle = '#FDA4AF';
        ctx.beginPath();
        ctx.ellipse(wx, wy, 6.5, 2.8, -0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ụ trứng cá tầm Beluga đen óng ánh lam + lá vàng 24K đỉnh
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 1, 9.5, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, '#38BDF8');
      ctx.fillStyle = '#7DD3FC';
      for (const [bx, by] of [[9, -4], [14, -3], [11, 1], [15, 2], [8, 0]]) {
        ctx.beginPath();
        ctx.arc(cx + bx, cy + by, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(cx + 11, cy - 11);
      ctx.lineTo(cx + 16, cy - 7);
      ctx.lineTo(cx + 12, cy - 4);
      ctx.lineTo(cx + 8, cy - 7);
      ctx.closePath();
      ctx.fill();
      return true;
    }

    case 'gacha_celestial_dish': {
      // Tôm Hùm Xanh Brittany Sốt Sâm Panh (đĩa băng sao + thân tôm hùm xanh sapphire uốn cong + bọt sâm panh vàng)
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 27, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, '#0284C7');

      // Sốt sâm panh vàng nhẹ óng ánh quanh lòng đĩa
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 20, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Thân tôm hùm xanh Brittany uốn cong nổi khối 3 đốt + càng xanh lam
      ctx.fillStyle = '#0369A1';
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy + 1, 15, 7.5, -0.22, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
      for (const [ox, oy, r] of [[-12, 4, 4.8], [-5, 1, 5.4], [3, -1, 5.6], [11, -3, 4.5]]) {
        ctx.fillStyle = '#0EA5E9';
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, r, r * 0.65, -0.22, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.2, '#0F172A');
      }
      // Đôi càng xanh lam + đuôi xòe
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.ellipse(cx + 17, cy - 6, 5.5, 3.2, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + 16, cy + 4, 5.2, 3.0, 0.35, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);

      // Lát chanh vàng + tia ánh sao sâm panh
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cx - 17, cy - 4, 4.2, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
      ctx.fillStyle = '#FFFFFF';
      for (const [sx, sy] of [[-6, -9], [8, -10], [19, -1], [-15, 8]]) {
        ctx.beginPath();
        ctx.arc(cx + sx, cy + sy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    default:
      return false;
  }
}
