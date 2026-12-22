import type { GraphicsQualityPreset, OrbitalAuraQuality } from '../../types/game';

// ============================================================================
// TÙY CHỌN MỨC ĐỒ HỌA MEDIUM (1x WEBP, A15 60 FPS) & HIGH (2x RETINA ULTRA-HD)
// ============================================================================

export const GRAPHICS_QUALITY_STORAGE_KEY = 'nha_hang_vui_ve_v3_graphics_quality';

export interface GraphicsQualityConfig {
  preset: GraphicsQualityPreset;
  atlasTier: 'medium' | 'high';
  maxDpr: number;
  enableSunbeams: boolean;
  enableDustMotes: boolean;
  enableFoodSteam: boolean;
  rainDensityScale: number;
  splashDensityScale: number;
  defaultAuraQuality: OrbitalAuraQuality;
  label: string;
  description: string;
}

const MEDIUM_CONFIG: GraphicsQualityConfig = {
  preset: 'medium',
  atlasTier: 'medium',
  maxDpr: 2.0,
  enableSunbeams: false,
  enableDustMotes: false,
  enableFoodSteam: false,
  rainDensityScale: 0.56,
  splashDensityScale: 0.45,
  defaultAuraQuality: 'compact',
  label: 'Medium (Mượt 60 FPS)',
  description:
    'Sprite Blender Cycles 1x WebP sắc nét, tối đa DPR 2.0, thời tiết & Hào Quang tinh gọn — tối ưu cho máy tầm trung / A15.',
};

const HIGH_CONFIG: GraphicsQualityConfig = {
  preset: 'high',
  atlasTier: 'high',
  maxDpr: 3.0,
  enableSunbeams: true,
  enableDustMotes: true,
  enableFoodSteam: true,
  rainDensityScale: 1.0,
  splashDensityScale: 1.0,
  defaultAuraQuality: 'high',
  label: 'High (Retina Ultra-HD 2x)',
  description:
    'Sprite Blender Cycles Retina 2x WebP, DPR gốc tới 3.0, tia nắng ấm, hạt bụi sáng, khói món ăn, mưa đa lớp & Hào Quang đầy đủ.',
};

export function getGraphicsQualityConfig(preset: GraphicsQualityPreset): GraphicsQualityConfig {
  return preset === 'medium' ? MEDIUM_CONFIG : HIGH_CONFIG;
}

export function resolveEffectiveAuraQuality(
  preset: GraphicsQualityPreset,
  userAuraQuality?: OrbitalAuraQuality
): OrbitalAuraQuality {
  if (userAuraQuality === 'off') return 'off';
  if (preset === 'medium') return 'compact';
  return userAuraQuality ?? 'high';
}

export function detectRecommendedGraphicsQuality(): GraphicsQualityPreset {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'high';
  }
  try {
    const saved = window.localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
    if (saved === 'medium' || saved === 'high') return saved;
  } catch {
    // Trình duyệt ẩn danh khóa localStorage
  }

  const ua = navigator.userAgent || '';
  const isTouchMobile =
    /Android|iPhone|iPod/i.test(ua) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 520);

  if (!isTouchMobile) return 'high';

  // Di động mạnh (GPU cao / nhiều nhân / màn XDR mới) gợi ý High; máy tầm trung gợi ý Medium
  const cores = navigator.hardwareConcurrency ?? 4;
  const memGb = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const dpr = window.devicePixelRatio || 1;
  if (cores >= 6 && memGb >= 6 && dpr >= 3) return 'high';
  return 'medium';
}

export function persistGraphicsQualityChoice(preset: GraphicsQualityPreset): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GRAPHICS_QUALITY_STORAGE_KEY, preset);
  } catch {
    // Bỏ qua khi storage bị khóa
  }
}
