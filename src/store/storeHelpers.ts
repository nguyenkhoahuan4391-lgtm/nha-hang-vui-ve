import { createInitialFurniture } from '../constants/starterData';
import { collectUnlockedAurasFromClaimed } from '../data/fameChallenges';
import { createDefaultHardTrackers } from '../data/hardAchievements';
import { createInitialStaffRoster, DEFAULT_OWNER_PROFILE } from '../data/staffCandidates';
import {
  computeTileBudgetForGridSize,
  createArchitectLayoutFromLegacySquare,
} from '../engine/architect/architectGrid';
import { soundEngine } from '../engine/audio';
import { simulateOfflineProgress } from '../engine/cookingEngine';
import { detectRecommendedGraphicsQuality, isWebgl2Available } from '../engine/graphics/qualityPreset';
import { setV3AtlasQualityTier } from '../engine/graphics/v3AtlasLoader';
import { getActiveRealSeason } from '../engine/seasonEngine';
import type {
  AudioSettings,
  ConsumableId,
  GraphicsQualityPreset,
  GridSize,
  OrbitalAuraQuality,
  TutorialStep,
} from '../types/game';
import { createDefaultArchitectStudioUiState } from './architectDecorActions';
import { enforceActiveStaffCap, migrateStaffRosterWithSalaries } from './financeAndPayroll';
import { migrateLegacyStovesToKitchen } from './kitchenMigration';
import {
  canPlaceFurnitureAt,
  computeLuxuryScore,
  rescueDoorwayBlockedFurniture,
  sanitizeFurnitureState,
} from './placementHelpers';
import { SAVE_SCHEMA_VERSION } from './saveExportImport';
import {
  extractPersistedPayload,
  isValidOrbitalAuraId,
  LEGACY_DEMO_KEYS,
  persistGameState,
  type PersistedSavePayload,
  sanitizeAuraPresetList,
  sanitizeAwakenedDishes,
  sanitizeRecentReviews,
  sanitizeStaffAuraMap,
  SAVE_KEY,
} from './savePersistence';
import type { GameStoreState } from './storeTypes';

export {
  canPlaceFurnitureAt,
  computeLuxuryScore,
  extractPersistedPayload,
  persistGameState,
  sanitizeFurnitureState,
  SAVE_KEY,
  type PersistedSavePayload,
};

// ============================================================================
// KHỞI TẠO & KHÔI PHỤC STATE V4 (TƯƠNG THÍCH NGƯỢC MỌI SAVE CŨ LÊN V2.2.2)
// ============================================================================

export function createFreshGameState(nowMs: number = Date.now()): GameStoreState {
  const recommendedGfx = detectRecommendedGraphicsQuality();
  const defaultAudio: AudioSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    orientationHintEnabled: true,
    orbitalAuraQuality: recommendedGfx === 'medium' ? 'compact' : 'high',
    graphicsQuality: recommendedGfx,
  };
  setV3AtlasQualityTier(recommendedGfx);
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
    ownedAchievementRecipes: [],
    awakenedDishes: {},
    recipeMastery: {},
    owner: DEFAULT_OWNER_PROFILE,
    staff: createInitialStaffRoster(),
    floorHazards: [],
    claimedAchievements: [],
    unlockedAuraPresets: [],
    ownerAuraPreset: null,
    staffAuraPresets: {},
    recentReviews: [],
    hardTrackers: createDefaultHardTrackers(),
    stats: { totalBatchesCooked: 0, totalPlatesSold: 0, totalCoinsEarned: 0, totalTablesCleaned: 0 },
    audio: defaultAudio,
    rushBoostUntil: 0, payrollElapsedSec: 0, unpaidSalaryDebt: 0, customersServedCount: 0,
    wellingtonPlatesCounter: 0, goldenFountainElapsedSec: 0, goldenHourUntil: 0,
    seoulSpotlightElapsedSec: 0, seoulSpotlightCounterUid: null, seoulSpotlightUntil: 0,
    celestialCycleSec: 0, autoCookEnabled: false, autoCookFilter: 'random_all',
    previewSeasonId: null, lastSavedAt: nowMs, offlineReport: null, layoutVersion: 1,
    buildMode: false, selectedPlacedUid: null, selectedStoveUid: null, inspectedFurnitureUid: null, hoveredTile: null,
    draft: { mode: 'none', itemId: null, placedUid: null, rotation: 0, hoverGx: 3, hoverGy: 3, touchAnchored: false },
    activeModal: 'none', toastMessage: null, floatingTexts: [],
    ...createDefaultArchitectStudioUiState(),
    architectLayout: createArchitectLayoutFromLegacySquare(8, 'floor_vn_terracotta', 'wall_vn_cream'),
    savedBlueprints: [],
    architectMode: false, architectDraft: null, architectUndoStack: [], architectRedoStack: [],
    architectShowFurnitureGhost: false, architectTool: 'paint_indoor',
    architectFloorId: 'floor_vn_terracotta', architectWallId: 'wall_vn_cream',
    architectEdgeSide: 'N', architectStairDir: 0, architectStairStyle: 'wood',
    architectRiserStyle: 'stone', architectValidation: null,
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
    const rawStaff = Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : base.staff;
    const savedStaff = enforceActiveStaffCap(migrateStaffRosterWithSalaries(rawStaff), targetGrid).staff;
    const savedAt = typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : nowMs;
    const savedPop = parsed.popularity ?? base.popularity;
    const savedLv = parsed.level ?? base.level;
    const savedExp = parsed.exp ?? base.exp;
    const savedCoins = parsed.coins ?? base.coins;
    const sim = runOfflineSim
      ? simulateOfflineProgress(rescuedFurniture, savedStaff, savedPop, savedLv, savedExp, savedCoins, savedAt, nowMs)
      : { furniture: rescuedFurniture, staff: savedStaff, level: savedLv, exp: savedExp, coins: savedCoins, report: null };

  const mastery = parsed.recipeMastery ?? base.recipeMastery;
  const rawQuality = parsed.audio?.orbitalAuraQuality;
  const validQuality: OrbitalAuraQuality =
    rawQuality === 'high' || rawQuality === 'compact' || rawQuality === 'off' ? rawQuality : 'high';
  const rawGfx = parsed.audio?.graphicsQuality;
  const validGfx: GraphicsQualityPreset =
    rawGfx === 'ultra'
      ? isWebgl2Available() ? 'ultra' : 'high'
      : rawGfx === 'medium' || rawGfx === 'high'
        ? rawGfx
        : detectRecommendedGraphicsQuality();
  const audio: AudioSettings = {
    ...base.audio,
    ...(parsed.audio ?? {}),
    orbitalAuraQuality: validQuality,
    graphicsQuality: validGfx,
  };
  setV3AtlasQualityTier(validGfx);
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
    parsed.tutorialStep === 1 || parsed.tutorialStep === 2 || parsed.tutorialStep === 3 ||
    parsed.tutorialStep === 4 || parsed.tutorialStep === 5 || parsed.tutorialStep === 'done'
      ? parsed.tutorialStep : 'done';
  const defTrackers = createDefaultHardTrackers();
  const savedTrackers = parsed.hardTrackers ?? {};
  const claimedList = Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [];
  const unlockedAuras = collectUnlockedAurasFromClaimed(claimedList, sanitizeAuraPresetList(parsed.unlockedAuraPresets));
  const unlockedAuraSet = new Set(unlockedAuras);
  const safeOwnerAura = isValidOrbitalAuraId(parsed.ownerAuraPreset) && unlockedAuraSet.has(parsed.ownerAuraPreset) ? parsed.ownerAuraPreset : null;
  const safeStaffAuras = sanitizeStaffAuraMap(parsed.staffAuraPresets, unlockedAuraSet);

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
    ownedAchievementRecipes: Array.isArray(parsed.ownedAchievementRecipes)
      ? parsed.ownedAchievementRecipes
      : [],
    awakenedDishes: sanitizeAwakenedDishes(parsed.awakenedDishes),
    recipeMastery: mastery,
    owner: parsed.owner ?? base.owner,
    staff: sim.staff,
    floorHazards: Array.isArray(parsed.floorHazards) ? parsed.floorHazards : [],
    claimedAchievements: claimedList,
    unlockedAuraPresets: unlockedAuras,
    ownerAuraPreset: safeOwnerAura,
    staffAuraPresets: safeStaffAuras,
    recentReviews: sanitizeRecentReviews(parsed.recentReviews),
    hardTrackers: {
      ...defTrackers,
      ...savedTrackers,
      sessionTippedCustomers: 0,
    },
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
    seoulSpotlightElapsedSec: 0,
    seoulSpotlightCounterUid: null,
    seoulSpotlightUntil: 0,
    celestialCycleSec: typeof parsed.celestialCycleSec === 'number' ? Math.max(0, Math.floor(parsed.celestialCycleSec)) : 0,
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
    architectLayout:
      parsed.architectLayout && parsed.architectLayout.tiles && Object.keys(parsed.architectLayout.tiles).length > 0
        ? {
            ...parsed.architectLayout,
            tileBudget: Math.max(parsed.architectLayout.tileBudget ?? 0, computeTileBudgetForGridSize(targetGrid)),
            paletteId: parsed.architectLayout.paletteId ?? 'warm_cream',
            rugs: Array.isArray(parsed.architectLayout.rugs) ? parsed.architectLayout.rugs : [],
            wallDecors: Array.isArray(parsed.architectLayout.wallDecors) ? parsed.architectLayout.wallDecors : [],
          }
        : createArchitectLayoutFromLegacySquare(targetGrid, parsed.floorId ?? base.floorId, parsed.wallId ?? base.wallId),
    savedBlueprints: Array.isArray(parsed.savedBlueprints)
      ? parsed.savedBlueprints.slice(0, 5).map((bp) => ({
          ...bp,
          layout: {
            ...bp.layout,
            paletteId: bp.layout.paletteId ?? 'warm_cream',
            rugs: Array.isArray(bp.layout.rugs) ? bp.layout.rugs : [],
            wallDecors: Array.isArray(bp.layout.wallDecors) ? bp.layout.wallDecors : [],
          },
        }))
      : [],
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
    if (
      typeof parsed.schemaVersion !== 'number' ||
      parsed.schemaVersion < 4 ||
      parsed.schemaVersion > SAVE_SCHEMA_VERSION ||
      parsed.isPlayerInitialized !== true
    ) {
      return createFreshGameState();
    }
    const migrated = applyPersistedPayloadToState(parsed, Date.now(), true);
    if (parsed.schemaVersion < SAVE_SCHEMA_VERSION) {
      persistGameState(migrated);
    }
    return migrated;
  } catch {
    return createFreshGameState();
  }
}
