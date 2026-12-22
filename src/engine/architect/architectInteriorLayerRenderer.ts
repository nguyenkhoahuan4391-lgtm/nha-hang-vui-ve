import { type ArchitectPaletteDef, RUG_CATALOG_MAP } from '../../data/architectPalettesAndPresets';
import type { ArchitectLayout, PlacedRug, PlacedWallDecor } from '../../types/architect';
import { ELEVATION_STEP_PX } from '../../types/architect';
import { gridToWorld, HALF_H, HALF_W } from '../isoMath';
import { getTileElevation } from './architectGrid';

// ============================================================================
// LỚP NỘI THẤT ĐA TẦNG V3.1.5: THẢM NỀN (DƯỚI BÀN GHẾ) & ĐỒ TREO TƯỜNG (0 CHIẾM SÀN)
// ============================================================================

export function drawArchitectRugLayer(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout,
  palette: ArchitectPaletteDef
): void {
  const rugs = layout.rugs;
  if (!rugs || rugs.length === 0) return;

  ctx.save();
  for (let i = 0; i < rugs.length; i++) {
    drawSingleRug(ctx, layout, rugs[i], palette);
  }
  ctx.restore();
}

function drawSingleRug(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout,
  rug: PlacedRug,
  palette: ArchitectPaletteDef
): void {
  const def = RUG_CATALOG_MAP.get(rug.styleId);
  const elevPx = getTileElevation(layout, rug.gx, rug.gy) * ELEVATION_STEP_PX;
  const primary = rug.colorOverride ?? (rug.styleId === 'rug_persian_2x2' ? palette.rugPrimary : def?.primary ?? palette.rugPrimary);
  const secondary = def?.secondary ?? '#FFF8EC';
  const border = def?.border ?? palette.rugBorder;

  if (rug.shape === 'round') {
    const center = gridToWorld(rug.gx + rug.width * 0.5, rug.gy + rug.depth * 0.5);
    const rx = rug.width * HALF_W * 0.86;
    const ry = rug.depth * HALF_H * 0.86;
    const cy = center.wy - elevPx;

    ctx.fillStyle = 'rgba(58, 34, 18, 0.16)';
    ctx.beginPath(); ctx.ellipse(center.wx, cy + 2.4, rx + 2, ry + 1.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = primary;
    ctx.beginPath(); ctx.ellipse(center.wx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = border; ctx.lineWidth = 3.2; ctx.stroke();

    ctx.fillStyle = secondary;
    ctx.beginPath(); ctx.ellipse(center.wx, cy, rx * 0.74, ry * 0.74, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = primary; ctx.lineWidth = 1.6; ctx.stroke();

    ctx.fillStyle = border;
    ctx.beginPath(); ctx.ellipse(center.wx, cy, rx * 0.24, ry * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }

  const inset = 0.14;
  const pN = gridToWorld(rug.gx + inset, rug.gy + inset);
  const pE = gridToWorld(rug.gx + rug.width - inset, rug.gy + inset);
  const pS = gridToWorld(rug.gx + rug.width - inset, rug.gy + rug.depth - inset);
  const pW = gridToWorld(rug.gx + inset, rug.gy + rug.depth - inset);

  const trace = (dy: number) => {
    ctx.beginPath();
    ctx.moveTo(pN.wx, pN.wy - elevPx + dy);
    ctx.lineTo(pE.wx, pE.wy - elevPx + dy);
    ctx.lineTo(pS.wx, pS.wy - elevPx + dy);
    ctx.lineTo(pW.wx, pW.wy - elevPx + dy);
    ctx.closePath();
  };

  ctx.fillStyle = 'rgba(58, 34, 18, 0.16)';
  trace(2.2); ctx.fill();

  ctx.fillStyle = primary;
  trace(0); ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 3.0; ctx.stroke();

  // Viền họa tiết dệt bên trong
  const in2 = 0.34;
  const iN = gridToWorld(rug.gx + in2, rug.gy + in2);
  const iE = gridToWorld(rug.gx + rug.width - in2, rug.gy + in2);
  const iS = gridToWorld(rug.gx + rug.width - in2, rug.gy + rug.depth - in2);
  const iW = gridToWorld(rug.gx + in2, rug.gy + rug.depth - in2);
  ctx.fillStyle = secondary;
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.moveTo(iN.wx, iN.wy - elevPx); ctx.lineTo(iE.wx, iE.wy - elevPx);
  ctx.lineTo(iS.wx, iS.wy - elevPx); ctx.lineTo(iW.wx, iW.wy - elevPx);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = primary; ctx.lineWidth = 1.4; ctx.stroke();

  // Hoa văn tâm thảm
  const mid = gridToWorld(rug.gx + rug.width * 0.5, rug.gy + rug.depth * 0.5);
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(mid.wx, mid.wy - elevPx - 9);
  ctx.lineTo(mid.wx + 18, mid.wy - elevPx);
  ctx.lineTo(mid.wx, mid.wy - elevPx + 9);
  ctx.lineTo(mid.wx - 18, mid.wy - elevPx);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawArchitectWallDecorLayer(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout,
  palette: ArchitectPaletteDef
): void {
  const decors = layout.wallDecors;
  if (!decors || decors.length === 0) return;

  ctx.save();
  for (let i = 0; i < decors.length; i++) {
    drawSingleWallDecor(ctx, layout, decors[i], palette);
  }
  ctx.restore();
}

function drawSingleWallDecor(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout,
  decor: PlacedWallDecor,
  palette: ArchitectPaletteDef
): void {
  const elevPx = getTileElevation(layout, decor.gx, decor.gy) * ELEVATION_STEP_PX;
  const anchor = decor.side === 'N'
    ? gridToWorld(decor.gx + 0.5, decor.gy)
    : gridToWorld(decor.gx, decor.gy + 0.5);
  const wallMidY = anchor.wy - elevPx - 42;
  const shearY = decor.side === 'N' ? 0.5 : -0.5;

  ctx.save();
  ctx.transform(1, shearY, 0, 1, anchor.wx, wallMidY);

  if (decor.kind === 'art_frame') {
    ctx.fillStyle = 'rgba(42, 24, 12, 0.24)';
    ctx.fillRect(-13, -10, 28, 22);
    ctx.fillStyle = palette.frameColor;
    ctx.fillRect(-14, -12, 28, 22);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(-11, -9, 22, 16);
    // Tranh phong cảnh ấm áp tối giản
    ctx.fillStyle = '#FDBA74'; ctx.fillRect(-9.5, -7.5, 19, 8.5);
    ctx.fillStyle = '#EA580C'; ctx.beginPath(); ctx.arc(4, -4, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#15803D';
    ctx.beginPath(); ctx.moveTo(-9.5, 5.5); ctx.lineTo(-3, -1); ctx.lineTo(3, 5.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#16A34A';
    ctx.beginPath(); ctx.moveTo(-1, 5.5); ctx.lineTo(6, -0.5); ctx.lineTo(9.5, 5.5); ctx.closePath(); ctx.fill();
  } else if (decor.kind === 'wine_shelf') {
    ctx.fillStyle = palette.frameColor;
    ctx.fillRect(-16, -2, 32, 3.5);
    ctx.fillRect(-16, 10, 32, 3.5);
    const bottleCols = ['#991B1B', '#15803D', '#B45309', '#7C2D12', '#0369A1'];
    for (let b = 0; b < 5; b++) {
      const bx = -13 + b * 6;
      ctx.fillStyle = bottleCols[b];
      ctx.fillRect(bx, -12, 3.6, 10);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(bx + 0.8, -14.5, 2, 2.5);
      ctx.fillStyle = bottleCols[(b + 2) % 5];
      ctx.fillRect(bx, 2.2, 3.8, 7.8);
    }
  } else if (decor.kind === 'wall_sconce') {
    const glow = ctx.createRadialGradient(0, -2, 1, 0, -2, 16);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -2, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = palette.trimColor;
    ctx.fillRect(-2.5, 3, 5, 9);
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath(); ctx.arc(0, -2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = palette.frameColor; ctx.lineWidth = 1.4; ctx.stroke();
  } else if (decor.kind === 'vintage_clock') {
    ctx.fillStyle = palette.frameColor;
    ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4A2E1B'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -5.5); ctx.moveTo(0, 0); ctx.lineTo(4.2, 1.5); ctx.stroke();
    ctx.fillStyle = '#D97706'; ctx.beginPath(); ctx.arc(0, 0, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (decor.kind === 'chalk_menu') {
    ctx.fillStyle = palette.frameColor;
    ctx.fillRect(-15, -13, 30, 24);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-12.5, -10.5, 25, 19);
    ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, -6); ctx.stroke();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)'; ctx.lineWidth = 1.1;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath(); ctx.moveTo(-9, -1 + r * 4); ctx.lineTo(7 - (r % 2) * 3, -1 + r * 4); ctx.stroke();
    }
  } else if (decor.kind === 'hanging_ivy') {
    ctx.fillStyle = '#B47B4D';
    ctx.fillRect(-11, -13, 22, 6);
    for (let v = 0; v < 4; v++) {
      const vx = -8 + v * 5.4;
      const len = 14 + (v % 2) * 7;
      ctx.strokeStyle = '#15803D'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(vx, -7); ctx.quadraticCurveTo(vx + 2.5, -7 + len * 0.5, vx - 1, -7 + len); ctx.stroke();
      for (let l = 0; l < 4; l++) {
        ctx.fillStyle = l % 2 === 0 ? '#22C55E' : '#4ADE80';
        ctx.beginPath(); ctx.ellipse(vx + (l % 2 ? 2 : -2), -4 + l * 4.2, 2.8, 1.8, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}
