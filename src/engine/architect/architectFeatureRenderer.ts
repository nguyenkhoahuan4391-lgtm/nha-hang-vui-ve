import type { ArchitectPaletteDef } from '../../data/architectPalettesAndPresets';
import { CATALOG_MAP } from '../../constants/starterData';
import type {
  ArchitectChamferCorner,
  ArchitectLayout,
  ArchitectTile,
} from '../../types/architect';
import { ELEVATION_STEP_PX } from '../../types/architect';
import type { CameraState } from '../camera';
import { drawV3Sprite } from '../graphics/v3AtlasLoader';
import { gridToWorld, HALF_H, HALF_W, isWorldPointInViewport, TILE_H } from '../isoMath';
import { archTileKey, parseArchTileKey } from './architectGrid';

// ============================================================================
// RENDER KIẾN TRÚC "THOÁT KHUNG VUÔNG" V3.1.5:
// Vát góc 45°, Nẹp chuyển sàn tự động, Cầu thang VIP/Rộng, Đá bước dạo,
// Hồ nước bo mềm, Giàn hoa leo (Pergola) & Mái hiên sọc
// ============================================================================

interface Pt { x: number; y: number }

export function buildChamferedPolygon(wx: number, wy: number, chamfer?: ArchitectChamferCorner): Pt[] {
  const pN: Pt = { x: wx, y: wy };
  const pE: Pt = { x: wx + HALF_W, y: wy + HALF_H };
  const pS: Pt = { x: wx, y: wy + TILE_H };
  const pW: Pt = { x: wx - HALF_W, y: wy + HALF_H };
  const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 });
  if (!chamfer) return [pN, pE, pS, pW];
  if (chamfer === 'NW') return [mid(pW, pN), mid(pN, pE), pE, pS, pW];
  if (chamfer === 'NE') return [pN, mid(pN, pE), mid(pE, pS), pS, pW];
  if (chamfer === 'SE') return [pN, pE, mid(pE, pS), mid(pS, pW), pW];
  return [pN, pE, pS, mid(pS, pW), mid(pW, pN)];
}

function tracePoly(ctx: CanvasRenderingContext2D, pts: readonly Pt[]): void {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
    else ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
}

export function drawChamferedFloorAndRiser(
  ctx: CanvasRenderingContext2D,
  tile: ArchitectTile,
  gx: number,
  gy: number,
  elevPx: number,
  palette: ArchitectPaletteDef
): void {
  const top = gridToWorld(gx, gy);
  const pts = buildChamferedPolygon(top.wx, top.wy - elevPx, tile.chamfer);

  if (elevPx > 0) {
    const isWood = tile.riserStyle === 'wood';
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if (a.y + b.y < (top.wy - elevPx + HALF_H) * 2 - 2 && Math.abs(a.y - b.y) < 1) continue;
      const isRightSide = (a.x + b.x) * 0.5 >= top.wx;
      ctx.fillStyle = isWood
        ? isRightSide ? '#7C4A27' : '#965D34'
        : isRightSide ? '#9E9384' : '#B8AEA0';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.lineTo(b.x, b.y + elevPx); ctx.lineTo(a.x, a.y + elevPx);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(74, 46, 27, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  ctx.save();
  tracePoly(ctx, pts);
  ctx.clip();
  const spriteId = tile.zone === 'patio' && tile.floorId === 'street_patio'
    ? 'arch_street_patio'
    : tile.floorId.startsWith('arch_') ? tile.floorId : `arch_${tile.floorId}`;
  if (!drawV3Sprite(ctx, spriteId, top.wx, top.wy + HALF_H - elevPx)) {
    const meta = CATALOG_MAP.get(tile.floorId);
    ctx.fillStyle = tile.zone === 'kitchen' ? '#F6EFE2' : meta?.primaryColor ?? '#E8C39E';
    ctx.fillRect(top.wx - HALF_W - 2, top.wy - elevPx - 2, HALF_W * 2 + 4, TILE_H + 4);
  }
  ctx.restore();

  ctx.save();
  tracePoly(ctx, pts);
  ctx.strokeStyle = palette.trimColor;
  ctx.lineWidth = 1.65;
  ctx.stroke();
  ctx.restore();
}

function normalizeFloorMat(floorId: string): string {
  if (floorId === 'kitchen_tile_a' || floorId === 'kitchen_tile_b') return 'kitchen_tile';
  return floorId;
}

export function drawSmartFloorTrimSeams(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout,
  gx: number,
  gy: number,
  tile: ArchitectTile,
  elevPx: number,
  palette: ArchitectPaletteDef
): void {
  if (tile.stairDir !== undefined || tile.chamfer) return;
  const myMat = normalizeFloorMat(tile.floorId);
  const top = gridToWorld(gx, gy);
  const pE = { x: top.wx + HALF_W, y: top.wy + HALF_H - elevPx };
  const pS = { x: top.wx, y: top.wy + TILE_H - elevPx };
  const pW = { x: top.wx - HALF_W, y: top.wy + HALF_H - elevPx };
  const east = layout.tiles[archTileKey(gx + 1, gy)];
  const south = layout.tiles[archTileKey(gx, gy + 1)];

  ctx.save();
  ctx.lineCap = 'round';
  if (east && !east.chamfer && east.elevation === tile.elevation && normalizeFloorMat(east.floorId) !== myMat) {
    ctx.strokeStyle = 'rgba(74, 46, 27, 0.55)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(pE.x, pE.y); ctx.lineTo(pS.x, pS.y); ctx.stroke();
    ctx.strokeStyle = palette.trimColor; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(pE.x, pE.y); ctx.lineTo(pS.x, pS.y); ctx.stroke();
  }
  if (south && !south.chamfer && south.elevation === tile.elevation && normalizeFloorMat(south.floorId) !== myMat) {
    ctx.strokeStyle = 'rgba(74, 46, 27, 0.55)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(pS.x, pS.y); ctx.lineTo(pW.x, pW.y); ctx.stroke();
    ctx.strokeStyle = palette.trimColor; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(pS.x, pS.y); ctx.lineTo(pW.x, pW.y); ctx.stroke();
  }
  ctx.restore();
}

export function drawEnhancedStairs(ctx: CanvasRenderingContext2D, tile: ArchitectTile, gx: number, gy: number, palette: ArchitectPaletteDef): void {
  if (tile.stairDir === undefined) return;
  const top = gridToWorld(gx, gy);
  const style = tile.stairStyle ?? 'wood';
  const baseStyle = style === 'stone' || style === 'wide_2' ? 'stone' : 'wood';
  drawV3Sprite(ctx, `arch_stairs_${baseStyle}_r${tile.stairDir}`, top.wx, top.wy + HALF_H);
  if (style === 'wood' || style === 'stone') return;

  ctx.save();
  const cx = top.wx;
  const cy = top.wy + HALF_H - 4;
  if (style === 'vip_carpet') {
    const dx = tile.stairDir === 0 || tile.stairDir === 3 ? 1 : -1;
    const dy = tile.stairDir === 0 || tile.stairDir === 1 ? 1 : -1;
    for (let s = 0; s < 3; s++) {
      const sx = cx + dx * (s - 1) * 7.5;
      const sy = cy + dy * (s - 1) * 3.8 - (2 - s) * 3.5;
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath(); ctx.ellipse(sx, sy, 11.5, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.4; ctx.stroke();
    }
  } else {
    ctx.strokeStyle = palette.trimColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - HALF_W * 0.72, cy + 4); ctx.lineTo(cx, cy - HALF_H * 0.72); ctx.lineTo(cx + HALF_W * 0.72, cy + 4);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGardenGroundFeature(ctx: CanvasRenderingContext2D, tile: ArchitectTile, gx: number, gy: number, elevPx: number): void {
  if (!tile.gardenFeature || tile.gardenFeature === 'pergola_vine' || tile.gardenFeature === 'awning_striped') return;
  const top = gridToWorld(gx, gy);
  const cx = top.wx;
  const cy = top.wy + HALF_H - elevPx;

  ctx.save();
  if (tile.gardenFeature === 'stepping_stones') {
    const stones: readonly [number, number, number, number][] = [[-11, -3, 11, 5.6], [9, 3, 10, 5.2], [-2, 8, 7.5, 4.0]];
    for (const [ox, oy, rx, ry] of stones) {
      ctx.fillStyle = 'rgba(74, 46, 27, 0.20)';
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy + 2, rx + 1, ry + 0.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E7E1D3';
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, rx, ry, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9A8C78'; ctx.lineWidth = 1.2; ctx.stroke();
    }
  } else if (tile.gardenFeature === 'garden_pond') {
    ctx.fillStyle = '#9C9486';
    ctx.beginPath(); ctx.ellipse(cx, cy, 31, 15.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5C5347'; ctx.lineWidth = 1.4; ctx.stroke();
    const wg = ctx.createRadialGradient(cx - 4, cy - 2, 2, cx, cy, 27);
    wg.addColorStop(0, '#7DD3FC'); wg.addColorStop(0.65, '#38BDF8'); wg.addColorStop(1, '#0284C7');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.ellipse(cx, cy, 26, 12.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.58)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(cx - 4, cy - 1, 11, 4.5, 0, 0, Math.PI * 1.4); ctx.stroke();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath(); ctx.ellipse(cx + 8, cy + 2, 6.2, 3.3, 0.2, 0.2, Math.PI * 1.9); ctx.lineTo(cx + 8, cy + 2); ctx.fill();
    ctx.fillStyle = '#F472B6';
    ctx.beginPath(); ctx.arc(cx + 9, cy + 1, 2.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawArchitectOverheadCanopies(
  ctx: CanvasRenderingContext2D,
  layout: ArchitectLayout | null | undefined,
  cam: CameraState,
  viewW: number,
  viewH: number,
  palette: ArchitectPaletteDef
): void {
  if (!layout?.customized) return;
  ctx.save();
  for (const [key, tile] of Object.entries(layout.tiles)) {
    if (tile.gardenFeature !== 'pergola_vine' && tile.gardenFeature !== 'awning_striped') continue;
    const { gx, gy } = parseArchTileKey(key);
    const elevPx = tile.elevation === 1 ? ELEVATION_STEP_PX : 0;
    const top = gridToWorld(gx, gy);
    if (!isWorldPointInViewport(top.wx, top.wy - 48, 70, 90, 50, cam.x, cam.y, cam.zoom, viewW, viewH)) continue;

    const canopyH = 58 + elevPx;
    const pN = { x: top.wx, y: top.wy - canopyH };
    const pE = { x: top.wx + HALF_W, y: top.wy + HALF_H - canopyH };
    const pS = { x: top.wx, y: top.wy + TILE_H - canopyH };
    const pW = { x: top.wx - HALF_W, y: top.wy + HALF_H - canopyH };

    if (tile.gardenFeature === 'pergola_vine') {
      ctx.strokeStyle = '#7C4A27'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(pW.x, pW.y); ctx.lineTo(pW.x, pW.y + 56); ctx.moveTo(pE.x, pE.y); ctx.lineTo(pE.x, pE.y + 56); ctx.stroke();
      ctx.globalAlpha = 0.82;
      ctx.strokeStyle = '#9A5B2F'; ctx.lineWidth = 2.4;
      for (let i = 0; i <= 3; i++) {
        const u = i / 3;
        ctx.beginPath();
        ctx.moveTo(pN.x + (pW.x - pN.x) * u, pN.y + (pW.y - pN.y) * u);
        ctx.lineTo(pE.x + (pS.x - pE.x) * u, pE.y + (pS.y - pE.y) * u);
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const u = (i + 0.5) / 6;
        const vx = pW.x + (pE.x - pW.x) * u;
        const vy = pN.y + HALF_H + Math.sin(i * 1.9) * 8;
        ctx.fillStyle = i % 2 === 0 ? '#4D9E38' : '#65B848';
        ctx.beginPath(); ctx.arc(vx, vy, 7.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i % 2 === 0 ? '#EC4899' : '#F472B6';
        ctx.beginPath(); ctx.arc(vx + 2, vy - 2, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 0.86;
      for (let s = 0; s < 4; s++) {
        const u0 = s / 4; const u1 = (s + 1) / 4;
        ctx.fillStyle = s % 2 === 0 ? palette.awningA : palette.awningB;
        ctx.beginPath();
        ctx.moveTo(pN.x + (pE.x - pN.x) * u0, pN.y + (pE.y - pN.y) * u0);
        ctx.lineTo(pN.x + (pE.x - pN.x) * u1, pN.y + (pE.y - pN.y) * u1);
        ctx.lineTo(pW.x + (pS.x - pW.x) * u1, pW.y + (pS.y - pW.y) * u1);
        ctx.lineTo(pW.x + (pS.x - pW.x) * u0, pW.y + (pS.y - pW.y) * u0);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = palette.frameColor; ctx.lineWidth = 1.5;
      tracePoly(ctx, [pN, pE, pS, pW]); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
