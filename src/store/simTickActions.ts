import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp, tickStaffStamina, tickStovesByClock } from '../engine/cookingEngine';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// CALLBACK MÔ PHỎNG THỰC KHÁCH THANH TOÁN, DỌN ĐĨA/RÁC & ĐỒNG HỒ THỰC 1 GIÂY
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

let tickCounter = 0;

export function createSimTickActions(
  getState: StateGetter,
  setState: StateSetter,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void,
  onTriggerNeighborEvent?: () => void
) {
  return {
    consumeCounterPlate(counterUid: string): { recipeId: string; unitPrice: number } | null {
      const s = getState();
      const counter = s.furniture.find((f) => f.uid === counterUid);
      const cs = counter?.counterState;
      if (!counter || !cs || !cs.recipeId || cs.servingsRemaining <= 0) return null;
      const rem = cs.servingsRemaining - 1;
      setState(
        {
          furniture: s.furniture.map((f) =>
            f.uid === counterUid
              ? {
                  ...f,
                  counterState: {
                    ...cs,
                    recipeId: rem > 0 ? cs.recipeId : null,
                    servingsRemaining: rem,
                  },
                }
              : f
          ),
        },
        true
      );
      return { recipeId: cs.recipeId, unitPrice: cs.unitPrice };
    },

    setTableActiveDish(tableUid: string, recipeId: string | null): void {
      const s = getState();
      setState(
        {
          furniture: s.furniture.map((f) =>
            f.uid === tableUid ? { ...f, activeDishId: recipeId } : f
          ),
        },
        true
      );
    },

    recordCustomerPayment(
      tableUid: string | null,
      unitPrice: number,
      gx: number,
      gy: number
    ): void {
      const s = getState();
      const lvRes = applyExpAndLevelUp(s.level, s.exp, 2);
      soundEngine.playSfx(lvRes.leveledUp ? 'fanfare' : 'coin_gain');
      setState(
        {
          coins: s.coins + unitPrice,
          level: lvRes.level,
          exp: lvRes.exp,
          popularity: Math.min(100, s.popularity + 1),
          stats: {
            ...s.stats,
            totalPlatesSold: s.stats.totalPlatesSold + 1,
            totalCoinsEarned: s.stats.totalCoinsEarned + unitPrice,
          },
          furniture: tableUid
            ? s.furniture.map((f) =>
                f.uid === tableUid ? { ...f, dirtyPlates: (f.dirtyPlates ?? 0) + 1 } : f
              )
            : s.furniture,
        },
        true
      );
      pushFloatingText(gx, gy, `+${unitPrice} Xu`, '#F59E0B');
    },

    cleanTablePlates(tableUid: string, gx: number, gy: number): void {
      const s = getState();
      const tbl = s.furniture.find((f) => f.uid === tableUid);
      if (!tbl || (tbl.dirtyPlates ?? 0) <= 0) return;
      const lvRes = applyExpAndLevelUp(s.level, s.exp, 1);
      const nextTut = s.tutorialStep === 3 ? 4 : s.tutorialStep;
      soundEngine.playSfx('sweep_trash');
      setState(
        {
          level: lvRes.level,
          exp: lvRes.exp,
          tutorialStep: nextTut,
          furniture: s.furniture.map((f) => (f.uid === tableUid ? { ...f, dirtyPlates: 0 } : f)),
        },
        nextTut === s.tutorialStep
      );
      pushFloatingText(gx, gy, '+1 EXP', '#0EA5E9');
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

      // Chỉ kích hoạt hàng xóm AI ghé thăm sau khi đã hoàn thành Tutorial & quán đang bán hàng
      tickCounter++;
      const hasCounterFood = stoveTick.furniture.some(
        (f) => (f.counterState?.servingsRemaining ?? 0) > 0
      );
      if (
        tickCounter % 75 === 0 &&
        s.tutorialStep === 'done' &&
        hasCounterFood &&
        !s.visitingNeighborId &&
        onTriggerNeighborEvent
      ) {
        onTriggerNeighborEvent();
      }
    },
  };
}
