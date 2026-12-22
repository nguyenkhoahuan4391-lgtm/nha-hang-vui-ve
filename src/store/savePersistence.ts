import type { ArchitectBlueprint, ArchitectLayout } from '../types/architect';
import type {
  AudioSettings,
  AutoCookFilterMode,
  ConsumableId,
  CustomerReviewEntry,
  DishAwakeningBranch,
  FloorHazard,
  GridSize,
  HardAchievementTrackers,
  OrbitalAuraPresetId,
  OwnerProfile,
  PlacedFurniture,
  PlayerStats,
  RecipeMastery,
  StaffMember,
  TutorialStep,
} from '../types/game';
import { SAVE_SCHEMA_VERSION } from './saveExportImport';
import type { GameStoreState } from './storeTypes';

// ============================================================================
// PAYLOAD LƯU TRỮ LOCALSTORAGE & EXPORT .JSON (TƯƠNG THÍCH NGƯỢC MỌI SAVE CŨ)
// ============================================================================

export const SAVE_KEY = 'nha_hang_vui_ve_hd_save_v4';
export const LEGACY_DEMO_KEYS = [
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
  ownedAchievementRecipes?: string[];
  awakenedDishes?: Record<string, DishAwakeningBranch>;
  recipeMastery: Record<string, RecipeMastery>;
  owner: OwnerProfile;
  staff: StaffMember[];
  floorHazards: FloorHazard[];
  claimedAchievements: string[];
  unlockedAuraPresets?: OrbitalAuraPresetId[];
  ownerAuraPreset?: OrbitalAuraPresetId | null;
  staffAuraPresets?: Record<string, OrbitalAuraPresetId | null>;
  recentReviews?: CustomerReviewEntry[];
  hardTrackers?: Partial<HardAchievementTrackers>;
  stats: PlayerStats;
  audio: AudioSettings;
  rushBoostUntil: number;
  payrollElapsedSec?: number;
  unpaidSalaryDebt?: number;
  customersServedCount?: number;
  wellingtonPlatesCounter?: number;
  goldenFountainElapsedSec?: number;
  celestialCycleSec?: number;
  autoCookEnabled?: boolean;
  autoCookFilter?: AutoCookFilterMode;
  architectLayout?: ArchitectLayout;
  savedBlueprints?: ArchitectBlueprint[];
  lastSavedAt: number;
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
    ownedAchievementRecipes: state.ownedAchievementRecipes,
    awakenedDishes: state.awakenedDishes,
    recipeMastery: state.recipeMastery,
    owner: state.owner,
    staff: state.staff,
    floorHazards: state.floorHazards,
    claimedAchievements: state.claimedAchievements,
    unlockedAuraPresets: state.unlockedAuraPresets,
    ownerAuraPreset: state.ownerAuraPreset,
    staffAuraPresets: state.staffAuraPresets,
    recentReviews: state.recentReviews.slice(0, 20),
    hardTrackers: state.hardTrackers,
    stats: state.stats,
    audio: state.audio,
    rushBoostUntil: state.rushBoostUntil,
    payrollElapsedSec: state.payrollElapsedSec,
    unpaidSalaryDebt: state.unpaidSalaryDebt,
    customersServedCount: state.customersServedCount,
    wellingtonPlatesCounter: state.wellingtonPlatesCounter,
    goldenFountainElapsedSec: state.goldenFountainElapsedSec,
    celestialCycleSec: state.celestialCycleSec,
    autoCookEnabled: state.autoCookEnabled,
    autoCookFilter: state.autoCookFilter,
    architectLayout: state.architectLayout,
    savedBlueprints: state.savedBlueprints,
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

export function sanitizeAwakenedDishes(
  raw: unknown
): Record<string, DishAwakeningBranch> {
  const out: Record<string, DishAwakeningBranch> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v === 'speed' || v === 'yield' || v === 'luxury') {
      out[k] = v;
    }
  }
  return out;
}

const VALID_AURA_PRESETS: ReadonlySet<string> = new Set<OrbitalAuraPresetId>([
  'platinum_stars',
  'sakura_moon',
  'jade_celestial',
  'imperial_gold',
  'ice_crystal_wings',
  'phoenix_ember',
]);

export function isValidOrbitalAuraId(v: unknown): v is OrbitalAuraPresetId {
  return typeof v === 'string' && VALID_AURA_PRESETS.has(v);
}

export function sanitizeAuraPresetList(raw: unknown): OrbitalAuraPresetId[] {
  if (!Array.isArray(raw)) return [];
  const out: OrbitalAuraPresetId[] = [];
  for (const item of raw) {
    if (isValidOrbitalAuraId(item) && !out.includes(item)) out.push(item);
  }
  return out;
}

export function sanitizeStaffAuraMap(
  raw: unknown,
  allowed: ReadonlySet<OrbitalAuraPresetId>
): Record<string, OrbitalAuraPresetId | null> {
  const out: Record<string, OrbitalAuraPresetId | null> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (isValidOrbitalAuraId(v) && allowed.has(v)) out[k] = v;
  }
  return out;
}

export function sanitizeRecentReviews(raw: unknown): CustomerReviewEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: CustomerReviewEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<CustomerReviewEntry>;
    if (
      typeof obj.id === 'string' &&
      (obj.rating === 5 || obj.rating === 2) &&
      typeof obj.comment === 'string' &&
      typeof obj.createdAt === 'number'
    ) {
      out.push({
        id: obj.id,
        rating: obj.rating,
        comment: obj.comment,
        missingCuisine: typeof obj.missingCuisine === 'string' ? obj.missingCuisine : undefined,
        createdAt: obj.createdAt,
      });
    }
    if (out.length >= 20) break;
  }
  return out;
}
