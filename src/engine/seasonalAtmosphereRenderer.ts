import type { GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { gridToWorld, isWorldPointInViewport, WALL_HEIGHT } from './isoMath';
import { getReunificationAnniversaryLabel, getSeasonDef } from './seasonEngine';

// ============================================================================
// TRANG TRÍ TƯỜNG 2.5D, ĐƯỜNG PHỐ (Ô 3-4) & HIỆU ỨNG KHÔNG KHÍ CHO 7 MÙA LỄ HỘI
// ============================================================================

export function drawSeasonalWallDecor(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  seasonId: SeasonId | null,
  timeSec: number,
  nowDate: Date = new Date()
): void {
  if (!seasonId) return;
  const H = WALL_HEIGHT;
  ctx.save();

  // Dây trang trí chạy dọc 2 bức tường hậu (trái: gx=0, gy=0..gridSize; phải: gx=0..gridSize, gy=0)
  const drawWallStringLights = (colors: readonly string[], isFlag = false) => {
    const drawEdge = (pts: { wx: number; wy: number }[]) => {
      ctx.strokeStyle = ART_PALETTE.outlineDark;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.wx, p.wy);
        else ctx.lineTo(p.wx, p.wy);
      });
      ctx.stroke();

      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i];
        const col = colors[i % colors.length];
        if (isFlag) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(p.wx - 6, p.wy);
          ctx.lineTo(p.wx + 6, p.wy);
          ctx.lineTo(p.wx, p.wy + 11);
          ctx.closePath();
          ctx.fill();
          strokeHandDrawn(ctx, 1, ART_PALETTE.outlineDark);
        } else {
          const pulse = 0.72 + 0.28 * Math.sin(timeSec * 4 + i * 0.9);
          ctx.fillStyle = col;
          ctx.globalAlpha = pulse;
          ctx.beginPath();
          ctx.arc(p.wx, p.wy + 4, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          strokeHandDrawn(ctx, 0.9, ART_PALETTE.outlineDark);
        }
      }
    };

    const leftPts: { wx: number; wy: number }[] = [];
    const rightPts: { wx: number; wy: number }[] = [];
    const steps = Math.max(8, gridSize);
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * gridSize;
      const sag = Math.sin((i % 4) * (Math.PI / 4)) * 7;
      const lp = gridToWorld(0, t);
      leftPts.push({ wx: lp.wx, wy: lp.wy - H + 12 + sag });
      const rp = gridToWorld(t, 0);
      rightPts.push({ wx: rp.wx, wy: rp.wy - H + 12 + sag });
    }
    drawEdge(leftPts);
    drawEdge(rightPts);
  };

  if (seasonId === 'christmas') {
    drawWallStringLights(['#EF4444', '#22C55E', '#FACC15', '#38BDF8']);
  } else if (seasonId === 'new_year') {
    drawWallStringLights(['#FACC15', '#38BDF8', '#F472B6', '#FEF08A']);
  } else if (seasonId === 'tet') {
    drawWallStringLights(['#DC2626', '#FACC15', '#F43F5E', '#FEF08A'], true);
    // Cặp câu đối đỏ 2 bên góc tường
    for (const [gx, gy, text] of [
      [0.45, 0, 'PHÚC'],
      [gridSize - 0.55, 0, 'LỘC'],
    ] as const) {
      const p = gridToWorld(gx, gy);
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.roundRect(p.wx - 11, p.wy - 68, 22, 42, 4);
      ctx.fill();
      strokeHandDrawn(ctx, 1.5, '#FACC15');
      ctx.fillStyle = '#FEF08A';
      ctx.font = '800 8px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, p.wx, p.wy - 44);
    }
  } else if (seasonId === 'valentine') {
    drawWallStringLights(['#EC4899', '#F43F5E', '#FBCFE8', '#FFF1F2']);
  } else if (seasonId === 'reunification') {
    drawWallStringLights(['#DC2626', '#FACC15', '#DC2626', '#FACC15'], true);
    // Băng rôn kỷ niệm tự động tính từ 1975 trên tường trái
    const midLeft = gridToWorld(0, gridSize * 0.5);
    const annivText = `★ ${getReunificationAnniversaryLabel(nowDate).toUpperCase()} ★`;
    ctx.save();
    ctx.translate(midLeft.wx + 4, midLeft.wy - H + 10);
    ctx.rotate(-0.4636);
    ctx.font = '800 8px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    const w = Math.max(146, ctx.measureText(annivText).width + 18);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -8.5, w, 17, 5);
    ctx.fill();
    strokeHandDrawn(ctx, 1.6, '#FACC15');
    ctx.fillStyle = '#FEF08A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(annivText, 0, 0);
    ctx.restore();
  } else if (seasonId === 'mid_autumn') {
    drawWallStringLights(['#F59E0B', '#EF4444', '#FACC15', '#FB923C']);
  } else if (seasonId === 'halloween') {
    drawWallStringLights(['#7C3AED', '#EA580C', '#A855F7', '#FACC15']);
    // Mạng nhện tinh nghịch tại đỉnh góc tường (0,0)
    const apex = gridToWorld(0, 0);
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.72)';
    ctx.lineWidth = 1.2;
    for (let r = 8; r <= 24; r += 8) {
      ctx.beginPath();
      ctx.arc(apex.wx, apex.wy - H + 6, r, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawSeasonalOuterSidewalkDecor(
  ctx: CanvasRenderingContext2D,
  gridSize: GridSize,
  doorGx: number,
  seasonId: SeasonId | null,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  if (!seasonId) return;
  const spots = [-1.6, doorGx - 2.1, doorGx + 2.6, gridSize + 1.8];
  const outerGy = gridSize + 2.95;

  for (const gx of spots) {
    const p = gridToWorld(gx, outerGy);
    if (!isWorldPointInViewport(p.wx, p.wy, 50, 75, 30, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    drawStreetSeasonProp(ctx, p.wx, p.wy + 6, seasonId);
  }
}

function drawStreetSeasonProp(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  seasonId: SeasonId
): void {
  ctx.save();
  ctx.translate(wx, wy);

  if (seasonId === 'christmas') {
    // Cây thông Noel mini phủ tuyết bên lề đường (Ô 3-4)
    ctx.fillStyle = '#78350F';
    ctx.fillRect(-3, -6, 6, 8);
    for (const [y, r] of [[-12, 13], [-21, 10], [-29, 7]]) {
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(0, y - 10);
      ctx.lineTo(r, y + 4);
      ctx.lineTo(-r, y + 4);
      ctx.closePath();
      ctx.fill();
      strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    }
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -40, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonId === 'tet') {
    // Chậu mai vàng / đào hồng ngoài vỉa hè
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(-8, -10, 16, 11, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-5, -22, 8, 0, Math.PI * 2);
    ctx.arc(6, -21, 7.5, 0, Math.PI * 2);
    ctx.arc(0, -29, 9, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  } else if (seasonId === 'reunification') {
    // Cờ đỏ sao vàng dọc phố
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -36);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(0, -36, 20, 13, 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.2, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(10, -29.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonId === 'halloween') {
    // Bí ngô Jack-o-Lantern phát sáng
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.ellipse(0, -8, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.5, ART_PALETTE.outlineDark);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-4, -9, 2, 0, Math.PI * 2);
    ctx.arc(4, -9, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonId === 'valentine') {
    // Khóm hoa hồng & trái tim
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.arc(-5, -12, 7, 0, Math.PI * 2);
    ctx.arc(5, -12, 7, 0, Math.PI * 2);
    ctx.arc(0, -18, 7.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, ART_PALETTE.outlineDark);
  } else if (seasonId === 'mid_autumn') {
    // Đèn ông sao cắm cọc
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -26);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -30, 8.5, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#DC2626');
  } else {
    // Năm mới: trụ pháo hoa vàng kim
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.roundRect(-6, -16, 12, 16, 3);
    ctx.fill();
    strokeHandDrawn(ctx, 1.4, '#FACC15');
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -24, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Phủ tone màu lễ hội trong trẻo + hạt rơi nhẹ & hào quang Giờ Vàng (Đài Phun Nước Sư Tử Vàng)
export function drawSeasonalAmbientOverlayAndParticles(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  seasonId: SeasonId | null,
  timeSec: number,
  isGoldenHour: boolean
): void {
  const def = getSeasonDef(seasonId);
  ctx.save();

  if (def) {
    ctx.fillStyle = def.overlayTint;
    ctx.fillRect(0, 0, viewW, viewH);

    const count = 22;
    for (let i = 0; i < count; i++) {
      const seed = i * 97.31;
      const x = ((seed * 13 + timeSec * (16 + (i % 5) * 6)) % (viewW + 40)) - 20;
      const y = ((seed * 7 + timeSec * (24 + (i % 4) * 9)) % (viewH + 40)) - 20;

      if (def.particleKind === 'snow') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
        ctx.beginPath();
        ctx.arc(x, y, 2.4 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      } else if (def.particleKind === 'blossom' || def.particleKind === 'petal') {
        ctx.fillStyle =
          def.particleKind === 'blossom'
            ? i % 2 === 0
              ? 'rgba(250, 204, 21, 0.82)'
              : 'rgba(244, 114, 182, 0.82)'
            : 'rgba(244, 63, 94, 0.72)';
        ctx.beginPath();
        ctx.ellipse(x, y, 4.2, 2.4, timeSec + i, 0, Math.PI * 2);
        ctx.fill();
      } else if (def.particleKind === 'firework' || def.particleKind === 'star_flag') {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(239, 68, 68, 0.75)';
        ctx.beginPath();
        ctx.arc(x, y, 2.6 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      } else if (def.particleKind === 'lantern') {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
        ctx.beginPath();
        ctx.roundRect(x - 3, y - 4, 6, 8, 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(109, 40, 217, 0.65)';
        ctx.beginPath();
        ctx.ellipse(x, y, 5, 2.2, Math.sin(timeSec * 5 + i) * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (isGoldenHour) {
    const pulse = 0.08 + 0.05 * Math.sin(timeSec * 4.5);
    ctx.fillStyle = `rgba(250, 204, 21, ${pulse.toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  ctx.restore();
}
