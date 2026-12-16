import { ART_PALETTE, drawGlossHighlight, strokeHandDrawn } from '../artPalette';

// ============================================================================
// MỸ THUẬT VẼ TAY ĐỘC BẢN V2.2.2 CHO 5 MÓN MỚI (1 BẠCH KIM + 4 HÒM MỚI)
// ============================================================================

export function drawV222DishArt(
  ctx: CanvasRenderingContext2D,
  recipeId: string,
  cx: number,
  cy: number
): boolean {
  switch (recipeId) {
    case 'ach_royal_seafood_tower': {
      // Tháp Hải Sản & Gan Ngỗng Hoàng Gia (khay đá bào 2 tầng, tôm hùm, hàu & gan ngỗng áp chảo)
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 30, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 2, '#047857');

      // 3 con tôm đỏ cong xếp tầng dưới
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.ellipse(cx + i * 16, cy + 7 + Math.abs(i) * 2, 9, 5.5, i * 0.35, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
      }

      // Trụ bạch kim đỡ tầng trên
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(cx - 4, cy - 12, 8, 18);
      strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);

      // Tầng trên: đĩa bạch kim + lát gan ngỗng áp chảo vàng nâu + lá vàng ngọc bích
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 13, 21, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, '#10B981');

      ctx.fillStyle = '#B45309';
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy - 15, 10, 6, -0.15, 0, Math.PI * 2);
      ctx.ellipse(cx + 7, cy - 13, 9, 5.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
      drawGlossHighlight(ctx, cx - 6, cy - 17, 5, 2, -0.3, 0.65);
      return true;
    }

    case 'gacha_bkk_dish': {
      // Pad Thai Tôm Càng Sốt Me Cay: sợi phở xào cam nâu + 2 tôm càng đỏ cong + lát chanh & lạc rang
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 27, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = 2.4;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 18, cy + 4 + i * 2.8);
        ctx.quadraticCurveTo(cx, cy - 2 + i * 3, cx + 18, cy + 4 + i * 2.5);
        ctx.stroke();
      }

      // Hai con tôm càng lớn bóng bẩy
      for (const [dx, dy, ang] of [[-8, -4, -0.35], [10, 1, 0.45]] as const) {
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 11, 6, ang, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
        drawGlossHighlight(ctx, cx + dx - 2, cy + dy - 2, 4, 1.6, ang, 0.6);
      }

      // Miếng chanh xanh góc đĩa
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(cx + 18, cy + 10, 7, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
      return true;
    }

    case 'gacha_seoul_dish': {
      // Sườn Bò Galbi Nướng Đá Hoàng Gia: chảo đá đen + 3 miếng sườn bò nướng xém vân caro + mè trắng
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, 29, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 2, ART_PALETTE.outlineDark);

      for (const [dx, dy, ang] of [[-11, 2, -0.25], [2, -4, 0.1], [12, 5, 0.3]] as const) {
        ctx.fillStyle = '#7C2D12';
        ctx.beginPath();
        ctx.roundRect(cx + dx - 11, cy + dy - 6, 22, 12, 5);
        ctx.fill();
        strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);

        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + dx - 6, cy + dy - 4);
        ctx.lineTo(cx + dx - 2, cy + dy + 4);
        ctx.moveTo(cx + dx + 2, cy + dy - 4);
        ctx.lineTo(cx + dx + 6, cy + dy + 4);
        ctx.stroke();

        // Hạt mè vàng rang
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy - 1, 1.4, 0, Math.PI * 2);
        ctx.arc(cx + dx + 4, cy + dy + 1, 1.3, 0, Math.PI * 2);
        ctx.fill();
        void ang;
      }
      return true;
    }

    case 'gacha_santorini_dish': {
      // Sườn Cừu Nướng Thảo Mộc Địa Trung Hải: 3 dẻ sườn cừu chéo xương trắng + sốt thảo mộc & chanh vàng
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, 25, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let i = -1; i <= 1; i++) {
        const bx = cx + i * 11;
        const by = cy + 2 + Math.abs(i) * 2;
        // Xương sườn trắng nhô lên
        ctx.strokeStyle = '#FFFDF8';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + i * 5, by - 18);
        ctx.stroke();
        ctx.strokeStyle = ART_PALETTE.outlineDark;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Miếng thịt cừu nướng thảo mộc
        ctx.fillStyle = '#9A3412';
        ctx.beginPath();
        ctx.ellipse(bx, by + 3, 9.5, 7, i * 0.2, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.7, ART_PALETTE.outlineDark);
        drawGlossHighlight(ctx, bx - 2, by, 3.5, 1.5, -0.3, 0.5);
      }

      // Nhánh hương thảo xanh
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 12);
      ctx.quadraticCurveTo(cx, cy + 8, cx + 14, cy + 11);
      ctx.stroke();
      return true;
    }

    case 'gacha_phoenix_dish': {
      // Phật Nhảy Tường Hầm Thố Ngọc: nước dùng vàng hổ phách sóng sánh + bào ngư, hải sâm & nấm đông cô
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 3, 27, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.9, '#FACC15');

      // Bào ngư vàng chính giữa
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 1, 13, 8.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.8, ART_PALETTE.outlineDark);

      // Nấm đông cô & hải sâm hai bên
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.ellipse(cx - 15, cy + 4, 8, 5.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.ellipse(cx + 15, cy + 3, 9, 5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

      drawGlossHighlight(ctx, cx - 3, cy - 4, 6, 2.3, -0.25, 0.65);
      return true;
    }

    case 'gacha_venice_dish': {
      // Risotto Truffle Trắng & Tôm Scampi: cơm kem béo ngậy viền vàng, 2 tôm Scampi áp chảo & lát nấm truffle
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 28, 15.5, 0, 0, Math.PI * 2);
      ctx.fill();
      strokeHandDrawn(ctx, 2, '#CA8A04');

      // Lát nấm Truffle trắng bào mỏng đặt giữa mặt cơm kem
      for (const [dx, dy] of [[-7, 3], [4, 6], [-1, -2]] as const) {
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 6.5, 4, 0.25, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.2, '#A16207');
      }

      // 2 con tôm Scampi đỏ cam cong bóng bơ tỏi
      for (const [dx, dy, ang] of [[-11, -3, -0.45], [11, 1, 0.4]] as const) {
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 10.5, 5.5, ang, 0, Math.PI * 2);
        ctx.fill();
        strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);
        drawGlossHighlight(ctx, cx + dx - 2, cy + dy - 1.5, 3.8, 1.4, ang, 0.65);
      }

      // Lá húng quế xanh & vảy vàng 24K
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.ellipse(cx + 1, cy - 9, 5, 2.6, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cx - 2, cy + 1, 1.6, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy - 3, 1.5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    default:
      return false;
  }
}
