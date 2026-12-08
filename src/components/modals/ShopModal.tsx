import { Coins, Lock, PackagePlus, Sparkles, Star, Store } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CONSUMABLE_ITEMS, SHOP_ITEMS, THEME_TABS } from '../../data/shopItems';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { FurnitureCategory, ThemeId } from '../../types/game';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// ĐẠI SIÊU THỊ 126+ VẬT PHẨM (6 CHỦ ĐỀ) + 4 VẬT PHẨM TIÊU HAO (2 CỘT NGANG)
// ============================================================================

type CategoryFilter = 'consumables' | 'all' | 'cook_counter' | 'table_chair' | 'decor_wc' | 'surface';

export const ShopModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const zingStars = useGameStore((s) => s.zingStars);
  const consumables = useGameStore((s) => s.consumables);
  const floorId = useGameStore((s) => s.floorId);
  const wallId = useGameStore((s) => s.wallId);
  const ownedSurfaces = useGameStore((s) => s.ownedSurfaces);

  const [catFilter, setCatFilter] = useState<CategoryFilter>('all');
  const [themeFilter, setThemeFilter] = useState<ThemeId | 'all'>('all');

  const filteredFurniture = useMemo(() => {
    const matchCategory = (cat: FurnitureCategory): boolean => {
      if (catFilter === 'cook_counter') return cat === 'stove' || cat === 'counter';
      if (catFilter === 'table_chair') return cat === 'table' || cat === 'chair';
      if (catFilter === 'decor_wc') return cat === 'decor' || cat === 'wc';
      if (catFilter === 'surface') return cat === 'floor' || cat === 'wall';
      return true;
    };
    return SHOP_ITEMS.filter(
      (item) =>
        (themeFilter === 'all' || item.theme === themeFilter) && matchCategory(item.category)
    );
  }, [catFilter, themeFilter]);

  if (activeModal !== 'shop') return null;

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        Nhóm hàng hóa
      </div>
      {(
        [
          ['all', 'Tất cả nội thất (126)'],
          ['consumables', 'Vật phẩm hỗ trợ (4)'],
          ['cook_counter', 'Bếp & Quầy ăn'],
          ['table_chair', 'Bàn & Ghế ngồi'],
          ['decor_wc', 'Trang trí & WC'],
          ['surface', 'Gạch sàn & Tường'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setCatFilter(id)}
          className={`min-h-8 px-2.5 py-1 rounded-xl text-left text-xs font-bold border cursor-pointer ${
            catFilter === id
              ? 'bg-[#4A2E1B] text-[#FEF3C7] border-[#4A2E1B]'
              : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
          }`}
        >
          {label}
        </button>
      ))}

      {catFilter !== 'consumables' && (
        <>
          <div className="mt-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
            6 Bộ chủ đề
          </div>
          {THEME_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setThemeFilter(t.id)}
              className={`min-h-8 px-2.5 py-1 rounded-xl text-left text-xs font-bold border cursor-pointer ${
                themeFilter === t.id
                  ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                  : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </>
      )}
    </>
  );

  return (
    <LandscapeModal
      title="Đại Siêu Thị Nội Thất & Vật Phẩm Hỗ Trợ"
      icon={<Store className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      {catFilter === 'consumables' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CONSUMABLE_ITEMS.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl p-3 border-2 border-[#5C3A21]/40 bg-white flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-sm text-[#4A2E1B]">{c.name}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#FEF3C7] text-[#9A3412]">
                    Đang có: ×{consumables[c.id] ?? 0}
                  </span>
                </div>
                <p className="text-xs text-[#5C3A21] mt-1">{c.description}</p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {c.priceCoins && (
                  <button
                    type="button"
                    disabled={coins < c.priceCoins}
                    onClick={() => gameActions.buyConsumable(c.id, false)}
                    className={`flex-1 min-h-9 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1 ${
                      coins >= c.priceCoins
                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                        : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" /> Mua ({c.priceCoins} Xu)
                  </button>
                )}
                {c.priceStars && (
                  <button
                    type="button"
                    disabled={zingStars < c.priceStars}
                    onClick={() => gameActions.buyConsumable(c.id, true)}
                    className={`min-h-9 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1 ${
                      zingStars >= c.priceStars
                        ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white border-[#4A2E1B] cursor-pointer'
                        : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" /> {c.priceStars} Sao
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {filteredFurniture.map((item) => {
            const locked = level < item.unlockLevel;
            const isSurface = item.category === 'floor' || item.category === 'wall';
            const isEquipped = item.id === floorId || item.id === wallId;
            const isOwnedSurface = ownedSurfaces.includes(item.id);
            const canAfford = coins >= item.priceCoins || isOwnedSurface;

            return (
              <div
                key={item.id}
                className={`rounded-2xl p-2.5 border-2 flex flex-col justify-between gap-2 ${
                  locked
                    ? 'bg-[#F5F5F4] border-[#A8A29E]/70 opacity-85'
                    : 'bg-white border-[#5C3A21]/35'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className="w-11 h-11 rounded-xl border-2 border-[#4A2E1B] shrink-0 shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${item.primaryColor}, ${item.secondaryColor})`,
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">
                        {item.name}
                      </h3>
                      <span className="text-[11px] font-bold text-[#7E22CE] flex items-center gap-0.5 shrink-0">
                        <Sparkles className="w-3 h-3" /> +{item.luxury}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7C5134] line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#5C3A21]/15">
                  {locked ? (
                    <span className="text-xs font-bold text-[#9F1239] flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> Mở ở Cấp {item.unlockLevel}
                    </span>
                  ) : (
                    <span className="text-xs font-extrabold text-[#B45309] flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      {isOwnedSurface ? 'Đã mua' : `${item.priceCoins.toLocaleString('vi-VN')} Xu`}
                    </span>
                  )}

                  <div className="flex items-center gap-1.5">
                    {!isSurface && !locked && (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => gameActions.buyFurnitureToInventory(item.id)}
                        title="Mua cất vào Kho đồ"
                        className={`min-h-9 px-2.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${
                          canAfford
                            ? 'bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#4A2E1B] border-[#5C3A21] cursor-pointer'
                            : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                        }`}
                      >
                        <PackagePlus className="w-3.5 h-3.5" /> Kho
                      </button>
                    )}

                    <button
                      type="button"
                      data-tutorial={item.id === 'chair_vn_wood' ? 'shop-place-starter' : undefined}
                      disabled={locked || !canAfford || isEquipped}
                      onClick={() => gameActions.startPlaceFromCatalog(item.id)}
                      className={`min-h-9 px-3 rounded-xl border text-xs font-extrabold ${
                        isEquipped
                          ? 'bg-[#FDECC8] text-[#EA580C] border-[#EA580C]'
                          : !locked && canAfford
                            ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                            : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                      }`}
                    >
                      {isEquipped ? 'Đang dùng' : isSurface ? 'Ốp ngay' : 'Đặt quán'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </LandscapeModal>
  );
};
