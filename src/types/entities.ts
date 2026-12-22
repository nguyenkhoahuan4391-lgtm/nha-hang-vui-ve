import type { CuisineId, Direction, GridPos, GridSize, OrderedDishItem } from './game';
import type { ExclusiveStaffSkillId, GachaRarity } from './v21';

// ============================================================================
// KIỂU DỮ LIỆU NHÂN SỰ, ĐẶC VỤ CANVAS, GIAO DIỆN NỔI & MỞ RỘNG MẶT BẰNG
// ============================================================================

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
  isReserve?: boolean;
  unlockLevel: number;
  hireCostCoins: number;
  salaryPerCycle: number;
  speedMultiplier?: number;
  staminaDrainFactor?: number;
  workEfficiency?: number;
  gachaRarity?: GachaRarity;
  isAchievementExclusive?: boolean;
  exclusiveSkillId?: ExclusiveStaffSkillId;
  exclusiveSkillName?: string;
  exclusiveSkillDesc?: string;
  hired: boolean;
  appearance: ChibiAppearance;
  bio: string;
}

export type AgentEmoteKind =
  | 'heart_yummy'
  | 'wait_clock'
  | 'tip_sparkle'
  | 'sad_cloud'
  | 'skill_flash'
  | 'music_note'
  | 'sweat_tired';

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
  emoteKind?: AgentEmoteKind | null;
  emoteUntil?: number;
  lastEmoteAt?: number;
  seatedChairUid?: string;
  diningTableUid?: string;
  orderedDishes?: OrderedDishItem[];
  carryingDishes?: OrderedDishItem[];
  carryingBatch2?: {
    customerId: string;
    chairUid: string;
    dishes: OrderedDishItem[];
  };
  carryingTableBatch?: {
    customerId: string;
    chairUid: string;
    dishes: OrderedDishItem[];
  }[];
  cravingCuisineId?: CuisineId | null;
  cravingWaitRemainingSec?: number;
  cravingWaitTotalSec?: number;
  reluctantFallback?: boolean;
  serenadeFreezeUntil?: number;
  urgentSprintBonus?: boolean;
  midMealOrdered?: boolean;
  nonPickyRegular?: boolean;
  preferredTableUid?: string;
  chainCleanUsed?: boolean;
  prismBlinkReadyAt?: number;
  exclusiveSpeedBoostUntil?: number;
  waitingSeatedSec?: number;
  platingStoveUid?: string;
  platingSecondStoveUid?: string;
  platingCounterUid?: string;
  platingPhase?: 'to_stove' | 'to_stove_2' | 'to_counter' | 'to_counter_2' | 'to_direct_table';
  directTableDeliveredCount?: number;
  isNobleCustomer?: boolean;
  isAchievementExclusive?: boolean;
  hadTipApplied?: boolean;
  tableTipBonusPct?: number;
  satisfactionPct?: number;
  exclusiveSkillId?: ExclusiveStaffSkillId;
  gachaRarity?: GachaRarity;
  targetCustomerAgentId?: string;
  targetFurnitureUid?: string;
  appearance: ChibiAppearance;
  animPhase: number;
  stamina: number;
  carryingColor?: string;
  /** Độ cao nội suy mượt khi leo cầu thang giữa nền 0 và nền giật cấp +1 (0..16px) */
  zOffset?: number;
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
  requiredStars: number;
  requiredLuxury: number;
  maxStaff: number;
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
