import { evaluateMasteryProgress } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp } from '../engine/cookingEngine';
import type { OrderedDishItem } from '../types/game';
import { applyCoinIncomeWithDebtRepayment } from './financeAndPayroll';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// CHỌN MÓN RANDOM ĐỀU 1-4 MÓN & THANH TOÁN HÓA ĐƠN (TÍCH HỢP 20 MÓN GACHA + NỢ)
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

export function createDiningBillingActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void
) {
  return {
    consumeRandomCustomerOrder(wantedCount: number, preferMostExpensive = false): OrderedDishItem[] {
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
      const pullFromCounter = (counter: (typeof nextFurniture)[number]): void => {
        const cs = counter.counterState;
        if (!cs || !cs.recipeId || cs.servingsRemaining <= 0) return;
        picked.push({
          recipeId: cs.recipeId,
          unitPrice: cs.unitPrice,
          starLevel: cs.starLevel,
          goldenStamped: Boolean(cs.goldenStamped),
        });
        cs.servingsRemaining -= 1;
        if (cs.servingsRemaining <= 0) {
          cs.recipeId = null;
          cs.goldenStamped = false;
        }
      };

      if (preferMostExpensive) {
        while (picked.length < targetQty) {
          const pool = stocked().sort(
            (a, b) => (b.counterState?.unitPrice ?? 0) - (a.counterState?.unitPrice ?? 0)
          );
          if (pool.length === 0) break;
          pullFromCounter(pool[0]);
        }
      } else {
        const distinctRecipes = shuffleArray(
          Array.from(new Set(availableInitial.map((c) => c.counterState!.recipeId!)))
        );
        for (const recId of distinctRecipes) {
          if (picked.length >= targetQty) break;
          const matching = stocked().filter((c) => c.counterState?.recipeId === recId);
          if (matching.length === 0) continue;
          pullFromCounter(matching[Math.floor(Math.random() * matching.length)]);
        }
        while (picked.length < targetQty) {
          const pool = stocked();
          if (pool.length === 0) break;
          pullFromCounter(pool[Math.floor(Math.random() * pool.length)]);
        }
      }

      // Vịt Quay Bắc Kinh: tự gọi kèm thêm +1 món phụ khác trên bàn (max 4 món)
      if (picked.some((d) => d.recipeId === 'gacha_r1_dish') && picked.length < 4) {
        const sidePool = stocked().filter((c) => c.counterState?.recipeId !== 'gacha_r1_dish');
        const fallbackPool = sidePool.length > 0 ? sidePool : stocked();
        if (fallbackPool.length > 0) {
          pullFromCounter(fallbackPool[Math.floor(Math.random() * fallbackPool.length)]);
        }
      }

      if (picked.length > 0) setState({ furniture: nextFurniture }, true);
      return picked;
    },

    recordCustomerPayment(
      tableUid: string | null,
      dishes: readonly OrderedDishItem[],
      gx: number,
      gy: number,
      isNobleCustomer = false,
      otherEatingTablesCount = 0
    ): void {
      const s = getState();
      const now = Date.now();
      const plateCount = Math.max(1, dishes.length);
      const table = tableUid ? s.furniture.find((f) => f.uid === tableUid) : undefined;
      const tableMeta = table ? CATALOG_MAP.get(table.itemId) : undefined;
      const isGoldenHour = s.goldenHourUntil > now;

      let baseCoins = 0;
      let baseExp = 0;
      let lobsterPlates = 0;
      let hasAbalone = false;

      for (const d of dishes) {
        const stampMult = d.goldenStamped ? 1.35 : 1;
        baseCoins += Math.round(d.unitPrice * stampMult);
        baseExp += Math.round(2 * stampMult);
        if (d.recipeId === 'gacha_r2_dish') lobsterPlates++;
        if (d.recipeId === 'gacha_g1_dish') hasAbalone = true;
      }
      if (baseCoins <= 0) baseCoins = 12;

      if (tableMeta?.passiveId === 'royal_table_payroll') baseCoins = Math.round(baseCoins * 1.3);
      if (isGoldenHour) {
        baseCoins = Math.round(baseCoins * 1.2);
        baseExp = Math.round(baseExp * 1.3);
      }
      if (isNobleCustomer) baseExp = Math.round(baseExp * 1.25);
      if (hasAbalone && otherEatingTablesCount > 0) {
        baseCoins += Math.round(baseCoins * 0.1 * otherEatingTablesCount);
      }
      const isOceanTable = tableMeta?.passiveId === 'ocean_table_x2exp';
      if (isOceanTable) baseExp *= 2;

      const nextServedCount = s.customersServedCount + 1;
      const hasKoi = s.furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'koi_tenth_bonus');
      const koiBonus = hasKoi && nextServedCount % 10 === 0 ? Math.round(baseCoins * 1.5) : 0;

      const totalCoins = baseCoins + koiBonus;
      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, totalCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, baseExp);
      const autoCleaned = tableMeta?.passiveId === 'auto_clean_60' && Math.random() < 0.6;

      let nextMastery = s.recipeMastery;
      if (isOceanTable && dishes.length > 0) {
        nextMastery = { ...s.recipeMastery };
        for (const d of dishes) {
          const rec = RECIPE_MAP.get(d.recipeId);
          if (!rec) continue;
          const prev = nextMastery[d.recipeId]?.cooksCompleted ?? 0;
          nextMastery[d.recipeId] = evaluateMasteryProgress(rec.cookTimeSec, prev + 0.35);
        }
      }

      let nextVipOrders = s.vipOrders;
      if (lobsterPlates > 0) {
        let remBoost = lobsterPlates;
        nextVipOrders = s.vipOrders.map((order) => {
          if (order.completed || remBoost <= 0) return order;
          return {
            ...order,
            requirements: order.requirements.map((req) => {
              if (remBoost <= 0 || req.platesDelivered >= req.platesRequired) return req;
              const add = Math.min(remBoost, req.platesRequired - req.platesDelivered);
              remBoost -= add;
              return { ...req, platesDelivered: req.platesDelivered + add };
            }),
          };
        });
      }

      soundEngine.playSfx(lvRes.leveledUp || koiBonus > 0 ? 'fanfare' : 'coin_gain');
      setState(
        {
          coins: repaid.coins,
          unpaidSalaryDebt: repaid.unpaidSalaryDebt,
          level: lvRes.level,
          exp: lvRes.exp,
          popularity: Math.min(100, s.popularity + 1),
          customersServedCount: nextServedCount,
          recipeMastery: nextMastery,
          vipOrders: nextVipOrders,
          stats: {
            ...s.stats,
            totalPlatesSold: s.stats.totalPlatesSold + plateCount,
            totalCoinsEarned: s.stats.totalCoinsEarned + totalCoins,
          },
          furniture:
            tableUid && !autoCleaned
              ? s.furniture.map((f) =>
                  f.uid === tableUid ? { ...f, dirtyPlates: (f.dirtyPlates ?? 0) + plateCount } : f
                )
              : s.furniture,
        },
        true
      );

      if (repaid.repaidDebt > 0) {
        showToast(
          `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
        );
      }
      if (koiBonus > 0) {
        pushFloatingText(gx, gy, `🧧 Lộc Cá Koi +${totalCoins} Xu!`, '#DC2626');
      } else if (autoCleaned) {
        pushFloatingText(gx, gy, `+${totalCoins} Xu ✨Tự sạch`, '#9333EA');
      } else {
        const label = plateCount > 1 ? `+${totalCoins} Xu (${plateCount} món)` : `+${totalCoins} Xu`;
        pushFloatingText(gx, gy, label, '#F59E0B');
      }
    },
  };
}
