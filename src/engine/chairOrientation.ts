import type { Direction, FurnitureCatalogItem, FurnitureVisualVariant } from '../types/game';
import { drawV3Sprite } from './graphics/v3AtlasLoader';
import { resolveFurnitureV3SpriteId } from './graphics/v3SpriteResolver';

// ============================================================================
// CHUẨN HÓA ĐỊNH HƯỚNG GHẾ 4 CHIỀU V3.1.3 — XÓA 100% TỰA LƯNG 2D GIẢ!
// - Ghế quay lưng về camera (rot 2 = NW, rot 3 = NE): dùng sprite tách 2 lớp
//   Blender khớp từng pixel (`chair_base` trước khách -> `chair_back_front` sau khách)
// - Ghế quay về camera (rot 0 = SE, rot 1 = SW): nâng SeatSocket đủ cao để toàn bộ
//   khuôn mặt Chibi (mắt, mũi, miệng) hiển thị trọn vẹn phía trên mặt bàn & đĩa ăn!
// ============================================================================

const NEG_Y_BACKREST_CHAIRS: ReadonlySet<FurnitureVisualVariant> = new Set<FurnitureVisualVariant>([
  'shop_chair_t2_mahogany',
  'shop_chair_t3_alabaster',
  'shop_chair_t4_grand',
  'shop_chair_t5_diamond',
]);

export interface ChairSeatAnchorOffset {
  dx: number;
  dy: number;
}

export function isTieredArmchairVariant(variant: FurnitureVisualVariant): boolean {
  return NEG_Y_BACKREST_CHAIRS.has(variant);
}

// Ánh xạ hướng logic của game (0: SE, 1: SW, 2: NW, 3: NE) cho kiểm định tương thích
export function resolveNormalizedFurnitureSpriteRotation(
  variant: FurnitureVisualVariant,
  logicalRot: Direction
): Direction {
  if (NEG_Y_BACKREST_CHAIRS.has(variant)) {
    return ((logicalRot + 3) % 4) as Direction;
  }
  return logicalRot;
}

// Chuẩn hóa tọa độ SeatSocket cho tỷ lệ đầu to Chibi ở cả 4 hướng ghế
export function getChairSeatAnchorOffset(
  variant: FurnitureVisualVariant | undefined,
  facing: Direction
): ChairSeatAnchorOffset {
  const isTiered = Boolean(variant && NEG_Y_BACKREST_CHAIRS.has(variant));
  const extraLift =
    variant === 'shop_chair_t4_grand'
      ? -2.8
      : isTiered
        ? -2.0
        : variant === 'cushion_chair'
          ? -1.0
          : 0;

  // Hướng quay về camera (ghế trên-trái = rot 0 SE, ghế trên-phải = rot 1 SW):
  // Nâng cao hẳn lên đệm & đẩy lùi nhẹ về phía tựa lưng -> mặt Chibi nổi trọn phía trên mặt bàn!
  if (facing === 0) {
    return { dx: -2.6, dy: -13.5 + extraLift };
  }
  if (facing === 1) {
    return { dx: 2.6, dy: -13.5 + extraLift };
  }

  // Hướng quay lưng về camera (ghế dưới-phải = rot 2 NW, ghế dưới-trái = rot 3 NE):
  // Đặt thân Chibi ngồi gọn đúng tâm đệm chair_base, đầu nổi rõ trên mép tựa lưng chair_back_front!
  if (facing === 2) {
    return { dx: -1.8, dy: -9.8 + extraLift };
  }
  return { dx: 1.8, dy: -9.8 + extraLift };
}

// Vẽ đúng lớp tựa lưng Blender 3D tách lớp (`..._back`) khớp từng pixel sau khi vẽ khách ngồi!
// Xóa hoàn toàn 100% hình chữ nhật bo góc procedural 2D cũ (không bao giờ xuất hiện 2 tựa lưng).
export function drawChairFrontBackrestOverlay(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  logicalRot: Direction,
  footCx: number,
  footCy: number
): void {
  if (logicalRot !== 2 && logicalRot !== 3) return;
  if (item.visualVariant === 'bamboo_stool') return;
  const v3BaseId = resolveFurnitureV3SpriteId(item, logicalRot);
  drawV3Sprite(ctx, `${v3BaseId}_back`, footCx, footCy);
}
