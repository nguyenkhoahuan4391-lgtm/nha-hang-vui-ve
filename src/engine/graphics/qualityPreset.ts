import type { GraphicsQualityPreset, OrbitalAuraQuality } from '../../types/game';

// ============================================================================
// TÙY CHỌN 3 MỨC ĐỒ HỌA: MEDIUM (1x 60 FPS) / HIGH (2x HD) / ULTRA (WEBGL2 GPU)
// ============================================================================

export const GRAPHICS_QUALITY_STORAGE_KEY = 'nha_hang_vui_ve_v3_graphics_quality';

export interface GraphicsQualityConfig {
  preset: GraphicsQualityPreset;
  atlasTier: 'medium' | 'high';
  maxDpr: number;
  enableWebglPost: boolean;
  enableSunbeams: boolean;
  enableDustMotes: boolean;
  enableFoodSteam: boolean;
  isUltraDensity: boolean;
  rainDensityScale: number;
  splashDensityScale: number;
  defaultAuraQuality: OrbitalAuraQuality;
  label: string;
  description: string;
}

const MEDIUM_CONFIG: GraphicsQualityConfig = {
  preset: 'medium',
  atlasTier: 'high',
  maxDpr: 3.0,
  enableWebglPost: false,
  enableSunbeams: false,
  enableDustMotes: false,
  enableFoodSteam: false,
  isUltraDensity: false,
  rainDensityScale: 0.36,
  splashDensityScale: 0.26,
  defaultAuraQuality: 'compact',
  label: 'Medium (Full HD • 60 FPS)',
  description:
    'Giữ trọn độ nét Full HD & màu sáng trong chuẩn High/Ultra; tắt hiệu ứng đung đưa cây cối/lá bay/bướm và tinh gọn hạt mưa/thác nước để đạt 55–60 FPS ổn định với đủ 20 nhân viên.',
};

const HIGH_CONFIG: GraphicsQualityConfig = {
  preset: 'high',
  atlasTier: 'high',
  maxDpr: 3.0,
  enableWebglPost: false,
  enableSunbeams: true,
  enableDustMotes: true,
  enableFoodSteam: true,
  isUltraDensity: false,
  rainDensityScale: 1.0,
  splashDensityScale: 1.0,
  defaultAuraQuality: 'high',
  label: 'High (Full HD • Living World)',
  description:
    'Cùng độ nét Full HD & màu sáng trong; mở đầy đủ tiểu tiết Thế Giới Sống Động (thác nước nhiều tầng, bướm/lá bay, khói món nóng đa lớp, mưa chi tiết & Hào Quang đầy đủ).',
};

const ULTRA_CONFIG: GraphicsQualityConfig = {
  preset: 'ultra',
  atlasTier: 'high',
  maxDpr: 3.0,
  enableWebglPost: true,
  enableSunbeams: true,
  enableDustMotes: true,
  enableFoodSteam: true,
  isUltraDensity: true,
  rainDensityScale: 1.25,
  splashDensityScale: 1.35,
  defaultAuraQuality: 'high',
  label: 'Ultra (WebGL2 GPU)',
  description:
    'Hậu kỳ GPU WebGL2 (Bloom đa tầng, CAS làm nét thích ứng, Tia nắng Volumetric & ánh bóng ướt mưa) + mật độ Living World & Hào Quang tối đa (GTX 1650+ / Flagship).',
};

export function getGraphicsQualityConfig(preset: GraphicsQualityPreset): GraphicsQualityConfig {
  if (preset === 'medium') return MEDIUM_CONFIG;
  if (preset === 'ultra') return ULTRA_CONFIG;
  return HIGH_CONFIG;
}

export function resolveEffectiveAuraQuality(
  preset: GraphicsQualityPreset,
  userAuraQuality?: OrbitalAuraQuality
): OrbitalAuraQuality {
  if (userAuraQuality === 'off') return 'off';
  if (preset === 'medium') return 'compact';
  return userAuraQuality ?? 'high';
}

let cachedWebgl2Supported: boolean | null = null;
let cachedStrongGpu: boolean | null = null;

export function isWebgl2Available(): boolean {
  if (cachedWebgl2Supported !== null) return cachedWebgl2Supported;
  if (typeof document === 'undefined') {
    cachedWebgl2Supported = false;
    return false;
  }
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false });
    cachedWebgl2Supported = Boolean(gl);
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '') : '';
      cachedStrongGpu = /NVIDIA|GeForce|GTX|RTX|Radeon RX|Apple M[1-9]|Adreno \(TM\) 7|Apple GPU/i.test(renderer) && !/SwiftShader|llvmpipe/i.test(renderer);
    }
    testCanvas.width = 0;
    testCanvas.height = 0;
  } catch {
    cachedWebgl2Supported = false;
    cachedStrongGpu = false;
  }
  return cachedWebgl2Supported;
}

export function detectRecommendedGraphicsQuality(): GraphicsQualityPreset {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'high';
  }
  try {
    const saved = window.localStorage.getItem(GRAPHICS_QUALITY_STORAGE_KEY);
    if (saved === 'medium' || saved === 'high' || saved === 'ultra') {
      if (saved === 'ultra' && !isWebgl2Available()) return 'high';
      return saved;
    }
  } catch {
    // Trình duyệt ẩn danh khóa localStorage
  }

  const ua = navigator.userAgent || '';
  const isTouchMobile =
    /Android|iPhone|iPod/i.test(ua) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 520);

  if (!isTouchMobile) {
    if (isWebgl2Available() && cachedStrongGpu) return 'ultra';
    return 'high';
  }

  const cores = navigator.hardwareConcurrency ?? 4;
  const memGb = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const dpr = window.devicePixelRatio || 1;
  if (cores >= 8 && memGb >= 8 && dpr >= 3 && isWebgl2Available() && cachedStrongGpu) return 'ultra';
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
