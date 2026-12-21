import { AlertTriangle, Coins, Hammer, Lock, MapPin, Minus, Package, Plus, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { GACHA_RARITY_META } from '../../data/gachaBoxes';
import { CONSUMABLE_ITEMS } from '../../data/shopItems';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { FurnitureCatalogItem } from '../../types/game';
import {
  getCategoryLabelVi,
  getFurnitureOriginBadge,
  getFurnitureStatChips,
  getPlacementZoneLabelVi,
  getRegularItemFunctionSummary,
  getStatChipClassName,
} from '../../utils/furnitureDetails';
import {
  buildRareSellConfirmMessage,
  getInventoryItemSellPrice,
  isInventoryItemLockedFromSale,
  needsRareSellConfirmation,
  UNSELLABLE_PLATINUM_TOOLTIP,
} from '../../utils/inventorySell';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// MODAL KHO ĐỒ 2 CỘT NGANG V2.2.0: CHỈ SỐ, SKILL & BÁN VẬT PHẨM (HOÀN 50% XU)
// ============================================================================

export const InventoryModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const inventory = useGameStore((s) => s.inventory);
  const consumables = useGameStore((s) => s.consumables);
  const [tab, setTab] = useState<'furniture' | 'consumables'>('furniture');
  const [sellingId, setSellingId] = useState<string | null>(null);
  const [sellQty, setSellQty] = useState(1);
  const [confirmRareTarget, setConfirmRareTarget] = useState<{
    meta: FurnitureCatalogItem;
    qty: number;
    totalCoins: number;
  } | null>(null);

  if (activeModal !== 'inventory') return null;

  const storedItems = Object.entries(inventory)
    .filter(([, count]) => count > 0)
    .map(([itemId, count]) => ({ meta: CATALOG_MAP.get(itemId), count }))
    .filter((entry): entry is { meta: NonNullable<typeof entry.meta>; count: number } =>
      Boolean(entry.meta)
    )
    .sort((a, b) => {
      const rarA = a.meta.isAchievementExclusive ? 0 : a.meta.gachaRarity ? 1 : 2;
      const rarB = b.meta.isAchievementExclusive ? 0 : b.meta.gachaRarity ? 1 : 2;
      if (rarA !== rarB) return rarA - rarB;
      return a.meta.unlockLevel - b.meta.unlockLevel || a.meta.priceCoins - b.meta.priceCoins;
    });

  const handleOpenSell = (meta: FurnitureCatalogItem, maxCount: number) => {
    const unitPrice = getInventoryItemSellPrice(meta);
    if (maxCount === 1) {
      if (needsRareSellConfirmation(meta)) {
        setConfirmRareTarget({ meta, qty: 1, totalCoins: unitPrice });
      } else {
        gameActions.sellInventoryItem(meta.id, 1);
      }
      return;
    }
    setSellingId(meta.id);
    setSellQty(1);
  };

  const handleTriggerSellQty = (meta: FurnitureCatalogItem, maxCount: number) => {
    const clamped = Math.min(maxCount, Math.max(1, sellQty));
    const totalCoins = getInventoryItemSellPrice(meta) * clamped;
    if (needsRareSellConfirmation(meta)) {
      setConfirmRareTarget({ meta, qty: clamped, totalCoins });
      return;
    }
    gameActions.sellInventoryItem(meta.id, clamped);
    setSellingId(null);
  };

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        Danh mục kho
      </div>
      <button
        type="button"
        onClick={() => setTab('furniture')}
        className={`min-h-9 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
          tab === 'furniture'
            ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
            : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30'
        }`}
      >
        Nội thất cất kho ({storedItems.length})
      </button>
      <button
        type="button"
        onClick={() => setTab('consumables')}
        className={`min-h-9 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
          tab === 'consumables'
            ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
            : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30'
        }`}
      >
        Vật phẩm hỗ trợ (4)
      </button>
      <div className="mt-auto pt-2 border-t border-[#5C3A21]/20 text-[10px] font-semibold text-[#7C5134] leading-snug">
        Bán lại đồ Shop/Lễ hội hoàn 50% giá mua; bán đồ Độc quyền hoàn 50% giá Hòm mở ra món đó.
      </div>
    </>
  );

  return (
    <LandscapeModal
      title="Kho Đồ Nhà Hàng"
      icon={<Package className="w-5 h-5" />}
      onClose={() => {
        setSellingId(null);
        setConfirmRareTarget(null);
        gameActions.setActiveModal('none');
      }}
      sidebar={sidebar}
    >
      {/* Hộp thoại xác nhận chống bấm nhầm cho đồ Độc quyền Hòm / Đồ Lễ hội */}
      {confirmRareTarget && (
        <div
          role="alertdialog"
          data-testid="inv-sell-confirm-dialog"
          className="mb-2.5 rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-3 space-y-2 shadow-sm"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
            <p className="text-xs font-extrabold text-[#7F1D1D] leading-snug">
              {buildRareSellConfirmMessage(
                confirmRareTarget.meta,
                confirmRareTarget.qty,
                confirmRareTarget.totalCoins
              )}
            </p>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmRareTarget(null)}
              className="min-h-8 px-3 rounded-xl bg-white border border-[#5C3A21]/40 text-xs font-bold text-[#5C3A21] cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              data-testid="inv-sell-confirm-btn"
              onClick={() => {
                gameActions.sellInventoryItem(confirmRareTarget.meta.id, confirmRareTarget.qty);
                setConfirmRareTarget(null);
                setSellingId(null);
              }}
              className="min-h-8 px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white border border-[#4A2E1B] text-xs font-black cursor-pointer"
            >
              Xác nhận bán (+{confirmRareTarget.totalCoins.toLocaleString('vi-VN')} Xu)
            </button>
          </div>
        </div>
      )}

      {tab === 'furniture' ? (
        storedItems.length === 0 ? (
          <div className="py-10 text-center text-xs font-bold text-[#7C5134]">
            Kho nội thất đang trống. Bạn có thể mua đồ từ Cửa hàng hoặc cất đồ đang bày trong quán vào đây.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {storedItems.map(({ meta, count }) => {
              const isLockedSale = isInventoryItemLockedFromSale(meta);
              const rm =
                meta.gachaRarity && meta.gachaRarity !== 'common'
                  ? GACHA_RARITY_META[meta.gachaRarity]
                  : null;
              const origin = getFurnitureOriginBadge(meta);
              const chips = getFurnitureStatChips(meta);
              const unitSell = getInventoryItemSellPrice(meta);
              const isPickingQty = !isLockedSale && sellingId === meta.id && count > 1;
              const clampedQty = Math.min(count, Math.max(1, sellQty));

              return (
                <div
                  key={meta.id}
                  data-testid={`inv-card-${meta.id}`}
                  style={
                    isLockedSale
                      ? { borderColor: '#10B981', backgroundColor: '#ECFDF5' }
                      : rm
                        ? { borderColor: rm.border, backgroundColor: rm.bg }
                        : undefined
                  }
                  className={`rounded-2xl p-2.5 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2 ${
                    isLockedSale
                      ? 'ring-1 ring-inset ring-white/75 luxury-dish-sheen luxury-sheen-platinum'
                      : rm && meta.gachaRarity && meta.gachaRarity !== 'common'
                        ? `ring-1 ring-inset ring-white/75 luxury-dish-sheen luxury-sheen-${meta.gachaRarity}`
                        : ''
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      style={rm ? { borderColor: rm.border } : undefined}
                      className="w-12 h-12 rounded-xl border border-[#5C3A21]/20 bg-white/90 flex items-center justify-center shrink-0"
                    >
                      <FurnitureArtwork item={meta} size={42} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <h3 className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] leading-tight">
                          {meta.name}
                        </h3>
                        <span className="px-1.5 py-0.2 rounded-md bg-[#DCFCE7] text-[#15803D] border border-[#16A34A]/35 text-[11px] font-black shrink-0">
                          ×{count}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="px-1.5 py-0.2 rounded bg-[#FDECC8] text-[#5C3A21] text-[10px] font-extrabold">
                          {getCategoryLabelVi(meta.category)}
                        </span>
                        {origin && (
                          <span
                            style={{ backgroundColor: origin.bg, color: origin.text, borderColor: origin.border }}
                            className="px-1.5 py-0.2 rounded border text-[10px] font-extrabold"
                          >
                            {origin.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 text-[10px] font-extrabold">
                    {chips.map((c) => (
                      <span key={c.label} className={`px-1.5 py-0.5 rounded-md border ${getStatChipClassName(c.tone)}`}>
                        {c.label}
                      </span>
                    ))}
                    <span className="px-1.5 py-0.5 rounded-md bg-[#FFFBEB] text-[#7C5134] border border-[#5C3A21]/25 inline-flex items-center gap-0.5">
                      <MapPin className="w-2.5 h-2.5 text-[#EA580C] shrink-0" />
                      {getPlacementZoneLabelVi(meta.category)}
                    </span>
                  </div>

                  {meta.passiveTitle ? (
                    <div className="rounded-xl bg-[#FAF5FF]/95 border border-[#9333EA]/40 px-2 py-1.5 space-y-0.5">
                      <div className="text-[10px] font-black text-[#7E22CE] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 shrink-0" /> Skill: {meta.passiveTitle}
                      </div>
                      <p className="text-[11px] font-semibold text-[#581C87] leading-snug">
                        {meta.passiveDescription}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] font-medium text-[#5C3A21] leading-snug">
                      {getRegularItemFunctionSummary(meta)}
                    </p>
                  )}

                  {isPickingQty ? (
                    <div className="rounded-xl bg-[#FFFBEB] border border-[#D97706]/50 p-2 space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => setSellQty(Math.max(1, clampedQty - 1))} aria-label="Giảm số lượng bán" className="w-7 h-7 rounded-lg bg-white border border-[#5C3A21]/40 flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                          <span className="min-w-7 text-center text-xs font-black text-[#4A2E1B]">{clampedQty}</span>
                          <button type="button" onClick={() => setSellQty(Math.min(count, clampedQty + 1))} aria-label="Tăng số lượng bán" className="w-7 h-7 rounded-lg bg-white border border-[#5C3A21]/40 flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => setSellQty(count)} className="h-7 px-2 rounded-lg bg-[#FEF3C7] border border-[#D97706]/50 text-[10px] font-black text-[#9A3412] cursor-pointer">Tất cả</button>
                        </div>
                        <span className="text-[11px] font-black text-[#15803D]">+{(unitSell * clampedQty).toLocaleString('vi-VN')} Xu</span>
                      </div>
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => setSellingId(null)} className="min-h-7 px-2.5 rounded-lg bg-white border border-[#5C3A21]/35 text-[11px] font-bold text-[#5C3A21] cursor-pointer">Hủy</button>
                        <button type="button" data-testid={`inv-sell-exec-${meta.id}`} onClick={() => handleTriggerSellQty(meta, count)} className="min-h-7 px-2.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white border border-[#4A2E1B] text-[11px] font-black cursor-pointer">Bán ×{clampedQty}</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#5C3A21]/15">
                      {isLockedSale ? (
                        <span
                          data-testid={`inv-sell-locked-${meta.id}`}
                          title={UNSELLABLE_PLATINUM_TOOLTIP}
                          aria-label={UNSELLABLE_PLATINUM_TOOLTIP}
                          className="min-h-8 px-2 py-1 rounded-xl bg-[#D1FAE5] text-[#065F46] border border-[#10B981] text-[10px] font-black inline-flex items-center gap-1"
                        >
                          <Lock className="w-3 h-3 shrink-0" /> ❖ Bạch Kim — Không thể bán
                        </span>
                      ) : (
                        <button
                          type="button"
                          data-testid={`inv-sell-btn-${meta.id}`}
                          onClick={() => handleOpenSell(meta, count)}
                          className="min-h-8 px-2.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#9A3412] border border-[#D97706] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                        >
                          <Coins className="w-3.5 h-3.5" /> Bán (+{unitSell.toLocaleString('vi-VN')})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => gameActions.startPlaceFromInventory(meta.id)}
                        className="min-h-8 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Hammer className="w-3.5 h-3.5" /> Đặt ra quán
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CONSUMABLE_ITEMS.map((c) => (
            <div key={c.id} className="rounded-2xl p-3 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-[#4A2E1B]">{c.name}</span>
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-[#DCFCE7] text-[#15803D]">
                    ×{consumables[c.id] ?? 0}
                  </span>
                </div>
                <p className="text-xs text-[#5C3A21] mt-1">{c.description}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#5C3A21]/15">
                <span className="text-[11px] font-bold text-[#B45309]">{c.effectLabel}</span>
                {c.id === 'rush_ticket' && (consumables.rush_ticket ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => gameActions.activateRushTicket()}
                    className="min-h-8 px-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
                  >
                    Kích hoạt ngay
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </LandscapeModal>
  );
};
