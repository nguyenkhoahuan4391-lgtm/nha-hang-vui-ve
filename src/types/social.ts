import type {
  ChibiAppearance,
  ConsumableId,
  GridSize,
  PlacedFurniture,
  ThemeId,
} from './game';

// ============================================================================
// KIỂU DỮ LIỆU GIAI ĐOẠN 3 & V2.0: MÀN HÌNH CHÀO, TUTORIAL, HÀNG XÓM AI, VIP & AUDIO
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

export interface NeighborRestaurant {
  id: string;
  name: string;
  ownerName: string;
  level: number;
  gridSize: GridSize;
  theme: ThemeId;
  floorId: string;
  wallId: string;
  ownerAppearance: ChibiAppearance;
  furniture: PlacedFurniture[];
  defaultHazards: FloorHazard[];
  motto: string;
}

export interface NeighborDailyState {
  dayKey: string;
  friendlyPoints: number;
  sweptCount: number;
  stompedCount: number;
  tastedCount: number;
  prankedCount: number;
  activeHazards: FloorHazard[];
}

export type JournalEventType = 'gift' | 'help' | 'prank' | 'player_action' | 'vip';

export interface JournalEntry {
  id: string;
  timestamp: number;
  actorName: string;
  type: JournalEventType;
  message: string;
  unread: boolean;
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
  | 'neighbor'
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
  | 'neighbor_helps'
  | 'neighbor_tastes'
  | 'neighbor_pranks'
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
  neighborHelps: number;
  neighborTastes: number;
  neighborPranks: number;
  vipCompleted: number;
}

export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  orientationHintEnabled: boolean;
}
