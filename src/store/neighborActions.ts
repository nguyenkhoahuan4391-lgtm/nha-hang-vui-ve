import {
  AI_NEIGHBORS,
  DAILY_HELP_LIMIT_PER_KIND,
  DAILY_PRANK_LIMIT,
  DAILY_TASTE_LIMIT,
  ensureDailyNeighborStates,
  NEIGHBOR_MAP,
} from '../data/neighbors';
import { RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp } from '../engine/cookingEngine';
import type { FloorHazard, FloorHazardKind, JournalEntry } from '../types/game';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS THĂM 10 HÀNG XÓM AI, QUÉT RÁC, ĐẬP GIÁN, ĂN CHỰC, TRÊU BẠN & NHẬT KÝ
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function prependJournalEntry(
  current: readonly JournalEntry[],
  actorName: string,
  type: JournalEntry['type'],
  message: string,
  unread = true
): JournalEntry[] {
  const entry: JournalEntry = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    actorName,
    type,
    message,
    unread,
  };
  return [entry, ...current].slice(0, 45);
}

export function createNeighborActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void
) {
  return {
    visitNeighbor(neighborId: string | null): void {
      const s = getState();
      const synced = ensureDailyNeighborStates(s.neighborStates);
      setState({
        visitingNeighborId: neighborId,
        neighborStates: synced,
        buildMode: false,
        selectedPlacedUid: null,
        selectedStoveUid: null,
        activeModal: 'none',
        draft: { ...s.draft, mode: 'none', itemId: null, placedUid: null, touchAnchored: false },
      });
      if (neighborId) {
        const nb = NEIGHBOR_MAP.get(neighborId);
        if (nb) showToast(`Đang ghé thăm ${nb.name} (Lv.${nb.level})!`);
      } else {
        showToast('Đã quay về nhà hàng của bạn!');
      }
    },

    interactNeighborHazard(kind: FloorHazardKind, explicitHazardId?: string): void {
      const s = getState();
      if (!s.visitingNeighborId) return;
      const nb = NEIGHBOR_MAP.get(s.visitingNeighborId);
      if (!nb) return;

      const states = ensureDailyNeighborStates(s.neighborStates);
      const nbSt = states[nb.id];
      const usedCount = kind === 'trash' ? nbSt.sweptCount : nbSt.stompedCount;
      if (usedCount >= DAILY_HELP_LIMIT_PER_KIND) {
        return showToast(
          `Hôm nay bạn đã ${kind === 'trash' ? 'quét rác' : 'đập gián'} tối đa tại ${nb.name}!`
        );
      }

      const target = explicitHazardId
        ? nbSt.activeHazards.find((h) => h.id === explicitHazardId && h.kind === kind)
        : nbSt.activeHazards.find((h) => h.kind === kind);

      if (!target) {
        return showToast(`Sàn quán ${nb.name} không còn ${kind === 'trash' ? 'rác' : 'gián'} nào!`);
      }

      const rewardCoins = kind === 'trash' ? 28 : 35;
      const rewardExp = kind === 'trash' ? 14 : 18;
      const friendlyAdd = kind === 'trash' ? 4 : 5;
      const lvRes = applyExpAndLevelUp(s.level, s.exp, rewardExp);

      soundEngine.playSfx(kind === 'trash' ? 'sweep_trash' : 'stomp_roach');
      setState({
        coins: s.coins + rewardCoins,
        level: lvRes.level,
        exp: lvRes.exp,
        stats: {
          ...s.stats,
          totalCoinsEarned: s.stats.totalCoinsEarned + rewardCoins,
          neighborHelps: s.stats.neighborHelps + 1,
        },
        neighborStates: {
          ...states,
          [nb.id]: {
            ...nbSt,
            friendlyPoints: nbSt.friendlyPoints + friendlyAdd,
            sweptCount: kind === 'trash' ? nbSt.sweptCount + 1 : nbSt.sweptCount,
            stompedCount: kind === 'roach' ? nbSt.stompedCount + 1 : nbSt.stompedCount,
            activeHazards: nbSt.activeHazards.filter((h) => h.id !== target.id),
          },
        },
        journal: prependJournalEntry(
          s.journal,
          nb.ownerName,
          'player_action',
          `Bạn đã ${kind === 'trash' ? 'quét rác' : 'đập gián'} giúp ${nb.name} (+${rewardCoins} Xu, +${friendlyAdd}❤️).`,
          false
        ),
      });
      pushFloatingText(target.gx, target.gy, `+${rewardCoins} Xu +${friendlyAdd}❤️`, '#16A34A');
    },

    tasteNeighborDish(): void {
      const s = getState();
      if (!s.visitingNeighborId) return;
      const nb = NEIGHBOR_MAP.get(s.visitingNeighborId);
      if (!nb) return;

      const states = ensureDailyNeighborStates(s.neighborStates);
      const nbSt = states[nb.id];
      if (nbSt.tastedCount >= DAILY_TASTE_LIMIT) {
        return showToast(`Hôm nay bạn đã ăn chực tại ${nb.name} rồi, mai ghé tiếp nhé!`);
      }

      const stocked = nb.furniture.find((f) => f.counterState?.recipeId);
      const dishName = stocked?.counterState?.recipeId
        ? (RECIPE_MAP.get(stocked.counterState.recipeId)?.name ?? 'món tủ')
        : 'món đặc sản';

      const rewardCoins = 42;
      const rewardExp = 24;
      const lvRes = applyExpAndLevelUp(s.level, s.exp, rewardExp);
      soundEngine.playSfx('eat_taste');

      setState({
        coins: s.coins + rewardCoins,
        level: lvRes.level,
        exp: lvRes.exp,
        stats: {
          ...s.stats,
          totalCoinsEarned: s.stats.totalCoinsEarned + rewardCoins,
          neighborTastes: s.stats.neighborTastes + 1,
        },
        neighborStates: {
          ...states,
          [nb.id]: {
            ...nbSt,
            friendlyPoints: nbSt.friendlyPoints + 3,
            tastedCount: nbSt.tastedCount + 1,
          },
        },
        journal: prependJournalEntry(
          s.journal,
          nb.ownerName,
          'player_action',
          `Bạn ghé ${nb.name} ăn chực món ${dishName} thơm lừng (+${rewardCoins} Xu, +${rewardExp} EXP)!`,
          false
        ),
      });
      pushFloatingText(4, 1, `Ăn chực +${rewardCoins} Xu!`, '#EA580C');
      showToast(`Ngon tuyệt! Đã nếm thử ${dishName} tại ${nb.name} (+${rewardCoins} Xu)!`);
    },

    prankNeighbor(kind: FloorHazardKind): void {
      const s = getState();
      if (!s.visitingNeighborId) return;
      const nb = NEIGHBOR_MAP.get(s.visitingNeighborId);
      if (!nb) return;

      const states = ensureDailyNeighborStates(s.neighborStates);
      const nbSt = states[nb.id];
      if (nbSt.prankedCount >= DAILY_PRANK_LIMIT) {
        return showToast(`Hôm nay đã trêu ${nb.ownerName} đủ ${DAILY_PRANK_LIMIT} lần rồi!`);
      }

      const gx = Math.min(nb.gridSize - 2, 1 + Math.floor(Math.random() * 3));
      const gy = 2;
      const newHz: FloorHazard = {
        id: `prank_${Date.now()}`,
        kind,
        gx,
        gy,
        seed: Math.random() * 5,
      };
      soundEngine.playSfx(kind === 'trash' ? 'place_item' : 'stomp_roach');
      const lvRes = applyExpAndLevelUp(s.level, s.exp, 8);

      setState({
        coins: s.coins + 15,
        level: lvRes.level,
        exp: lvRes.exp,
        stats: {
          ...s.stats,
          totalCoinsEarned: s.stats.totalCoinsEarned + 15,
          neighborPranks: s.stats.neighborPranks + 1,
        },
        neighborStates: {
          ...states,
          [nb.id]: {
            ...nbSt,
            friendlyPoints: Math.max(0, nbSt.friendlyPoints - 2),
            prankedCount: nbSt.prankedCount + 1,
            activeHazards: [...nbSt.activeHazards, newHz],
          },
        },
        journal: prependJournalEntry(
          s.journal,
          nb.ownerName,
          'prank',
          `Bạn lén ${kind === 'trash' ? 'rải rác' : 'thả gián'} trêu quán ${nb.name} (+15 Xu)!`,
          false
        ),
      });
      pushFloatingText(gx, gy, kind === 'trash' ? 'Rải rác +15 Xu' : 'Thả gián +15 Xu', '#9333EA');
    },

    cleanOwnFloorHazard(hazardId: string, byJanitor = false): void {
      const s = getState();
      const target = s.floorHazards.find((h) => h.id === hazardId);
      if (!target) return;
      const gainCoins = byJanitor ? 6 : 10;
      const lvRes = applyExpAndLevelUp(s.level, s.exp, 3);
      if (!byJanitor) {
        soundEngine.playSfx(target.kind === 'trash' ? 'sweep_trash' : 'stomp_roach');
      }
      setState({
        coins: s.coins + gainCoins,
        level: lvRes.level,
        exp: lvRes.exp,
        stats: { ...s.stats, totalCoinsEarned: s.stats.totalCoinsEarned + gainCoins },
        floorHazards: s.floorHazards.filter((h) => h.id !== hazardId),
      });
      pushFloatingText(target.gx, target.gy, `+${gainCoins} Xu`, '#16A34A');
    },

    simulateNeighborVisitToPlayer(): void {
      const s = getState();
      const nb = AI_NEIGHBORS[Math.floor(Math.random() * AI_NEIGHBORS.length)];
      const friendly = s.neighborStates[nb.id]?.friendlyPoints ?? 15;
      const isHelpful = friendly >= 20 ? Math.random() < 0.72 : Math.random() < 0.45;

      if (isHelpful) {
        if (s.floorHazards.length > 0) {
          const cleaned = s.floorHazards[0];
          setState({
            floorHazards: s.floorHazards.slice(1),
            popularity: Math.min(100, s.popularity + 1),
            journal: prependJournalEntry(
              s.journal,
              nb.ownerName,
              'help',
              `${nb.ownerName} (${nb.name}) ghé chơi và dọn giúp 1 ${cleaned.kind === 'trash' ? 'đống rác' : 'con gián'} trên sàn quán bạn!`
            ),
          });
        } else {
          const giftCoins = 45 + nb.level * 2;
          setState({
            coins: s.coins + giftCoins,
            stats: { ...s.stats, totalCoinsEarned: s.stats.totalCoinsEarned + giftCoins },
            journal: prependJournalEntry(
              s.journal,
              nb.ownerName,
              'gift',
              `${nb.ownerName} (${nb.name}) sang thăm khen quán đẹp và tặng quà +${giftCoins} Xu!`
            ),
          });
        }
      } else if (s.floorHazards.length < 5) {
        const kind: FloorHazardKind = Math.random() < 0.5 ? 'trash' : 'roach';
        const hz: FloorHazard = {
          id: `own_hz_${Date.now()}`,
          kind,
          gx: Math.max(1, Math.min(s.gridSize - 2, 3)),
          gy: 2,
          seed: Math.random() * 4,
        };
        setState({
          floorHazards: [...s.floorHazards, hz],
          journal: prependJournalEntry(
            s.journal,
            nb.ownerName,
            'prank',
            `${nb.ownerName} (${nb.name}) vừa ghé qua lén ${kind === 'trash' ? 'rải rác' : 'thả 1 chú gián'} trêu quán bạn!`
          ),
        });
      }
    },

    markAllJournalRead(): void {
      const s = getState();
      if (!s.journal.some((j) => j.unread)) return;
      setState({ journal: s.journal.map((j) => ({ ...j, unread: false })) });
    },
  };
}
