import type { Direction } from './game';

// ============================================================================
// KIỂU DỮ LIỆU STUDIO KIẾN TRÚC & NỘI THẤT SÁNG TẠO V3.1.5 ("THOÁT KHUNG VUÔNG")
// Vát góc 45°, Nẹp chuyển sàn, 13 kiểu vách/lan can, 4 kiểu cầu thang, 7 bảng màu,
// Lớp Thảm nền (không đè bàn ghế), Lớp Treo tường & 4 Mẫu gợi ý phong cách
// ============================================================================

export const ARCHITECT_CAMPUS_MIN = 28;
export const ELEVATION_STEP_PX = 16;
export const MAX_SAVED_BLUEPRINTS = 5;

export type ArchitectStudioTab = 'architecture' | 'decor';
export type ArchitectDecorFilter = 'seating' | 'kitchen' | 'rugs' | 'wall_decor' | 'nature';

export type ArchitectTileZone = 'indoor' | 'patio' | 'kitchen';
export type ArchitectElevation = 0 | 1;
export type ArchitectStairStyle = 'wood' | 'stone' | 'vip_carpet' | 'wide_2';
export type ArchitectRiserStyle = 'stone' | 'wood';
export type ArchitectChamferCorner = 'NW' | 'NE' | 'SW' | 'SE';
export type ArchitectGardenFeature =
  | 'stepping_stones'
  | 'pergola_vine'
  | 'awning_striped'
  | 'garden_pond';

export type ArchitectPaletteId =
  | 'warm_cream'
  | 'sage_indochine'
  | 'walnut_luxe'
  | 'pastel_bistro'
  | 'charcoal_industrial'
  | 'mediterranean_blue'
  | 'kyoto_matcha';

export type RugStyleId =
  | 'rug_persian_2x2'
  | 'rug_bistro_round_2x2'
  | 'rug_linen_2x3'
  | 'rug_royal_3x3'
  | 'rug_tatami_2x2'
  | 'rug_terrazzo_round_3x3';

export interface PlacedRug {
  uid: string;
  styleId: RugStyleId;
  gx: number;
  gy: number;
  width: number;
  depth: number;
  shape: 'rect' | 'round';
  colorOverride?: string;
}

export type WallDecorKind =
  | 'art_frame'
  | 'wine_shelf'
  | 'wall_sconce'
  | 'vintage_clock'
  | 'chalk_menu'
  | 'hanging_ivy';

export interface PlacedWallDecor {
  uid: string;
  kind: WallDecorKind;
  side: ArchitectEdgeSide;
  gx: number;
  gy: number;
}

export interface ArchitectTile {
  zone: ArchitectTileZone;
  floorId: string;
  elevation: ArchitectElevation;
  riserStyle?: ArchitectRiserStyle;
  stairDir?: Direction;
  stairStyle?: ArchitectStairStyle;
  /** Góc vát chéo 45° cho ô sàn / bục +1 để phá khung vuông Minecraft */
  chamfer?: ArchitectChamferCorner;
  /** Tiểu cảnh sân vườn: đá bước dạo, giàn hoa leo, mái hiên sọc, hồ nước bo mềm */
  gardenFeature?: ArchitectGardenFeature;
}

export type ArchitectEdgeSide = 'N' | 'W';
export type ArchitectPartitionKind =
  | 'wall'
  | 'brick'
  | 'wood_slat'
  | 'half_wall'
  | 'glass'
  | 'shoji_screen'
  | 'arch'
  | 'window'
  | 'door_main'
  | 'railing_glass'
  | 'railing_iron'
  | 'railing_wood'
  | 'railing_planter';

export interface ArchitectEdgePartition {
  kind: ArchitectPartitionKind;
  wallId?: string;
}

export interface ArchitectLayout {
  /** false = dùng sơ đồ gốc đồng bộ; true = đã tùy biến qua Chế độ Kiến trúc sư */
  customized: boolean;
  /** Kích thước khuôn viên khả dụng (tối thiểu 28×28, tự nở nếu save cũ > 23) */
  campusSize: number;
  /** Bản đồ từng ô sàn keyed bằng "gx,gy" */
  tiles: Record<string, ArchitectTile>;
  /** Vách ngăn / cửa vòm / kính / lan can / cửa chính keyed bằng "N:gx,gy" hoặc "W:gx,gy" */
  edges: Record<string, ArchitectEdgePartition>;
  /** Tổng ngân sách số ô sàn theo mốc mở rộng (xóa ô hoàn 100% miễn phí) */
  tileBudget: number;
  /** Số lần sửa bố cục để invalidation cache & A* */
  revision: number;
  /** Bảng phối tông màu tổng thể cho tường, khung cửa, lan can, mái hiên & điểm nhấn thảm */
  paletteId?: ArchitectPaletteId;
  /** Lớp Thảm nền đặt dưới bàn ghế (0 xung đột footprint!) */
  rugs?: PlacedRug[];
  /** Lớp Treo tường gắn trực tiếp lên mặt tường N/W (0 chiếm ô đi lại!) */
  wallDecors?: PlacedWallDecor[];
}

export interface ArchitectBlueprint {
  id: string;
  name: string;
  savedAt: number;
  tileCount: number;
  layout: ArchitectLayout;
}

export type ArchitectToolId =
  | 'paint_indoor'
  | 'paint_patio'
  | 'paint_kitchen'
  | 'erase_tile'
  | 'chamfer_corner'
  | 'raise_elev'
  | 'lower_elev'
  | 'place_stair'
  | 'floor_brush'
  | 'floor_bucket'
  | 'garden_stepping'
  | 'garden_pergola'
  | 'garden_awning'
  | 'garden_pond'
  | 'edge_wall'
  | 'edge_brick'
  | 'edge_wood_slat'
  | 'edge_half'
  | 'edge_glass'
  | 'edge_shoji'
  | 'edge_arch'
  | 'edge_window'
  | 'edge_door'
  | 'edge_rail_glass'
  | 'edge_rail_iron'
  | 'edge_rail_wood'
  | 'edge_rail_planter'
  | 'erase_edge';

export interface ArchitectValidationResult {
  valid: boolean;
  errors: string[];
  blockedTiles: string[];
  reachableCount: number;
}
