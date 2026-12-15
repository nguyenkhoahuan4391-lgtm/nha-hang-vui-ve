import { Hammer, MapPin, Package, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { GACHA_RARITY_META } from '../../data/gachaBoxes';
import { CONSUMABLE_ITEMS } from '../../data/shopItems';
import { gameActions, useGameStore } from '../../store/useGameStore';
import {
  getCategoryLabelVi,
  getFurnitureOriginBadge,
  getFurnitureStatChips,
  getPlacementZoneLabelVi,
  getRegularItemFunctionSummary,
  getStatChipClassName,
} from '../../utils/furnitureDetails';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// MODAL KHO ĐỒ 2 CỘT NGANG V2.1.5: ĐẦY ĐỦ CHỈ SỐ, VÙNG ĐẶT & SKILL/NỘI TẠI
// ============================================================================

export const InventoryModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const inventory = useGameStore((s) => s.inventory);
  const consumables = useGameStore((s) => s.consumables);
  const [tab, setTab] = useState<'furniture' | 'consumables'>('furniture');

  if (activeModal !== 'inventory') return null;

  const storedItems = Object.entries(inventory)
    .filter(([, count]) => count > 0)
    .map(([itemId, count]) => ({ meta: CATALOG_MAP.get(itemId), count }))
    .filter((entry): entry is { meta: NonNullable<typeof entry.meta>; count: number } =>
      Boolean(entry.meta)
    )
    .sort((a, b) => {
      const rarA = a.meta.gachaRarity ? 0 : 1;
      const rarB = b.meta.gachaRarity ? 0 : 1;
      if (rarA !== rarB) return rarA - rarB;
      return a.meta.unlockLevel - b.meta.unlockLevel || a.meta.priceCoins - b.meta.priceCoins;
    });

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
        Mỗi món hiển thị đầy đủ chỉ số, vùng đặt hợp lệ và Skill/Nội tại đặc biệt trước khi bạn đặt ra quán.
      </div>
    </>
  );

  return (
    <LandscapeModal
      title="Kho Đồ Nhà Hàng"
      icon={<Package className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      {tab === 'furniture' ? (
        storedItems.length === 0 ? (
          <div className="py-10 text-center text-xs font-bold text-[#7C5134]">
            Kho nội thất đang trống. Bạn có thể mua đồ từ Cửa hàng hoặc cất đồ đang bày trong quán vào đây.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {storedItems.map(({ meta, count }) => {
              const rm =
                meta.gachaRarity && meta.gachaRarity !== 'common'
                  ? GACHA_RARITY_META[meta.gachaRarity]
                  : null;
              const origin = getFurnitureOriginBadge(meta);
              const chips = getFurnitureStatChips(meta);

              return (
                <div
                  key={meta.id}
                  data-testid={`inv-card-${meta.id}`}
                  style={rm ? { borderColor: rm.border, backgroundColor: rm.bg } : undefined}
                  className={`rounded-2xl p-2.5 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2 ${
                    rm ? 'ring-1 ring-inset ring-white/75' : ''
                  }`}
                >
                  {/* Header: Artwork + Tên + Số lượng + Độ hiếm/Lễ hội */}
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
                            style={{
                              backgroundColor: origin.bg,
                              color: origin.text,
                              borderColor: origin.border,
                            }}
                            className="px-1.5 py-0.2 rounded border text-[10px] font-extrabold"
                          >
                            {origin.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Toàn bộ chỉ số gốc & Vùng đặt hợp lệ */}
                  <div className="flex flex-wrap items-center gap-1 text-[10px] font-extrabold">
                    {chips.map((c) => (
                      <span
                        key={c.label}
                        className={`px-1.5 py-0.5 rounded-md border ${getStatChipClassName(c.tone)}`}
                      >
                        {c.label}
                      </span>
                    ))}
                    <span className="px-1.5 py-0.5 rounded-md bg-[#FFFBEB] text-[#7C5134] border border-[#5C3A21]/25 inline-flex items-center gap-0.5">
                      <MapPin className="w-2.5 h-2.5 text-[#EA580C] shrink-0" />
                      {getPlacementZoneLabelVi(meta.category)}
                    </span>
                  </div>

                  {/* Mô tả đầy đủ Skill / Nội tại đặc biệt (không cắt cụt) */}
                  {meta.passiveTitle ? (
                    <div className="rounded-xl bg-[#FAF5FF]/95 border border-[#9333EA]/40 px-2 py-1.5 space-y-0.5">
                      <div className="text-[10px] font-black text-[#7E22CE] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        Skill: {meta.passiveTitle}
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

                  {/* Nút hành động */}
                  <div className="flex items-center justify-end pt-1 border-t border-[#5C3A21]/15">
                    <button
                      type="button"
                      onClick={() => gameActions.startPlaceFromInventory(meta.id)}
                      className="min-h-8 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <Hammer className="w-3.5 h-3.5" /> Đặt ra quán
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CONSUMABLE_ITEMS.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl p-3 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2"
            >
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
