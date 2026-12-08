import { useSyncExternalStore } from 'react';
import { AUTO_SAVE_INTERVAL_MS, getExpRequiredForLevel } from '../constants/balance';
import { soundEngine } from '../engine/audio';
import type {
  AudioSettings,
  BuildDraft,
  ConsumableId,
  FloatingText,
  FloorHazard,
  GridSize,
  JournalEntry,
  NeighborDailyState,
  OfflineReport,
  OwnerProfile,
  PlacedFurniture,
  PlayerStats,
  RecipeMastery,
  StaffMember,
  VipOrder,
} from '../types/game';
import { createBuildAndSimActions } from './buildAndSimActions';
import { createCookingAndStaffActions } from './cookingAndStaffActions';
import { createNeighborActions } from './neighborActions';
import {
  exportSavePayloadToJson,
  validateAndParseImportedSave,
} from './saveExportImport';
import {
  applyPersistedPayloadToState,
  canPlaceFurnitureAt,
  computeLuxuryScore,
  createFreshGameState,
  extractPersistedPayload,
  loadInitialGameState,
  persistGameState,
  SAVE_KEY,
} from './storeHelpers';
import { createVipAndAchievementActions } from './vipAndAchievementActions';

export { canPlaceFurnitureAt, computeLuxuryScore };

// ============================================================================
// STORE TRUNG TÂM HOÀN CHỈNH (GĐ1 + GĐ2 + GĐ3: 200 MÓN, SHOP 130, 10 BẠN AI, VIP, 60 THÀNH TỰU)
// ============================================================================

export type ActiveModalId =
  | 'none'
  | 'cookbook'
  | 'shop'
  | 'inventory'
  | 'staff'
  | 'expansion'
  | 'vip'
  | 'achievements'
  | 'journal'
  | 'settings'
  | 'offline_summary';

export interface GameStoreState {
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
  visitingNeighborId: string | null;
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
  offlineReport: OfflineReport | null;
  layoutVersion: number;
  buildMode: boolean;
  selectedPlacedUid: string | null;
  selectedStoveUid: string | null;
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
  }, 3000);
}

const cookingStaffActions = createCookingAndStaffActions(() => state, setState, showToast);
const neighborActions = createNeighborActions(
  () => state,
  setState,
  showToast,
  cookingStaffActions.pushFloatingText
);
const vipAchActions = createVipAndAchievementActions(() => state, setState, showToast);
const buildSimActions = createBuildAndSimActions(
  () => state,
  setState,
  showToast,
  cookingStaffActions.pushFloatingText,
  (next) => {
    state = next;
    notifyAll();
  },
  () => neighborActions.simulateNeighborVisitToPlayer()
);

export const gameActions = {
  ...cookingStaffActions,
  ...neighborActions,
  ...vipAchActions,
  ...buildSimActions,
  showToast,

  setActiveModal(modal: ActiveModalId): void {
    if (modal === 'journal') {
      neighborActions.markAllJournalRead();
    }
    setState({
      activeModal: modal,
      offlineReport: modal === 'none' ? null : state.offlineReport,
    });
  },

  updateAudioSettings(partial: Partial<AudioSettings>): void {
    const nextAudio = { ...state.audio, ...partial };
    soundEngine.syncSettings(nextAudio);
    setState({ audio: nextAudio });
  },

  toggleQuickMute(): void {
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
    const restored = applyPersistedPayloadToState(res.data, Date.now(), false);
    state = { ...restored, activeModal: 'none' };
    persistGameState(state);
    notifyAll();
    soundEngine.playSfx('fanfare');
    showToast(`Đã khôi phục thành công quán "${state.restaurantName}" (Lv.${state.level})!`);
    return true;
  },

  resetRestaurantToNew(): void {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem('nha_hang_vui_ve_hd_save_v2');
      localStorage.removeItem('nha_hang_vui_ve_hd_save_v1');
    } catch {
      // ignore
    }
    state = createFreshGameState(Date.now());
    persistGameState(state);
    notifyAll();
    showToast('Đã khởi tạo lại nhà hàng mới tinh từ Cấp 8!');
  },
};

if (typeof window !== 'undefined') {
  window.setInterval(() => {
    gameActions.tickRealtimeOneSecond();
  }, 1000);

  window.setInterval(() => {
    persistGameState(state);
  }, AUTO_SAVE_INTERVAL_MS);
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
