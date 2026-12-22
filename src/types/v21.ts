// ============================================================================
// KIỂU DỮ LIỆU V2.2.4: 7 MÙA, 17 HÒM (TIER 4 KIM CƯƠNG), HÀO QUANG & ĐÁNH GIÁ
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

export type GachaRarity = 'common' | 'purple' | 'red' | 'gold' | 'diamond';

export type GachaRewardKind = 'furniture' | 'recipe' | 'staff';

export type AutoCookFilterMode = 'random_all' | 'high_profit' | 'fast_only' | 'slow_only';

export type DishAwakeningBranch = 'speed' | 'yield' | 'luxury';

export type OrbitalAuraPresetId =
  | 'platinum_stars'
  | 'sakura_moon'
  | 'jade_celestial'
  | 'imperial_gold'
  | 'ice_crystal_wings'
  | 'phoenix_ember';

export type OrbitalAuraQuality = 'high' | 'compact' | 'off';

export type GraphicsQualityPreset = 'medium' | 'high' | 'ultra';

export interface HardAchievementTrackers {
  twentyDishHoldSec: number;
  twentyDishBestSec: number;
  debtFreePayrollStreak: number;
  debtFreeBestStreak: number;
  happyCustomerStreak: number;
  happyCustomerBestStreak: number;
  outdoorDinersServed: number;
  fullCombo4Orders: number;
  seasonalDishesSold: number;
  sessionTippedCustomers: number;
  sessionTippedBest: number;
}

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
  | 'kyoto_omakase_tip'
  | 'ach_platinum_restock'
  | 'ach_eternal_flame_star'
  | 'ach_michelin_trophy'
  | 'ach_triumph_table_4combo'
  | 'bangkok_night_cart'
  | 'bangkok_fast_wok'
  | 'seoul_hanok_queue'
  | 'seoul_neon_spotlight'
  | 'santorini_last_plate_100'
  | 'santorini_4group_22'
  | 'phoenix_free_4th_batch'
  | 'phoenix_screen_10cost'
  | 'venice_murano_mask'
  | 'venice_chandelier_awaken25'
  | 'mekong_sampan_craving20'
  | 'mekong_hut_table_regular'
  | 'fiesta_pinata_lamp'
  | 'fiesta_comal_streak'
  | 'morocco_marrakech_counter'
  | 'morocco_lantern_table'
  | 'nordic_fjord_stove'
  | 'nordic_lighthouse_lure'
  | 'diamond_prism_counter'
  | 'diamond_ice_table'
  | 'celestial_eclipse_sync'
  | 'celestial_zodiac_cycle'
  | 'fame_star_pedestal'
  | 'fame_sakura_arch'
  | 'fame_jade_fountain'
  | 'fame_imperial_table'
  | 'fame_crystal_vitrine'
  | 'fame_phoenix_hearth';

export type ExclusiveDishPassiveId =
  | 'pho_hot_stone'
  | 'chicken_hotpot_50cost'
  | 'peking_duck_plus1'
  | 'alaska_lobster_feast'
  | 'abalone_gold_tip'
  | 'wellington_star_per5'
  | 'sashimi_15_free_serve'
  | 'ach_royal_tower_exp20'
  | 'bangkok_padthai_fast20'
  | 'seoul_galbi_share'
  | 'santorini_lamb_lure30'
  | 'phoenix_buddha_asian12'
  | 'venice_risotto_royal20'
  | 'mekong_snakehead_heart8'
  | 'fiesta_lobster_tacos_sweet35'
  | 'morocco_lamb_tagine_slow12'
  | 'nordic_smoked_salmon_restock5'
  | 'diamond_beluga_wagyu_mastery'
  | 'celestial_brittany_galaxy';

export type ExclusiveStaffSkillId =
  | 'dual_tray_carry'
  | 'radius_clean_tip'
  | 'double_plate_fire'
  | 'wave_noble_summon'
  | 'imperial_gold_plate'
  | 'henri_multitask_heal'
  | 'kenji_dual_prep'
  | 'arthur_platinum_aura'
  | 'mai_lemongrass_exp'
  | 'minjae_direct_table'
  | 'elena_combo3_tip'
  | 'minhchau_clean_fortune'
  | 'lorenzo_table_serenade'
  | 'ut_hau_chain_recycle'
  | 'mateo_compress_overflow6'
  | 'yasmin_urgent_rescue'
  | 'bjorn_chain_pour_counter'
  | 'celestine_prism_butler'
  | 'orion_orbital_kitchen_balance';

export interface GachaBoxRewardEntry {
  kind: GachaRewardKind;
  targetId: string;
  rarity: GachaRarity;
  weightPct: number;
}

export interface GachaBoxDef {
  id: string;
  boxArtId: string;
  name: string;
  subtitle: string;
  priceCoins: number;
  rarityTier: 'purple' | 'red' | 'gold' | 'diamond';
  accentColor: string;
  rewards: readonly GachaBoxRewardEntry[];
}

export interface CustomerReviewEntry {
  id: string;
  rating: 5 | 2;
  comment: string;
  missingCuisine?: string;
  createdAt: number;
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
