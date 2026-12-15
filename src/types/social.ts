import type { OrderedDishItem } from './game';

// ============================================================================
// KIỂU DỮ LIỆU V2.1.5: MÀN HÌNH CHÀO, TUTORIAL, 60 THÀNH TỰU & INSPECT ĐỒ SÀN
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

export type AchievementCategory =
  | 'chef'
  | 'encyclopedia'
  | 'tycoon'
  | 'manager'
  | 'interior'
  | 'prestige';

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
  | 'dining_tables_count';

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
}

export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  orientationHintEnabled: boolean;
}
