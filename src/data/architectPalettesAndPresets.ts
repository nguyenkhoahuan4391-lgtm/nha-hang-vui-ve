import type {
  ArchitectLayout,
  ArchitectPaletteId,
  PlacedRug,
  PlacedWallDecor,
  RugStyleId,
  WallDecorKind,
} from '../types/architect';
import { ARCHITECT_CAMPUS_MIN } from '../types/architect';
import type { GridSize } from '../types/game';
import { archEdgeKey, archTileKey, computeTileBudgetForGridSize } from '../engine/architect/architectGrid';

// ============================================================================
// 7 BẢNG PHỐI MÀU KIẾN TRÚC, 6 MẪU THẢM, 6 ĐỒ TREO TƯỜNG & 4 GỢI Ý BỐ CỤC V3.1.5
// ============================================================================

export interface ArchitectPaletteDef {
  id: ArchitectPaletteId;
  name: string;
  tag: string;
  swatchHex: string;
  wallTintRgba: string;
  wallFace: string;
  wallShade: string;
  wallCap: string;
  frameColor: string;
  railingColor: string;
  awningA: string;
  awningB: string;
  rugPrimary: string;
  rugBorder: string;
  trimColor: string;
}

export const ARCHITECT_PALETTES: readonly ArchitectPaletteDef[] = [
  {
    id: 'warm_cream', name: 'Kem Ấm Phố Cổ', tag: 'Mặc định', swatchHex: '#F3E3C6',
    wallTintRgba: 'rgba(255, 248, 232, 0)', wallFace: '#F6E8CC', wallShade: '#DFC7A0', wallCap: '#FFF7E8',
    frameColor: '#6B4226', railingColor: '#8B5A2B', awningA: '#D97706', awningB: '#FFF8EC',
    rugPrimary: '#B45309', rugBorder: '#FDE68A', trimColor: '#C28E52',
  },
  {
    id: 'sage_indochine', name: 'Xanh Sage Indochine', tag: 'Đông Dương', swatchHex: '#93B49B',
    wallTintRgba: 'rgba(134, 179, 146, 0.24)', wallFace: '#CFE1D2', wallShade: '#A9C3AE', wallCap: '#ECF5EE',
    frameColor: '#365242', railingColor: '#2F4838', awningA: '#2F6F4E', awningB: '#F7F5EA',
    rugPrimary: '#2D6A4F', rugBorder: '#E9C46A', trimColor: '#B58E4A',
  },
  {
    id: 'walnut_luxe', name: 'Gỗ Óc Chó Trầm', tag: 'VIP Sang trọng', swatchHex: '#8C6245',
    wallTintRgba: 'rgba(128, 86, 54, 0.20)', wallFace: '#DFC9B4', wallShade: '#B9987B', wallCap: '#F5E9DC',
    frameColor: '#4A2C1A', railingColor: '#B48332', awningA: '#7C2D12', awningB: '#FEF3C7',
    rugPrimary: '#7F1D1D', rugBorder: '#F59E0B', trimColor: '#D4A045',
  },
  {
    id: 'pastel_bistro', name: 'Hồng Pastel Bistro', tag: 'Paris Ngọt ngào', swatchHex: '#F2B8C6',
    wallTintRgba: 'rgba(244, 168, 188, 0.22)', wallFace: '#FBE4EA', wallShade: '#E8BEC9', wallCap: '#FFF5F8',
    frameColor: '#8A485B', railingColor: '#4A363D', awningA: '#E11D48', awningB: '#FFF5F7',
    rugPrimary: '#BE185D', rugBorder: '#FBCFE8', trimColor: '#D88A9E',
  },
  {
    id: 'charcoal_industrial', name: 'Than Chì Industrial', tag: 'Hiện đại', swatchHex: '#64748B',
    wallTintRgba: 'rgba(100, 116, 139, 0.22)', wallFace: '#DCE2EA', wallShade: '#B6C1CE', wallCap: '#F1F5F9',
    frameColor: '#1E293B', railingColor: '#334155', awningA: '#1E293B', awningB: '#F8FAFC',
    rugPrimary: '#334155', rugBorder: '#CBD5E1', trimColor: '#64748B',
  },
  {
    id: 'mediterranean_blue', name: 'Xanh Địa Trung Hải', tag: 'Santorini', swatchHex: '#60A5FA',
    wallTintRgba: 'rgba(96, 165, 250, 0.20)', wallFace: '#E8F3FF', wallShade: '#C4DDF7', wallCap: '#FFFFFF',
    frameColor: '#1D4ED8', railingColor: '#2563EB', awningA: '#0284C7', awningB: '#FFFFFF',
    rugPrimary: '#1D4ED8', rugBorder: '#93C5FD', trimColor: '#38BDF8',
  },
  {
    id: 'kyoto_matcha', name: 'Trà Xanh Kyoto', tag: 'Nhật Bản', swatchHex: '#A3B87C',
    wallTintRgba: 'rgba(155, 180, 112, 0.20)', wallFace: '#EAEEDB', wallShade: '#CED6B6', wallCap: '#F7F9EF',
    frameColor: '#5B432C', railingColor: '#6E5034', awningA: '#4D7C0F', awningB: '#FEFCE8',
    rugPrimary: '#4D7C0F', rugBorder: '#D9F99D', trimColor: '#A18054',
  },
];

export const ARCHITECT_PALETTE_MAP: ReadonlyMap<ArchitectPaletteId, ArchitectPaletteDef> = new Map(
  ARCHITECT_PALETTES.map((p) => [p.id, p])
);

export function getArchitectPalette(id?: ArchitectPaletteId): ArchitectPaletteDef {
  return (id ? ARCHITECT_PALETTE_MAP.get(id) : undefined) ?? ARCHITECT_PALETTES[0];
}

export interface RugCatalogDef {
  id: RugStyleId;
  name: string;
  sizeLabel: string;
  width: number;
  depth: number;
  shape: 'rect' | 'round';
  primary: string;
  secondary: string;
  border: string;
}

export const ARCHITECT_RUG_CATALOG: readonly RugCatalogDef[] = [
  { id: 'rug_persian_2x2', name: 'Thảm Dệt Hoa Văn', sizeLabel: '2×2', width: 2, depth: 2, shape: 'rect', primary: '#B45309', secondary: '#FEF3C7', border: '#F59E0B' },
  { id: 'rug_bistro_round_2x2', name: 'Thảm Tròn Bistro', sizeLabel: '2×2 Tròn', width: 2, depth: 2, shape: 'round', primary: '#BE185D', secondary: '#FCE7F3', border: '#F9A8D4' },
  { id: 'rug_linen_2x3', name: 'Thảm Sợi Lanh Ấm', sizeLabel: '2×3', width: 2, depth: 3, shape: 'rect', primary: '#2D6A4F', secondary: '#ECFDF5', border: '#D4A045' },
  { id: 'rug_royal_3x3', name: 'Thảm Nhung Đại Sảnh', sizeLabel: '3×3', width: 3, depth: 3, shape: 'rect', primary: '#991B1B', secondary: '#FEE2E2', border: '#FACC15' },
  { id: 'rug_tatami_2x2', name: 'Chiếu Tatami Kyoto', sizeLabel: '2×2', width: 2, depth: 2, shape: 'rect', primary: '#84A955', secondary: '#F0F5DC', border: '#4A3724' },
  { id: 'rug_terrazzo_round_3x3', name: 'Thảm Tròn Hoàng Kim', sizeLabel: '3×3 Tròn', width: 3, depth: 3, shape: 'round', primary: '#1D4ED8', secondary: '#EFF6FF', border: '#93C5FD' },
];

export const RUG_CATALOG_MAP: ReadonlyMap<RugStyleId, RugCatalogDef> = new Map(
  ARCHITECT_RUG_CATALOG.map((r) => [r.id, r])
);

export interface WallDecorCatalogDef {
  kind: WallDecorKind;
  name: string;
  short: string;
  accentHex: string;
}

export const ARCHITECT_WALL_DECOR_CATALOG: readonly WallDecorCatalogDef[] = [
  { kind: 'art_frame', name: 'Tranh Nghệ Thuật', short: 'Tranh', accentHex: '#EA580C' },
  { kind: 'wine_shelf', name: 'Kệ Rượu & Gia Vị', short: 'Kệ rượu', accentHex: '#92400E' },
  { kind: 'wall_sconce', name: 'Đèn Tường Ấm', short: 'Đèn tường', accentHex: '#F59E0B' },
  { kind: 'vintage_clock', name: 'Đồng Hồ Cổ Điển', short: 'Đồng hồ', accentHex: '#B45309' },
  { kind: 'chalk_menu', name: 'Bảng Menu Phấn', short: 'Menu phấn', accentHex: '#1E293B' },
  { kind: 'hanging_ivy', name: 'Dây Cây Leo Tường', short: 'Cây leo', accentHex: '#16A34A' },
];

export interface ArchitectStyleTemplate {
  id: string;
  name: string;
  subtitle: string;
  paletteId: ArchitectPaletteId;
  badge: string;
  build: (gridSize: GridSize, fallbackFloorId: string, wallId: string) => ArchitectLayout;
}

function makeBaseTemplate(gridSize: GridSize, paletteId: ArchitectPaletteId): ArchitectLayout {
  return {
    customized: true,
    campusSize: Math.max(ARCHITECT_CAMPUS_MIN, gridSize + 5),
    tiles: {},
    edges: {},
    tileBudget: computeTileBudgetForGridSize(gridSize),
    revision: 2,
    paletteId,
    rugs: [],
    wallDecors: [],
  };
}

function fillRect(
  layout: ArchitectLayout,
  x0: number, y0: number, x1: number, y1: number,
  zone: 'indoor' | 'patio' | 'kitchen',
  floorId: string,
  elev: 0 | 1 = 0,
  riserStyle?: 'stone' | 'wood'
): void {
  for (let gy = y0; gy <= y1; gy++) {
    for (let gx = x0; gx <= x1; gx++) {
      const fId = zone === 'kitchen' ? ((gx + gy) % 2 === 1 ? 'kitchen_tile_b' : 'kitchen_tile_a') : floorId;
      layout.tiles[archTileKey(gx, gy)] = { zone, floorId: fId, elevation: elev, riserStyle: elev === 1 ? riserStyle : undefined };
    }
  }
}

export const ARCHITECT_STYLE_TEMPLATES: readonly ArchitectStyleTemplate[] = [
  {
    id: 'u_garden_pergola',
    name: 'Sân Vườn Chữ U Giàn Hoa',
    subtitle: 'Sảnh chữ U ôm vườn giữa có đá bước dạo, hồ nước bo mềm & giàn hoa leo',
    paletteId: 'sage_indochine',
    badge: 'Sân vườn',
    build(gridSize, floorId, wallId) {
      const l = makeBaseTemplate(gridSize, 'sage_indochine');
      fillRect(l, 1, 1, 9, 3, 'indoor', floorId, 0);
      fillRect(l, 1, 4, 3, 9, 'indoor', floorId, 0);
      fillRect(l, 7, 4, 9, 9, 'indoor', 'floor_wood_warm', 1, 'wood');
      fillRect(l, 4, 4, 6, 9, 'patio', 'street_patio', 0);
      fillRect(l, 10, 1, 12, 6, 'kitchen', 'kitchen_tile_a', 0);
      // Vát góc 45° phá khung vuông
      l.tiles[archTileKey(1, 1)].chamfer = 'NW';
      l.tiles[archTileKey(1, 9)].chamfer = 'SW';
      l.tiles[archTileKey(9, 9)].chamfer = 'SE';
      // Cầu thang nối lên bục +1
      l.tiles[archTileKey(6, 5)] = { zone: 'patio', floorId: 'street_patio', elevation: 0, stairDir: 0, stairStyle: 'wide_2' };
      l.tiles[archTileKey(6, 6)] = { zone: 'patio', floorId: 'street_patio', elevation: 0, stairDir: 0, stairStyle: 'wide_2' };
      // Đá bước dạo, giàn hoa leo & hồ nước sân vườn
      l.tiles[archTileKey(5, 8)].gardenFeature = 'stepping_stones';
      l.tiles[archTileKey(5, 7)].gardenFeature = 'stepping_stones';
      l.tiles[archTileKey(4, 5)].gardenFeature = 'garden_pond';
      l.tiles[archTileKey(5, 4)].gardenFeature = 'pergola_vine';
      l.tiles[archTileKey(5, 5)].gardenFeature = 'pergola_vine';
      // Lan can bồn hoa, cửa vòm, vách kính, lam gỗ & cửa chính 2 ô
      l.edges[archEdgeKey('W', 7, 4)] = { kind: 'railing_planter', wallId };
      l.edges[archEdgeKey('W', 7, 7)] = { kind: 'railing_wood', wallId };
      l.edges[archEdgeKey('W', 7, 8)] = { kind: 'railing_wood', wallId };
      l.edges[archEdgeKey('N', 5, 4)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('N', 4, 4)] = { kind: 'glass', wallId };
      l.edges[archEdgeKey('N', 6, 4)] = { kind: 'wood_slat', wallId };
      l.edges[archEdgeKey('W', 10, 2)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('W', 10, 3)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('W', 10, 1)] = { kind: 'half_wall', wallId };
      l.edges[archEdgeKey('W', 10, 4)] = { kind: 'half_wall', wallId };
      l.edges[archEdgeKey('N', 4, 10)] = { kind: 'door_main', wallId };
      l.edges[archEdgeKey('N', 5, 10)] = { kind: 'door_main', wallId };
      l.rugs = [
        { uid: 'tpl_rug_1', styleId: 'rug_linen_2x3', gx: 4, gy: 1, width: 3, depth: 2, shape: 'rect' },
        { uid: 'tpl_rug_2', styleId: 'rug_bistro_round_2x2', gx: 7, gy: 6, width: 2, depth: 2, shape: 'round' },
      ];
      l.wallDecors = [
        { uid: 'tpl_wd_1', kind: 'art_frame', side: 'N', gx: 3, gy: 1 },
        { uid: 'tpl_wd_2', kind: 'hanging_ivy', side: 'N', gx: 6, gy: 1 },
        { uid: 'tpl_wd_3', kind: 'wall_sconce', side: 'W', gx: 1, gy: 3 },
        { uid: 'tpl_wd_4', kind: 'chalk_menu', side: 'W', gx: 1, gy: 6 },
      ];
      return l;
    },
  },
  {
    id: 'vip_chamfer_stage',
    name: 'VIP Bục Sân Khấu Vát Góc',
    subtitle: 'Bục VIP +1 vát góc bát giác, cầu thang thảm đỏ, lan can kính & kệ rượu',
    paletteId: 'walnut_luxe',
    badge: 'VIP Sang trọng',
    build(gridSize, floorId, wallId) {
      const l = makeBaseTemplate(gridSize, 'walnut_luxe');
      fillRect(l, 1, 1, 9, 9, 'indoor', floorId, 0);
      fillRect(l, 2, 1, 7, 4, 'indoor', 'floor_marble_white', 1, 'stone');
      fillRect(l, 10, 1, 12, 7, 'kitchen', 'kitchen_tile_a', 0);
      // Bục VIP & góc sảnh vát chéo 45° tạo hình bát giác sang trọng!
      l.tiles[archTileKey(2, 4)].chamfer = 'SW';
      l.tiles[archTileKey(7, 4)].chamfer = 'SE';
      l.tiles[archTileKey(1, 9)].chamfer = 'SW';
      l.tiles[archTileKey(9, 9)].chamfer = 'SE';
      // Cầu thang thảm đỏ VIP đôi ở giữa sân khấu
      l.tiles[archTileKey(4, 5)] = { zone: 'indoor', floorId, elevation: 0, stairDir: 3, stairStyle: 'vip_carpet' };
      l.tiles[archTileKey(5, 5)] = { zone: 'indoor', floorId, elevation: 0, stairDir: 3, stairStyle: 'vip_carpet' };
      // Lan can kính & sắt mỹ thuật dọc mép bục +1
      l.edges[archEdgeKey('N', 3, 5)] = { kind: 'railing_glass', wallId };
      l.edges[archEdgeKey('N', 6, 5)] = { kind: 'railing_glass', wallId };
      l.edges[archEdgeKey('W', 8, 2)] = { kind: 'railing_iron', wallId };
      l.edges[archEdgeKey('W', 8, 3)] = { kind: 'railing_iron', wallId };
      l.edges[archEdgeKey('N', 2, 1)] = { kind: 'brick', wallId };
      l.edges[archEdgeKey('N', 3, 1)] = { kind: 'window', wallId };
      l.edges[archEdgeKey('N', 6, 1)] = { kind: 'window', wallId };
      l.edges[archEdgeKey('N', 7, 1)] = { kind: 'brick', wallId };
      l.edges[archEdgeKey('W', 10, 3)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('W', 10, 4)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('N', 4, 10)] = { kind: 'door_main', wallId };
      l.edges[archEdgeKey('N', 5, 10)] = { kind: 'door_main', wallId };
      l.rugs = [
        { uid: 'tpl_vip_r1', styleId: 'rug_royal_3x3', gx: 3, gy: 1, width: 3, depth: 3, shape: 'rect' },
        { uid: 'tpl_vip_r2', styleId: 'rug_persian_2x2', gx: 2, gy: 6, width: 2, depth: 2, shape: 'rect' },
        { uid: 'tpl_vip_r3', styleId: 'rug_persian_2x2', gx: 6, gy: 6, width: 2, depth: 2, shape: 'rect' },
      ];
      l.wallDecors = [
        { uid: 'tpl_vip_w1', kind: 'wine_shelf', side: 'N', gx: 4, gy: 1 },
        { uid: 'tpl_vip_w2', kind: 'wine_shelf', side: 'N', gx: 5, gy: 1 },
        { uid: 'tpl_vip_w3', kind: 'vintage_clock', side: 'W', gx: 1, gy: 3 },
        { uid: 'tpl_vip_w4', kind: 'wall_sconce', side: 'W', gx: 1, gy: 6 },
      ];
      return l;
    },
  },
  {
    id: 'corner_glass_bistro',
    name: 'Bistro Góc Phố Vách Kính',
    subtitle: 'Bistro Paris góc phố vát chéo, mái hiên sọc hồng, vách kính khung đen & tường gạch thô',
    paletteId: 'pastel_bistro',
    badge: 'Bistro Paris',
    build(gridSize, floorId, wallId) {
      const l = makeBaseTemplate(gridSize, 'pastel_bistro');
      fillRect(l, 2, 1, 9, 7, 'indoor', floorId, 0);
      fillRect(l, 1, 8, 9, 9, 'patio', 'street_patio', 0);
      fillRect(l, 10, 1, 12, 6, 'kitchen', 'kitchen_tile_a', 0);
      l.tiles[archTileKey(2, 1)].chamfer = 'NW';
      l.tiles[archTileKey(1, 9)].chamfer = 'SW';
      l.tiles[archTileKey(9, 9)].chamfer = 'SE';
      l.tiles[archTileKey(3, 8)].gardenFeature = 'awning_striped';
      l.tiles[archTileKey(4, 8)].gardenFeature = 'awning_striped';
      l.tiles[archTileKey(6, 8)].gardenFeature = 'awning_striped';
      l.tiles[archTileKey(7, 8)].gardenFeature = 'awning_striped';
      l.edges[archEdgeKey('N', 3, 1)] = { kind: 'brick', wallId };
      l.edges[archEdgeKey('N', 4, 1)] = { kind: 'brick', wallId };
      l.edges[archEdgeKey('N', 6, 1)] = { kind: 'glass', wallId };
      l.edges[archEdgeKey('N', 7, 1)] = { kind: 'glass', wallId };
      l.edges[archEdgeKey('N', 3, 8)] = { kind: 'glass', wallId };
      l.edges[archEdgeKey('N', 7, 8)] = { kind: 'glass', wallId };
      l.edges[archEdgeKey('N', 5, 8)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('W', 10, 2)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('W', 10, 3)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('N', 5, 10)] = { kind: 'door_main', wallId };
      l.edges[archEdgeKey('N', 6, 10)] = { kind: 'door_main', wallId };
      l.rugs = [
        { uid: 'tpl_bis_r1', styleId: 'rug_bistro_round_2x2', gx: 3, gy: 3, width: 2, depth: 2, shape: 'round' },
        { uid: 'tpl_bis_r2', styleId: 'rug_bistro_round_2x2', gx: 6, gy: 3, width: 2, depth: 2, shape: 'round' },
      ];
      l.wallDecors = [
        { uid: 'tpl_bis_w1', kind: 'chalk_menu', side: 'N', gx: 4, gy: 1 },
        { uid: 'tpl_bis_w2', kind: 'art_frame', side: 'W', gx: 2, gy: 3 },
        { uid: 'tpl_bis_w3', kind: 'wall_sconce', side: 'W', gx: 2, gy: 5 },
      ];
      return l;
    },
  },
  {
    id: 'indochine_teahouse',
    name: 'Trà Thất Kyoto Lam Gỗ',
    subtitle: 'Lam gỗ dọc Nhật, bình phong Shoji bán trong suốt, chiếu Tatami & hồ đá bước dạo',
    paletteId: 'kyoto_matcha',
    badge: 'Trà Thất Nhật',
    build(gridSize, floorId, wallId) {
      const l = makeBaseTemplate(gridSize, 'kyoto_matcha');
      fillRect(l, 1, 1, 8, 6, 'indoor', floorId, 0);
      fillRect(l, 1, 1, 4, 4, 'indoor', 'floor_wood_warm', 1, 'wood');
      fillRect(l, 1, 7, 8, 9, 'patio', 'street_patio', 0);
      fillRect(l, 9, 1, 11, 6, 'kitchen', 'kitchen_tile_a', 0);
      l.tiles[archTileKey(4, 4)].chamfer = 'SE';
      l.tiles[archTileKey(1, 9)].chamfer = 'SW';
      l.tiles[archTileKey(8, 9)].chamfer = 'SE';
      l.tiles[archTileKey(2, 5)] = { zone: 'indoor', floorId, elevation: 0, stairDir: 3, stairStyle: 'wood' };
      l.tiles[archTileKey(2, 8)].gardenFeature = 'garden_pond';
      l.tiles[archTileKey(4, 8)].gardenFeature = 'stepping_stones';
      l.tiles[archTileKey(5, 8)].gardenFeature = 'stepping_stones';
      l.edges[archEdgeKey('W', 5, 2)] = { kind: 'shoji_screen', wallId };
      l.edges[archEdgeKey('W', 5, 3)] = { kind: 'wood_slat', wallId };
      l.edges[archEdgeKey('N', 3, 5)] = { kind: 'railing_wood', wallId };
      l.edges[archEdgeKey('N', 4, 5)] = { kind: 'railing_planter', wallId };
      l.edges[archEdgeKey('W', 9, 3)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('W', 9, 4)] = { kind: 'arch', wallId };
      l.edges[archEdgeKey('N', 4, 10)] = { kind: 'door_main', wallId };
      l.edges[archEdgeKey('N', 5, 10)] = { kind: 'door_main', wallId };
      const rugs: PlacedRug[] = [
        { uid: 'tpl_kyo_r1', styleId: 'rug_tatami_2x2', gx: 2, gy: 2, width: 2, depth: 2, shape: 'rect' },
        { uid: 'tpl_kyo_r2', styleId: 'rug_tatami_2x2', gx: 6, gy: 3, width: 2, depth: 2, shape: 'rect' },
      ];
      const decors: PlacedWallDecor[] = [
        { uid: 'tpl_kyo_w1', kind: 'art_frame', side: 'N', gx: 2, gy: 1 },
        { uid: 'tpl_kyo_w2', kind: 'hanging_ivy', side: 'N', gx: 6, gy: 1 },
        { uid: 'tpl_kyo_w3', kind: 'wall_sconce', side: 'W', gx: 1, gy: 2 },
      ];
      l.rugs = rugs;
      l.wallDecors = decors;
      return l;
    },
  },
];
