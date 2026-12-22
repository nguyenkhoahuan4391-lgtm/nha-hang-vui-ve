import type {
  ArchitectBlueprint,
  ArchitectDecorFilter,
  ArchitectEdgeSide,
  ArchitectLayout,
  ArchitectRiserStyle,
  ArchitectStairStyle,
  ArchitectStudioTab,
  ArchitectToolId,
  ArchitectValidationResult,
  RugStyleId,
  WallDecorKind,
} from '../types/architect';
import type {
  AppScreen,
  AudioSettings,
  AutoCookFilterMode,
  BuildDraft,
  ConsumableId,
  CustomerReviewEntry,
  Direction,
  DishAwakeningBranch,
  FloatingText,
  FloorHazard,
  GridPos,
  GridSize,
  HardAchievementTrackers,
  OfflineReport,
  OrbitalAuraPresetId,
  OwnerProfile,
  PlacedFurniture,
  PlayerStats,
  RecipeMastery,
  SeasonId,
  StaffMember,
  TutorialStep,
} from '../types/game';

// ============================================================================
// ĐỊNH NGHĨA STATE TRUNG TÂM V2.2.2 (THÀNH TỰU KHÓ, TINH LUYỆN, 11 HÒM, SEOUL)
// ============================================================================

export type ActiveModalId =
  | 'none'
  | 'cookbook'
  | 'shop'
  | 'inventory'
  | 'staff'
  | 'expansion'
  | 'achievements'
  | 'settings'
  | 'offline_summary'
  | 'season_catalog'
  | 'gacha';

export interface GameStoreState {
  appScreen: AppScreen;
  isCreateModalOpen: boolean;
  isPlayerInitialized: boolean;
  tutorialStep: TutorialStep;
  restaurantName: string;
  level: number;
  exp: number;
  coins: number;
  zingStars: number;
  popularity: number;
  gridSize: GridSize;
  floorId: string;
  wallId: string;
  furniture: PlacedFurniture[];
  inventory: Record<string, number>;
  consumables: Record<ConsumableId, number>;
  ownedSurfaces: string[];
  ownedGachaRecipes: string[];
  ownedAchievementRecipes: string[];
  awakenedDishes: Record<string, DishAwakeningBranch>;
  recipeMastery: Record<string, RecipeMastery>;
  owner: OwnerProfile;
  staff: StaffMember[];
  floorHazards: FloorHazard[];
  claimedAchievements: string[];
  unlockedAuraPresets: OrbitalAuraPresetId[];
  ownerAuraPreset: OrbitalAuraPresetId | null;
  staffAuraPresets: Record<string, OrbitalAuraPresetId | null>;
  recentReviews: CustomerReviewEntry[];
  hardTrackers: HardAchievementTrackers;
  stats: PlayerStats;
  audio: AudioSettings;
  rushBoostUntil: number;
  payrollElapsedSec: number;
  unpaidSalaryDebt: number;
  customersServedCount: number;
  wellingtonPlatesCounter: number;
  mekongSnakeheadCounter?: number;
  belugaCookedInSession?: boolean;
  goldenFountainElapsedSec: number;
  goldenHourUntil: number;
  seoulSpotlightElapsedSec: number;
  seoulSpotlightCounterUid: string | null;
  seoulSpotlightUntil: number;
  celestialCycleSec?: number;
  orionRescueCooldownUntil?: number;
  autoCookEnabled: boolean;
  autoCookFilter: AutoCookFilterMode;
  previewSeasonId: SeasonId | null;
  lastSavedAt: number;
  offlineReport: OfflineReport | null;
  layoutVersion: number;
  buildMode: boolean;
  selectedPlacedUid: string | null;
  selectedStoveUid: string | null;
  inspectedFurnitureUid: string | null;
  hoveredTile: GridPos | null;
  draft: BuildDraft;
  activeModal: ActiveModalId;
  toastMessage: string | null;
  floatingTexts: FloatingText[];
  // Chế độ Studio Kiến trúc & Nội thất v3.1.5 (2 Tab, vát góc 45°, bảng màu, thảm & treo tường)
  architectLayout: ArchitectLayout;
  savedBlueprints: ArchitectBlueprint[];
  architectMode: boolean;
  architectTab: ArchitectStudioTab;
  architectDecorFilter: ArchitectDecorFilter;
  architectDraft: ArchitectLayout | null;
  architectFurnitureDraft: PlacedFurniture[] | null;
  architectInventoryDraft: Record<string, number> | null;
  architectSelectedFurnUid: string | null;
  architectPlacingItemId: string | null;
  architectMovingFurnUid: string | null;
  architectDecorRotation: Direction;
  architectSelectedRugStyle: RugStyleId | null;
  architectSelectedWallDecor: WallDecorKind | null;
  architectEraseLayerMode: 'none' | 'rug' | 'wall_decor';
  architectUndoStack: ArchitectLayout[];
  architectRedoStack: ArchitectLayout[];
  architectShowFurnitureGhost: boolean;
  architectTool: ArchitectToolId;
  architectFloorId: string;
  architectWallId: string;
  architectEdgeSide: ArchitectEdgeSide;
  architectStairDir: Direction;
  architectStairStyle: ArchitectStairStyle;
  architectRiserStyle: ArchitectRiserStyle;
  architectValidation: ArchitectValidationResult | null;
}
