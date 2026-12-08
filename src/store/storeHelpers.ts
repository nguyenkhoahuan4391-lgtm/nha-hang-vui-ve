import { CATALOG_MAP, createInitialFurniture } from '../constants/starterData';
import { ensureDailyNeighborStates, getTodayDayKey } from '../data/neighbors';
import { createInitialStaffRoster, DEFAULT_OWNER_PROFILE } from '../data/staffCandidates';
import { generateDailyVipOrders } from '../data/vipOrders';
import { soundEngine } from '../engine/audio';
import { simulateOfflineProgress } from '../engine/cookingEngine';
import { getRotatedSpan } from '../engine/isoMath';
import type {
  AudioSettings,
  ConsumableId,
  Direction,
  FloorHazard,
  FurnitureCatalogItem,
  GridSize,
  JournalEntry,
  NeighborDailyState,
  OwnerProfile,
  PlacedFurniture,
  PlayerStats,
  RecipeMastery,
  StaffMember,
  TutorialStep,
  VipOrder,
} from '../types/game';
import { SAVE_SCHEMA_VERSION } from './saveExportImport';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// LƯU TRỮ LOCALSTORAGE V4 (KHỞI ĐẦU LEVEL 1 TỪ CON SỐ 0 + MIGRATION DEMO CŨ)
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
  recipeMastery: Record<string, RecipeMastery>;
  owner: OwnerProfile;
  staff: StaffMember[];
  floorHazards: FloorHazard[];
  neighborStates: Record<string, NeighborDailyState>;
  journal: JournalEntry[];
  vipDayKey: string;
  vipRefreshCount: number;
  vipOrders: VipOrder[];
  claimedAchievements: string[];
  stats: PlayerStats;
  audio: AudioSettings;
  lastSavedAt: number;
}

export function createFreshGameState(nowMs: number = Date.now()): GameStoreState {
  const today = getTodayDayKey(nowMs);
  const defaultAudio: AudioSettings = {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.42,
    sfxVolume: 0.65,
    orientationHintEnabled: true,
  };
  soundEngine.syncSettings(defaultAudio);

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
    consumables: { spice_speed: 0, anti_spoil: 0, energy_drink: 0, feast_meal: 0 },
    ownedSurfaces: ['floor_vn_terracotta', 'wall_vn_cream'],
    recipeMastery: {},
    owner: DEFAULT_OWNER_PROFILE,
    staff: createInitialStaffRoster(),
    visitingNeighborId: null,
    floorHazards: [],
    neighborStates: ensureDailyNeighborStates(undefined, nowMs),
    journal: [
      {
        id: 'welcome_lv1_log',
        timestamp: nowMs,
        actorName: 'Bếp Trưởng Tèo',
        type: 'gift',
        message: 'Chúc mừng bạn mở quán mới từ Level 1! Hãy nấu mẻ Trứng Chiên đầu tiên để đón khách nhé!',
        unread: false,
      },
    ],
    vipDayKey: today,
    vipRefreshCount: 0,
    vipOrders: generateDailyVipOrders(today, 1, {}, 0),
    claimedAchievements: [],
    stats: {
      totalBatchesCooked: 0,
      totalPlatesSold: 0,
      totalCoinsEarned: 0,
      neighborHelps: 0,
      neighborTastes: 0,
      neighborPranks: 0,
      vipCompleted: 0,
    },
    audio: defaultAudio,
    lastSavedAt: nowMs,
    offlineReport: null,
    layoutVersion: 1,
    buildMode: false,
    selectedPlacedUid: null,
    selectedStoveUid: null,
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

  const savedStaff =
    Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : base.staff;
  const savedAt = typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : nowMs;
  const savedPop = parsed.popularity ?? base.popularity;
  const savedLv = parsed.level ?? base.level;
  const savedExp = parsed.exp ?? base.exp;
  const savedCoins = parsed.coins ?? base.coins;

  const sim = runOfflineSim
    ? simulateOfflineProgress(
        parsed.furniture, savedStaff, savedPop, savedLv, savedExp, savedCoins, savedAt, nowMs
      )
    : {
        furniture: parsed.furniture,
        staff: savedStaff,
        level: savedLv,
        exp: savedExp,
        coins: savedCoins,
        report: null,
      };

  const today = getTodayDayKey(nowMs);
  const mastery = parsed.recipeMastery ?? base.recipeMastery;
  const isSameVipDay =
    parsed.vipDayKey === today && Array.isArray(parsed.vipOrders) && parsed.vipOrders.length > 0;
  const audio: AudioSettings = { ...base.audio, ...(parsed.audio ?? {}) };
  soundEngine.syncSettings(audio);

  const prevStats = { ...base.stats, ...(parsed.stats ?? {}) };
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
    gridSize: parsed.gridSize as GridSize,
    floorId: parsed.floorId ?? base.floorId,
    wallId: parsed.wallId ?? base.wallId,
    furniture: sim.furniture,
    inventory: parsed.inventory ?? base.inventory,
    consumables: { ...base.consumables, ...(parsed.consumables ?? {}) },
    ownedSurfaces: parsed.ownedSurfaces ?? base.ownedSurfaces,
    recipeMastery: mastery,
    owner: parsed.owner ?? base.owner,
    staff: sim.staff,
    floorHazards: Array.isArray(parsed.floorHazards) ? parsed.floorHazards : [],
    neighborStates: ensureDailyNeighborStates(parsed.neighborStates, nowMs),
    journal: Array.isArray(parsed.journal) && parsed.journal.length > 0 ? parsed.journal : base.journal,
    vipDayKey: today,
    vipRefreshCount: isSameVipDay ? (parsed.vipRefreshCount ?? 0) : 0,
    vipOrders: isSameVipDay ? parsed.vipOrders! : generateDailyVipOrders(today, sim.level, mastery, 0),
    claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
    stats: {
      ...prevStats,
      totalCoinsEarned: prevStats.totalCoinsEarned + offlineCoins,
      totalPlatesSold: prevStats.totalPlatesSold + offlinePlates,
    },
    audio,
    lastSavedAt: nowMs,
    offlineReport: sim.report,
    activeModal: 'none',
    layoutVersion: 1,
  };
}

export function loadInitialGameState(): GameStoreState {
  try {
    // Dọn sạch các save demo Lv.8 cũ (v1/v2/v3) để đưa người chơi về Màn hình Chào sạch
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
    recipeMastery: state.recipeMastery,
    owner: state.owner,
    staff: state.staff,
    floorHazards: state.floorHazards,
    neighborStates: state.neighborStates,
    journal: state.journal,
    vipDayKey: state.vipDayKey,
    vipRefreshCount: state.vipRefreshCount,
    vipOrders: state.vipOrders,
    claimedAchievements: state.claimedAchievements,
    stats: state.stats,
    audio: state.audio,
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

export function computeLuxuryScore(s: GameStoreState): number {
  let score = 0;
  for (const placed of s.furniture) score += CATALOG_MAP.get(placed.itemId)?.luxury ?? 0;
  score += CATALOG_MAP.get(s.floorId)?.luxury ?? 0;
  score += CATALOG_MAP.get(s.wallId)?.luxury ?? 0;
  return score;
}

export function canPlaceFurnitureAt(
  gridSize: GridSize,
  furniture: readonly PlacedFurniture[],
  catalog: FurnitureCatalogItem,
  gx: number,
  gy: number,
  rotation: Direction,
  ignoreUid: string | null = null
): boolean {
  const { spanX, spanY } = getRotatedSpan(catalog.width, catalog.depth, rotation);
  if (gx < 0 || gy < 0 || gx + spanX > gridSize || gy + spanY > gridSize) return false;
  for (const other of furniture) {
    if (other.uid === ignoreUid) continue;
    const otherMeta = CATALOG_MAP.get(other.itemId);
    if (!otherMeta) continue;
    const otherSpan = getRotatedSpan(otherMeta.width, otherMeta.depth, other.rotation);
    if (
      gx < other.gx + otherSpan.spanX &&
      gx + spanX > other.gx &&
      gy < other.gy + otherSpan.spanY &&
      gy + spanY > other.gy
    ) {
      return false;
    }
  }
  return true;
}
