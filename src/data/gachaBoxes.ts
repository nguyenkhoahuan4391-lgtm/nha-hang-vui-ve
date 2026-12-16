import type { GachaBoxDef, GachaBoxRewardEntry, GachaRarity } from '../types/game';

// ============================================================================
// REGISTRY 11 HÒM KHO BÁU KIỂU CS:GO / CS2 (XẾP THEO THANG GIÁ TĂNG DẦN 1.500 -> 12.000)
// Thuần nhân phẩm 100% (0 Pity), tổng trọng số mỗi hòm = chính xác 100.0%
// ============================================================================

export const GACHA_RARITY_META: Readonly<
  Record<GachaRarity, { label: string; border: string; bg: string; badgeBg: string; glow: string }>
> = {
  common: { label: 'Khung Trắng (Shop)', border: '#CBD5E1', bg: '#FFFFFF', badgeBg: '#64748B', glow: 'rgba(148, 163, 184, 0.45)' },
  purple: { label: 'Độc Quyền Tím', border: '#9333EA', bg: '#FAF5FF', badgeBg: '#7E22CE', glow: 'rgba(147, 51, 234, 0.65)' },
  red: { label: 'Độc Quyền Đỏ', border: '#DC2626', bg: '#FEF2F2', badgeBg: '#B91C1C', glow: 'rgba(220, 38, 38, 0.72)' },
  gold: { label: 'Hoàng Kim Tuyệt Phẩm', border: '#EAB308', bg: '#FEFCE8', badgeBg: '#CA8A04', glow: 'rgba(234, 179, 8, 0.85)' },
};

export const GACHA_BOXES: readonly GachaBoxDef[] = [
  {
    id: 'box_pho_quen', name: 'Hòm Phố Quen', subtitle: '25% Độc quyền Khung Tím • 75% Đồ Shop',
    priceCoins: 1_500, rarityTier: 'purple', accentColor: '#9333EA',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_p1_arch', rarity: 'purple', weightPct: 8.5 },
      { kind: 'furniture', targetId: 'gacha_p1_table', rarity: 'purple', weightPct: 7.0 },
      { kind: 'recipe', targetId: 'gacha_p1_dish', rarity: 'purple', weightPct: 5.5 },
      { kind: 'staff', targetId: 'gacha_p1_staff', rarity: 'purple', weightPct: 4.0 },
      { kind: 'furniture', targetId: 'chair_vn_wood', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'table_vn_wood', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_bonsai', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_lantern', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'counter_vn_bamboo', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'stove_vn_clay', rarity: 'common', weightPct: 12.5 },
    ],
  },
  {
    id: 'box_vuon_xanh', name: 'Hòm Vườn Xanh', subtitle: '25% Độc quyền Khung Tím • 75% Đồ Shop',
    priceCoins: 2_000, rarityTier: 'purple', accentColor: '#7C3AED',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_p2_trellis', rarity: 'purple', weightPct: 8.5 },
      { kind: 'furniture', targetId: 'gacha_p2_table', rarity: 'purple', weightPct: 7.0 },
      { kind: 'recipe', targetId: 'gacha_p2_dish', rarity: 'purple', weightPct: 5.5 },
      { kind: 'staff', targetId: 'gacha_p2_staff', rarity: 'purple', weightPct: 4.0 },
      { kind: 'furniture', targetId: 'table_vn_rattan', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'chair_sakura_cushion', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_sakura_tree', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_vn_lotus', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'table_sakura_round', rarity: 'common', weightPct: 12.5 },
      { kind: 'furniture', targetId: 'decor_sea_palm', rarity: 'common', weightPct: 12.5 },
    ],
  },
  {
    id: 'box_dem_bangkok', name: 'Hòm Đêm Bangkok', subtitle: '22% Độc quyền Khung Tím • 78% Đồ Shop',
    priceCoins: 3_500, rarityTier: 'purple', accentColor: '#A855F7',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_bkk_cart', rarity: 'purple', weightPct: 7.5 },
      { kind: 'furniture', targetId: 'gacha_bkk_stove', rarity: 'purple', weightPct: 6.0 },
      { kind: 'recipe', targetId: 'gacha_bkk_dish', rarity: 'purple', weightPct: 5.0 },
      { kind: 'staff', targetId: 'gacha_bkk_staff', rarity: 'purple', weightPct: 3.5 },
      { kind: 'furniture', targetId: 'chair_vn_brocade', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'table_vn_feast', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'counter_vn_carved', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'stove_vn_bronze', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'decor_vn_apricot', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'decor_lantern', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_a_dong', name: 'Hòm Á Đông', subtitle: '20% Độc quyền Khung Đỏ • 80% Đồ Shop',
    priceCoins: 4_500, rarityTier: 'red', accentColor: '#DC2626',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_r1_koi', rarity: 'red', weightPct: 6.5 },
      { kind: 'furniture', targetId: 'gacha_r1_stove', rarity: 'red', weightPct: 5.5 },
      { kind: 'recipe', targetId: 'gacha_r1_dish', rarity: 'red', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_r1_staff', rarity: 'red', weightPct: 3.5 },
      { kind: 'furniture', targetId: 'chair_china_rosewood', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_china_square', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_china_lantern', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_china_red', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_iron_pro', rarity: 'common', weightPct: 12.0 },
      { kind: 'furniture', targetId: 'table_banquet_long', rarity: 'common', weightPct: 12.0 },
    ],
  },
  {
    id: 'box_hem_nuong_seoul', name: 'Hòm Hẻm Nướng Seoul', subtitle: '20% Độc quyền Khung Đỏ • 80% Đồ Shop',
    priceCoins: 5_500, rarityTier: 'red', accentColor: '#B91C1C',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_seoul_stove', rarity: 'red', weightPct: 6.2 },
      { kind: 'furniture', targetId: 'gacha_seoul_neon', rarity: 'red', weightPct: 5.8 },
      { kind: 'recipe', targetId: 'gacha_seoul_dish', rarity: 'red', weightPct: 4.8 },
      { kind: 'staff', targetId: 'gacha_seoul_staff', rarity: 'red', weightPct: 3.2 },
      { kind: 'furniture', targetId: 'chair_sakura_zen', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_sakura_chabudai', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_sakura_teppan', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_sakura_sushi', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_sakura_lantern', rarity: 'common', weightPct: 12.0 },
      { kind: 'furniture', targetId: 'stove_sakura_ramen', rarity: 'common', weightPct: 12.0 },
    ],
  },
  {
    id: 'box_dai_duong', name: 'Hòm Đại Dương', subtitle: '20% Độc quyền Khung Đỏ • 80% Đồ Shop',
    priceCoins: 6_000, rarityTier: 'red', accentColor: '#E11D48',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_r2_counter', rarity: 'red', weightPct: 6.5 },
      { kind: 'furniture', targetId: 'gacha_r2_table', rarity: 'red', weightPct: 5.5 },
      { kind: 'recipe', targetId: 'gacha_r2_dish', rarity: 'red', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_r2_staff', rarity: 'red', weightPct: 3.5 },
      { kind: 'furniture', targetId: 'chair_sea_coral', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_sea_driftwood', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_sea_lighthouse', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_sea_ice', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_sea_steam', rarity: 'common', weightPct: 12.0 },
      { kind: 'furniture', targetId: 'table_sea_yacht', rarity: 'common', weightPct: 12.0 },
    ],
  },
  {
    id: 'box_hoang_hon_santorini', name: 'Hòm Hoàng Hôn Santorini', subtitle: '19% Độc quyền Khung Đỏ • 81% Đồ Shop',
    priceCoins: 8_000, rarityTier: 'red', accentColor: '#0284C7',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_santorini_counter', rarity: 'red', weightPct: 6.0 },
      { kind: 'furniture', targetId: 'gacha_santorini_table', rarity: 'red', weightPct: 5.5 },
      { kind: 'recipe', targetId: 'gacha_santorini_dish', rarity: 'red', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_santorini_staff', rarity: 'red', weightPct: 3.0 },
      { kind: 'furniture', targetId: 'chair_euro_louis', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_euro_bistro', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_sea_ice', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_sea_lighthouse', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'table_sea_yacht', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'decor_euro_statue', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_da_tiec_paris', name: 'Hòm Dạ Tiệc Paris', subtitle: '18% Độc quyền Khung Vàng • 82% Đồ Shop',
    priceCoins: 9_000, rarityTier: 'gold', accentColor: '#CA8A04',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_g2_stove', rarity: 'gold', weightPct: 5.5 },
      { kind: 'furniture', targetId: 'gacha_g2_counter', rarity: 'gold', weightPct: 5.0 },
      { kind: 'recipe', targetId: 'gacha_g2_dish', rarity: 'gold', weightPct: 4.5 },
      { kind: 'staff', targetId: 'gacha_g2_staff', rarity: 'gold', weightPct: 3.0 },
      { kind: 'furniture', targetId: 'chair_euro_louis', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_euro_bistro', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_euro_patisserie', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_euro_statue', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_euro_michelin', rarity: 'common', weightPct: 13.0 },
      { kind: 'furniture', targetId: 'table_euro_royal', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_dem_kyoto', name: 'Hòm Đêm Kyoto', subtitle: '17% Độc quyền Khung Vàng • 83% Đồ Shop',
    priceCoins: 9_500, rarityTier: 'gold', accentColor: '#B45309',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_g3_lantern', rarity: 'gold', weightPct: 5.2 },
      { kind: 'furniture', targetId: 'gacha_g3_table', rarity: 'gold', weightPct: 4.8 },
      { kind: 'recipe', targetId: 'gacha_g3_dish', rarity: 'gold', weightPct: 4.2 },
      { kind: 'staff', targetId: 'gacha_g3_staff', rarity: 'gold', weightPct: 2.8 },
      { kind: 'furniture', targetId: 'chair_sakura_zen', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_sakura_chabudai', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_sakura_lacquer', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_sakura_tree', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_sakura_master', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_lucky_cat', rarity: 'common', weightPct: 13.0 },
    ],
  },
  {
    id: 'box_de_che_phuong_hoang', name: 'Hòm Đế Chế Phượng Hoàng', subtitle: '16% Độc quyền Khung Vàng • 84% Đồ Shop',
    priceCoins: 10_000, rarityTier: 'gold', accentColor: '#B91C1C',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_phoenix_stove', rarity: 'gold', weightPct: 5.0 },
      { kind: 'furniture', targetId: 'gacha_phoenix_screen', rarity: 'gold', weightPct: 4.5 },
      { kind: 'recipe', targetId: 'gacha_phoenix_dish', rarity: 'gold', weightPct: 4.0 },
      { kind: 'staff', targetId: 'gacha_phoenix_staff', rarity: 'gold', weightPct: 2.5 },
      { kind: 'furniture', targetId: 'chair_china_throne', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_china_round', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'counter_china_jade', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'stove_china_dragon', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'decor_china_fortune', rarity: 'common', weightPct: 14.0 },
      { kind: 'furniture', targetId: 'table_banquet_long', rarity: 'common', weightPct: 14.0 },
    ],
  },
  {
    id: 'box_hoang_kim', name: 'Hòm Hoàng Kim', subtitle: '15% Tuyệt phẩm Khung Vàng • 85% Đồ Shop',
    priceCoins: 12_000, rarityTier: 'gold', accentColor: '#D97706',
    rewards: [
      { kind: 'furniture', targetId: 'gacha_g1_fountain', rarity: 'gold', weightPct: 4.5 },
      { kind: 'furniture', targetId: 'gacha_g1_table', rarity: 'gold', weightPct: 4.2 },
      { kind: 'recipe', targetId: 'gacha_g1_dish', rarity: 'gold', weightPct: 3.8 },
      { kind: 'staff', targetId: 'gacha_g1_staff', rarity: 'gold', weightPct: 2.5 },
      { kind: 'furniture', targetId: 'chair_euro_louis', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'table_euro_royal', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'decor_euro_statue', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'counter_festive_spring', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'stove_euro_michelin', rarity: 'common', weightPct: 15.0 },
      { kind: 'furniture', targetId: 'table_festive_gala', rarity: 'common', weightPct: 10.0 },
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
