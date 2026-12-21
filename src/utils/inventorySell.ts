import { SELL_REFUND_RATIO } from '../constants/balance';
import { GACHA_BOXES } from '../data/gachaBoxes';
import type { FurnitureCatalogItem } from '../types/game';

// ============================================================================
// GIÁ BÁN LẠI VẬT PHẨM TRONG KHO ĐỒ V2.2.0 (50% GIÁ MUA HOẶC 50% GIÁ HÒM MỞ RA)
// ============================================================================

export function findSourceGachaBoxForItem(itemId: string) {
  return (
    GACHA_BOXES.find((box) =>
      box.rewards.some((r) => r.kind === 'furniture' && r.targetId === itemId && r.rarity !== 'common')
    ) ?? null
  );
}

export const UNSELLABLE_PLATINUM_TOOLTIP = 'Vật phẩm Danh vọng không thể bán';

export function isInventoryItemLockedFromSale(item: FurnitureCatalogItem): boolean {
  return Boolean(item.unsellable || item.isAchievementExclusive);
}

export function getInventoryItemSellPrice(item: FurnitureCatalogItem): number {
  if (item.unsellable || item.isAchievementExclusive) return 0;
  if (item.gachaRarity && item.gachaRarity !== 'common') {
    const sourceBox = findSourceGachaBoxForItem(item.id);
    if (sourceBox) {
      return Math.max(1, Math.floor(sourceBox.priceCoins * SELL_REFUND_RATIO));
    }
  }
  return Math.max(1, Math.floor(item.priceCoins * SELL_REFUND_RATIO));
}

export function needsRareSellConfirmation(item: FurnitureCatalogItem): boolean {
  return Boolean((item.gachaRarity && item.gachaRarity !== 'common') || item.seasonId);
}

export function buildRareSellConfirmMessage(
  item: FurnitureCatalogItem,
  qty: number,
  totalCoins: number
): string {
  const formatted = totalCoins.toLocaleString('vi-VN');
  if (item.gachaRarity && item.gachaRarity !== 'common') {
    return `Bạn có chắc muốn bán ${item.name} ×${qty} để nhận +${formatted} Xu? Đồ độc quyền chỉ nhận lại được qua Quay Hòm!`;
  }
  return `Bạn có chắc muốn bán ${item.name} ×${qty} để nhận +${formatted} Xu? Đồ lễ hội chỉ có thể mua lại khi tới mùa sự kiện!`;
}
