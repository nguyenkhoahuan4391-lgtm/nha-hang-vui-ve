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

export function shouldPreserveSashimiServing(recipeId: string, roll = Math.random()): boolean {
  return recipeId === 'gacha_g3_dish' && roll < 0.15;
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
      const pickedRecipeIds = new Set<string>();
      const pullFromCounter = (counter: (typeof nextFurniture)[number]): boolean => {
        const cs = counter.counterState;
        if (!cs || !cs.recipeId || cs.servingsRemaining <= 0 || pickedRecipeIds.has(cs.recipeId)) {
          return false;
        }
        pickedRecipeIds.add(cs.recipeId);
        picked.push({
          recipeId: cs.recipeId,
          unitPrice: cs.unitPrice,
          starLevel: cs.starLevel,
          goldenStamped: Boolean(cs.goldenStamped),
        });
        // Sashimi Cá Ngừ Vây Xanh Omakase: 15% tỷ lệ không bị trừ đĩa trên quầy line (khách vẫn ăn & trả 100%)
        if (!shouldPreserveSashimiServing(cs.recipeId)) {
          cs.servingsRemaining -= 1;
          if (cs.servingsRemaining <= 0) {
            cs.recipeId = null;
            cs.goldenStamped = false;
          }
        }
        return true;
      };

      // CẤM TUYỆT ĐỐI GỌI TRÙNG MÓN TRONG CÙNG 1 ĐƠN: giới hạn tối đa theo số loại món phân biệt trên quầy
      const distinctIds = Array.from(new Set(availableInitial.map((c) => c.counterState!.recipeId!)));
      const maxUniqueCount = Math.min(targetQty, distinctIds.length);

      if (preferMostExpensive) {
        // Khách Quý Tộc: chọn tối đa min(targetQty, distinct) món đắt nhất KHÁC NHAU
        const bestPriceById = new Map<string, number>();
        for (const c of availableInitial) {
          const rid = c.counterState!.recipeId!;
          const price = c.counterState!.unitPrice;
          if ((bestPriceById.get(rid) ?? -1) < price) bestPriceById.set(rid, price);
        }
        const sortedUnique = [...distinctIds].sort(
          (a, b) => (bestPriceById.get(b) ?? 0) - (bestPriceById.get(a) ?? 0)
        );
        for (const recId of sortedUnique) {
          if (picked.length >= maxUniqueCount) break;
          const matching = stocked()
            .filter((c) => c.counterState?.recipeId === recId)
            .sort((a, b) => (b.counterState?.unitPrice ?? 0) - (a.counterState?.unitPrice ?? 0));
          if (matching.length > 0) pullFromCounter(matching[0]);
        }
      } else {
        // Khách thường & buff combo Cổng Vòm: rút mẫu không hoàn lại (sampling without replacement)
        const shuffledUnique = shuffleArray(distinctIds);
        for (const recId of shuffledUnique) {
          if (picked.length >= maxUniqueCount) break;
          const matching = stocked().filter((c) => c.counterState?.recipeId === recId);
          if (matching.length === 0) continue;
          pullFromCounter(matching[Math.floor(Math.random() * matching.length)]);
        }
      }

      // Vịt Quay Bắc Kinh: chỉ thêm +1 món phụ CHƯA CÓ TRONG ĐƠN HIỆN TẠI (không bao giờ thêm trùng!)
      if (pickedRecipeIds.has('gacha_r1_dish') && picked.length < 4) {
        const unusedDistinctCounters = stocked().filter(
          (c) => c.counterState?.recipeId && !pickedRecipeIds.has(c.counterState.recipeId)
        );
        if (unusedDistinctCounters.length > 0) {
          pullFromCounter(
            unusedDistinctCounters[Math.floor(Math.random() * unusedDistinctCounters.length)]
          );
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
      let hasLobsterFeast = false;
      let hasAbalone = false;
      let wellingtonCountInOrder = 0;
      const distinctOrderIds = new Set<string>();

      for (const d of dishes) {
        const stampMult = d.goldenStamped ? 1.35 : 1;
        baseCoins += Math.round(d.unitPrice * stampMult);
        baseExp += Math.round(2 * stampMult);
        distinctOrderIds.add(d.recipeId);
        if (d.recipeId === 'gacha_r2_dish') hasLobsterFeast = true;
        if (d.recipeId === 'gacha_g1_dish') hasAbalone = true;
        if (d.recipeId === 'gacha_g2_dish') wellingtonCountInOrder += 1;
      }
      if (baseCoins <= 0) baseCoins = 12;

      if (hasLobsterFeast) baseExp = Math.round(baseExp * 1.25);

      // Bàn Trầm Hương Omakase: thưởng +8% tiền Tip cho mỗi món khác nhau trong đơn (tối đa +32%)
      let omakaseTipPct = 0;
      if (tableMeta?.passiveId === 'kyoto_omakase_tip' && distinctOrderIds.size > 0) {
        omakaseTipPct = Math.min(32, distinctOrderIds.size * 8);
        baseCoins += Math.round(baseCoins * (omakaseTipPct / 100));
      }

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

      // Bò Wellington Nấm Truffle Đen: mỗi 5 đĩa bán ra thưởng thẳng +1 Zing Sao & +1 Danh tiếng
      const totalWellington = (s.wellingtonPlatesCounter ?? 0) + wellingtonCountInOrder;
      const wellingtonStars = Math.floor(totalWellington / 5);
      const nextWellingtonCounter = totalWellington % 5;

      soundEngine.playSfx(lvRes.leveledUp || koiBonus > 0 || wellingtonStars > 0 ? 'fanfare' : 'coin_gain');
      setState(
        {
          coins: repaid.coins,
          unpaidSalaryDebt: repaid.unpaidSalaryDebt,
          level: lvRes.level,
          exp: lvRes.exp,
          zingStars: s.zingStars + wellingtonStars,
          popularity: Math.min(100, s.popularity + 1 + wellingtonStars),
          customersServedCount: nextServedCount,
          wellingtonPlatesCounter: nextWellingtonCounter,
          recipeMastery: nextMastery,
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
      if (wellingtonStars > 0) {
        pushFloatingText(gx, gy, `⭐ +${wellingtonStars} Sao & +${totalCoins} Xu!`, '#CA8A04');
      } else if (koiBonus > 0) {
        pushFloatingText(gx, gy, `🧧 Lộc Cá Koi +${totalCoins} Xu!`, '#DC2626');
      } else if (omakaseTipPct > 0) {
        pushFloatingText(gx, gy, `+${totalCoins} Xu (+${omakaseTipPct}% Tip)`, '#D97706');
      } else if (autoCleaned) {
        pushFloatingText(gx, gy, `+${totalCoins} Xu ✨Tự sạch`, '#9333EA');
      } else {
        const label = plateCount > 1 ? `+${totalCoins} Xu (${plateCount} món)` : `+${totalCoins} Xu`;
        pushFloatingText(gx, gy, label, '#F59E0B');
      }
    },
  };
}
