import { getMaxStaffForGridSize } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { GACHA_BOX_MAP, rollGachaBoxReward } from '../data/gachaBoxes';
import { GACHA_EXCLUSIVE_STAFF_MAP } from '../data/gachaExclusives';
import { RECIPE_MAP } from '../data/recipes';
import { soundEngine } from '../engine/audio';
import type { GachaSpinResult } from '../types/game';
import {
  getInventoryItemSellPrice,
  isInventoryItemLockedFromSale,
  UNSELLABLE_PLATINUM_TOOLTIP,
} from '../utils/inventorySell';
import {
  applyCoinIncomeWithDebtRepayment,
  canAffordPositivePurchase,
} from './financeAndPayroll';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS QUAY HÒM KHO BÁU CS:GO / CS2 (0 PITY, CHỈ XU DƯƠNG, HOÀN 50% TRÙNG)
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createGachaActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void
) {
  return {
    spinGachaBox(boxId: string): GachaSpinResult | null {
      const s = getState();
      const box = GACHA_BOX_MAP.get(boxId);
      if (!box) return null;

      // Chỉ cho phép quay bằng Xu dương (tuyệt đối không dùng hạn mức nợ -500 Xu)
      if (!canAffordPositivePurchase(s.coins, box.priceCoins)) {
        showToast(
          s.coins < 0
            ? 'Không thể Quay Hòm khi số dư Xu đang âm!'
            : `Cần ${box.priceCoins.toLocaleString('vi-VN')} Xu dương để mở ${box.name}!`
        );
        return null;
      }

      const rolled = rollGachaBoxReward(box);
      const coinsAfterCost = s.coins - box.priceCoins;
      const refund50 = Math.round(box.priceCoins * 0.5);

      if (rolled.kind === 'furniture') {
        const meta = CATALOG_MAP.get(rolled.targetId);
        const displayName = meta?.name ?? rolled.targetId;
        const alreadyOwned =
          (s.inventory[rolled.targetId] ?? 0) > 0 ||
          s.furniture.some((f) => f.itemId === rolled.targetId);

        setState({
          coins: coinsAfterCost,
          inventory: {
            ...s.inventory,
            [rolled.targetId]: (s.inventory[rolled.targetId] ?? 0) + 1,
          },
        });
        soundEngine.playSfx('gacha_win');
        return {
          boxId: box.id,
          reward: rolled,
          displayName,
          isDuplicate: alreadyOwned,
          refundCoins: 0,
          sentToReserve: false,
          summaryNote: alreadyOwned
            ? 'Đã có món này — Cộng thêm +1 vào Kho đồ!'
            : 'Vật phẩm mới đã được cất ngay vào Kho đồ!',
        };
      }

      if (rolled.kind === 'recipe') {
        const recipe = RECIPE_MAP.get(rolled.targetId);
        const displayName = recipe?.name ?? rolled.targetId;
        const alreadyOwned = s.ownedGachaRecipes.includes(rolled.targetId);

        if (alreadyOwned) {
          const repaid = applyCoinIncomeWithDebtRepayment(
            coinsAfterCost,
            s.unpaidSalaryDebt,
            refund50
          );
          setState({
            coins: repaid.coins,
            unpaidSalaryDebt: repaid.unpaidSalaryDebt,
          });
          soundEngine.playSfx('coin_gain');
          if (repaid.repaidDebt > 0) {
            showToast(
              `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
            );
          }
          return {
            boxId: box.id,
            reward: rolled,
            displayName,
            isDuplicate: true,
            refundCoins: refund50,
            sentToReserve: false,
            summaryNote: `Đã sở hữu món này! Hoàn lại 50% (+${refund50.toLocaleString('vi-VN')} Xu).`,
          };
        }

        setState({
          coins: coinsAfterCost,
          ownedGachaRecipes: [...s.ownedGachaRecipes, rolled.targetId],
        });
        soundEngine.playSfx('gacha_win');
        return {
          boxId: box.id,
          reward: rolled,
          displayName,
          isDuplicate: false,
          refundCoins: 0,
          sentToReserve: false,
          summaryNote: 'Đã mở khóa vĩnh viễn món Độc quyền trong Sổ Thực Đơn!',
        };
      }

      // Nhân viên Độc quyền Hòm báu
      const staffDef = GACHA_EXCLUSIVE_STAFF_MAP.get(rolled.targetId);
      const displayName = staffDef?.name ?? rolled.targetId;
      const alreadyOwned = s.staff.some((m) => m.id === rolled.targetId && m.hired);

      if (alreadyOwned || !staffDef) {
        const repaid = applyCoinIncomeWithDebtRepayment(
          coinsAfterCost,
          s.unpaidSalaryDebt,
          refund50
        );
        setState({
          coins: repaid.coins,
          unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        });
        soundEngine.playSfx('coin_gain');
        return {
          boxId: box.id,
          reward: rolled,
          displayName,
          isDuplicate: true,
          refundCoins: refund50,
          sentToReserve: false,
          summaryNote: `Đã sở hữu nhân viên này! Hoàn lại 50% (+${refund50.toLocaleString('vi-VN')} Xu).`,
        };
      }

      const maxStaff = getMaxStaffForGridSize(s.gridSize);
      const activeOnFloor = s.staff.filter((m) => m.hired && !m.isReserve).length;
      const sentToReserve = activeOnFloor >= maxStaff;
      const newMember = {
        ...staffDef,
        hired: true,
        stamina: 100,
        isResting: false,
        isReserve: sentToReserve,
      };
      const existsIdx = s.staff.findIndex((m) => m.id === staffDef.id);
      const nextStaff =
        existsIdx >= 0
          ? s.staff.map((m, i) => (i === existsIdx ? newMember : m))
          : [...s.staff, newMember];

      setState({
        coins: coinsAfterCost,
        staff: nextStaff,
      });
      soundEngine.playSfx('gacha_win');
      return {
        boxId: box.id,
        reward: rolled,
        displayName,
        isDuplicate: false,
        refundCoins: 0,
        sentToReserve,
        summaryNote: sentToReserve
          ? `Sàn đã đủ ${maxStaff}/${maxStaff} NV — Đã cất vào Danh sách dự bị để hoán đổi bất cứ lúc nào!`
          : `Chào mừng ${displayName} ra sàn làm việc ngay (Lương ${staffDef.salaryPerCycle} Xu/15p)!`,
      };
    },

    swapReserveStaff(reserveStaffId: string, benchActiveStaffId?: string): void {
      const s = getState();
      const target = s.staff.find((m) => m.id === reserveStaffId && m.hired && m.isReserve);
      if (!target) return;

      const maxStaff = getMaxStaffForGridSize(s.gridSize);
      const activeList = s.staff.filter((m) => m.hired && !m.isReserve);
      if (activeList.length < maxStaff) {
        setState({
          staff: s.staff.map((m) =>
            m.id === reserveStaffId ? { ...m, isReserve: false, isResting: false } : m
          ),
        });
        showToast(`${target.name} đã bước ra sàn làm việc!`);
        return;
      }

      const benchId = benchActiveStaffId ?? activeList[activeList.length - 1]?.id;
      if (!benchId) return;
      const benched = s.staff.find((m) => m.id === benchId);
      setState({
        staff: s.staff.map((m) => {
          if (m.id === reserveStaffId) return { ...m, isReserve: false, isResting: false };
          if (m.id === benchId) return { ...m, isReserve: true };
          return m;
        }),
      });
      showToast(`Đã hoán đổi ${target.name} lên sàn (cất ${benched?.name ?? 'NV'} về dự bị)!`);
    },

    moveActiveStaffToReserve(staffId: string): void {
      const s = getState();
      const target = s.staff.find((m) => m.id === staffId && m.hired && !m.isReserve);
      if (!target) return;
      setState({
        staff: s.staff.map((m) => (m.id === staffId ? { ...m, isReserve: true } : m)),
      });
      showToast(`Đã chuyển ${target.name} vào Danh sách dự bị (tạm ngừng tính lương 15p).`);
    },

    sellInventoryItem(itemId: string, qty: number): void {
      const s = getState();
      const owned = s.inventory[itemId] ?? 0;
      const sellCount = Math.min(owned, Math.max(0, Math.floor(qty)));
      const meta = CATALOG_MAP.get(itemId);
      if (!meta || sellCount <= 0) return;
      if (isInventoryItemLockedFromSale(meta)) {
        showToast(`🔒 ${UNSELLABLE_PLATINUM_TOOLTIP}!`);
        return;
      }

      const unitPrice = getInventoryItemSellPrice(meta);
      const totalGain = unitPrice * sellCount;
      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, totalGain);
      const nextInventory = { ...s.inventory };
      const left = owned - sellCount;
      if (left <= 0) delete nextInventory[itemId];
      else nextInventory[itemId] = left;

      soundEngine.playSfx('coin_gain');
      setState({
        coins: repaid.coins,
        unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        inventory: nextInventory,
        stats: {
          ...s.stats,
          totalCoinsEarned: s.stats.totalCoinsEarned + totalGain,
        },
      });
      const debtNote =
        repaid.repaidDebt > 0
          ? ` (tự trừ bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu nợ lương)`
          : '';
      showToast(`+${totalGain.toLocaleString('vi-VN')} Xu từ việc bán ${meta.name} ×${sellCount}${debtNote}!`);
    },
  };
}
