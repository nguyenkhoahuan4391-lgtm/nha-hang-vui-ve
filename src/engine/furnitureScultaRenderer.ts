import type { Direction, FurnitureCatalogItem, FurnitureVisualVariant } from '../types/game';
import { shadeHex } from './artPalette';
import { resolveNormalizedFurnitureSpriteRotation } from './chairOrientation';
import { FURN_ANCHOR_X, FURN_ANCHOR_Y } from './furnitureCoreShapes';
import { drawRadialSprite, getFurnitureShadowSprite } from './fxSpriteCache';
import { getRotatedSpan, HALF_H, HALF_W } from './isoMath';

// ============================================================================
// BỘ NẠP & CACHE SPRITE SVG ISOMETRIC XUẤT TỪ SCULTA-3D (60 FPS + FALLBACK AN TOÀN)
// ============================================================================

export const SCULTA_SPRITE_LOGICAL_SIZE = 196;
const SCULTA_BAKE_SIZE = 392; // Bake 2x để giữ độ sắc nét tuyệt đối trên màn hình DPR 3

const SCULTA_SUPPORTED_VARIANTS: ReadonlySet<FurnitureVisualVariant> = new Set<FurnitureVisualVariant>([
  'clay_stove',
  'iron_stove',
  'royal_stove',
  'bamboo_counter',
  'wood_counter',
  'glass_counter',
  'square_table',
  'round_table',
  'banquet_table',
  'wood_chair',
  'cushion_chair',
  'bamboo_stool',
  'bonsai_pot',
  'lantern_stand',
  'lucky_cat',
  'menu_board',
  'blossom_tree',
  'wc_booth',
  'gacha_arch_lantern',
  'gacha_table_mosaic',
  'gacha_trellis_bougainvillea',
  'gacha_table_parasol',
  'gacha_koi_rockery',
  'gacha_stove_dragon',
  'gacha_counter_coral',
  'gacha_table_crystal',
  'gacha_fountain_lion',
  'gacha_table_imperial',
  'gacha_stove_paris_clock',
  'gacha_counter_paris_glass',
  'gacha_lantern_kyoto_moon',
  'gacha_table_kyoto_omakase',
  'gacha_booth',
  'ach_counter_platinum_crystal',
  'ach_stove_eternal_flame',
  'ach_decor_michelin_trophy',
  'ach_table_triumph_marble',
  'gacha_decor_bangkok_cart',
  'gacha_stove_bangkok_wok',
  'gacha_stove_seoul_hanok',
  'gacha_decor_seoul_neon',
  'gacha_counter_santorini',
  'gacha_table_santorini_dome',
  'gacha_stove_phoenix_kiln',
  'gacha_decor_phoenix_screen',
  'gacha_counter_venice_murano',
  'gacha_decor_venice_chandelier',
  'shop_chair_t2_mahogany',
  'shop_decor_t2_porcelain',
  'shop_chair_t3_alabaster',
  'shop_decor_t3_marble_urn',
  'shop_table_t3_salon',
  'shop_counter_t3_marble',
  'shop_decor_t3_screen',
  'shop_stove_t3_brass',
  'shop_chair_t4_grand',
  'shop_decor_t4_column',
  'shop_table_t4_opera',
  'shop_counter_t4_buffet',
  'shop_decor_t4_harp',
  'shop_stove_t4_grand',
  'shop_chair_t5_diamond',
  'shop_decor_t5_ice_sculpture',
  'shop_table_t5_palace',
  'shop_counter_t5_crystal',
  'shop_decor_t5_fountain',
  'shop_stove_t5_platinum',
  'gacha_counter_mekong_sampan',
  'gacha_table_mekong_hut',
  'gacha_decor_fiesta_pinata',
  'gacha_stove_fiesta_comal',
  'gacha_counter_morocco_marrakech',
  'gacha_table_morocco_lantern',
  'gacha_stove_nordic_fjord',
  'gacha_decor_nordic_lighthouse',
  'gacha_counter_diamond_prism',
  'gacha_table_diamond_ice',
  'gacha_stove_celestial_eclipse',
  'gacha_decor_celestial_orb',
]);

interface BakedScultaEntry {
  canvas: HTMLCanvasElement;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

const rawSvgCache = new Map<string, string>();
const inflightRaw = new Map<string, Promise<string | null>>();
const bakedCanvasCache = new Map<string, BakedScultaEntry>();
const inflightBake = new Set<string>();
const readyListeners = new Set<() => void>();

function notifyReady(): void {
  for (const listener of readyListeners) listener();
}

export function subscribeScultaReady(cb: () => void): () => void {
  readyListeners.add(cb);
  return () => {
    readyListeners.delete(cb);
  };
}

export function isScultaHardSurfaceVariant(variant: FurnitureVisualVariant): boolean {
  return SCULTA_SUPPORTED_VARIANTS.has(variant);
}

function fetchRawScultaSvg(variant: FurnitureVisualVariant, rot: Direction): Promise<string | null> {
  const rawKey = `${variant}_r${rot}`;
  const cached = rawSvgCache.get(rawKey);
  if (cached) return Promise.resolve(cached);

  const pending = inflightRaw.get(rawKey);
  if (pending) return pending;

  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return Promise.resolve(null);
  }

  const url = `./assets/furniture/${rawKey}.svg`;
  const req = fetch(url)
    .then((res) => (res.ok ? res.text() : null))
    .then((svgText) => {
      inflightRaw.delete(rawKey);
      if (svgText && svgText.includes('<svg')) {
        rawSvgCache.set(rawKey, svgText);
        return svgText;
      }
      return null;
    })
    .catch(() => {
      inflightRaw.delete(rawKey);
      return null;
    });

  inflightRaw.set(rawKey, req);
  return req;
}

function tintScultaSvg(rawSvg: string, item: FurnitureCatalogItem): string {
  // Tăng tương phản 3 tầng sáng-giữa-tối & sắc nét viền nâu ấm để rõ chất liệu gỗ/gốm/kính/vàng
  const paletteMap: Record<string, string> = {
    '#E2A269': shadeHex(item.primaryColor, 24),
    '#C88247': item.primaryColor,
    '#A96630': shadeHex(item.primaryColor, -20),
    '#A96B3D': shadeHex(item.secondaryColor, 20),
    '#8B5027': item.secondaryColor,
    '#6E3B19': shadeHex(item.secondaryColor, -20),
    '#FBE06B': shadeHex(item.accentColor, 22),
    '#E5BE3B': item.accentColor,
    '#C59B1F': shadeHex(item.accentColor, -18),
  };

  return rawSvg.replace(
    /#E2A269|#C88247|#A96630|#A96B3D|#8B5027|#6E3B19|#FBE06B|#E5BE3B|#C59B1F/g,
    (hex) => paletteMap[hex] ?? hex
  );
}

function bakeSvgToCanvas(
  bakeKey: string,
  svgText: string,
  item: FurnitureCatalogItem,
  rot: Direction
): void {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = SCULTA_BAKE_SIZE;
    canvas.height = SCULTA_BAKE_SIZE;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, SCULTA_BAKE_SIZE, SCULTA_BAKE_SIZE);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, SCULTA_BAKE_SIZE, SCULTA_BAKE_SIZE);
      // Vệt sáng cạnh trên mềm (rim highlight) bake thẳng vào sprite -> 0 cost mỗi frame
      ctx.globalCompositeOperation = 'source-atop';
      const rim = ctx.createLinearGradient(0, 40, 0, SCULTA_BAKE_SIZE - 50);
      rim.addColorStop(0, 'rgba(255, 252, 238, 0.16)');
      rim.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      rim.addColorStop(1, 'rgba(42, 22, 8, 0.10)');
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, SCULTA_BAKE_SIZE, SCULTA_BAKE_SIZE);

      // Bake luôn bóng đổ tiếp xúc mềm phía dưới chân đồ nội thất -> tiết kiệm 76 drawImage/frame!
      if (item.visualVariant !== 'gacha_booth') {
        const { spanX, spanY } = getRotatedSpan(item.width, item.depth, rot);
        const footCx = FURN_ANCHOR_X + (spanX - spanY) * (HALF_W * 0.5);
        const footCy = FURN_ANCHOR_Y + (spanX + spanY) * (HALF_H * 0.5);
        const shRadX = (item.category === 'chair' ? 18 : 29) * Math.max(spanX, spanY);
        const shRadY = shRadX * 0.5;
        const bakeScale = SCULTA_BAKE_SIZE / SCULTA_SPRITE_LOGICAL_SIZE;
        ctx.globalCompositeOperation = 'destination-over';
        drawRadialSprite(
          ctx,
          getFurnitureShadowSprite(),
          footCx * bakeScale,
          (footCy + 2) * bakeScale,
          shRadX * bakeScale,
          shRadY * bakeScale
        );
      }
      ctx.globalCompositeOperation = 'source-over';

      // Tính hộp bao khít (tight alpha trim) đúng 1 lần lúc bake để cắt ~70% pixel trong suốt mỗi frame
      let minX = SCULTA_BAKE_SIZE;
      let minY = SCULTA_BAKE_SIZE;
      let maxX = 0;
      let maxY = 0;
      try {
        const data = ctx.getImageData(0, 0, SCULTA_BAKE_SIZE, SCULTA_BAKE_SIZE).data;
        for (let y = 0; y < SCULTA_BAKE_SIZE; y += 2) {
          const rowOff = y * SCULTA_BAKE_SIZE * 4;
          for (let x = 0; x < SCULTA_BAKE_SIZE; x += 2) {
            if (data[rowOff + x * 4 + 3] > 6) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
      } catch {
        minX = 0;
        minY = 0;
        maxX = SCULTA_BAKE_SIZE - 1;
        maxY = SCULTA_BAKE_SIZE - 1;
      }
      const pad = 4;
      const sx = maxX >= minX ? Math.max(0, minX - pad) : 0;
      const sy = maxY >= minY ? Math.max(0, minY - pad) : 0;
      const sw = maxX >= minX ? Math.min(SCULTA_BAKE_SIZE - sx, maxX - minX + 1 + pad * 2) : SCULTA_BAKE_SIZE;
      const sh = maxY >= minY ? Math.min(SCULTA_BAKE_SIZE - sy, maxY - minY + 1 + pad * 2) : SCULTA_BAKE_SIZE;
      const ratio = SCULTA_SPRITE_LOGICAL_SIZE / SCULTA_BAKE_SIZE;
      bakedCanvasCache.set(bakeKey, {
        canvas,
        sx,
        sy,
        sw,
        sh,
        dx: sx * ratio,
        dy: sy * ratio,
        dw: sw * ratio,
        dh: sh * ratio,
      });
      notifyReady();
    }
    inflightBake.delete(bakeKey);
  };
  img.onerror = () => {
    inflightBake.delete(bakeKey);
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
}

function getOrQueueScultaEntry(item: FurnitureCatalogItem, rot: Direction): BakedScultaEntry | null {
  if (!isScultaHardSurfaceVariant(item.visualVariant)) return null;
  const spriteRot = resolveNormalizedFurnitureSpriteRotation(item.visualVariant, rot);
  const bakeKey = `${item.id}:r${spriteRot}`;
  const ready = bakedCanvasCache.get(bakeKey);
  if (ready) return ready;

  if (!inflightBake.has(bakeKey)) {
    inflightBake.add(bakeKey);
    void fetchRawScultaSvg(item.visualVariant, spriteRot).then((rawSvg) => {
      if (!rawSvg) {
        inflightBake.delete(bakeKey);
        return;
      }
      bakeSvgToCanvas(bakeKey, tintScultaSvg(rawSvg, item), item, spriteRot);
    });
  }
  return null;
}

// Trả về Canvas sprite đã bake (O(1)) cho icon/preview
export function getScultaFurnitureSprite(
  item: FurnitureCatalogItem,
  rot: Direction
): HTMLCanvasElement | null {
  return getOrQueueScultaEntry(item, rot)?.canvas ?? null;
}

// Blit đúng vùng hình học khít (bỏ 70% viền trong suốt) giữ nguyên 100% độ nét DPR 3
export function drawScultaFurnitureTrimmed(
  ctx: CanvasRenderingContext2D,
  item: FurnitureCatalogItem,
  rot: Direction,
  originX: number,
  originY: number
): boolean {
  const entry = getOrQueueScultaEntry(item, rot);
  if (!entry) return false;
  ctx.drawImage(
    entry.canvas,
    entry.sx,
    entry.sy,
    entry.sw,
    entry.sh,
    originX + entry.dx,
    originY + entry.dy,
    entry.dw,
    entry.dh
  );
  return true;
}

export function getScultaLoadedSpriteCount(): number {
  return bakedCanvasCache.size;
}

// Tải trước các mẫu khởi đầu Lv.1 ngay khi khởi chạy để sàn quán hiện khối Sculta lập tức
if (typeof window !== 'undefined') {
  const starterVariants: FurnitureVisualVariant[] = [
    'clay_stove',
    'bamboo_counter',
    'square_table',
    'wood_chair',
    'gacha_booth',
  ];
  for (const v of starterVariants) {
    void fetchRawScultaSvg(v, 0);
  }
}
