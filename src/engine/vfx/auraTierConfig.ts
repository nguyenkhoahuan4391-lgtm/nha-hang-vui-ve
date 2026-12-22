import type {
  FurnitureCatalogItem,
  GachaRarity,
  GraphicsQualityPreset,
  OrbitalAuraPresetId,
  OrbitalAuraQuality,
  SceneAgent,
} from '../../types/game';

// ============================================================================
// BẢNG PHÂN CẤP HÀO QUANG V3.1.4 — ĐỒNG BỘ HÒM QUAY + 100% THÀNH TỰU CAO CẤP
// - Thường (Common / Shop): KHÔNG gắn hào quang (giữ sàn quán thoáng mắt)
// - Bậc 1 Tím (Hiếm Hòm quay): Vòng đơn + 3–4 tinh thể ngang hông–ngực, 0 cánh
// - Bậc 2 Đỏ (Sử Thi Hòm quay): Vòng đôi + 5–6 tinh thể ngang ngực–vai + luồng dọc, 0 cánh
// - Bậc 3 Vàng (Huyền Thoại Hòm quay): Vòng hoa văn + 6–8 sao đuôi sáng ngang vai–đầu + cánh năng lượng nhỏ (NV) / tia sáng đứng (Đồ)
// - Bậc 4 Xanh Lam (Kim Cương Hòm quay): Vòng pha lê kép ngược chiều + 8–10 tinh thể toàn thân + cánh pha lê lam (NV) / tia lăng kính (Đồ)
// - Bậc 5 Bạch Kim Danh Vọng (100% Vật phẩm & Nhân viên Thành tựu cao cấp + 6 Quà Bạch Kim + Chủ quán):
//   Cấu trúc 3 lớp đỉnh cao ngang chuẩn ★ Khoa Huan (trắng bạch kim ánh xanh băng/ngọc trai hoặc preset riêng)
// ============================================================================

export type AuraTierKey =
  | 'gacha_purple'
  | 'gacha_red'
  | 'gacha_gold'
  | 'gacha_diamond'
  | 'achievement_platinum'
  | 'owner_crystal'
  | `preset_${OrbitalAuraPresetId}`;

export type AuraRingStyle = 'single' | 'double' | 'ornate' | 'counter_crystal' | 'platinum_pinnacle';
export type AuraWingStyle = 'none' | 'gold_crest' | 'ice_crystal' | 'platinum_wings' | 'phoenix';
export type AuraGlyphKind = 'star4' | 'stardust' | 'crystal' | 'ice_shard' | 'petal' | 'ember';

export interface HierarchicalAuraSpec {
  key: AuraTierKey;
  rank: 1 | 2 | 3 | 4 | 5;
  label: string;
  primary: string;
  secondary: string;
  accent: string;
  glowRgba: string;
  trailRgba: string;
  haloFill: string;
  ringColor: string;
  ringStyle: AuraRingStyle;
  glyph: AuraGlyphKind;
  wingStyle: AuraWingStyle;
  hasBackShimmer: boolean;
  hasCometTrails: boolean;
  hasSilkRibbon: boolean;
  hasTopGleam: boolean;
  minHeightPx: number;
  maxHeightPx: number;
  rx: number;
  ry: number;
  orbitSpeed: number;
  riseSpeed: number;
  staffCountMed: number;
  staffCountHigh: number;
  staffCountUltra: number;
  itemCountMed: number;
  itemCountHigh: number;
  itemCountUltra: number;
  itemBeamCount: number;
  heroSizePx: number;
  smallSizePx: number;
}

export const HIERARCHICAL_AURA_SPECS: Readonly<Record<AuraTierKey, HierarchicalAuraSpec>> = {
  // ---- BẬC 1: KHUNG TÍM (HÒM QUAY TIER 1 — < 4.500 XU) ----
  gacha_purple: {
    key: 'gacha_purple', rank: 1, label: 'Hòm Tím (Hiếm)',
    primary: '#FAF5FF', secondary: '#E9D5FF', accent: '#9333EA',
    glowRgba: 'rgba(168, 85, 247, 0.80)', trailRgba: 'rgba(216, 180, 254, 0.58)',
    haloFill: 'rgba(192, 132, 252, 0.24)', ringColor: '#A855F7',
    ringStyle: 'single', glyph: 'crystal', wingStyle: 'none',
    hasBackShimmer: false, hasCometTrails: false, hasSilkRibbon: false, hasTopGleam: false,
    minHeightPx: 14, maxHeightPx: 42, rx: 26, ry: 10.5, orbitSpeed: 1.06, riseSpeed: 0.34,
    staffCountMed: 3, staffCountHigh: 4, staffCountUltra: 5,
    itemCountMed: 3, itemCountHigh: 4, itemCountUltra: 5,
    itemBeamCount: 0, heroSizePx: 18, smallSizePx: 13,
  },
  // ---- BẬC 2: KHUNG ĐỎ (HÒM QUAY TIER 2 — 4.500–8.999 XU) ----
  gacha_red: {
    key: 'gacha_red', rank: 2, label: 'Hòm Đỏ (Sử Thi)',
    primary: '#FFF1F2', secondary: '#FDA4AF', accent: '#E11D48',
    glowRgba: 'rgba(244, 63, 94, 0.84)', trailRgba: 'rgba(253, 164, 175, 0.66)',
    haloFill: 'rgba(251, 113, 133, 0.28)', ringColor: '#FB7185',
    ringStyle: 'double', glyph: 'star4', wingStyle: 'none',
    hasBackShimmer: true, hasCometTrails: false, hasSilkRibbon: false, hasTopGleam: false,
    minHeightPx: 12, maxHeightPx: 53, rx: 30, ry: 12.0, orbitSpeed: 1.15, riseSpeed: 0.38,
    staffCountMed: 5, staffCountHigh: 6, staffCountUltra: 8,
    itemCountMed: 4, itemCountHigh: 6, itemCountUltra: 7,
    itemBeamCount: 2, heroSizePx: 21, smallSizePx: 14,
  },
  // ---- BẬC 3: KHUNG VÀNG (HÒM QUAY TIER 3 — 9.000–13.999 XU) ----
  gacha_gold: {
    key: 'gacha_gold', rank: 3, label: 'Hòm Vàng (Huyền Thoại)',
    primary: '#FFFBEB', secondary: '#FDE047', accent: '#D97706',
    glowRgba: 'rgba(250, 204, 21, 0.88)', trailRgba: 'rgba(253, 224, 71, 0.74)',
    haloFill: 'rgba(251, 191, 36, 0.32)', ringColor: '#FACC15',
    ringStyle: 'ornate', glyph: 'stardust', wingStyle: 'gold_crest',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: false, hasTopGleam: true,
    minHeightPx: 8, maxHeightPx: 62, rx: 33, ry: 13.0, orbitSpeed: 1.22, riseSpeed: 0.42,
    staffCountMed: 6, staffCountHigh: 8, staffCountUltra: 11,
    itemCountMed: 5, itemCountHigh: 7, itemCountUltra: 10,
    itemBeamCount: 3, heroSizePx: 24, smallSizePx: 15,
  },
  // ---- BẬC 4: KHUNG XANH LAM (HÒM QUAY TIER 4 — 14.000–15.000 XU) ----
  gacha_diamond: {
    key: 'gacha_diamond', rank: 4, label: 'Hòm Xanh Lam (Kim Cương)',
    primary: '#F0F9FF', secondary: '#7DD3FC', accent: '#0284C7',
    glowRgba: 'rgba(56, 189, 248, 0.90)', trailRgba: 'rgba(125, 211, 252, 0.76)',
    haloFill: 'rgba(56, 189, 248, 0.34)', ringColor: '#38BDF8',
    ringStyle: 'counter_crystal', glyph: 'ice_shard', wingStyle: 'ice_crystal',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: false, hasTopGleam: true,
    minHeightPx: 6, maxHeightPx: 68, rx: 35, ry: 13.8, orbitSpeed: 1.28, riseSpeed: 0.44,
    staffCountMed: 8, staffCountHigh: 10, staffCountUltra: 14,
    itemCountMed: 6, itemCountHigh: 9, itemCountUltra: 12,
    itemBeamCount: 4, heroSizePx: 26, smallSizePx: 16,
  },
  // ---- BẬC 5: BẠCH KIM DANH VỌNG (TOÀN BỘ VẬT PHẨM & NV THÀNH TỰU CAO CẤP: Arthur + 4 Quà Khó) ----
  achievement_platinum: {
    key: 'achievement_platinum', rank: 5, label: 'Bạch Kim Danh Vọng',
    primary: '#FFFFFF', secondary: '#A5F3FC', accent: '#0EA5E9',
    glowRgba: 'rgba(186, 230, 253, 0.92)', trailRgba: 'rgba(224, 242, 254, 0.82)',
    haloFill: 'rgba(186, 230, 253, 0.36)', ringColor: '#E0F2FE',
    ringStyle: 'platinum_pinnacle', glyph: 'ice_shard', wingStyle: 'platinum_wings',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: true, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 71, rx: 36, ry: 14.2, orbitSpeed: 1.26, riseSpeed: 0.42,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 27, smallSizePx: 16,
  },
  // ---- CHỦ QUÁN ★ KHOA HUAN (PHA LÊ CÁNH BĂNG THƯƠNG HIỆU) ----
  owner_crystal: {
    key: 'owner_crystal', rank: 5, label: 'Chủ Quán Pha Lê',
    primary: '#FFFFFF', secondary: '#BAE6FD', accent: '#0284C7',
    glowRgba: 'rgba(125, 211, 252, 0.92)', trailRgba: 'rgba(224, 242, 254, 0.80)',
    haloFill: 'rgba(186, 230, 253, 0.36)', ringColor: '#7DD3FC',
    ringStyle: 'platinum_pinnacle', glyph: 'ice_shard', wingStyle: 'ice_crystal',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: true, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 72, rx: 36, ry: 14.2, orbitSpeed: 1.28, riseSpeed: 0.42,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 27, smallSizePx: 16,
  },
  // ---- 6 PRESET BẠCH KIM TỪ THỬ THÁCH DANH VỌNG (ĐỒNG BỘ 6 PHẦN THƯỞNG BẠCH KIM) ----
  preset_platinum_stars: {
    key: 'preset_platinum_stars', rank: 5, label: 'Bạch Kim Tinh Tú',
    primary: '#FFFFFF', secondary: '#BAE6FD', accent: '#38BDF8',
    glowRgba: 'rgba(125, 211, 252, 0.90)', trailRgba: 'rgba(186, 230, 253, 0.78)',
    haloFill: 'rgba(186, 230, 253, 0.36)', ringColor: '#E0F2FE',
    ringStyle: 'platinum_pinnacle', glyph: 'star4', wingStyle: 'platinum_wings',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: true, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 71, rx: 36, ry: 14.0, orbitSpeed: 1.24, riseSpeed: 0.40,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 27, smallSizePx: 16,
  },
  preset_sakura_moon: {
    key: 'preset_sakura_moon', rank: 5, label: 'Anh Đào Dạ Nguyệt',
    primary: '#FFF1F2', secondary: '#F9A8D4', accent: '#EC4899',
    glowRgba: 'rgba(244, 114, 182, 0.88)', trailRgba: 'rgba(251, 207, 232, 0.76)',
    haloFill: 'rgba(251, 207, 232, 0.34)', ringColor: '#F472B6',
    ringStyle: 'platinum_pinnacle', glyph: 'petal', wingStyle: 'platinum_wings',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: true, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 71, rx: 36, ry: 14.2, orbitSpeed: 1.14, riseSpeed: 0.36,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 26, smallSizePx: 15,
  },
  preset_jade_celestial: {
    key: 'preset_jade_celestial', rank: 5, label: 'Ngọc Bích Thiên Thanh',
    primary: '#ECFDF5', secondary: '#6EE7B7', accent: '#059669',
    glowRgba: 'rgba(16, 185, 129, 0.88)', trailRgba: 'rgba(110, 231, 183, 0.76)',
    haloFill: 'rgba(52, 211, 153, 0.34)', ringColor: '#34D399',
    ringStyle: 'platinum_pinnacle', glyph: 'crystal', wingStyle: 'platinum_wings',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: true, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 71, rx: 36, ry: 14.0, orbitSpeed: 1.24, riseSpeed: 0.42,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 27, smallSizePx: 16,
  },
  preset_imperial_gold: {
    key: 'preset_imperial_gold', rank: 5, label: 'Hoàng Kim Đế Vương',
    primary: '#FFFBEB', secondary: '#FDE047', accent: '#D97706',
    glowRgba: 'rgba(250, 204, 21, 0.92)', trailRgba: 'rgba(253, 224, 71, 0.80)',
    haloFill: 'rgba(251, 191, 36, 0.36)', ringColor: '#FACC15',
    ringStyle: 'platinum_pinnacle', glyph: 'stardust', wingStyle: 'gold_crest',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: true, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 72, rx: 36, ry: 13.8, orbitSpeed: 1.12, riseSpeed: 0.46,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 27, smallSizePx: 16,
  },
  preset_ice_crystal_wings: {
    key: 'preset_ice_crystal_wings', rank: 5, label: 'Cánh Pha Lê Băng',
    primary: '#F0F9FF', secondary: '#7DD3FC', accent: '#0284C7',
    glowRgba: 'rgba(56, 189, 248, 0.92)', trailRgba: 'rgba(125, 211, 252, 0.80)',
    haloFill: 'rgba(125, 211, 252, 0.36)', ringColor: '#38BDF8',
    ringStyle: 'platinum_pinnacle', glyph: 'ice_shard', wingStyle: 'ice_crystal',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: false, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 72, rx: 37, ry: 14.2, orbitSpeed: 1.30, riseSpeed: 0.42,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 27, smallSizePx: 16,
  },
  preset_phoenix_ember: {
    key: 'preset_phoenix_ember', rank: 5, label: 'Phượng Hoàng Lửa Nhẹ',
    primary: '#FFF7ED', secondary: '#FB923C', accent: '#E11D48',
    glowRgba: 'rgba(249, 115, 22, 0.90)', trailRgba: 'rgba(253, 186, 116, 0.78)',
    haloFill: 'rgba(251, 146, 60, 0.36)', ringColor: '#FB923C',
    ringStyle: 'platinum_pinnacle', glyph: 'ember', wingStyle: 'phoenix',
    hasBackShimmer: true, hasCometTrails: true, hasSilkRibbon: true, hasTopGleam: true,
    minHeightPx: 5, maxHeightPx: 72, rx: 36, ry: 14.0, orbitSpeed: 1.34, riseSpeed: 0.46,
    staffCountMed: 9, staffCountHigh: 12, staffCountUltra: 16,
    itemCountMed: 7, itemCountHigh: 10, itemCountUltra: 14,
    itemBeamCount: 4, heroSizePx: 27, smallSizePx: 16,
  },
};

export function resolveRarityToAuraKey(
  gachaRarity?: GachaRarity,
  isAchievementExclusive?: boolean,
  linkedAuraPresetId?: OrbitalAuraPresetId
): AuraTierKey | null {
  if (linkedAuraPresetId) return `preset_${linkedAuraPresetId}`;
  if (isAchievementExclusive) return 'achievement_platinum';
  if (gachaRarity === 'diamond') return 'gacha_diamond';
  if (gachaRarity === 'gold') return 'gacha_gold';
  if (gachaRarity === 'red') return 'gacha_red';
  if (gachaRarity === 'purple') return 'gacha_purple';
  return null;
}

export function resolveAgentHierarchicalAuraSpec(
  agent: Pick<SceneAgent, 'kind' | 'gachaRarity' | 'isAchievementExclusive'>,
  equippedPreset: OrbitalAuraPresetId | null
): HierarchicalAuraSpec | null {
  if (agent.kind === 'customer' || agent.kind === 'pedestrian') return null;
  if (equippedPreset) return HIERARCHICAL_AURA_SPECS[`preset_${equippedPreset}`];
  if (agent.kind === 'owner') return HIERARCHICAL_AURA_SPECS.owner_crystal;
  const key = resolveRarityToAuraKey(agent.gachaRarity, agent.isAchievementExclusive);
  return key ? HIERARCHICAL_AURA_SPECS[key] : null;
}

export function resolveFurnitureHierarchicalAuraSpec(
  catalog: Pick<FurnitureCatalogItem, 'gachaRarity' | 'isAchievementExclusive' | 'linkedAuraPresetId'>
): HierarchicalAuraSpec | null {
  const key = resolveRarityToAuraKey(
    catalog.gachaRarity,
    catalog.isAchievementExclusive,
    catalog.linkedAuraPresetId
  );
  return key ? HIERARCHICAL_AURA_SPECS[key] : null;
}

export function resolveTierParticleCount(
  spec: HierarchicalAuraSpec,
  isFurniture: boolean,
  graphicsQuality: GraphicsQualityPreset,
  userAuraQuality: OrbitalAuraQuality,
  camZoom: number
): number {
  if (userAuraQuality === 'off') return 0;
  let count: number;
  if (userAuraQuality === 'compact' || graphicsQuality === 'medium') {
    count = isFurniture ? spec.itemCountMed : spec.staffCountMed;
  } else if (graphicsQuality === 'ultra') {
    count = isFurniture ? spec.itemCountUltra : spec.staffCountUltra;
  } else {
    count = isFurniture ? spec.itemCountHigh : spec.staffCountHigh;
  }
  if (camZoom < 0.52) count = Math.min(count, Math.max(3, Math.ceil(count * 0.6)));
  else if (camZoom < 0.78) count = Math.min(count, Math.max(4, Math.ceil(count * 0.8)));
  return count;
}
