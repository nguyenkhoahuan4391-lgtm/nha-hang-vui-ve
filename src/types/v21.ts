// ============================================================================
// KIỂU DỮ LIỆU V2.1: 7 MÙA LỄ HỘI, LƯƠNG 15 PHÚT, NỢ -500 XU, VỈA HÈ 4 Ô & GACHA CS2
// ============================================================================

export type SeasonId =
  | 'christmas'
  | 'new_year'
  | 'tet'
  | 'valentine'
  | 'reunification'
  | 'mid_autumn'
  | 'halloween';

export type SeasonStatus = 'active' | 'upcoming' | 'next_year';

export interface SeasonDef {
  id: SeasonId;
  name: string;
  shortName: string;
  emoji: string;
  dateRangeLabel: string;
  isLunar?: boolean;
  bannerBg: string;
  bannerBorder: string;
  accentColor: string;
  overlayTint: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  particleKind: 'snow' | 'firework' | 'blossom' | 'petal' | 'star_flag' | 'lantern' | 'bat';
  description: string;
  signatureRecipeIds: readonly string[];
  decorItemIds: readonly string[];
}

export type GachaRarity = 'common' | 'purple' | 'red' | 'gold';

export type GachaRewardKind = 'furniture' | 'recipe' | 'staff';

export type AutoCookFilterMode = 'random_all' | 'high_profit' | 'fast_only' | 'slow_only';

export type ExclusiveItemPassiveId =
  | 'combo_boost_25'
  | 'fast_eat_25'
  | 'stamina_shield_50'
  | 'auto_clean_60'
  | 'koi_tenth_bonus'
  | 'dragon_stove_40'
  | 'coral_counter_20'
  | 'ocean_table_x2exp'
  | 'golden_fountain_hour'
  | 'royal_table_payroll'
  | 'paris_clock_cross_aura'
  | 'paris_counter_aroma'
  | 'kyoto_moon_patience'
  | 'kyoto_omakase_tip';

export type ExclusiveDishPassiveId =
  | 'pho_hot_stone'
  | 'chicken_hotpot_50cost'
  | 'peking_duck_plus1'
  | 'alaska_lobster_feast'
  | 'abalone_gold_tip'
  | 'wellington_star_per5'
  | 'sashimi_15_free_serve';

export type ExclusiveStaffSkillId =
  | 'dual_tray_carry'
  | 'radius_clean_tip'
  | 'double_plate_fire'
  | 'wave_noble_summon'
  | 'imperial_gold_plate'
  | 'henri_multitask_heal'
  | 'kenji_dual_prep';

export interface GachaBoxRewardEntry {
  kind: GachaRewardKind;
  targetId: string;
  rarity: GachaRarity;
  weightPct: number;
}

export interface GachaBoxDef {
  id: string;
  name: string;
  subtitle: string;
  priceCoins: number;
  rarityTier: 'purple' | 'red' | 'gold';
  accentColor: string;
  rewards: readonly GachaBoxRewardEntry[];
}

export interface GachaSpinResult {
  boxId: string;
  reward: GachaBoxRewardEntry;
  displayName: string;
  isDuplicate: boolean;
  refundCoins: number;
  sentToReserve: boolean;
  summaryNote: string;
}
