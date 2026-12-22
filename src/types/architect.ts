import type { Direction } from './game';

// ============================================================================
// KIỂU DỮ LIỆU CHẾ ĐỘ KIẾN TRÚC SƯ (ARCHITECT MODE V3.1.0)
// Mặt bằng tự do 28×28, phân khu trong nhà/sân vườn/bếp, nền giật cấp +1 & 5 Bản vẽ
// ============================================================================

export const ARCHITECT_CAMPUS_MIN = 28;
export const ELEVATION_STEP_PX = 16;
export const MAX_SAVED_BLUEPRINTS = 5;

export type ArchitectTileZone = 'indoor' | 'patio' | 'kitchen';
export type ArchitectElevation = 0 | 1;
export type ArchitectStairStyle = 'wood' | 'stone';
export type ArchitectRiserStyle = 'stone' | 'wood';

export interface ArchitectTile {
  zone: ArchitectTileZone;
  floorId: string;
  elevation: ArchitectElevation;
  riserStyle?: ArchitectRiserStyle;
  stairDir?: Direction;
  stairStyle?: ArchitectStairStyle;
}

export type ArchitectEdgeSide = 'N' | 'W';
export type ArchitectPartitionKind =
  | 'wall'
  | 'half_wall'
  | 'glass'
  | 'arch'
  | 'window'
  | 'door_main';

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
  /** Vách ngăn / cửa vòm / kính / cửa chính keyed bằng "N:gx,gy" hoặc "W:gx,gy" */
  edges: Record<string, ArchitectEdgePartition>;
  /** Tổng ngân sách số ô sàn theo mốc mở rộng (xóa ô hoàn 100% miễn phí) */
  tileBudget: number;
  /** Số lần sửa bố cục để invalidation cache & A* */
  revision: number;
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
  | 'raise_elev'
  | 'lower_elev'
  | 'place_stair'
  | 'floor_brush'
  | 'floor_bucket'
  | 'edge_wall'
  | 'edge_half'
  | 'edge_glass'
  | 'edge_arch'
  | 'edge_window'
  | 'edge_door'
  | 'erase_edge';

export interface ArchitectValidationResult {
  valid: boolean;
  errors: string[];
  blockedTiles: string[];
  reachableCount: number;
}
