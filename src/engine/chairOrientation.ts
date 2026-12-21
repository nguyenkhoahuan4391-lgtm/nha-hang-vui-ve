import type { Direction, FurnitureCatalogItem, FurnitureVisualVariant } from '../types/game';
import { ART_PALETTE, drawGlossHighlight, shadeHex, strokeHandDrawn } from './artPalette';
import { HALF_H, HALF_W } from './isoMath';

// ============================================================================
// CHUẨN HÓA ĐỊNH HƯỚNG GHẾ BÀNH TẦNG 2–5, TỌA ĐỘ NEO KHÁCH NGỒI & TỰA LƯNG Z-INDEX
// 100% TypeScript + Canvas 2D thuần (tỷ lệ isometric 2:1, lưới 88×44px)
// ============================================================================

// Các mẫu ghế Sculta dựng gốc có tựa lưng tại -Y (mặt ghế quay SW/+Y thay vì SE/+X):
// Cần xoay bù -90° ((rot + 3) % 4) để chuẩn hóa đồng bộ với hệ 4 hướng game:
// 0 = SE (+X), 1 = SW (+Y), 2 = NW (-X), 3 = NE (-Y)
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

// Ánh xạ hướng logic của game (0: SE, 1: SW, 2: NW, 3: NE) sang góc sprite SVG chuẩn xác
export function resolveNormalizedFurnitureSpriteRotation(
  variant: FurnitureVisualVariant,
  logicalRot: Direction
): Direction {
  if (NEG_Y_BACKREST_CHAIRS.has(variant)) {
    return ((logicalRot + 3) % 4) as Direction;
  }
  return logicalRot;
}

// Tọa độ neo (anchor/seat offset) của khách khi ngồi trên đệm ghế ở cả 4 hướng xoay
export function getChairSeatAnchorOffset(
  variant: FurnitureVisualVariant | undefined,
  facing: Direction
): ChairSeatAnchorOffset {
  // Nhích nhẹ khách về phía tâm đệm (hướng mặt nhìn về bàn) để lưng không xuyên tựa ghế
  const forwardShift = variant && NEG_Y_BACKREST_CHAIRS.has(variant) ? 0.08 : 0.05;
  let fx = 0;
  let fy = 0;
  if (facing === 0) {
    fx = HALF_W * forwardShift;
    fy = HALF_H * forwardShift;
  } else if (facing === 1) {
    fx = -HALF_W * forwardShift;
    fy = HALF_H * forwardShift;
  } else if (facing === 2) {
    fx = -HALF_W * forwardShift;
    fy = -HALF_H * forwardShift;
  } else {
    fx = HALF_W * forwardShift;
    fy = -HALF_H * forwardShift;
  }

  // Đệm ghế bành Tầng 2–5 cao hơn ghế gỗ cơ bản (~4px theo trục Z isometric)
  let seatBaseY = 5.0;
  if (variant === 'shop_chair_t4_grand') seatBaseY = 1.6;
  else if (variant === 'shop_chair_t3_alabaster' || variant === 'shop_chair_t5_diamond') seatBaseY = 2.1;
  else if (variant === 'shop_chair_t2_mahogany') seatBaseY = 2.6;
  else if (variant === 'cushion_chair') seatBaseY = 3.6;

  return { dx: fx, dy: seatBaseY + fy * 0.6 };
}

// Vẽ lớp tựa lưng & tay vịn phía trước (foreground z-index) đè đúng lên lưng/eo khách
// khi ghế quay mặt vào trong (rot = 2: Tây Bắc / -X, rot = 3: Đông Bắc / -Y)
export function drawChairFrontBackrestOverlay(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  logicalRot: Direction,
  tileCenterX: number,
  tileCenterY: number
): void {
  if (logicalRot !== 2 && logicalRot !== 3) return;
  if (item.visualVariant === 'bamboo_stool') return;

  const isTiered = NEG_Y_BACKREST_CHAIRS.has(item.visualVariant);
  const isGrandArmchair = item.visualVariant === 'shop_chair_t4_grand';
  const isDiamondChair = item.visualVariant === 'shop_chair_t5_diamond';
  const isAlabasterChair = item.visualVariant === 'shop_chair_t3_alabaster';

  // rot = 2 (mặt quay -X, tựa lưng nằm ở mép +X dưới-phải)
  // rot = 3 (mặt quay -Y, tựa lưng nằm ở mép +Y dưới-trái)
  const dirX = logicalRot === 2 ? 1 : -1;
  const skewY = logicalRot === 2 ? -0.48 : 0.48;

  const bx = tileCenterX + dirX * (isTiered ? 9.5 : 8.5);
  const by = tileCenterY + (isTiered ? 5.2 : 4.6) - (isGrandArmchair ? 15.5 : isTiered ? 14 : 12);
  const backW = isGrandArmchair ? 21 : isTiered ? 19.5 : 17.5;
  const backH = isGrandArmchair ? 17.5 : isTiered ? 15.5 : 13.5;

  ctx.save();

  // 1. Tay vịn gần camera cho ghế bành T4 (lộ rõ ôm hông khách)
  if (isGrandArmchair) {
    const armX = tileCenterX + dirX * 13.2;
    const armY = tileCenterY - 8.5;
    ctx.fillStyle = shadeHex(item.secondaryColor, 6);
    ctx.beginPath();
    ctx.ellipse(armX, armY, 5.2, 3.2, dirX * -0.45, 0, Math.PI * 2);
    ctx.fill();
    strokeHandDrawn(ctx, 1.3, ART_PALETTE.outlineDark);
  }

  // 2. Tấm tựa lưng chính phủ gọn ngang thắt lưng/vai dưới của khách (không che mặt/đầu)
  ctx.translate(bx, by);
  ctx.transform(1, skewY, 0, 1, 0, 0);

  const mainFill = shadeHex(item.primaryColor, -6);
  const rimHighlight = shadeHex(item.primaryColor, 20);

  ctx.fillStyle = mainFill;
  ctx.beginPath();
  ctx.roundRect(-backW * 0.5, -backH, backW, backH, isAlabasterChair ? 7 : 4.5);
  ctx.fill();
  strokeHandDrawn(ctx, 1.6, ART_PALETTE.outlineDark);

  // Nẹp viền đỉnh tựa lưng tạo độ dày 2.5D
  ctx.fillStyle = rimHighlight;
  ctx.beginPath();
  ctx.roundRect(-backW * 0.44, -backH + 1.2, backW * 0.88, 3.2, 2);
  ctx.fill();

  // Họa tiết chạm khắc / đỉnh vương miện đặc trưng cho T3–T5
  if (isDiamondChair) {
    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.moveTo(0, -backH - 4.2);
    ctx.lineTo(3.6, -backH + 0.5);
    ctx.lineTo(0, -backH + 3.8);
    ctx.lineTo(-3.6, -backH + 0.5);
    ctx.closePath();
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  } else if (isGrandArmchair || isAlabasterChair) {
    ctx.fillStyle = item.accentColor;
    ctx.beginPath();
    ctx.roundRect(-4.8, -backH - 2.6, 9.6, 3.6, 1.8);
    ctx.fill();
    strokeHandDrawn(ctx, 1.1, ART_PALETTE.outlineDark);
  }

  drawGlossHighlight(ctx, -backW * 0.16, -backH + 4.5, 4.2, 1.5, -0.2, 0.34);
  ctx.restore();
}
