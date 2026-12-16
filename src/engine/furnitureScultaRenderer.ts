import type { Direction, FurnitureCatalogItem, FurnitureVisualVariant } from '../types/game';
import { shadeHex } from './artPalette';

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
]);

const rawSvgCache = new Map<string, string>();
const inflightRaw = new Map<string, Promise<string | null>>();
const bakedCanvasCache = new Map<string, HTMLCanvasElement>();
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

function bakeSvgToCanvas(bakeKey: string, svgText: string): void {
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
      ctx.globalCompositeOperation = 'source-over';
      bakedCanvasCache.set(bakeKey, canvas);
      notifyReady();
    }
    inflightBake.delete(bakeKey);
  };
  img.onerror = () => {
    inflightBake.delete(bakeKey);
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
}

// Trả về Canvas sprite đã bake (O(1)) nếu sẵn sàng, hoặc null để dùng fallback Canvas 2D tức thì
export function getScultaFurnitureSprite(
  item: FurnitureCatalogItem,
  rot: Direction
): HTMLCanvasElement | null {
  if (!isScultaHardSurfaceVariant(item.visualVariant)) return null;

  const bakeKey = `${item.id}:r${rot}`;
  const ready = bakedCanvasCache.get(bakeKey);
  if (ready) return ready;

  if (!inflightBake.has(bakeKey)) {
    inflightBake.add(bakeKey);
    void fetchRawScultaSvg(item.visualVariant, rot).then((rawSvg) => {
      if (!rawSvg) {
        inflightBake.delete(bakeKey);
        return;
      }
      bakeSvgToCanvas(bakeKey, tintScultaSvg(rawSvg, item));
    });
  }
  return null;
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
