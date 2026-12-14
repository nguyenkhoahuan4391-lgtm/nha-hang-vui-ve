import { CATALOG_MAP } from '../constants/starterData';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp, tickStaffStamina, tickStovesByClock } from '../engine/cookingEngine';
import type { OrderedDishItem } from '../types/game';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// CALLBACK MÔ PHỎNG V2.0.2: CHỌN RANDOM ĐỀU 1-4 MÓN TỪ MỌI QUẦY & THANH TOÁN ĐỦ
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createSimTickActions(
  getState: StateGetter,
  setState: StateSetter,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void
) {
  return {
    // Chọn ngẫu nhiên đều 1-4 món giữa TẤT CẢ các quầy có hàng (ưu tiên đa dạng món khác nhau trước)
    consumeRandomCustomerOrder(wantedCount: number): OrderedDishItem[] {
      const s = getState();
      const targetQty = Math.min(4, Math.max(1, Math.round(wantedCount)));
      const nextFurniture = s.furniture.map((f) => ({
        ...f,
        counterState: f.counterState ? { ...f.counterState } : undefined,
      }));

      const stocked = () =>
        nextFurniture.filter(
          (f) =>
            CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
            f.counterState?.recipeId &&
            f.counterState.servingsRemaining > 0
        );

      const availableInitial = stocked();
      if (availableInitial.length === 0) return [];

      const picked: OrderedDishItem[] = [];

      const takeFromCounter = (counterIdx: number): void => {
        const list = stocked();
        const counter = list[counterIdx];
        const cs = counter?.counterState;
        if (!counter || !cs || !cs.recipeId || cs.servingsRemaining <= 0) return;
        picked.push({
          recipeId: cs.recipeId,
          unitPrice: cs.unitPrice,
          starLevel: cs.starLevel,
        });
        cs.servingsRemaining -= 1;
        if (cs.servingsRemaining <= 0) {
          cs.recipeId = null;
        }
      };

      // Vòng 1: ưu tiên chọn ngẫu nhiên đều các loại món (recipeId) khác nhau đang có trên quầy
      const distinctRecipes = shuffleArray(
        Array.from(new Set(availableInitial.map((c) => c.counterState!.recipeId!)))
      );
      for (const recId of distinctRecipes) {
        if (picked.length >= targetQty) break;
        const matching = stocked().filter((c) => c.counterState?.recipeId === recId);
        if (matching.length === 0) continue;
        const chosen = matching[Math.floor(Math.random() * matching.length)];
        const cs = chosen.counterState!;
        picked.push({
          recipeId: cs.recipeId!,
          unitPrice: cs.unitPrice,
          starLevel: cs.starLevel,
        });
        cs.servingsRemaining -= 1;
        if (cs.servingsRemaining <= 0) cs.recipeId = null;
      }

      // Vòng 2: nếu khách gọi nhiều món hơn số loại món hiện có, lấy ngẫu nhiên đều từ mọi quầy còn hàng
      while (picked.length < targetQty) {
        const pool = stocked();
        if (pool.length === 0) break;
        takeFromCounter(Math.floor(Math.random() * pool.length));
      }

      if (picked.length > 0) {
        setState({ furniture: nextFurniture }, true);
      }
      return picked;
    },

    setTableActiveDishes(tableUid: string, dishes: OrderedDishItem[]): void {
      const s = getState();
      setState(
        {
          furniture: s.furniture.map((f) =>
            f.uid === tableUid ? { ...f, activeDishes: dishes } : f
          ),
        },
        true
      );
    },

    recordCustomerPayment(
      tableUid: string | null,
      dishes: readonly OrderedDishItem[],
      gx: number,
      gy: number
    ): void {
      const s = getState();
      const plateCount = Math.max(1, dishes.length);
      const totalCoins = dishes.reduce((sum, d) => sum + d.unitPrice, 0) || 12;
      const totalExp = plateCount * 2;
      const lvRes = applyExpAndLevelUp(s.level, s.exp, totalExp);
      soundEngine.playSfx(lvRes.leveledUp ? 'fanfare' : 'coin_gain');
      setState(
        {
          coins: s.coins + totalCoins,
          level: lvRes.level,
          exp: lvRes.exp,
          popularity: Math.min(100, s.popularity + 1),
          stats: {
            ...s.stats,
            totalPlatesSold: s.stats.totalPlatesSold + plateCount,
            totalCoinsEarned: s.stats.totalCoinsEarned + totalCoins,
          },
          furniture: tableUid
            ? s.furniture.map((f) =>
                f.uid === tableUid ? { ...f, dirtyPlates: (f.dirtyPlates ?? 0) + plateCount } : f
              )
            : s.furniture,
        },
        true
      );
      const label =
        plateCount > 1 ? `+${totalCoins} Xu (${plateCount} món)` : `+${totalCoins} Xu`;
      pushFloatingText(gx, gy, label, '#F59E0B');
    },

    cleanTablePlates(tableUid: string, gx: number, gy: number): void {
      const s = getState();
      const tbl = s.furniture.find((f) => f.uid === tableUid);
      if (!tbl || (tbl.dirtyPlates ?? 0) <= 0) return;
      const expGain = Math.max(1, Math.min(4, tbl.dirtyPlates ?? 1));
      const lvRes = applyExpAndLevelUp(s.level, s.exp, expGain);
      const nextTut = s.tutorialStep === 3 ? 4 : s.tutorialStep;
      soundEngine.playSfx('sweep_trash');
      setState(
        {
          level: lvRes.level,
          exp: lvRes.exp,
          tutorialStep: nextTut,
          inspectedFurnitureUid:
            s.inspectedFurnitureUid === tableUid ? null : s.inspectedFurnitureUid,
          stats: {
            ...s.stats,
            totalTablesCleaned: (s.stats.totalTablesCleaned ?? 0) + 1,
          },
          furniture: s.furniture.map((f) => (f.uid === tableUid ? { ...f, dirtyPlates: 0 } : f)),
        },
        nextTut === s.tutorialStep
      );
      pushFloatingText(gx, gy, `+${expGain} EXP`, '#0EA5E9');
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

    adjustPopularity(delta: number): void {
      const s = getState();
      const next = Math.min(100, Math.max(0, s.popularity + delta));
      if (next !== s.popularity) setState({ popularity: next }, true);
    },

    tickRealtimeOneSecond(): void {
      const s = getState();
      if (s.appScreen !== 'playing' || !s.isPlayerInitialized) return;
      const now = Date.now();
      const stoveTick = tickStovesByClock(s.furniture, now);
      const nextStaff = tickStaffStamina(s.staff, 1);
      const aliveFloats = s.floatingTexts.filter((f) => now - f.bornAt < 1450);

      if (stoveTick.newlyFinished > 0) {
        soundEngine.playSfx('dish_ready');
      }

      const hasReadyStove = stoveTick.furniture.some((f) => f.stoveState?.status === 'ready');
      const nextTut = s.tutorialStep === 1 && hasReadyStove ? 2 : s.tutorialStep;

      if (
        stoveTick.changed ||
        aliveFloats.length !== s.floatingTexts.length ||
        nextStaff !== s.staff ||
        nextTut !== s.tutorialStep
      ) {
        setState(
          {
            furniture: stoveTick.furniture,
            staff: nextStaff,
            floatingTexts: aliveFloats,
            tutorialStep: nextTut,
          },
          nextTut === s.tutorialStep
        );
      }
    },
  };
}
