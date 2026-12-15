import { EXPANSION_TIERS, SIDEWALK_TOTAL_ROWS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { getRotatedSpan } from '../engine/isoMath';
import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { canAffordPositivePurchase } from './financeAndPayroll';
import { computeLuxuryScore, rescueDoorwayBlockedFurniture } from './placementHelpers';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS ỐP SÀN/TƯỜNG & MỞ RỘNG 20 MỐC MẶT BẰNG (8×8 ➔ 46×46, CÁCH 5 LEVEL)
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
        if (s.zingStars < tierInfo.requiredStars) {
          return showToast(`Cần đạt mốc ${tierInfo.requiredStars} Zing Sao!`);
        }
        if (lux < tierInfo.requiredLuxury) return showToast(`Cần Độ sang trọng ${tierInfo.requiredLuxury}!`);
        if (!canAffordPositivePurchase(s.coins, tierInfo.priceCoins)) {
          return showToast(`Chưa đủ ${tierInfo.priceCoins.toLocaleString('vi-VN')} Xu dương!`);
        }
      }
      if (targetSize < s.gridSize) {
        const maxGy = targetSize + SIDEWALK_TOTAL_ROWS;
        const hasOut = s.furniture.some((f) => {
          const m = CATALOG_MAP.get(f.itemId);
          if (!m) return false;
          const sp = getRotatedSpan(m.width, m.depth, f.rotation);
          return f.gx + sp.spanX > targetSize || f.gy + sp.spanY > maxGy;
        });
        if (hasOut) return showToast('Hãy cất đồ ở rìa ngoài trước khi thu nhỏ mặt bằng!');
      }

      const rescued = rescueDoorwayBlockedFurniture(targetSize, s.furniture, s.inventory);
      setState({
        coins: sandboxFree ? s.coins : s.coins - tierInfo.priceCoins,
        gridSize: targetSize,
        furniture: rescued.furniture,
        inventory: rescued.inventory,
        layoutVersion: s.layoutVersion + 1,
        activeModal: 'none',
      });
      const rescueNote =
        rescued.rescuedCount > 0 ? ` (đã cất ${rescued.rescuedCount} đồ chắn cửa vào Kho)` : '';
      showToast(`Mặt bằng quán hiện tại: ${targetSize}×${targetSize} (${tierInfo.name})${rescueNote}!`);
    },
  };
}
