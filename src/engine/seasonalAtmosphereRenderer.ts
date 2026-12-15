import type { GridSize, SeasonId } from '../types/game';
import { ART_PALETTE, strokeHandDrawn } from './artPalette';
import type { CameraState } from './camera';
import { gridToWorld, isWorldPointInViewport, WALL_HEIGHT } from './isoMath';
import { getReunificationAnniversaryLabel, getSeasonDef } from './seasonEngine';
import { drawStreetSeasonProp } from './wallSeasonArt';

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

  // Dây trang trí & vòng lá thông Noel có ánh đèn ấm tỏa quầng sáng nhấp nháy dọc 2 tường hậu
  const drawWallStringLights = (colors: readonly string[], isFlag = false, withPineGarland = false) => {
    const drawEdge = (pts: { wx: number; wy: number }[]) => {
      if (withPineGarland) {
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.wx, p.wy + 1) : ctx.lineTo(p.wx, p.wy + 1)));
        ctx.stroke();
      }
      ctx.strokeStyle = ART_PALETTE.outlineDark;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.wx, p.wy) : ctx.lineTo(p.wx, p.wy)));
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
          const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.2 + i * 1.1);
          const halo = ctx.createRadialGradient(p.wx, p.wy + 4, 1, p.wx, p.wy + 4, 11);
          halo.addColorStop(0, `rgba(254, 240, 138, ${(pulse * 0.65).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(p.wx, p.wy + 4, 11, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = col;
          ctx.globalAlpha = pulse;
          ctx.beginPath();
          ctx.arc(p.wx, p.wy + 4, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          strokeHandDrawn(ctx, 0.9, ART_PALETTE.outlineDark);
        }
      }
    };

    const leftPts: { wx: number; wy: number }[] = [];
    const rightPts: { wx: number; wy: number }[] = [];
    const steps = Math.min(28, Math.max(8, gridSize));
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * gridSize;
      // Nâng dây đèn/lá thông chạy gọn sát viền trên tường, tuyệt đối không võng cắt qua kính cửa sổ
      const sag = Math.sin((i % 4) * (Math.PI / 4)) * 4.2;
      const lp = gridToWorld(0, t);
      leftPts.push({ wx: lp.wx, wy: lp.wy - H + 6.5 + sag });
      const rp = gridToWorld(t, 0);
      rightPts.push({ wx: rp.wx, wy: rp.wy - H + 6.5 + sag });
    }
    drawEdge(leftPts);
    drawEdge(rightPts);
  };

  if (seasonId === 'christmas') {
    drawWallStringLights(['#EF4444', '#FACC15', '#38BDF8', '#FEF08A'], false, true);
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
  seasonId: SeasonId | null,
  cam: CameraState,
  viewW: number,
  viewH: number
): void {
  if (!seasonId) return;
  // Đặt đạo cụ mùa lễ hội cố định ngoài 2 rìa mặt tiền quán (không đè lên Ô 3-4 người chơi tự trang trí)
  const spots = [-3.6, -1.3, gridSize + 1.15, gridSize + 3.45];
  const outerGy = gridSize + 2.95;

  for (const gx of spots) {
    const p = gridToWorld(gx, outerGy);
    if (!isWorldPointInViewport(p.wx, p.wy, 50, 75, 30, cam.x, cam.y, cam.zoom, viewW, viewH)) {
      continue;
    }
    drawStreetSeasonProp(ctx, p.wx, p.wy + 6, seasonId);
  }
}

// Phủ tone màu lễ hội trong trẻo + hạt rơi đa tầng chiều sâu & hào quang Giờ Vàng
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

    const count = def.particleKind === 'snow' ? 42 : 26;
    for (let i = 0; i < count; i++) {
      const seed = i * 97.31;
      const depthLayer = i % 3; // 0 = xa mờ, 1 = giữa, 2 = cận cảnh lớn mềm
      const speedMul = 0.65 + depthLayer * 0.42;
      const sway = Math.sin(timeSec * (1.1 + depthLayer * 0.4) + i) * (8 + depthLayer * 6);
      const x = ((seed * 13 + timeSec * (12 + (i % 5) * 4) * speedMul + sway) % (viewW + 40) + (viewW + 40)) % (viewW + 40) - 20;
      const y = ((seed * 7 + timeSec * (20 + (i % 4) * 8) * speedMul) % (viewH + 40)) - 20;

      if (def.particleKind === 'snow') {
        const radius = 1.6 + depthLayer * 1.45;
        const alpha = depthLayer === 0 ? 0.48 : depthLayer === 1 ? 0.78 : 0.92;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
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
