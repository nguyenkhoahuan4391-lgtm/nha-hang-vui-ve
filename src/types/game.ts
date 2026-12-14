// Hệ thống kiểu dữ liệu trung tâm cho Nhà Hàng Vui Vẻ HD (Strict TypeScript, 0 any)

export type Direction = 0 | 1 | 2 | 3; // 0: Đông-Nam, 1: Tây-Nam, 2: Tây-Bắc, 3: Đông-Bắc

export type GridSize = 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 | 26;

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
  | 'wall_paper';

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
  status: 'idle' | 'cooking' | 'ready';
}

export interface OrderedDishItem {
  recipeId: string;
  unitPrice: number;
  starLevel: number;
}

export interface CounterSlotState {
  recipeId: string | null;
  servingsRemaining: number;
  maxServings: number;
  starLevel: number;
  unitPrice: number;
}

export interface PlacedFurniture {
  uid: string;
  itemId: string;
  gx: number;
  gy: number;
  rotation: Direction;
  stoveState?: StoveSlotState;
  counterState?: CounterSlotState;
  dirtyPlates?: number;
  activeDishes?: OrderedDishItem[];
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

export type StaffRole = 'chef' | 'waiter' | 'janitor';

export type AgentKind =
  | 'owner'
  | 'chef'
  | 'waiter'
  | 'janitor'
  | 'customer'
  | 'pedestrian';

export type AgentMoodBubble =
  | 'blocked'
  | 'heart'
  | 'angry'
  | 'sleep'
  | 'cooking'
  | 'serving'
  | 'cleaning'
  | null;

export interface ChibiAppearance {
  skinColor: string;
  hairStyle: 'short' | 'bun' | 'bob' | 'spiky' | 'ponytail';
  hairColor: string;
  outfitColor: string;
  accentColor: string;
}

export interface OwnerProfile {
  name: string;
  appearance: ChibiAppearance;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  stamina: number; // 0..100
  isResting: boolean;
  unlockLevel: number;
  hireCostCoins: number;
  hired: boolean;
  appearance: ChibiAppearance;
  bio: string;
}

export interface SceneAgent {
  id: string;
  staffId?: string;
  name: string;
  kind: AgentKind;
  gx: number;
  gy: number;
  targetGx: number;
  targetGy: number;
  facing: Direction;
  path: GridPos[];
  pathIndex: number;
  speed: number;
  state: 'idle' | 'walking' | 'working' | 'sitting' | 'eating' | 'leaving';
  waitTimer: number;
  eatDurationSec?: number;
  bubble: AgentMoodBubble;
  bubbleTimer: number;
  seatedChairUid?: string;
  diningTableUid?: string;
  orderedDishes?: OrderedDishItem[];
  carryingDishes?: OrderedDishItem[];
  targetCustomerAgentId?: string;
  targetFurnitureUid?: string;
  appearance: ChibiAppearance;
  animPhase: number;
  stamina: number;
  carryingColor?: string;
}

export interface FloatingText {
  id: string;
  gx: number;
  gy: number;
  text: string;
  color: string;
  bornAt: number;
}

export interface OfflineReport {
  awaySeconds: number;
  dishesFinished: number;
  platesSold: number;
  coinsEarned: number;
  expEarned: number;
}

export interface ExpansionTier {
  tier: number;
  size: GridSize;
  name: string;
  requiredLevel: number;
  priceCoins: number;
  requiredLuxury: number;
}

export interface BuildDraft {
  mode: 'none' | 'place_catalog' | 'place_inventory' | 'move_placed';
  itemId: string | null;
  placedUid: string | null;
  rotation: Direction;
  hoverGx: number;
  hoverGy: number;
  touchAnchored: boolean;
}

export * from './social';
