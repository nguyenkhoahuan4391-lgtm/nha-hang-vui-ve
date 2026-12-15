import { Hammer, Package, Sparkles, Users } from 'lucide-react';
import React, { useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { GACHA_RARITY_META } from '../../data/gachaBoxes';
import { CONSUMABLE_ITEMS } from '../../data/shopItems';
import { getTableMaxSeats } from '../../engine/diningHelpers';
import { gameActions, useGameStore } from '../../store/useGameStore';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// MODAL KHO ĐỒ 2 CỘT NGANG: NỘI THẤT ĐÃ CẤT & VẬT PHẨM TIÊU HAO ĐANG SỞ HỮU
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
    .sort((a, b) => a.meta.unlockLevel - b.meta.unlockLevel || a.meta.priceCoins - b.meta.priceCoins);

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
              const rm = meta.gachaRarity ? GACHA_RARITY_META[meta.gachaRarity] : null;
              return (
                <div
                  key={meta.id}
                  style={rm ? { borderColor: rm.border, backgroundColor: rm.bg } : undefined}
                  className="rounded-2xl p-2.5 border-2 border-[#5C3A21]/35 bg-white flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FurnitureArtwork item={meta} size={46} />
                    <div className="min-w-0">
                      <div className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">
                        {meta.name}
                      </div>
                      <div className="text-[11px] font-bold text-[#15803D] flex flex-wrap items-center gap-1.5">
                        <span>SL: ×{count}</span>
                        <span className="text-[#7E22CE] flex items-center gap-0.5">
                          <Sparkles className="w-3 h-3" /> +{meta.luxury}
                        </span>
                        {meta.category === 'table' && (
                          <span className="px-1.5 py-0.2 rounded bg-[#E0F2FE] text-[#0369A1] text-[10px] flex items-center gap-0.5">
                            <Users className="w-2.5 h-2.5" /> Tối đa {getTableMaxSeats(meta)} khách
                          </span>
                        )}
                      </div>
                      {meta.passiveTitle && (
                        <div className="text-[10px] font-bold text-[#7E22CE] truncate">
                          ✦ {meta.passiveTitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => gameActions.startPlaceFromInventory(meta.id)}
                    className="min-h-9 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Hammer className="w-3.5 h-3.5" /> Đặt ra
                  </button>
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
