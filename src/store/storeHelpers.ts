import { createInitialFurniture } from '../constants/starterData';
import { createInitialStaffRoster, DEFAULT_OWNER_PROFILE } from '../data/staffCandidates';
import { soundEngine } from '../engine/audio';
import { simulateOfflineProgress } from '../engine/cookingEngine';
import { getActiveRealSeason } from '../engine/seasonEngine';
import type {
  AudioSettings,
  AutoCookFilterMode,
  ConsumableId,
  FloorHazard,
  GridSize,
  OwnerProfile,
  PlacedFurniture,
  PlayerStats,
  RecipeMastery,
  StaffMember,
  TutorialStep,
} from '../types/game';
import { migrateStaffRosterWithSalaries } from './financeAndPayroll';
import { migrateLegacyStovesToKitchen } from './kitchenMigration';
import {
  canPlaceFurnitureAt,
  computeLuxuryScore,
  rescueDoorwayBlockedFurniture,
  sanitizeFurnitureState,
} from './placementHelpers';
import { SAVE_SCHEMA_VERSION } from './saveExportImport';
import type { GameStoreState } from './useGameStore';

export { canPlaceFurnitureAt, computeLuxuryScore, sanitizeFurnitureState };

// ============================================================================
// LƯU TRỮ LOCALSTORAGE V4 (TƯƠNG THÍCH NGƯỢC V2.0.2 -> V2.1: LƯƠNG, NỢ, GACHA)
// ============================================================================

export const SAVE_KEY = 'nha_hang_vui_ve_hd_save_v4';
const LEGACY_DEMO_KEYS = [
  'nha_hang_vui_ve_hd_save_v3',
  'nha_hang_vui_ve_hd_save_v2',
  'nha_hang_vui_ve_hd_save_v1',
] as const;

export interface PersistedSavePayload {
  schemaVersion: number;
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
  ownedGachaRecipes?: string[];
  recipeMastery: Record<string, RecipeMastery>;
  owner: OwnerProfile;
  staff: StaffMember[];
  floorHazards: FloorHazard[];
  claimedAchievements: string[];
  stats: PlayerStats;
  audio: AudioSettings;
  rushBoostUntil: number;
  payrollElapsedSec?: number;
  unpaidSalaryDebt?: number;
  customersServedCount?: number;
  wellingtonPlatesCounter?: number;
  goldenFountainElapsedSec?: number;
  autoCookEnabled?: boolean;
  autoCookFilter?: AutoCookFilterMode;
  lastSavedAt: number;
}

export function createFreshGameState(nowMs: number = Date.now()): GameStoreState {
  const defaultAudio: AudioSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    orientationHintEnabled: true,
  };
  soundEngine.syncSettings(defaultAudio);
  soundEngine.setSeasonTheme(getActiveRealSeason(new Date(nowMs)));

  return {
    appScreen: 'title',
    isCreateModalOpen: false,
    isPlayerInitialized: false,
    tutorialStep: 1,
    restaurantName: 'Bếp Nhỏ Phố Cổ',
    level: 1,
    exp: 0,
    coins: 1_500,
    zingStars: 5,
    popularity: 20,
    gridSize: 8,
    floorId: 'floor_vn_terracotta',
    wallId: 'wall_vn_cream',
    furniture: createInitialFurniture(),
    inventory: {},
    consumables: { spice_speed: 0, rush_ticket: 0, energy_drink: 0, feast_meal: 0 },
    ownedSurfaces: ['floor_vn_terracotta', 'wall_vn_cream'],
    ownedGachaRecipes: [],
    recipeMastery: {},
    owner: DEFAULT_OWNER_PROFILE,
    staff: createInitialStaffRoster(),
    floorHazards: [],
    claimedAchievements: [],
    stats: {
      totalBatchesCooked: 0,
      totalPlatesSold: 0,
      totalCoinsEarned: 0,
      totalTablesCleaned: 0,
    },
    audio: defaultAudio,
    rushBoostUntil: 0,
    payrollElapsedSec: 0,
    unpaidSalaryDebt: 0,
    customersServedCount: 0,
    wellingtonPlatesCounter: 0,
    goldenFountainElapsedSec: 0,
    goldenHourUntil: 0,
    autoCookEnabled: false,
    autoCookFilter: 'random_all',
    previewSeasonId: null,
    lastSavedAt: nowMs,
    offlineReport: null,
    layoutVersion: 1,
    buildMode: false,
    selectedPlacedUid: null,
    selectedStoveUid: null,
    inspectedFurnitureUid: null,
    hoveredTile: null,
    draft: {
      mode: 'none',
      itemId: null,
      placedUid: null,
      rotation: 0,
      hoverGx: 3,
      hoverGy: 3,
      touchAnchored: false,
    },
    activeModal: 'none',
    toastMessage: null,
    floatingTexts: [],
  };
}

export function applyPersistedPayloadToState(
  parsed: Partial<PersistedSavePayload>,
  nowMs: number = Date.now(),
  runOfflineSim = true
): GameStoreState {
  const base = createFreshGameState(nowMs);
  if (!parsed || !Array.isArray(parsed.furniture) || typeof parsed.gridSize !== 'number') {
    return base;
  }

  const targetGrid = parsed.gridSize as GridSize;
  const kitchenMigrated = migrateLegacyStovesToKitchen(
    targetGrid,
    sanitizeFurnitureState(parsed.furniture),
    parsed.inventory ?? base.inventory
  );
  const rescuedDoor = rescueDoorwayBlockedFurniture(
    targetGrid,
    kitchenMigrated.furniture,
    kitchenMigrated.inventory
  );
  const rescuedFurniture = rescuedDoor.furniture;
  const rawStaff =
    Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : base.staff;
  const savedStaff = migrateStaffRosterWithSalaries(rawStaff);
  const savedAt = typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : nowMs;
  const savedPop = parsed.popularity ?? base.popularity;
  const savedLv = parsed.level ?? base.level;
  const savedExp = parsed.exp ?? base.exp;
  const savedCoins = parsed.coins ?? base.coins;

  // Offline Catch-up: TUYỆT ĐỐI KHÔNG trừ lương định kỳ khi tắt game
  const sim = runOfflineSim
    ? simulateOfflineProgress(
        rescuedFurniture, savedStaff, savedPop, savedLv, savedExp, savedCoins, savedAt, nowMs
      )
    : {
        furniture: rescuedFurniture,
        staff: savedStaff,
        level: savedLv,
        exp: savedExp,
        coins: savedCoins,
        report: null,
      };

  const mastery = parsed.recipeMastery ?? base.recipeMastery;
  const audio: AudioSettings = { ...base.audio, ...(parsed.audio ?? {}) };
  soundEngine.syncSettings(audio);
  soundEngine.setSeasonTheme(getActiveRealSeason(new Date(nowMs)));

  const rawCons = (parsed.consumables ?? {}) as Partial<Record<ConsumableId | 'anti_spoil', number>>;
  const migratedConsumables: Record<ConsumableId, number> = {
    spice_speed: rawCons.spice_speed ?? 0,
    rush_ticket: (rawCons.rush_ticket ?? 0) + (rawCons.anti_spoil ?? 0),
    energy_drink: rawCons.energy_drink ?? 0,
    feast_meal: rawCons.feast_meal ?? 0,
  };

  const rawStats = parsed.stats ?? base.stats;
  const offlineCoins = sim.report?.coinsEarned ?? 0;
  const offlinePlates = sim.report?.platesSold ?? 0;
  const validTutorial: TutorialStep =
    parsed.tutorialStep === 1 ||
    parsed.tutorialStep === 2 ||
    parsed.tutorialStep === 3 ||
    parsed.tutorialStep === 4 ||
    parsed.tutorialStep === 5 ||
    parsed.tutorialStep === 'done'
      ? parsed.tutorialStep
      : 'done';

  return {
    ...base,
    appScreen: 'title',
    isCreateModalOpen: false,
    isPlayerInitialized: true,
    tutorialStep: validTutorial,
    restaurantName: parsed.restaurantName ?? base.restaurantName,
    level: sim.level,
    exp: sim.exp,
    coins: sim.coins,
    zingStars: parsed.zingStars ?? base.zingStars,
    popularity: savedPop,
    gridSize: targetGrid,
    floorId: parsed.floorId ?? base.floorId,
    wallId: parsed.wallId ?? base.wallId,
    furniture: sim.furniture,
    inventory: rescuedDoor.inventory,
    consumables: migratedConsumables,
    ownedSurfaces: parsed.ownedSurfaces ?? base.ownedSurfaces,
    ownedGachaRecipes: Array.isArray(parsed.ownedGachaRecipes) ? parsed.ownedGachaRecipes : [],
    recipeMastery: mastery,
    owner: parsed.owner ?? base.owner,
    staff: sim.staff,
    floorHazards: Array.isArray(parsed.floorHazards) ? parsed.floorHazards : [],
    claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
    stats: {
      totalBatchesCooked: rawStats.totalBatchesCooked ?? 0,
      totalPlatesSold: (rawStats.totalPlatesSold ?? 0) + offlinePlates,
      totalCoinsEarned: (rawStats.totalCoinsEarned ?? 0) + offlineCoins,
      totalTablesCleaned: rawStats.totalTablesCleaned ?? 0,
    },
    audio,
    rushBoostUntil: typeof parsed.rushBoostUntil === 'number' ? parsed.rushBoostUntil : 0,
    payrollElapsedSec: typeof parsed.payrollElapsedSec === 'number' ? Math.max(0, parsed.payrollElapsedSec) : 0,
    unpaidSalaryDebt: typeof parsed.unpaidSalaryDebt === 'number' ? Math.max(0, parsed.unpaidSalaryDebt) : 0,
    customersServedCount: typeof parsed.customersServedCount === 'number' ? Math.max(0, parsed.customersServedCount) : 0,
    wellingtonPlatesCounter:
      typeof parsed.wellingtonPlatesCounter === 'number' ? Math.max(0, parsed.wellingtonPlatesCounter) : 0,
    goldenFountainElapsedSec:
      typeof parsed.goldenFountainElapsedSec === 'number' ? Math.max(0, parsed.goldenFountainElapsedSec) : 0,
    goldenHourUntil: 0,
    autoCookEnabled: Boolean(parsed.autoCookEnabled),
    autoCookFilter:
      parsed.autoCookFilter === 'high_profit' ||
      parsed.autoCookFilter === 'fast_only' ||
      parsed.autoCookFilter === 'slow_only'
        ? parsed.autoCookFilter
        : 'random_all',
    previewSeasonId: null,
    lastSavedAt: nowMs,
    offlineReport: sim.report,
    activeModal: 'none',
    layoutVersion: 1,
    toastMessage:
      kitchenMigrated.movedCount > 0 || kitchenMigrated.rescuedCount > 0
        ? `Đã tự động dời ${kitchenMigrated.movedCount} bếp vào phòng Nhà bếp mới${kitchenMigrated.rescuedCount > 0 ? ` và cất ${kitchenMigrated.rescuedCount} bếp dư vào Kho` : ''}!`
        : null,
  };
}

export function loadInitialGameState(): GameStoreState {
  try {
    for (const oldKey of LEGACY_DEMO_KEYS) {
      if (localStorage.getItem(oldKey) !== null) {
        localStorage.removeItem(oldKey);
      }
    }
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createFreshGameState();
    const parsed = JSON.parse(raw) as Partial<PersistedSavePayload>;
    if (parsed.schemaVersion !== SAVE_SCHEMA_VERSION || parsed.isPlayerInitialized !== true) {
      return createFreshGameState();
    }
    return applyPersistedPayloadToState(parsed, Date.now(), true);
  } catch {
    return createFreshGameState();
  }
}

export function extractPersistedPayload(state: GameStoreState): PersistedSavePayload {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    isPlayerInitialized: state.isPlayerInitialized,
    tutorialStep: state.tutorialStep,
    restaurantName: state.restaurantName,
    level: state.level,
    exp: state.exp,
    coins: state.coins,
    zingStars: state.zingStars,
    popularity: state.popularity,
    gridSize: state.gridSize,
    floorId: state.floorId,
    wallId: state.wallId,
    furniture: state.furniture,
    inventory: state.inventory,
    consumables: state.consumables,
    ownedSurfaces: state.ownedSurfaces,
    ownedGachaRecipes: state.ownedGachaRecipes,
    recipeMastery: state.recipeMastery,
    owner: state.owner,
    staff: state.staff,
    floorHazards: state.floorHazards,
    claimedAchievements: state.claimedAchievements,
    stats: state.stats,
    audio: state.audio,
    rushBoostUntil: state.rushBoostUntil,
    payrollElapsedSec: state.payrollElapsedSec,
    unpaidSalaryDebt: state.unpaidSalaryDebt,
    customersServedCount: state.customersServedCount,
    wellingtonPlatesCounter: state.wellingtonPlatesCounter,
    goldenFountainElapsedSec: state.goldenFountainElapsedSec,
    autoCookEnabled: state.autoCookEnabled,
    autoCookFilter: state.autoCookFilter,
    lastSavedAt: Date.now(),
  };
}

export function persistGameState(state: GameStoreState): void {
  if (!state.isPlayerInitialized) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(extractPersistedPayload(state)));
  } catch {
    // Bỏ qua nếu trình duyệt khóa localStorage
  }
}
