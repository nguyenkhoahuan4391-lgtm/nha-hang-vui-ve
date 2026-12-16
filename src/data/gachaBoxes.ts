import type { GachaBoxDef, GachaBoxRewardEntry, GachaRarity } from '../types/game';

// ============================================================================
// REGISTRY 18 HÒM KHO BÁU CS2 (1.500 -> 15.000 XU | PHÂN TẦNG ĐỒ SHOP 5 CẤP)
// Quy chuẩn tên màu Tier cách 5.000 Xu: Tím <4.500 | Đỏ 4.500–8.999 | Vàng 9.000–13.999 | Xanh Lam 14.000–18.999
// Thuần nhân phẩm 100% (0 Pity), tổng trọng số mỗi hòm = chính xác 100.0%
// ============================================================================

export const GACHA_RARITY_META: Readonly<
  Record<GachaRarity, { label: string; border: string; bg: string; badgeBg: string; glow: string }>
> = {
  common: { label: 'Khung Trắng (Shop)', border: '#CBD5E1', bg: '#FFFFFF', badgeBg: '#64748B', glow: 'rgba(148, 163, 184, 0.45)' },
  purple: { label: 'Khung Tím', border: '#8B5CF6', bg: '#FAF5FF', badgeBg: '#7E22CE', glow: 'rgba(139, 92, 246, 0.65)' },
  red: { label: 'Khung Đỏ', border: '#DC2626', bg: '#FEF2F2', badgeBg: '#B91C1C', glow: 'rgba(220, 38, 38, 0.72)' },
  gold: { label: 'Khung Vàng', border: '#EAB308', bg: '#FEFCE8', badgeBg: '#CA8A04', glow: 'rgba(234, 179, 8, 0.85)' },
  diamond: { label: 'Khung Xanh Lam', border: '#0284C7', bg: '#F0F9FF', badgeBg: '#0284C7', glow: 'rgba(56, 189, 248, 0.90)' },
};

export const GACHA_BOXES: readonly GachaBoxDef[] = [
  // ---- TIER 1 TÍM (< 4.500 Xu) — Đồ Shop Tầng 1 (300 – 1.200 Xu) ----
  {
    id: 'box_pho_quen', boxArtId: 'chest_pho_quen', name: 'Hòm Phố Quen',
    subtitle: '25% Độc quyền Khung Tím • 75% Đồ Shop Tầng 1',
    priceCoins: 1_500, rarityTier: 'purple', accentColor: '#9333EA',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_p1_arch', rarity: 'purple', weightPct: 8.5 },
      { kind: 'furniture', targetId: 'gacha_p1_table', rarity: 'purple', weightPct: 7.0 },
      { kind: 'recipe', targetId: 'gacha_p1_dish', rarity: 'purple', weightPct: 5.5 },
      { kind: 'staff', targetId: 'gacha_p1_staff', rarity: 'purple', weightPct: 4.0 },
      { kind: 'furniture', targetId: 'decor_bonsai', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'stove_vn_clay', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'chair_vn_brocade', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_lantern', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'table_vn_rattan', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_vn_lotus', rarity: 'common', weightPct: 12.5 },
    ],
  },
  {
    id: 'box_vuon_xanh', boxArtId: 'chest_vuon_xanh', name: 'Hòm Vườn Xanh',
    subtitle: '25% Độc quyền Khung Tím • 75% Đồ Shop Tầng 1',
    priceCoins: 2_000, rarityTier: 'purple', accentColor: '#7C3AED',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_p2_trellis', rarity: 'purple', weightPct: 8.5 },
      { kind: 'furniture', targetId: 'gacha_p2_table', rarity: 'purple', weightPct: 7.0 },
      { kind: 'recipe', targetId: 'gacha_p2_dish', rarity: 'purple', weightPct: 5.5 },
      { kind: 'staff', targetId: 'gacha_p2_staff', rarity: 'purple', weightPct: 4.0 },
      { kind: 'furniture', targetId: 'chair_festive_santa', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'table_sakura_round', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'table_sea_driftwood', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'counter_sakura_sushi', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_sea_palm', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_sakura_tree', rarity: 'common', weightPct: 12.5 },
    ],
  },
  {
    id: 'box_dem_bangkok', boxArtId: 'chest_bangkok', name: 'Hòm Đêm Bangkok',
    subtitle: '22% Độc quyền Khung Tím • 78% Đồ Shop Tầng 1',
    priceCoins: 3_500, rarityTier: 'purple', accentColor: '#A855F7',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_bkk_cart', rarity: 'purple', weightPct: 7.5 },
      { kind: 'furniture', targetId: 'gacha_bkk_stove', rarity: 'purple', weightPct: 6.0 },
      { kind: 'recipe', targetId: 'gacha_bkk_dish', rarity: 'purple', weightPct: 5.0 },
      { kind: 'staff', targetId: 'gacha_bkk_staff', rarity: 'purple', weightPct: 3.5 },
      { kind: 'furniture', targetId: 'chair_china_throne', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'table_china_square', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'counter_sea_tiki', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'stove_sea_grill', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'decor_sea_lighthouse', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'stove_iron_pro', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_cho_noi_mekong', boxArtId: 'chest_mekong', name: 'Hòm Chợ Nổi Mekong',
    subtitle: '21% Độc quyền Khung Tím • 79% Đồ Shop Tầng 1',
    priceCoins: 4_000, rarityTier: 'purple', accentColor: '#9333EA',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_mekong_counter', rarity: 'purple', weightPct: 7.0 },
      { kind: 'furniture', targetId: 'gacha_mekong_table', rarity: 'purple', weightPct: 5.8 },
      { kind: 'recipe', targetId: 'gacha_mekong_dish', rarity: 'purple', weightPct: 4.7 },
      { kind: 'staff', targetId: 'gacha_mekong_staff', rarity: 'purple', weightPct: 3.5 },
      { kind: 'furniture', targetId: 'table_vn_rattan', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'decor_vn_lotus', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'counter_sea_tiki', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'stove_sea_grill', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'decor_sea_lighthouse', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'stove_iron_pro', rarity: 'common', weightPct: 12.5 },
    ],
  },

  // ---- TIER 2 ĐỎ (4.500 – 8.999 Xu) — Đồ Shop Tầng 2 (1.600 – 2.800 Xu) & Tầng 3 (8.000 Xu) ----
  {
    id: 'box_a_dong', boxArtId: 'chest_a_dong', name: 'Hòm Á Đông',
    subtitle: '20% Độc quyền Khung Đỏ • 80% Đồ Shop Tầng 2',
    priceCoins: 4_500, rarityTier: 'red', accentColor: '#DC2626',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_r1_koi', rarity: 'red', weightPct: 6.5 },
      { kind: 'furniture', targetId: 'gacha_r1_stove', rarity: 'red', weightPct: 5.5 },
      { kind: 'recipe', targetId: 'gacha_r1_dish', rarity: 'red', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_r1_staff', rarity: 'red', weightPct: 3.5 },
      { kind: 'furniture', targetId: 'chair_t2_mahogany', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_china_peony', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t2_porcelain_vase', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_china_jade', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_china_peach', rarity: 'common', weightPct: 12.0 },
      { kind: 'furniture', targetId: 'stove_china_dimsum', rarity: 'common', weightPct: 12.0 },
    ],
  },
  {
    id: 'box_hem_nuong_seoul', boxArtId: 'chest_seoul', name: 'Hòm Hẻm Nướng Seoul',
    subtitle: '20% Độc quyền Khung Đỏ • 80% Đồ Shop Tầng 2',
    priceCoins: 5_500, rarityTier: 'red', accentColor: '#B91C1C',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_seoul_stove', rarity: 'red', weightPct: 6.2 },
      { kind: 'furniture', targetId: 'gacha_seoul_neon', rarity: 'red', weightPct: 5.8 },
      { kind: 'recipe', targetId: 'gacha_seoul_dish', rarity: 'red', weightPct: 4.8 },
      { kind: 'staff', targetId: 'gacha_seoul_staff', rarity: 'red', weightPct: 3.2 },
      { kind: 'furniture', targetId: 'counter_sakura_lacquer', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_sakura_omakase', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t2_porcelain_vase', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_sakura_ramen', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_sea_steam', rarity: 'common', weightPct: 12.0 },
      { kind: 'furniture', targetId: 'decor_euro_olive', rarity: 'common', weightPct: 12.0 },
    ],
  },
  {
    id: 'box_dai_duong', boxArtId: 'chest_dai_duong', name: 'Hòm Đại Dương',
    subtitle: '20% Độc quyền Khung Đỏ • 80% Đồ Shop Tầng 2',
    priceCoins: 6_000, rarityTier: 'red', accentColor: '#E11D48',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_r2_counter', rarity: 'red', weightPct: 6.5 },
      { kind: 'furniture', targetId: 'gacha_r2_table', rarity: 'red', weightPct: 5.5 },
      { kind: 'recipe', targetId: 'gacha_r2_dish', rarity: 'red', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_r2_staff', rarity: 'red', weightPct: 3.5 },
      { kind: 'furniture', targetId: 'decor_sea_dolphin', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_sea_ice', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_sea_yacht', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_sea_bougainvillea', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_sea_steam', rarity: 'common', weightPct: 12.0 },
      { kind: 'furniture', targetId: 'table_festive_gala', rarity: 'common', weightPct: 12.0 },
    ],
  },
  {
    id: 'box_fiesta_mexico', boxArtId: 'chest_fiesta', name: 'Hòm Lễ Hội Fiesta Mexico',
    subtitle: '19.5% Độc quyền Khung Đỏ • 80.5% Đồ Shop Tầng 2',
    priceCoins: 6_500, rarityTier: 'red', accentColor: '#DC2626',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_fiesta_pinata', rarity: 'red', weightPct: 6.0 },
      { kind: 'furniture', targetId: 'gacha_fiesta_stove', rarity: 'red', weightPct: 5.5 },
      { kind: 'recipe', targetId: 'gacha_fiesta_dish', rarity: 'red', weightPct: 4.8 },
      { kind: 'staff', targetId: 'gacha_fiesta_staff', rarity: 'red', weightPct: 3.2 },
      { kind: 'furniture', targetId: 'chair_t2_mahogany', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'decor_t2_porcelain_vase', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'counter_sakura_lacquer', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'table_sea_yacht', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'stove_sea_steam', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'table_festive_gala', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_cho_gia_vi_maroc', boxArtId: 'chest_morocco', name: 'Hòm Chợ Gia Vị Ma-rốc',
    subtitle: '19.2% Độc quyền Khung Đỏ • 80.8% Đồ Shop Tầng 2',
    priceCoins: 7_000, rarityTier: 'red', accentColor: '#B91C1C',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_morocco_counter', rarity: 'red', weightPct: 6.0 },
      { kind: 'furniture', targetId: 'gacha_morocco_table', rarity: 'red', weightPct: 5.4 },
      { kind: 'recipe', targetId: 'gacha_morocco_dish', rarity: 'red', weightPct: 4.6 },
      { kind: 'staff', targetId: 'gacha_morocco_staff', rarity: 'red', weightPct: 3.2 },
      { kind: 'furniture', targetId: 'decor_china_peony', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'decor_t2_porcelain_vase', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'counter_china_jade', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'table_sakura_omakase', rarity: 'common', weightPct: 13.5 },
      { kind: 'furniture', targetId: 'stove_sakura_ramen', rarity: 'common', weightPct: 13.4 },
      { kind: 'furniture', targetId: 'decor_euro_olive', rarity: 'common', weightPct: 13.4 },
    ],
  },
  {
    id: 'box_hoang_hon_santorini', boxArtId: 'chest_santorini', name: 'Hòm Hoàng Hôn Santorini',
    subtitle: '19% Độc quyền Khung Đỏ • 81% Đồ Shop Tầng 3',
    priceCoins: 8_000, rarityTier: 'red', accentColor: '#0284C7',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_santorini_counter', rarity: 'red', weightPct: 6.0 },
      { kind: 'furniture', targetId: 'gacha_santorini_table', rarity: 'red', weightPct: 5.5 },
      { kind: 'recipe', targetId: 'gacha_santorini_dish', rarity: 'red', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_santorini_staff', rarity: 'red', weightPct: 3.0 },
      { kind: 'furniture', targetId: 'chair_t3_alabaster', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t3_marble_urn', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_t3_salon_banquet', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_t3_marble_display', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'decor_t3_golden_screen', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'stove_t3_brass_range', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_ben_cang_bac_au', boxArtId: 'chest_nordic', name: 'Hòm Bến Cảng Bắc Âu',
    subtitle: '18.5% Độc quyền Khung Đỏ • 81.5% Đồ Shop Tầng 3',
    priceCoins: 8_500, rarityTier: 'red', accentColor: '#991B1B',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_nordic_stove', rarity: 'red', weightPct: 5.8 },
      { kind: 'furniture', targetId: 'gacha_nordic_lighthouse', rarity: 'red', weightPct: 5.2 },
      { kind: 'recipe', targetId: 'gacha_nordic_dish', rarity: 'red', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_nordic_staff', rarity: 'red', weightPct: 3.0 },
      { kind: 'furniture', targetId: 'chair_t3_alabaster', rarity: 'common', weightPct: 13.6 },
      { kind: 'furniture', targetId: 'decor_t3_marble_urn', rarity: 'common', weightPct: 13.6 },
      { kind: 'furniture', targetId: 'table_t3_salon_banquet', rarity: 'common', weightPct: 13.6 },
      { kind: 'furniture', targetId: 'counter_t3_marble_display', rarity: 'common', weightPct: 13.6 },
      { kind: 'furniture', targetId: 'decor_t3_golden_screen', rarity: 'common', weightPct: 13.6 },
      { kind: 'furniture', targetId: 'stove_t3_brass_range', rarity: 'common', weightPct: 13.5 },
    ],
  },

  // ---- TIER 3 VÀNG (9.000 – 13.999 Xu) — Đồ Shop Tầng 3 (9–10k) & Tầng 4 (12–13k) ----
  {
    id: 'box_da_tiec_paris', boxArtId: 'chest_paris', name: 'Hòm Dạ Tiệc Paris',
    subtitle: '18% Độc quyền Khung Vàng • 82% Đồ Shop Tầng 3',
    priceCoins: 9_000, rarityTier: 'gold', accentColor: '#CA8A04',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_g2_stove', rarity: 'gold', weightPct: 5.5 },
      { kind: 'furniture', targetId: 'gacha_g2_counter', rarity: 'gold', weightPct: 5.0 },
      { kind: 'recipe', targetId: 'gacha_g2_dish', rarity: 'gold', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_g2_staff', rarity: 'gold', weightPct: 3.0 },
      { kind: 'furniture', targetId: 'chair_t3_alabaster', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t3_marble_urn', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_t3_salon_banquet', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_t3_marble_display', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t3_golden_screen', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'stove_t3_brass_range', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_dem_kyoto', boxArtId: 'chest_kyoto', name: 'Hòm Đêm Kyoto',
    subtitle: '17% Độc quyền Khung Vàng • 83% Đồ Shop Tầng 3',
    priceCoins: 9_500, rarityTier: 'gold', accentColor: '#B45309',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_g3_lantern', rarity: 'gold', weightPct: 5.2 },
      { kind: 'furniture', targetId: 'gacha_g3_table', rarity: 'gold', weightPct: 4.8 },
      { kind: 'recipe', targetId: 'gacha_g3_dish', rarity: 'gold', weightPct: 4.2 },
      { kind: 'staff', targetId: 'gacha_g3_staff', rarity: 'gold', weightPct: 2.8 },
      { kind: 'furniture', targetId: 'stove_festive_tet', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t3_marble_urn', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_t3_salon_banquet', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_t3_marble_display', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t3_golden_screen', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_vn_imperial', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_de_che_phuong_hoang', boxArtId: 'chest_phoenix', name: 'Hòm Đế Chế Phượng Hoàng',
    subtitle: '16% Độc quyền Khung Vàng • 84% Đồ Shop Tầng 3',
    priceCoins: 10_000, rarityTier: 'gold', accentColor: '#B91C1C',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_phoenix_stove', rarity: 'gold', weightPct: 5.0 },
      { kind: 'furniture', targetId: 'gacha_phoenix_screen', rarity: 'gold', weightPct: 4.5 },
      { kind: 'recipe', targetId: 'gacha_phoenix_dish', rarity: 'gold', weightPct: 4.0 },
      { kind: 'staff', targetId: 'gacha_phoenix_staff', rarity: 'gold', weightPct: 2.5 },
      { kind: 'furniture', targetId: 'chair_t3_alabaster', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t3_marble_urn', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_t3_salon_banquet', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_t3_marble_display', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_t3_golden_screen', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_t3_brass_range', rarity: 'common', weightPct: 14.0 },
    ],
  },
  {
    id: 'box_hoang_kim', boxArtId: 'chest_hoang_kim', name: 'Hòm Hoàng Kim',
    subtitle: '15% Tuyệt phẩm Khung Vàng • 85% Đồ Shop Tầng 4',
    priceCoins: 12_000, rarityTier: 'gold', accentColor: '#D97706',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_g1_fountain', rarity: 'gold', weightPct: 4.5 },
      { kind: 'furniture', targetId: 'gacha_g1_table', rarity: 'gold', weightPct: 4.2 },
      { kind: 'recipe', targetId: 'gacha_g1_dish', rarity: 'gold', weightPct: 3.8 },
      { kind: 'staff', targetId: 'gacha_g1_staff', rarity: 'gold', weightPct: 2.5 },
      { kind: 'furniture', targetId: 'chair_t4_velvet_grand', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'decor_t4_crystal_column', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'table_t4_opera_marble', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'stove_euro_michelin', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'counter_t4_grand_buffet', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'stove_festive_star', rarity: 'common', weightPct: 10.0 },
    ],
  },
  {
    id: 'box_da_hoi_venice', boxArtId: 'chest_venice', name: 'Hòm Dạ Hội Venice',
    subtitle: '14% Tuyệt phẩm Khung Vàng • 86% Đồ Shop Tầng 4',
    priceCoins: 13_000, rarityTier: 'gold', accentColor: '#CA8A04',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_venice_counter', rarity: 'gold', weightPct: 4.4 },
      { kind: 'furniture', targetId: 'gacha_venice_chandelier', rarity: 'gold', weightPct: 3.8 },
      { kind: 'recipe', targetId: 'gacha_venice_dish', rarity: 'gold', weightPct: 3.4 },
      { kind: 'staff', targetId: 'gacha_venice_staff', rarity: 'gold', weightPct: 2.4 },
      { kind: 'furniture', targetId: 'chair_t4_velvet_grand', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'decor_t4_crystal_column', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'table_t4_opera_marble', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'counter_t4_grand_buffet', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'decor_t4_velvet_harp', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_t4_grand_chef', rarity: 'common', weightPct: 14.0 },
    ],
  },

  // ---- TIER 4 XANH LAM (14.000 – 18.999 Xu) — Đồ Shop Tầng 5 (7.800 – 9.800 Xu) ----
  {
    id: 'box_cung_dien_kim_cuong', boxArtId: 'chest_diamond', name: 'Hòm Cung Điện Kim Cương',
    subtitle: '13% Độc quyền Khung Xanh Lam • 87% Đồ Shop Tầng 5',
    priceCoins: 14_000, rarityTier: 'diamond', accentColor: '#0284C7',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_diamond_counter', rarity: 'diamond', weightPct: 4.0 },
      { kind: 'furniture', targetId: 'gacha_diamond_table', rarity: 'diamond', weightPct: 3.6 },
      { kind: 'recipe', targetId: 'gacha_diamond_dish', rarity: 'diamond', weightPct: 3.2 },
      { kind: 'staff', targetId: 'gacha_diamond_staff', rarity: 'diamond', weightPct: 2.2 },
      { kind: 'furniture', targetId: 'chair_t5_diamond_velvet', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'decor_t5_ice_sculpture', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'table_t5_palace_crystal', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'counter_t5_crystal_line', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'decor_t5_crystal_fountain', rarity: 'common', weightPct: 14.5 },
      { kind: 'furniture', targetId: 'stove_t5_platinum_range', rarity: 'common', weightPct: 14.5 },
    ],
  },
  {
    id: 'box_dai_thien_van_tinh_tu', boxArtId: 'chest_celestial', name: 'Hòm Đài Thiên Văn Tinh Tú',
    subtitle: '12.5% Độc quyền Khung Xanh Lam • 87.5% Đồ Shop Tầng 5',
    priceCoins: 15_000, rarityTier: 'diamond', accentColor: '#0284C7',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_celestial_stove', rarity: 'diamond', weightPct: 3.8 },
      { kind: 'furniture', targetId: 'gacha_celestial_orb', rarity: 'diamond', weightPct: 3.4 },
      { kind: 'recipe', targetId: 'gacha_celestial_dish', rarity: 'diamond', weightPct: 3.1 },
      { kind: 'staff', targetId: 'gacha_celestial_staff', rarity: 'diamond', weightPct: 2.2 },
      { kind: 'furniture', targetId: 'chair_t5_diamond_velvet', rarity: 'common', weightPct: 14.6 },
      { kind: 'furniture', targetId: 'decor_t5_ice_sculpture', rarity: 'common', weightPct: 14.6 },
      { kind: 'furniture', targetId: 'table_t5_palace_crystal', rarity: 'common', weightPct: 14.6 },
      { kind: 'furniture', targetId: 'counter_t5_crystal_line', rarity: 'common', weightPct: 14.6 },
      { kind: 'furniture', targetId: 'decor_t5_crystal_fountain', rarity: 'common', weightPct: 14.6 },
      { kind: 'furniture', targetId: 'stove_t5_platinum_range', rarity: 'common', weightPct: 14.5 },
    ],
  },
];

export const GACHA_BOX_MAP: ReadonlyMap<string, GachaBoxDef> = new Map(
  GACHA_BOXES.map((b) => [b.id, b])
);

export function rollGachaBoxReward(box: GachaBoxDef): GachaBoxRewardEntry {
  const total = box.rewards.reduce((s, r) => s + r.weightPct, 0);
  let cursor = Math.random() * total;
  for (const entry of box.rewards) {
    cursor -= entry.weightPct;
    if (cursor <= 0) return entry;
  }
  return box.rewards[box.rewards.length - 1];
}
