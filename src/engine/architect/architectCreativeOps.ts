import { RUG_CATALOG_MAP } from '../../data/architectPalettesAndPresets';
import type {
  ArchitectChamferCorner,
  ArchitectEdgeSide,
  ArchitectGardenFeature,
  ArchitectLayout,
  ArchitectPaletteId,
  ArchitectPartitionKind,
  PlacedRug,
  PlacedWallDecor,
  RugStyleId,
  WallDecorKind,
} from '../../types/architect';
import { archTileKey, cloneArchitectLayout } from './architectGrid';

// ============================================================================
// THAO TÁC SÁNG TẠO STUDIO KIẾN TRÚC V3.1.5 (VÁT GÓC 45°, SÂN VƯỜN, THẢM & TREO TƯỜNG)
// ============================================================================

const BLOCKING_PARTITION_KINDS: ReadonlySet<string> = new Set<ArchitectPartitionKind>([
  'wall',
  'brick',
  'wood_slat',
  'half_wall',
  'glass',
  'shoji_screen',
  'window',
  'railing_glass',
  'railing_iron',
  'railing_wood',
  'railing_planter',
]);

export function isBlockingPartitionKind(kind: string): boolean {
  return BLOCKING_PARTITION_KINDS.has(kind);
}

const CHAMFER_CYCLE: readonly (ArchitectChamferCorner | undefined)[] = ['NW', 'NE', 'SE', 'SW', undefined];

function detectNaturalChamferCorner(
  layout: ArchitectLayout,
  gx: number,
  gy: number,
  elev: 0 | 1
): ArchitectChamferCorner {
  const sameLevel = (tx: number, ty: number) => {
    const t = layout.tiles[archTileKey(tx, ty)];
    return Boolean(t && t.elevation === elev);
  };
  const n = sameLevel(gx, gy - 1);
  const s = sameLevel(gx, gy + 1);
  const w = sameLevel(gx - 1, gy);
  const e = sameLevel(gx + 1, gy);
  if (!n && !w) return 'NW';
  if (!n && !e) return 'NE';
  if (!s && !e) return 'SE';
  if (!s && !w) return 'SW';
  return 'SE';
}

export function toggleArchitectTileChamfer(
  layout: ArchitectLayout,
  gx: number,
  gy: number
): ArchitectLayout {
  const key = archTileKey(gx, gy);
  const cur = layout.tiles[key];
  if (!cur || cur.stairDir !== undefined) return layout;

  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  if (!cur.chamfer) {
    next.tiles[key].chamfer = detectNaturalChamferCorner(layout, gx, gy, cur.elevation);
  } else {
    const idx = CHAMFER_CYCLE.indexOf(cur.chamfer);
    next.tiles[key].chamfer = CHAMFER_CYCLE[(idx + 1) % CHAMFER_CYCLE.length];
  }
  return next;
}

export function toggleArchitectGardenFeature(
  layout: ArchitectLayout,
  gx: number,
  gy: number,
  feature: ArchitectGardenFeature
): ArchitectLayout {
  const key = archTileKey(gx, gy);
  const cur = layout.tiles[key];
  if (!cur) return layout;
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  next.tiles[key].gardenFeature = cur.gardenFeature === feature ? undefined : feature;
  return next;
}

export function setArchitectPalette(
  layout: ArchitectLayout,
  paletteId: ArchitectPaletteId
): ArchitectLayout {
  if (layout.paletteId === paletteId && layout.customized) return layout;
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.paletteId = paletteId;
  next.revision += 1;
  return next;
}

export function placeArchitectRug(
  layout: ArchitectLayout,
  styleId: RugStyleId,
  gx: number,
  gy: number
): { next: ArchitectLayout; changed: boolean; error?: string } {
  const def = RUG_CATALOG_MAP.get(styleId);
  if (!def) return { next: layout, changed: false };
  // Kiểm tra các ô nền tồn tại & cùng cao độ (KHÔNG xung đột bàn ghế!)
  let baseElev: 0 | 1 | null = null;
  for (let dx = 0; dx < def.width; dx++) {
    for (let dy = 0; dy < def.depth; dy++) {
      const tile = layout.tiles[archTileKey(gx + dx, gy + dy)];
      if (!tile || tile.stairDir !== undefined) {
        return { next: layout, changed: false, error: 'Thảm phải đặt gọn trên mặt sàn trống cầu thang!' };
      }
      if (baseElev === null) baseElev = tile.elevation;
      else if (tile.elevation !== baseElev) {
        return { next: layout, changed: false, error: 'Thảm không thể vắt ngang 2 cao độ nền khác nhau!' };
      }
    }
  }
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  const existing = (next.rugs ?? []).filter(
    (r) => !(r.gx === gx && r.gy === gy && r.width === def.width && r.depth === def.depth)
  );
  const newRug: PlacedRug = {
    uid: `rug_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    styleId,
    gx,
    gy,
    width: def.width,
    depth: def.depth,
    shape: def.shape,
  };
  existing.push(newRug);
  next.rugs = existing;
  return { next, changed: true };
}

export function removeArchitectRugAt(
  layout: ArchitectLayout,
  gx: number,
  gy: number
): ArchitectLayout {
  const rugs = layout.rugs ?? [];
  const idx = rugs.findIndex(
    (r) => gx >= r.gx && gx < r.gx + r.width && gy >= r.gy && gy < r.gy + r.depth
  );
  if (idx === -1) return layout;
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  next.rugs = (next.rugs ?? []).filter((_, i) => i !== idx);
  return next;
}

export function placeArchitectWallDecor(
  layout: ArchitectLayout,
  kind: WallDecorKind,
  side: ArchitectEdgeSide,
  gx: number,
  gy: number
): { next: ArchitectLayout; changed: boolean; error?: string } {
  const tile = layout.tiles[archTileKey(gx, gy)];
  if (!tile) {
    return { next: layout, changed: false, error: 'Hãy chọn ô sàn có mặt tường Bắc/Tây để treo đồ!' };
  }
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  const list = (next.wallDecors ?? []).filter(
    (w) => !(w.side === side && w.gx === gx && w.gy === gy)
  );
  const decor: PlacedWallDecor = {
    uid: `wd_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    kind,
    side,
    gx,
    gy,
  };
  list.push(decor);
  next.wallDecors = list;
  return { next, changed: true };
}

export function removeArchitectWallDecorAt(
  layout: ArchitectLayout,
  side: ArchitectEdgeSide,
  gx: number,
  gy: number
): ArchitectLayout {
  const list = layout.wallDecors ?? [];
  const filtered = list.filter((w) => !(w.gx === gx && w.gy === gy && (w.side === side || list.filter((x) => x.gx === gx && x.gy === gy).length === 1)));
  if (filtered.length === list.length) return layout;
  const next = cloneArchitectLayout(layout);
  next.customized = true;
  next.revision += 1;
  next.wallDecors = filtered;
  return next;
}
