import type {
  ExclusiveDishPassiveId,
  ExclusiveItemPassiveId,
  GachaRarity,
  OrbitalAuraPresetId,
  SeasonId,
} from './v21';

// Hệ thống kiểu dữ liệu trung tâm cho Nhà Hàng Vui Vẻ HD (Strict TypeScript, 0 any)

export type Direction = 0 | 1 | 2 | 3; // 0: Đông-Nam, 1: Tây-Nam, 2: Tây-Bắc, 3: Đông-Bắc

export type GridSize =
  | 8
  | 10
  | 12
  | 14
  | 16
  | 18
  | 20
  | 22
  | 24
  | 26
  | 28
  | 30
  | 32
  | 34
  | 36
  | 38
  | 40
  | 42
  | 44
  | 46;

export interface GridPos {
  gx: number;
  gy: number;
}

export interface ScreenPos {
  sx: number;
  sy: number;
}

export type ThemeId =
  | 'vietnam'
  | 'sakura'
  | 'royal_china'
  | 'classic_euro'
  | 'tropical_sea'
  | 'festive';

export type FurnitureCategory =
  | 'stove'
  | 'counter'
  | 'table'
  | 'chair'
  | 'decor'
  | 'wc'
  | 'floor'
  | 'wall';

export type FurnitureVisualVariant =
  | 'clay_stove'
  | 'iron_stove'
  | 'royal_stove'
  | 'bamboo_counter'
  | 'wood_counter'
  | 'glass_counter'
  | 'square_table'
  | 'round_table'
  | 'banquet_table'
  | 'wood_chair'
  | 'cushion_chair'
  | 'bamboo_stool'
  | 'bonsai_pot'
  | 'lantern_stand'
  | 'lucky_cat'
  | 'menu_board'
  | 'blossom_tree'
  | 'wc_booth'
  | 'floor_tile'
  | 'wall_paper'
  | 'gacha_arch_lantern'
  | 'gacha_table_mosaic'
  | 'gacha_trellis_bougainvillea'
  | 'gacha_table_parasol'
  | 'gacha_koi_rockery'
  | 'gacha_stove_dragon'
  | 'gacha_counter_coral'
  | 'gacha_table_crystal'
  | 'gacha_fountain_lion'
  | 'gacha_table_imperial'
  | 'gacha_stove_paris_clock'
  | 'gacha_counter_paris_glass'
  | 'gacha_lantern_kyoto_moon'
  | 'gacha_table_kyoto_omakase'
  | 'ach_counter_platinum_crystal'
  | 'ach_stove_eternal_flame'
  | 'ach_decor_michelin_trophy'
  | 'ach_table_triumph_marble'
  | 'gacha_decor_bangkok_cart'
  | 'gacha_stove_bangkok_wok'
  | 'gacha_stove_seoul_hanok'
  | 'gacha_decor_seoul_neon'
  | 'gacha_counter_santorini'
  | 'gacha_table_santorini_dome'
  | 'gacha_stove_phoenix_kiln'
  | 'gacha_decor_phoenix_screen'
  | 'gacha_counter_venice_murano'
  | 'gacha_decor_venice_chandelier'
  | 'shop_chair_t2_mahogany'
  | 'shop_decor_t2_porcelain'
  | 'shop_chair_t3_alabaster'
  | 'shop_decor_t3_marble_urn'
  | 'shop_table_t3_salon'
  | 'shop_counter_t3_marble'
  | 'shop_decor_t3_screen'
  | 'shop_stove_t3_brass'
  | 'shop_chair_t4_grand'
  | 'shop_decor_t4_column'
  | 'shop_table_t4_opera'
  | 'shop_counter_t4_buffet'
  | 'shop_decor_t4_harp'
  | 'shop_stove_t4_grand'
  | 'shop_chair_t5_diamond'
  | 'shop_decor_t5_ice_sculpture'
  | 'shop_table_t5_palace'
  | 'shop_counter_t5_crystal'
  | 'shop_decor_t5_fountain'
  | 'shop_stove_t5_platinum'
  | 'gacha_counter_mekong_sampan'
  | 'gacha_table_mekong_hut'
  | 'gacha_decor_fiesta_pinata'
  | 'gacha_stove_fiesta_comal'
  | 'gacha_counter_morocco_marrakech'
  | 'gacha_table_morocco_lantern'
  | 'gacha_stove_nordic_fjord'
  | 'gacha_decor_nordic_lighthouse'
  | 'gacha_counter_diamond_prism'
  | 'gacha_table_diamond_ice'
  | 'gacha_stove_celestial_eclipse'
  | 'gacha_decor_celestial_orb'
  | 'gacha_booth'
  | 'plat_fame_star_pedestal'
  | 'plat_fame_sakura_arch'
  | 'plat_fame_jade_fountain'
  | 'plat_fame_imperial_table'
  | 'plat_fame_crystal_vitrine'
  | 'plat_fame_phoenix_hearth'
  | 'seasonal_decor';

export interface FurnitureCatalogItem {
  id: string;
  name: string;
  category: FurnitureCategory;
  theme: ThemeId;
  priceCoins: number;
  priceStars?: number;
  unlockLevel: number;
  luxury: number;
  width: number;
  depth: number;
  cookSpeedBonus?: number;
  counterCapacity?: number;
  maxSeats?: number;
  seasonId?: SeasonId;
  gachaRarity?: GachaRarity;
  isAchievementExclusive?: boolean;
  unsellable?: boolean;
  linkedAuraPresetId?: OrbitalAuraPresetId;
  passiveId?: ExclusiveItemPassiveId;
  passiveTitle?: string;
  passiveDescription?: string;
  visualVariant: FurnitureVisualVariant;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  description: string;
}

export interface StoveSlotState {
  recipeId: string | null;
  startedAt: number | null;
  finishAt: number | null;
  servingsReady: number;
  status: 'idle' | 'cooking' | 'ready' | 'leftover';
  goldenStamped?: boolean;
  prepDiscountReady?: boolean;
  queuedRecipeId?: string | null;
  phoenixBatchCounter?: number;
  leftoverSince?: number | null;
  comalStreakCount?: number;
  comalLastIdleAt?: number | null;
  cookedInSlowMode?: boolean;
  celestialStarSeal?: boolean;
}

export interface OrderedDishItem {
  recipeId: string;
  unitPrice: number;
  starLevel: number;
  goldenStamped?: boolean;
  lastPlateBonusCoins?: number;
  sourceCounterUid?: string;
  fromMuranoCounter?: boolean;
  fromRoyalCounter?: boolean;
  tagineSlowBonus?: number;
}

export interface CounterSlotState {
  recipeId: string | null;
  servingsRemaining: number;
  maxServings: number;
  starLevel: number;
  unitPrice: number;
  goldenStamped?: boolean;
  risottoMarks?: number;
  royalBuffUntil?: number;
  diamondSoldCounter?: number;
  marrakechChargeReadyAt?: number;
  tagineSlowBonus?: number;
}

export type FurnitureNudge = 'center' | 'left' | 'right' | 'wall';

export interface PlacedFurniture {
  uid: string;
  itemId: string;
  gx: number;
  gy: number;
  rotation: Direction;
  nudge?: FurnitureNudge;
  stoveState?: StoveSlotState;
  counterState?: CounterSlotState;
  dirtyPlates?: number;
  activeDishes?: OrderedDishItem[];
  maiExpBoostNext?: boolean;
  minhChauFastEatNext?: boolean;
  lastBillCoins?: number;
  pinataPoints?: number;
  diamondPaidCounter?: number;
}

// 8 nền ẩm thực chuẩn Sổ Thực Đơn 200 món
export type CuisineId =
  | 'vietnamese'
  | 'chinese'
  | 'japanese'
  | 'korean'
  | 'western'
  | 'seafood_bbq'
  | 'desserts'
  | 'drinks_legendary';

export type DishVessel =
  | 'ceramic_bowl'
  | 'porcelain_plate'
  | 'clay_pot'
  | 'cast_skillet'
  | 'hotpot_twin'
  | 'wooden_tray'
  | 'tall_glass'
  | 'cake_stand'
  | 'bamboo_steamer'
  | 'golden_banquet';

export type DishMainStyle =
  | 'noodle_soup'
  | 'rice_platter'
  | 'grilled_meat'
  | 'dimsum_dumpling'
  | 'sushi_sashimi'
  | 'skewers_bbq'
  | 'curry_stew'
  | 'whole_poultry'
  | 'burger_pizza'
  | 'seafood_crab'
  | 'layered_cake'
  | 'ice_dessert'
  | 'boba_tea'
  | 'cocktail_drink'
  | 'imperial_feast';

export type DishGarnish =
  | 'scallions'
  | 'chili_slices'
  | 'fried_egg'
  | 'herbs_lime'
  | 'sesame'
  | 'gold_leaf'
  | 'cream_swirl'
  | 'mint_berry'
  | 'lemon_straw'
  | 'peanuts';

export interface DishVisualMeta {
  vessel: DishVessel;
  baseColor: string;
  secondaryColor: string;
  sauceColor?: string;
  mainStyle: DishMainStyle;
  garnishes: DishGarnish[];
  steamLevel: 0 | 1 | 2 | 3;
  isLegendaryGlow?: boolean;
}

export interface RecipeDef {
  id: string;
  name: string;
  cuisine: CuisineId;
  unlockLevel: number;
  cookTimeSec: number;
  ingredientCost: number;
  basePricePerPlate: number;
  baseServings: number;
  expReward: number;
  prerequisiteRecipeId?: string;
  prerequisiteStar?: 2 | 3;
  isLegendary?: boolean;
  seasonId?: SeasonId;
  gachaRarity?: GachaRarity;
  isAchievementExclusive?: boolean;
  exclusivePassive?: ExclusiveDishPassiveId;
  exclusivePassiveDesc?: string;
  description: string;
  visual: DishVisualMeta;
}

export interface RecipeMastery {
  cooksCompleted: number;
  starLevel: 1 | 2 | 3 | 4 | 5;
  hasCrown: boolean;
}

export type ConsumableId = 'spice_speed' | 'rush_ticket' | 'energy_drink' | 'feast_meal';

export interface ConsumableItem {
  id: ConsumableId;
  name: string;
  priceCoins?: number;
  priceStars?: number;
  description: string;
  effectLabel: string;
  accentColor: string;
}

export * from './entities';
export * from './social';
export * from './v21';
