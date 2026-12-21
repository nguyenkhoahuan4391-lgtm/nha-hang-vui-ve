import { SELL_REFUND_RATIO } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { soundEngine } from '../engine/audio';
import { rotateDirectionCW } from '../engine/isoMath';
import { getSeasonDef, isSeasonalDecorBuyable } from '../engine/seasonEngine';
import type { PlacedFurniture } from '../types/game';
import { createExpansionAndSurfaceActions } from './expansionAndSurfaceActions';
import {
  applyCoinIncomeWithDebtRepayment,
  canAffordPositivePurchase,
} from './financeAndPayroll';
import {
  findInitialPlacementTile,
  getPlacementValidationError,
} from './placementHelpers';
import { createSimTickActions } from './simTickActions';
import type { GameStoreState } from './useGameStore';
import { isInventoryItemLockedFromSale, UNSELLABLE_PLATINUM_TOOLTIP } from '../utils/inventorySell';

// ============================================================================
// ACTIONS SẮP XẾP QUÁN V2.0.2: TỰ ĐỘNG THOÁT SAU KHI ĐẶT XONG, KHÔNG BẬT DRAWER
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createBuildAndSimActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void,
  notifyListenersOnly: (next: GameStoreState) => void
) {
  const simTick = createSimTickActions(getState, setState, showToast, pushFloatingText);
  const expAndSurf = createExpansionAndSurfaceActions(getState, setState, showToast);

  return {
    ...simTick,
    ...expAndSurf,

    toggleBuildMode(force?: boolean): void {
      const s = getState();
      const next = force ?? !s.buildMode;
      setState({
        buildMode: next,
        selectedPlacedUid: null,
        selectedStoveUid: null,
        inspectedFurnitureUid: null,
        draft: { ...s.draft, mode: 'none', itemId: null, placedUid: null, touchAnchored: false },
      });
    },

    startPlaceFromCatalog(itemId: string): void {
      const s = getState();
      const meta = CATALOG_MAP.get(itemId);
      if (!meta) return;
      if (meta.isAchievementExclusive) return showToast('Quà Thành tựu độc quyền không bán tại Cửa hàng!');
      if (meta.gachaRarity) return showToast('Vật phẩm Độc quyền chỉ nhận từ Khu Quay Hòm!');
      if (!isSeasonalDecorBuyable(meta.seasonId)) {
        const sDef = getSeasonDef(meta.seasonId ?? null);
        return showToast(`Đồ mùa ${sDef?.shortName ?? 'lễ hội'} chỉ bán khi mùa đang diễn ra!`);
      }
      if (s.level < meta.unlockLevel) return showToast(`Mở khóa ở Cấp ${meta.unlockLevel}!`);
      if (meta.category === 'floor' || meta.category === 'wall') return this.applySurface(meta);
      if (!canAffordPositivePurchase(s.coins, meta.priceCoins)) {
        return showToast(
          s.coins < 0
            ? 'Không thể mua đồ Cửa hàng khi số dư Xu đang âm!'
            : `Chưa đủ ${meta.priceCoins.toLocaleString('vi-VN')} Xu!`
        );
      }

      const spot = findInitialPlacementTile(s.gridSize, s.furniture, meta, 0);
      setState({
        buildMode: false,
        selectedPlacedUid: null,
        selectedStoveUid: null,
        inspectedFurnitureUid: null,
        activeModal: 'none',
        draft: {
          ...s.draft,
          mode: 'place_catalog',
          itemId,
          placedUid: null,
          rotation: 0,
          hoverGx: spot.gx,
          hoverGy: spot.gy,
          touchAnchored: false,
        },
      });
    },

    buyFurnitureToInventory(itemId: string): void {
      const s = getState();
      const meta = CATALOG_MAP.get(itemId);
      if (!meta) return;
      if (meta.isAchievementExclusive) return showToast('Quà Thành tựu độc quyền không bán tại Cửa hàng!');
      if (meta.gachaRarity) return showToast('Vật phẩm Độc quyền chỉ nhận từ Khu Quay Hòm!');
      if (!isSeasonalDecorBuyable(meta.seasonId)) {
        const sDef = getSeasonDef(meta.seasonId ?? null);
        return showToast(`Đồ mùa ${sDef?.shortName ?? 'lễ hội'} chỉ bán khi mùa đang diễn ra!`);
      }
      if (s.level < meta.unlockLevel) return showToast(`Mở khóa ở Cấp ${meta.unlockLevel}!`);
      if (meta.category === 'floor' || meta.category === 'wall') return this.applySurface(meta);
      if (!canAffordPositivePurchase(s.coins, meta.priceCoins)) {
        return showToast(
          s.coins < 0
            ? 'Không thể mua đồ Cửa hàng khi số dư Xu đang âm!'
            : `Chưa đủ ${meta.priceCoins.toLocaleString('vi-VN')} Xu!`
        );
      }
      setState({
        coins: s.coins - meta.priceCoins,
        inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] ?? 0) + 1 },
      });
      showToast(`Đã mua ${meta.name} cất vào Kho đồ!`);
    },

    startPlaceFromInventory(itemId: string): void {
      const s = getState();
      const meta = CATALOG_MAP.get(itemId);
      if (!meta || (s.inventory[itemId] ?? 0) <= 0) return;

      const spot = findInitialPlacementTile(s.gridSize, s.furniture, meta, 0);
      setState({
        buildMode: false,
        selectedPlacedUid: null,
        selectedStoveUid: null,
        inspectedFurnitureUid: null,
        activeModal: 'none',
        draft: {
          ...s.draft,
          mode: 'place_inventory',
          itemId,
          placedUid: null,
          rotation: 0,
          hoverGx: spot.gx,
          hoverGy: spot.gy,
          touchAnchored: false,
        },
      });
    },

    selectPlacedFurniture(uid: string | null): void {
      const s = getState();
      setState(
        {
          selectedPlacedUid: uid,
          draft: { ...s.draft, mode: 'none', itemId: null, placedUid: null, touchAnchored: false },
        },
        true
      );
    },

    startMoveSelected(): void {
      const s = getState();
      const target = s.furniture.find((f) => f.uid === s.selectedPlacedUid);
      if (!target) return;
      setState(
        {
          draft: {
            mode: 'move_placed',
            itemId: target.itemId,
            placedUid: target.uid,
            rotation: target.rotation,
            hoverGx: target.gx,
            hoverGy: target.gy,
            touchAnchored: true,
          },
        },
        true
      );
    },

    updateDraftHover(gx: number, gy: number, touchAnchored = false): void {
      const s = getState();
      if (
        s.draft.hoverGx === gx &&
        s.draft.hoverGy === gy &&
        s.draft.touchAnchored === touchAnchored
      ) {
        return;
      }
      notifyListenersOnly({ ...s, draft: { ...s.draft, hoverGx: gx, hoverGy: gy, touchAnchored } });
    },

    rotateActiveSelectionOrDraft(): void {
      const s = getState();
      if (s.draft.mode !== 'none') {
        setState({ draft: { ...s.draft, rotation: rotateDirectionCW(s.draft.rotation) } }, true);
        return;
      }
      const item = s.furniture.find((f) => f.uid === s.selectedPlacedUid);
      const meta = item ? CATALOG_MAP.get(item.itemId) : undefined;
      if (!item || !meta) return;

      const nextRot = rotateDirectionCW(item.rotation);
      const rotErr = getPlacementValidationError(s.gridSize, s.furniture, meta, item.gx, item.gy, nextRot, item.uid);
      if (rotErr) {
        return showToast(rotErr);
      }
      soundEngine.playSfx('place_item');
      setState({
        furniture: s.furniture.map((f) => (f.uid === item.uid ? { ...f, rotation: nextRot } : f)),
        layoutVersion: s.layoutVersion + 1,
      });
    },

    commitDraftAt(gx: number, gy: number): void {
      const s = getState();
      const { draft } = s;
      if (draft.mode === 'none' || !draft.itemId) return;
      const meta = CATALOG_MAP.get(draft.itemId);
      if (!meta) return;

      const ignoreUid = draft.mode === 'move_placed' ? draft.placedUid : null;
      const placeErr = getPlacementValidationError(
        s.gridSize, s.furniture, meta, gx, gy, draft.rotation, ignoreUid
      );
      if (placeErr) {
        return showToast(placeErr);
      }

      soundEngine.playSfx('place_item');
      const clearedDraft = {
        ...draft,
        mode: 'none' as const,
        itemId: null,
        placedUid: null,
        touchAnchored: false,
      };

      const createFreshPlaced = (): PlacedFurniture => ({
        uid: `furn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        itemId: meta.id,
        gx,
        gy,
        rotation: draft.rotation,
        stoveState:
          meta.category === 'stove'
            ? { recipeId: null, startedAt: null, finishAt: null, servingsReady: 0, status: 'idle' }
            : undefined,
        counterState:
          meta.category === 'counter'
            ? { recipeId: null, servingsRemaining: 0, maxServings: meta.counterCapacity ?? 30, starLevel: 1, unitPrice: 0 }
            : undefined,
        dirtyPlates: meta.category === 'table' ? 0 : undefined,
      });

      if (draft.mode === 'place_catalog') {
        if (!canAffordPositivePurchase(s.coins, meta.priceCoins)) {
          return showToast(`Chưa đủ ${meta.priceCoins.toLocaleString('vi-VN')} Xu dương!`);
        }
        const finishTut4 = s.tutorialStep === 4;
        setState({
          coins: s.coins - meta.priceCoins,
          furniture: [...s.furniture, createFreshPlaced()],
          layoutVersion: s.layoutVersion + 1,
          tutorialStep: finishTut4 ? 5 : s.tutorialStep,
          buildMode: false,
          selectedPlacedUid: null,
          draft: clearedDraft,
        });
        showToast(`Đã đặt ${meta.name} (-${meta.priceCoins} Xu)`);
      } else if (draft.mode === 'place_inventory') {
        const count = s.inventory[meta.id] ?? 0;
        if (count <= 0) return;
        const finishTut4 = s.tutorialStep === 4;
        setState({
          inventory: { ...s.inventory, [meta.id]: count - 1 },
          furniture: [...s.furniture, createFreshPlaced()],
          layoutVersion: s.layoutVersion + 1,
          tutorialStep: finishTut4 ? 5 : s.tutorialStep,
          buildMode: false,
          selectedPlacedUid: null,
          draft: clearedDraft,
        });
        showToast(`Đã đặt ${meta.name} từ Kho đồ ra quán!`);
      } else if (draft.mode === 'move_placed' && draft.placedUid) {
        setState({
          furniture: s.furniture.map((f) =>
            f.uid === draft.placedUid ? { ...f, gx, gy, rotation: draft.rotation } : f
          ),
          selectedPlacedUid: null,
          layoutVersion: s.layoutVersion + 1,
          draft: clearedDraft,
        });
        showToast(`Đã dời vị trí ${meta.name}!`);
      }
    },

    storeSelectedToInventory(): void {
      const s = getState();
      const target = s.furniture.find((f) => f.uid === s.selectedPlacedUid);
      if (!target) return;
      const meta = CATALOG_MAP.get(target.itemId);
      setState({
        furniture: s.furniture.filter((f) => f.uid !== target.uid),
        inventory: { ...s.inventory, [target.itemId]: (s.inventory[target.itemId] ?? 0) + 1 },
        selectedPlacedUid: null,
        layoutVersion: s.layoutVersion + 1,
      });
      if (meta) showToast(`Đã cất ${meta.name} vào Kho đồ!`);
    },

    sellSelectedFurniture(): void {
      const s = getState();
      const target = s.furniture.find((f) => f.uid === s.selectedPlacedUid);
      if (!target) return;
      const meta = CATALOG_MAP.get(target.itemId);
      if (meta && isInventoryItemLockedFromSale(meta)) {
        return showToast(`🔒 ${UNSELLABLE_PLATINUM_TOOLTIP}! Hãy cất vào Kho đồ nếu muốn dời.`);
      }
      const refund = Math.floor((meta?.priceCoins ?? 0) * SELL_REFUND_RATIO);
      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, refund);
      setState({
        coins: repaid.coins,
        unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        furniture: s.furniture.filter((f) => f.uid !== target.uid),
        selectedPlacedUid: null,
        layoutVersion: s.layoutVersion + 1,
      });
      if (repaid.repaidDebt > 0) {
        showToast(
          `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
        );
      } else {
        showToast(`Đã bán ${meta?.name ?? 'nội thất'} (+${refund.toLocaleString('vi-VN')} Xu)`);
      }
    },

    cancelDraft(): void {
      const s = getState();
      setState(
        {
          selectedPlacedUid: null,
          draft: { ...s.draft, mode: 'none', itemId: null, placedUid: null, touchAnchored: false },
        },
        true
      );
    },
  };
}
