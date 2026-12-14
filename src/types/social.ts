import type {
  ChibiAppearance,
  ConsumableId,
  OrderedDishItem,
} from './game';

// ============================================================================
// KIỂU DỮ LIỆU V2.0.2: MÀN HÌNH CHÀO, TUTORIAL, TIỆC VIP, 60 THÀNH TỰU & INSPECT
// ============================================================================

export type AppScreen = 'title' | 'playing';

export type TutorialStep = 1 | 2 | 3 | 4 | 5 | 'done';

export type FloorHazardKind = 'trash' | 'roach';

export interface FloorHazard {
  id: string;
  kind: FloorHazardKind;
  gx: number;
  gy: number;
  seed: number;
}

export interface TableDiningSnapshot {
  status: 'waiting_food' | 'eating' | 'dirty' | 'empty';
  customerName: string | null;
  dishes: OrderedDishItem[];
  totalCoins: number;
  totalExp: number;
  remainingSec: number;
  totalSec: number;
  progressRatio: number;
}

export type VipOrderTier = 'casual' | 'premium' | 'royal';

export interface VipOrderRequirement {
  recipeId: string;
  platesRequired: number;
  platesDelivered: number;
}

export interface VipOrder {
  id: string;
  tier: VipOrderTier;
  clientName: string;
  title: string;
  appearance: ChibiAppearance;
  requirements: VipOrderRequirement[];
  rewardCoins: number;
  rewardExp: number;
  rewardStars: number;
  rewardConsumable: ConsumableId;
  completed: boolean;
}

export type AchievementCategory =
  | 'chef'
  | 'encyclopedia'
  | 'tycoon'
  | 'manager'
  | 'interior'
  | 'vip';

export type AchievementMetric =
  | 'total_batches_cooked'
  | 'total_plates_sold'
  | 'unlocked_recipes'
  | 'five_star_recipes'
  | 'total_coins_earned'
  | 'grid_size'
  | 'luxury_score'
  | 'hired_staff'
  | 'popularity'
  | 'player_level'
  | 'placed_decor_count'
  | 'stove_counter_count'
  | 'tables_cleaned'
  | 'vip_completed';

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  metric: AchievementMetric;
  target: number;
  rewardCoins: number;
  rewardExp: number;
  rewardStars: number;
}

export interface PlayerStats {
  totalBatchesCooked: number;
  totalPlatesSold: number;
  totalCoinsEarned: number;
  totalTablesCleaned: number;
  vipCompleted: number;
}

export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  orientationHintEnabled: boolean;
}
