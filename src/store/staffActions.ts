import { getMaxStaffForGridSize, RUSH_TICKET_DURATION_MS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { CONSUMABLE_ITEMS } from '../data/shopItems';
import { soundEngine } from '../engine/audio';
import type {
  ChibiAppearance,
  ConsumableId,
  OrbitalAuraPresetId,
  OrderedDishItem,
  StaffRole,
} from '../types/game';
import { ORBITAL_AURA_PRESET_MAP } from '../data/platinumRewardsV226';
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
      const maxStaff = getMaxStaffForGridSize(s.gridSize);
      const activeOnFloor = s.staff.filter((m) => m.hired && !m.isReserve).length;
      const sendToReserve = activeOnFloor >= maxStaff;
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
          ? `Đã tuyển ${target.name} vào Danh sách dự bị (sàn đủ ${maxStaff}/${maxStaff} NV)!`
          : `Chào mừng ${target.name} gia nhập đội ngũ (Lương ${target.salaryPerCycle} Xu/15p)!`
      );
    },

    dismissStaffMember(staffId: string): void {
      const s = getState();
      const target = s.staff.find((m) => m.id === staffId && m.hired);
      if (!target) return;
      soundEngine.playSfx('place_item');
      const nextAuras = { ...s.staffAuraPresets };
      delete nextAuras[staffId];
      setState({
        staffAuraPresets: nextAuras,
        staff: s.staff.map((m) =>
          m.id === staffId
            ? { ...m, hired: false, isReserve: false, isResting: false, stamina: 100 }
            : m
        ),
      });
      showToast(`Đã sa thải ${target.name} — toàn bộ tác vụ và bàn/đơn đã được trả về trạng thái hợp lệ!`);
    },

    setOwnerOrbitalAura(presetId: OrbitalAuraPresetId | null): void {
      const s = getState();
      if (presetId && !s.unlockedAuraPresets.includes(presetId)) {
        showToast('Hãy hoàn thành mốc Thử thách Danh vọng tương ứng để mở khóa Hào Quang này!');
        return;
      }
      soundEngine.playSfx('place_item');
      setState({ ownerAuraPreset: presetId });
      const meta = presetId ? ORBITAL_AURA_PRESET_MAP.get(presetId) : null;
      showToast(meta ? `Chủ quán đã trang bị Hào Quang "${meta.name}"!` : 'Đã tắt Hào Quang bay của Chủ quán.');
    },

    setStaffOrbitalAura(staffId: string, presetId: OrbitalAuraPresetId | null): void {
      const s = getState();
      if (presetId && !s.unlockedAuraPresets.includes(presetId)) {
        showToast('Chưa mở khóa Hào Quang này trong Thử thách Danh vọng!');
        return;
      }
      const member = s.staff.find((m) => m.id === staffId && m.hired);
      if (!member) return;
      soundEngine.playSfx('place_item');
      const nextMap = { ...s.staffAuraPresets, [staffId]: presetId };
      setState({ staffAuraPresets: nextMap });
      const meta = presetId ? ORBITAL_AURA_PRESET_MAP.get(presetId) : null;
      showToast(
        meta
          ? `${member.name} đã trang bị Hào Quang "${meta.name}"!`
          : `Đã tắt Hào Quang bay của ${member.name}.`
      );
    },

    swapActiveStaffTargeted(
      incomingStaffId: string,
      outgoingStaffId: string,
      options: { isNewHire?: boolean; dismissOutgoing?: boolean } = {}
    ): void {
      const s = getState();
      if (incomingStaffId === outgoingStaffId) return;
      const incoming = s.staff.find((m) => m.id === incomingStaffId);
      const outgoing = s.staff.find((m) => m.id === outgoingStaffId && m.hired && !m.isReserve);
      if (!incoming || !outgoing) return;

      let nextCoins = s.coins;
      if (options.isNewHire) {
        if (incoming.hired) return;
        if (s.level < incoming.unlockLevel) {
          showToast(`Cần đạt Cấp ${incoming.unlockLevel} để tuyển ${incoming.name}!`);
          return;
        }
        if (!canAffordPositivePurchase(s.coins, incoming.hireCostCoins)) {
          showToast(
            s.coins < 0
              ? 'Không thể tuyển nhân viên mới khi số dư Xu đang âm!'
              : `Cần ${incoming.hireCostCoins.toLocaleString('vi-VN')} Xu để tuyển ${incoming.name}!`
          );
          return;
        }
        nextCoins -= incoming.hireCostCoins;
      } else if (!incoming.hired || !incoming.isReserve) {
        return;
      }

      soundEngine.playSfx('place_item');
      setState({
        coins: nextCoins,
        staff: s.staff.map((m) => {
          if (m.id === incomingStaffId) {
            return { ...m, hired: true, isReserve: false, isResting: false, stamina: options.isNewHire ? 100 : m.stamina };
          }
          if (m.id === outgoingStaffId) {
            return options.dismissOutgoing
              ? { ...m, hired: false, isReserve: false, isResting: false, stamina: 100 }
              : { ...m, isReserve: true, isResting: false };
          }
          return m;
        }),
      });
      const outAction = options.dismissOutgoing ? 'sa thải' : 'cất vào Dự bị';
      showToast(`Đã hoán đổi ${incoming.name} lên sàn (${outAction} ${outgoing.name})!`);
    },

    returnUndeliveredDishes(dishes: readonly OrderedDishItem[]): void {
      if (dishes.length === 0) return;
      const s = getState();
      let changed = false;
      const nextFurniture = s.furniture.map((f) => ({
        ...f,
        counterState: f.counterState ? { ...f.counterState } : undefined,
      }));
      for (const dish of dishes) {
        const target =
          (dish.sourceCounterUid
            ? nextFurniture.find(
                (f) =>
                  f.uid === dish.sourceCounterUid &&
                  f.counterState &&
                  (f.counterState.recipeId === dish.recipeId || f.counterState.servingsRemaining === 0) &&
                  f.counterState.servingsRemaining < f.counterState.maxServings
              )
            : undefined) ??
          nextFurniture.find(
            (f) =>
              CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
              f.counterState &&
              f.counterState.recipeId === dish.recipeId &&
              f.counterState.servingsRemaining < f.counterState.maxServings
          );
        if (target?.counterState) {
          target.counterState.recipeId = dish.recipeId;
          target.counterState.starLevel = dish.starLevel;
          target.counterState.unitPrice = dish.unitPrice;
          target.counterState.servingsRemaining = Math.min(
            target.counterState.maxServings,
            target.counterState.servingsRemaining + 1
          );
          changed = true;
        }
      }
      if (changed) setState({ furniture: nextFurniture }, true);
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
