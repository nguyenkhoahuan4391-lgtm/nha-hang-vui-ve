import { MAX_HIRED_STAFF, RUSH_TICKET_DURATION_MS } from '../constants/balance';
import { CONSUMABLE_ITEMS } from '../data/shopItems';
import { soundEngine } from '../engine/audio';
import type { ChibiAppearance, ConsumableId, StaffRole } from '../types/game';
import { canAffordPositivePurchase } from './financeAndPayroll';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS QUẢN LÝ CHỦ QUÁN, 10 NHÂN VIÊN & MUA VẬT PHẨM TIÊU HAO
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createStaffAndConsumableActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void
) {
  return {
    buyConsumable(id: ConsumableId, payWithStars = false): void {
      const s = getState();
      const meta = CONSUMABLE_ITEMS.find((c) => c.id === id);
      if (!meta) return;

      if (payWithStars && meta.priceStars) {
        if (s.zingStars < meta.priceStars) {
          showToast(`Cần ${meta.priceStars} Zing Sao!`);
          return;
        }
        setState({
          zingStars: s.zingStars - meta.priceStars,
          consumables: { ...s.consumables, [id]: (s.consumables[id] ?? 0) + 1 },
        });
        showToast(`Đã mua ${meta.name} (-${meta.priceStars} Zing Sao)!`);
        return;
      }

      const cost = meta.priceCoins ?? 200;
      if (!canAffordPositivePurchase(s.coins, cost)) {
        showToast(
          s.coins < 0
            ? 'Không thể mua vật phẩm khi số dư Xu đang âm!'
            : `Chưa đủ ${cost.toLocaleString('vi-VN')} Xu!`
        );
        return;
      }
      setState({
        coins: s.coins - cost,
        consumables: { ...s.consumables, [id]: (s.consumables[id] ?? 0) + 1 },
      });
      showToast(`Đã mua ${meta.name} (Hiện có ×${(s.consumables[id] ?? 0) + 1})!`);
    },

    updateOwnerProfile(name: string, restaurantName: string, appearance: ChibiAppearance): void {
      setState({
        restaurantName: restaurantName.trim() || 'Quán Ngon Phố Cổ',
        owner: { name: name.trim() || 'Chủ Quán', appearance },
      });
      showToast('Đã cập nhật diện mạo Chủ quán & Biển hiệu!');
    },

    hireStaffMember(staffId: string): void {
      const s = getState();
      const target = s.staff.find((m) => m.id === staffId);
      if (!target || target.hired) return;
      if (s.level < target.unlockLevel) {
        showToast(`Cần đạt Cấp ${target.unlockLevel} để tuyển ${target.name}!`);
        return;
      }
      if (!canAffordPositivePurchase(s.coins, target.hireCostCoins)) {
        showToast(
          s.coins < 0
            ? 'Không thể tuyển nhân viên mới khi số dư Xu đang âm!'
            : `Cần ${target.hireCostCoins.toLocaleString('vi-VN')} Xu để tuyển ${target.name}!`
        );
        return;
      }
      const activeOnFloor = s.staff.filter((m) => m.hired && !m.isReserve).length;
      const sendToReserve = activeOnFloor >= MAX_HIRED_STAFF;
      setState({
        coins: s.coins - target.hireCostCoins,
        staff: s.staff.map((m) =>
          m.id === staffId
            ? { ...m, hired: true, stamina: 100, isResting: false, isReserve: sendToReserve }
            : m
        ),
      });
      showToast(
        sendToReserve
          ? `Đã tuyển ${target.name} vào Danh sách dự bị (sàn đủ 10/10 NV)!`
          : `Chào mừng ${target.name} gia nhập đội ngũ (Lương ${target.salaryPerCycle} Xu/15p)!`
      );
    },

    setStaffRole(staffId: string, role: StaffRole): void {
      const s = getState();
      setState({ staff: s.staff.map((m) => (m.id === staffId ? { ...m, role } : m)) });
    },

    toggleStaffRest(staffId: string): void {
      const s = getState();
      setState({
        staff: s.staff.map((m) => (m.id === staffId ? { ...m, isResting: !m.isResting } : m)),
      });
    },

    feedStaffConsumable(staffId: string | 'all', kind: 'energy_drink' | 'feast_meal'): void {
      const s = getState();
      const count = s.consumables[kind] ?? 0;
      if (count <= 0) {
        showToast('Đã hết vật phẩm hồi sức! Hãy mua thêm ở mục Vật phẩm hỗ trợ trong Cửa hàng.');
        return;
      }
      if (kind === 'feast_meal') {
        setState({
          consumables: { ...s.consumables, feast_meal: count - 1 },
          staff: s.staff.map((m) => (m.hired ? { ...m, stamina: 100, isResting: false } : m)),
        });
        showToast('Cả đội nhân viên đã dùng Suất ăn đại bổ — Thể lực đầy 100%!');
        return;
      }
      setState({
        consumables: { ...s.consumables, energy_drink: count - 1 },
        staff: s.staff.map((m) =>
          m.id === staffId
            ? { ...m, stamina: Math.min(100, m.stamina + 45), isResting: false }
            : m
        ),
      });
      showToast('Nhân viên đã uống Nước tăng lực (+45% Thể lực)!');
    },

    activateRushTicket(): void {
      const s = getState();
      const count = s.consumables.rush_ticket ?? 0;
      if (count <= 0) {
        showToast('Chưa có Vé Gọi Khách Đông x2! Bạn có thể mua thêm ở Cửa hàng.');
        return;
      }
      const now = Date.now();
      const nextUntil = Math.max(now, s.rushBoostUntil) + RUSH_TICKET_DURATION_MS;
      soundEngine.playSfx('fanfare');
      setState({
        consumables: { ...s.consumables, rush_ticket: count - 1 },
        rushBoostUntil: nextUntil,
      });
      showToast('Đã kích hoạt Vé Gọi Khách Đông x2 tốc độ trong 3 phút!');
    },
  };
}
