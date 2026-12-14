import { EXPANSION_TIERS, SELL_REFUND_RATIO } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { soundEngine } from '../engine/audio';
import { getRotatedSpan, rotateDirectionCW } from '../engine/isoMath';
import type { FurnitureCatalogItem, GridSize, PlacedFurniture } from '../types/game';
import { canPlaceFurnitureAt, computeLuxuryScore, findInitialPlacementTile } from './placementHelpers';
import { createSimTickActions } from './simTickActions';
import type { GameStoreState } from './useGameStore';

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
  const simTick = createSimTickActions(getState, setState, pushFloatingText);

  return {
    ...simTick,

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
      if (s.level < meta.unlockLevel) return showToast(`Mở khóa ở Cấp ${meta.unlockLevel}!`);
      if (meta.category === 'floor' || meta.category === 'wall') return this.applySurface(meta);
      if (s.coins < meta.priceCoins) {
        return showToast(`Chưa đủ ${meta.priceCoins.toLocaleString('vi-VN')} Xu!`);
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
      if (s.level < meta.unlockLevel) return showToast(`Mở khóa ở Cấp ${meta.unlockLevel}!`);
      if (meta.category === 'floor' || meta.category === 'wall') return this.applySurface(meta);
      if (s.coins < meta.priceCoins) {
        return showToast(`Chưa đủ ${meta.priceCoins.toLocaleString('vi-VN')} Xu!`);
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
      if (!canPlaceFurnitureAt(s.gridSize, s.furniture, meta, item.gx, item.gy, nextRot, item.uid)) {
        return showToast('Không đủ khoảng trống để xoay vật phẩm tại vị trí này!');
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
      if (!canPlaceFurnitureAt(s.gridSize, s.furniture, meta, gx, gy, draft.rotation, ignoreUid)) {
        return showToast('Ô này đã vướng vật cản hoặc nằm ngoài mặt bằng quán!');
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
        if (s.coins < meta.priceCoins) {
          return showToast(`Chưa đủ ${meta.priceCoins.toLocaleString('vi-VN')} Xu!`);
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
      const refund = Math.floor((meta?.priceCoins ?? 0) * SELL_REFUND_RATIO);
      setState({
        coins: s.coins + refund,
        furniture: s.furniture.filter((f) => f.uid !== target.uid),
        selectedPlacedUid: null,
        layoutVersion: s.layoutVersion + 1,
      });
      showToast(`Đã bán ${meta?.name ?? 'nội thất'} (+${refund.toLocaleString('vi-VN')} Xu)`);
    },

    applySurface(meta: FurnitureCatalogItem): void {
      const s = getState();
      const owned = s.ownedSurfaces.includes(meta.id);
      if (!owned && s.coins < meta.priceCoins) {
        return showToast(`Cần ${meta.priceCoins.toLocaleString('vi-VN')} Xu để mua ${meta.name}!`);
      }
      setState({
        coins: owned ? s.coins : s.coins - meta.priceCoins,
        ownedSurfaces: owned ? s.ownedSurfaces : [...s.ownedSurfaces, meta.id],
        floorId: meta.category === 'floor' ? meta.id : s.floorId,
        wallId: meta.category === 'wall' ? meta.id : s.wallId,
      });
      showToast(`Đã ốp ${meta.name}!`);
    },

    expandToTier(targetSize: GridSize, sandboxFree = false): void {
      const s = getState();
      const tierInfo = EXPANSION_TIERS.find((t) => t.size === targetSize);
      if (!tierInfo) return;

      if (!sandboxFree) {
        const lux = computeLuxuryScore(s);
        if (s.level < tierInfo.requiredLevel) return showToast(`Cần Cấp ${tierInfo.requiredLevel}!`);
        if (lux < tierInfo.requiredLuxury) return showToast(`Cần Độ sang trọng ${tierInfo.requiredLuxury}!`);
        if (s.coins < tierInfo.priceCoins) {
          return showToast(`Chưa đủ ${tierInfo.priceCoins.toLocaleString('vi-VN')} Xu!`);
        }
      }
      if (targetSize < s.gridSize) {
        const hasOut = s.furniture.some((f) => {
          const m = CATALOG_MAP.get(f.itemId);
          if (!m) return false;
          const sp = getRotatedSpan(m.width, m.depth, f.rotation);
          return f.gx + sp.spanX > targetSize || f.gy + sp.spanY > targetSize;
        });
        if (hasOut) return showToast('Hãy cất đồ ở rìa ngoài trước khi thu nhỏ mặt bằng!');
      }

      setState({
        coins: sandboxFree ? s.coins : s.coins - tierInfo.priceCoins,
        gridSize: targetSize,
        layoutVersion: s.layoutVersion + 1,
        activeModal: 'none',
      });
      showToast(`Mặt bằng quán hiện tại: ${targetSize}×${targetSize} (${tierInfo.name})!`);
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
