import { useSyncExternalStore } from 'react';
import { AUTO_SAVE_INTERVAL_MS, getExpRequiredForLevel } from '../constants/balance';
import { soundEngine } from '../engine/audio';
import { getEffectiveVisualSeason, getSeasonDef } from '../engine/seasonEngine';
import type {
  AppScreen, AudioSettings, AutoCookFilterMode, BuildDraft, ChibiAppearance, ConsumableId,
  FloatingText, FloorHazard, GridPos, GridSize,
  OfflineReport, OwnerProfile, PlacedFurniture,
  PlayerStats, RecipeMastery, SeasonId, StaffMember, TutorialStep,
} from '../types/game';
import { createBuildAndSimActions } from './buildAndSimActions';
import { createCookingAndStaffActions } from './cookingAndStaffActions';
import { createGachaActions } from './gachaActions';
import { exportSavePayloadToJson, validateAndParseImportedSave } from './saveExportImport';
import {
  applyPersistedPayloadToState, canPlaceFurnitureAt, computeLuxuryScore,
  createFreshGameState, extractPersistedPayload, loadInitialGameState,
  persistGameState, SAVE_KEY,
} from './storeHelpers';
import { createVipAndAchievementActions } from './vipAndAchievementActions';

export { canPlaceFurnitureAt, computeLuxuryScore };

// ============================================================================
// STORE TRUNG TÂM V2.0.2 (SOLO EDITION, TỐI GIẢN UX SẮP XẾP QUÁN & INSPECT BÀN/QUẦY)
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
  recipeMastery: Record<string, RecipeMastery>;
  owner: OwnerProfile;
  staff: StaffMember[];
  floorHazards: FloorHazard[];
  claimedAchievements: string[];
  stats: PlayerStats;
  audio: AudioSettings;
  rushBoostUntil: number;
  payrollElapsedSec: number;
  unpaidSalaryDebt: number;
  customersServedCount: number;
  wellingtonPlatesCounter: number;
  goldenFountainElapsedSec: number;
  goldenHourUntil: number;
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
}

let state: GameStoreState = loadInitialGameState();
const listeners = new Set<() => void>();
let toastTimeoutId: number | null = null;

function notifyAll(): void {
  for (const listener of listeners) listener();
}

function setState(
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave = false
): void {
  state = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
  if (!skipSave) persistGameState(state);
  notifyAll();
}

function showToast(msg: string): void {
  if (toastTimeoutId !== null) window.clearTimeout(toastTimeoutId);
  setState({ toastMessage: msg }, true);
  toastTimeoutId = window.setTimeout(() => {
    setState({ toastMessage: null }, true);
  }, 3200);
}

const cookingStaffActions = createCookingAndStaffActions(() => state, setState, showToast);
const vipAchActions = createVipAndAchievementActions(() => state, setState, showToast);
const gachaActions = createGachaActions(() => state, setState, showToast);
const buildSimActions = createBuildAndSimActions(
  () => state,
  setState,
  showToast,
  cookingStaffActions.pushFloatingText,
  (next) => {
    state = next;
    notifyAll();
  }
);

export const gameActions = {
  ...cookingStaffActions,
  ...vipAchActions,
  ...gachaActions,
  ...buildSimActions,
  showToast,

  setAutoCookEnabled(enabled: boolean): void {
    setState({ autoCookEnabled: enabled });
    showToast(enabled ? 'Đã BẬT Tự động nấu cho phòng Nhà bếp!' : 'Đã TẮT Tự động nấu!');
  },

  setAutoCookFilter(filter: AutoCookFilterMode): void {
    setState({ autoCookFilter: filter });
  },

  setPreviewSeason(seasonId: SeasonId | null): void {
    const visualSeason = getEffectiveVisualSeason(seasonId);
    soundEngine.setSeasonTheme(visualSeason);
    setState({ previewSeasonId: seasonId, activeModal: seasonId ? 'none' : state.activeModal }, true);
    if (seasonId) {
      const def = getSeasonDef(seasonId);
      showToast(`Đang xem trước mùa ${def?.name ?? ''} (Chỉ xem không khí, không mở món/shop trái mùa)`);
    } else {
      showToast('Đã thoát chế độ Xem trước — trở về mùa hiện tại!');
    }
  },

  openCreateRestaurantModal(): void {
    soundEngine.unlock();
    setState({ isCreateModalOpen: true }, true);
  },
  closeCreateRestaurantModal(): void {
    setState({ isCreateModalOpen: false }, true);
  },
  startNewRestaurant(restInput: string, ownerInput: string, appearance: ChibiAppearance): void {
    const restName = restInput.trim() || 'Bếp Nhỏ Phố Cổ';
    const ownerName = ownerInput.trim() || 'Chủ Quán Trẻ';
    const fresh = createFreshGameState(Date.now());
    const prevAudio = state.audio;
    soundEngine.unlock();
    soundEngine.syncSettings(prevAudio);
    state = {
      ...fresh,
      audio: prevAudio,
      appScreen: 'playing',
      isCreateModalOpen: false,
      isPlayerInitialized: true,
      tutorialStep: 1,
      restaurantName: restName,
      owner: { name: ownerName, appearance },
    };
    persistGameState(state);
    notifyAll();
    soundEngine.playSfx('fanfare');
    showToast(`Khai trương "${restName}" hồng phát! Bắt đầu từ Cấp 1 nhé!`);
  },
  continueSavedRestaurant(): void {
    if (!state.isPlayerInitialized) return setState({ isCreateModalOpen: true }, true);
    soundEngine.unlock();
    setState({ appScreen: 'playing', isCreateModalOpen: false, activeModal: state.offlineReport ? 'offline_summary' : 'none' }, true);
  },
  returnToTitleScreen(): void {
    persistGameState(state);
    setState({ appScreen: 'title', activeModal: 'none', buildMode: false, inspectedFurnitureUid: null, selectedStoveUid: null }, true);
  },

  skipTutorial(): void {
    if (state.tutorialStep === 'done') return;
    setState({
      tutorialStep: 'done',
      buildMode: false,
      draft: { ...state.draft, mode: 'none', itemId: null, placedUid: null, touchAnchored: false },
    });
    showToast('Đã bỏ qua hướng dẫn tân thủ. Chúc bạn kinh doanh phát tài!');
  },

  completeTutorialAndClaimGift(): void {
    if (state.tutorialStep === 'done') return;
    soundEngine.playSfx('fanfare');
    setState({
      tutorialStep: 'done',
      coins: state.coins + 500,
      zingStars: state.zingStars + 3,
      consumables: {
        ...state.consumables,
        spice_speed: (state.consumables.spice_speed ?? 0) + 1,
      },
    });
    showToast('Nhận Quà Khai Trương: +500 Xu, +3 Zing Sao & +1 Gia vị tăng tốc!');
  },

  setHoveredTile(tile: GridPos | null): void {
    const cur = state.hoveredTile;
    if (cur?.gx === tile?.gx && cur?.gy === tile?.gy) return;
    // Chỉ Canvas rAF đọc hoveredTile -> không gọi notifyAll() để tránh re-render toàn bộ React UI khi di chuột
    state = { ...state, hoveredTile: tile };
  },

  setInspectedFurniture(uid: string | null): void {
    setState(
      {
        inspectedFurnitureUid: uid,
        selectedStoveUid: uid ? null : state.selectedStoveUid,
      },
      true
    );
  },

  setActiveModal(modal: ActiveModalId): void {
    setState({
      activeModal: modal,
      inspectedFurnitureUid: modal === 'none' ? state.inspectedFurnitureUid : null,
      selectedStoveUid: modal === 'none' ? state.selectedStoveUid : null,
      offlineReport: modal === 'none' ? null : state.offlineReport,
    });
  },

  updateAudioSettings(partial: Partial<AudioSettings>): void {
    const nextAudio = { ...state.audio, ...partial };
    soundEngine.syncSettings(nextAudio);
    setState({ audio: nextAudio });
  },

  toggleQuickMute(): void {
    soundEngine.unlock();
    const anyOn = state.audio.bgmEnabled || state.audio.sfxEnabled;
    const nextAudio: AudioSettings = {
      ...state.audio,
      bgmEnabled: !anyOn,
      sfxEnabled: !anyOn,
    };
    soundEngine.syncSettings(nextAudio);
    setState({ audio: nextAudio });
    showToast(!anyOn ? 'Đã bật Âm thanh nhà hàng!' : 'Đã tắt tiếng nhanh!');
  },

  exportSaveToJson(): void {
    exportSavePayloadToJson(extractPersistedPayload(state));
    showToast('Đã tải xuống file Save (.json) an toàn!');
  },

  importSaveFromJsonText(rawText: string): boolean {
    const res = validateAndParseImportedSave(rawText);
    if (!res.ok) {
      showToast(res.error);
      return false;
    }
    soundEngine.unlock();
    const restored = applyPersistedPayloadToState(res.data, Date.now(), false);
    state = {
      ...restored,
      isPlayerInitialized: true,
      appScreen: 'playing',
      isCreateModalOpen: false,
      activeModal: 'none',
    };
    persistGameState(state);
    notifyAll();
    soundEngine.playSfx('fanfare');
    showToast(`Đã khôi phục thành công quán "${state.restaurantName}" (Lv.${state.level})!`);
    return true;
  },

  resetRestaurantToNew(): void {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    const prevAudio = state.audio;
    state = {
      ...createFreshGameState(Date.now()),
      audio: prevAudio,
      appScreen: 'title',
      isCreateModalOpen: true,
    };
    notifyAll();
    showToast('Hãy đặt tên cho quán mới tinh từ Cấp 1!');
  },
};

if (typeof window !== 'undefined') {
  window.setInterval(() => {
    if (state.appScreen === 'playing' && state.isPlayerInitialized) {
      gameActions.tickRealtimeOneSecond();
    }
  }, 1000);

  window.setInterval(() => {
    if (state.appScreen === 'playing' && state.isPlayerInitialized) {
      persistGameState(state);
    }
  }, AUTO_SAVE_INTERVAL_MS);
}

export function getGameState(): GameStoreState {
  return state;
}

export function useGameStore<T>(selector: (s: GameStoreState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state)
  );
}

export function getNextLevelExp(level: number): number {
  return Math.max(100, getExpRequiredForLevel(level + 1));
}
