import { EXPANSION_TIERS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { getRotatedSpan } from '../engine/isoMath';
import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { canAffordPositivePurchase } from './financeAndPayroll';
import { computeLuxuryScore } from './placementHelpers';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS ỐP SÀN/TƯỜNG & MỞ RỘNG 10 MỐC MẶT BẰNG (CHẶN XÀI ÂM TIỀN)
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createExpansionAndSurfaceActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void
) {
  return {
    applySurface(meta: FurnitureCatalogItem): void {
      const s = getState();
      const owned = s.ownedSurfaces.includes(meta.id);
      if (!owned && !canAffordPositivePurchase(s.coins, meta.priceCoins)) {
        return showToast(`Cần ${meta.priceCoins.toLocaleString('vi-VN')} Xu dương để mua ${meta.name}!`);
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
        if (!canAffordPositivePurchase(s.coins, tierInfo.priceCoins)) {
          return showToast(`Chưa đủ ${tierInfo.priceCoins.toLocaleString('vi-VN')} Xu dương!`);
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
  };
}
