import { EXPANSION_TIERS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import {
  computeTileBudgetForGridSize,
  createArchitectLayoutFromLegacySquare,
} from '../engine/architect/architectGrid';
import { shiftRestaurantLayoutCenteredOnDoor } from '../engine/expansionShift';
import { getRotatedSpan } from '../engine/isoMath';
import { invalidateWorldLayerCache } from '../engine/worldLayerCache';
import type { FurnitureCatalogItem, GridSize } from '../types/game';
import { canAffordPositivePurchase, enforceActiveStaffCap } from './financeAndPayroll';
import { computeLuxuryScore } from './placementHelpers';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS ỐP SÀN/TƯỜNG & MỞ RỘNG 20 MỐC MẶT BẰNG (TỊNH TIẾN ĐỒ VỈA HÈ THEO TƯỜNG)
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
        const hasOut = s.furniture.some((f) => {
          const m = CATALOG_MAP.get(f.itemId);
          if (!m) return false;
          if (m.category === 'stove') return false;
          const sp = getRotatedSpan(m.width, m.depth, f.rotation);
          const isOutdoor = f.gy >= s.gridSize;
          if (f.gx + sp.spanX > targetSize) return true;
          return !isOutdoor && f.gy + sp.spanY > targetSize;
        });
        if (hasOut) return showToast('Hãy cất đồ ở rìa ngoài trước khi thu nhỏ mặt bằng!');
      }

      const migrated = shiftRestaurantLayoutCenteredOnDoor(
        s.gridSize,
        targetSize,
        s.furniture,
        s.inventory,
        s.floorHazards
      );

      const cappedStaff = enforceActiveStaffCap(s.staff, targetSize);
      const nextArchitectLayout = s.architectLayout.customized
        ? {
            ...s.architectLayout,
            campusSize: Math.max(s.architectLayout.campusSize, targetSize + 5),
            tileBudget: Math.max(s.architectLayout.tileBudget, computeTileBudgetForGridSize(targetSize)),
            revision: s.architectLayout.revision + 1,
          }
        : createArchitectLayoutFromLegacySquare(targetSize, s.floorId, s.wallId);
      invalidateWorldLayerCache();
      setState({
        coins: sandboxFree ? s.coins : s.coins - tierInfo.priceCoins,
        gridSize: targetSize,
        furniture: migrated.furniture,
        inventory: migrated.inventory,
        floorHazards: migrated.floorHazards,
        staff: cappedStaff.staff,
        architectLayout: nextArchitectLayout,
        layoutVersion: s.layoutVersion + 1,
        activeModal: 'none',
      });
      const rescueNote =
        migrated.rescuedCount > 0
          ? ` — đã cất ${migrated.rescuedCount} đồ vướng lối cửa/đèn đường mới vào Kho`
          : '';
      const staffCapNote = ` • Trần nhân sự: ${tierInfo.maxStaff} NV`;
      showToast(`Mặt bằng quán: ${targetSize}×${targetSize} (${tierInfo.name})${staffCapNote}${rescueNote}!`);
    },
  };
}
