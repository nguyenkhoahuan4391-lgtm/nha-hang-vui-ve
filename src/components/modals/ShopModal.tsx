import { Coins, Lock, PackagePlus, Sparkles, Star, Store, Users } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { SEASONAL_DECOR_ITEMS } from '../../data/seasonalEvents';
import { CONSUMABLE_ITEMS, SHOP_ITEMS, THEME_TABS } from '../../data/shopItems';
import { getTableMaxSeats } from '../../engine/diningHelpers';
import { isSeasonalDecorBuyable } from '../../engine/seasonEngine';
import { canAffordPositivePurchase } from '../../store/financeAndPayroll';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { FurnitureCategory, ThemeId } from '../../types/game';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// ĐẠI SIÊU THỊ V2.0.1: SẮP XẾP TỪ TRÊN XUỐNG, 5 BỘ LỌC TRẠNG THÁI & HÌNH VẼ THẬT
// ============================================================================

type CategoryFilter = 'consumables' | 'all' | 'cook_counter' | 'table_chair' | 'decor_wc' | 'surface';
type ShopStatusFilter = 'all' | 'unlocked' | 'locked' | 'owned' | 'unowned';

const STATUS_PILLS: readonly { id: ShopStatusFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'unlocked', label: 'Đã mở khóa' },
  { id: 'locked', label: 'Chưa mở khóa' },
  { id: 'owned', label: 'Đã có' },
  { id: 'unowned', label: 'Chưa có' },
];

export const ShopModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const zingStars = useGameStore((s) => s.zingStars);
  const consumables = useGameStore((s) => s.consumables);
  const furniture = useGameStore((s) => s.furniture);
  const inventory = useGameStore((s) => s.inventory);
  const floorId = useGameStore((s) => s.floorId);
  const wallId = useGameStore((s) => s.wallId);
  const ownedSurfaces = useGameStore((s) => s.ownedSurfaces);

  const [catFilter, setCatFilter] = useState<CategoryFilter>('all');
  const [themeFilter, setThemeFilter] = useState<ThemeId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ShopStatusFilter>('all');

  const ownedCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const placed of furniture) counts.set(placed.itemId, (counts.get(placed.itemId) ?? 0) + 1);
    for (const [itemId, invQty] of Object.entries(inventory)) {
      if (invQty > 0) counts.set(itemId, (counts.get(itemId) ?? 0) + invQty);
    }
    for (const surfId of ownedSurfaces) counts.set(surfId, Math.max(1, counts.get(surfId) ?? 0));
    counts.set(floorId, Math.max(1, counts.get(floorId) ?? 0));
    counts.set(wallId, Math.max(1, counts.get(wallId) ?? 0));
    return counts;
  }, [furniture, inventory, ownedSurfaces, floorId, wallId]);

  const baseCategoryList = useMemo(() => {
    const matchCategory = (cat: FurnitureCategory): boolean =>
      catFilter === 'cook_counter' ? cat === 'stove' || cat === 'counter'
        : catFilter === 'table_chair' ? cat === 'table' || cat === 'chair'
        : catFilter === 'decor_wc' ? cat === 'decor' || cat === 'wc'
        : catFilter === 'surface' ? cat === 'floor' || cat === 'wall'
        : true;
    const pool = [...SEASONAL_DECOR_ITEMS.filter((it) => isSeasonalDecorBuyable(it.seasonId)), ...SHOP_ITEMS];
    return pool.filter((item) => (themeFilter === 'all' || item.theme === themeFilter) && matchCategory(item.category));
  }, [catFilter, themeFilter]);

  // Lọc theo 5 trạng thái & Sắp xếp từ trên xuống: Đã mở khóa (Lv tăng -> Xu -> Luxury) -> Chưa mở khóa (Lv tăng -> Xu)
  const sortedFurniture = useMemo(() => {
    const filtered = baseCategoryList.filter((item) => {
      const unlocked = level >= item.unlockLevel;
      const ownedQty = ownedCountMap.get(item.id) ?? 0;
      if (statusFilter === 'unlocked') return unlocked;
      if (statusFilter === 'locked') return !unlocked;
      if (statusFilter === 'owned') return ownedQty > 0;
      if (statusFilter === 'unowned') return ownedQty === 0;
      return true;
    });

    return [...filtered].sort((a, b) => {
      const unA = level >= a.unlockLevel ? 0 : 1;
      const unB = level >= b.unlockLevel ? 0 : 1;
      if (unA !== unB) return unA - unB;
      if (a.unlockLevel !== b.unlockLevel) return a.unlockLevel - b.unlockLevel;
      if (a.priceCoins !== b.priceCoins) return a.priceCoins - b.priceCoins;
      return a.luxury - b.luxury;
    });
  }, [baseCategoryList, level, ownedCountMap, statusFilter]);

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
          {CONSUMABLE_ITEMS.map((c) => {
            const canBuyCoin = c.priceCoins ? canAffordPositivePurchase(coins, c.priceCoins) : false;
            return (
              <div key={c.id} className="rounded-2xl p-3 border-2 border-[#5C3A21]/40 bg-white flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-[#4A2E1B]">{c.name}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#FEF3C7] text-[#9A3412]">
                      Đang có: x{consumables[c.id] ?? 0}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C3A21] mt-1">{c.description}</p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  {c.priceCoins && (
                    <button
                      type="button"
                      disabled={!canBuyCoin}
                      onClick={() => gameActions.buyConsumable(c.id, false)}
                      className={`flex-1 min-h-9 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1 ${
                        canBuyCoin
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
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Thanh Bộ lọc Trạng thái (Filter Pills) */}
          <div
            role="group"
            aria-label="Bộ lọc trạng thái nội thất"
            className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#5C3A21]/15"
          >
            {STATUS_PILLS.map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`min-h-8 px-3 py-1 rounded-full border text-xs font-extrabold cursor-pointer transition-colors ${
                  statusFilter === pill.id
                    ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                    : 'bg-[#FDECC8]/75 hover:bg-[#FDE68A] text-[#4A2E1B] border-[#5C3A21]/35'
                }`}
              >
                {pill.label}
              </button>
            ))}
            <span className="ml-auto text-[11px] font-bold text-[#7C5134]">
              Hiển thị: {sortedFurniture.length} món
            </span>
          </div>

          {sortedFurniture.length === 0 ? (
            <div className="py-10 text-center text-xs font-bold text-[#7C5134]">
              Không có nội thất nào khớp bộ lọc trạng thái hiện tại.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {sortedFurniture.map((item) => {
                const locked = level < item.unlockLevel;
                const isSurface = item.category === 'floor' || item.category === 'wall';
                const isEquipped = item.id === floorId || item.id === wallId;
                const isOwnedSurface = ownedSurfaces.includes(item.id) || isEquipped;
                const ownedQty = ownedCountMap.get(item.id) ?? 0;
                const canAfford = canAffordPositivePurchase(coins, item.priceCoins) || isOwnedSurface;

                return (
                  <div
                    key={item.id}
                    data-shop-unlocked={locked ? '0' : '1'}
                    data-shop-level={item.unlockLevel}
                    className={`rounded-2xl p-2.5 border-2 flex flex-col justify-between gap-2 ${
                      locked
                        ? 'bg-[#F5F5F4] border-[#A8A29E]/70 opacity-88'
                        : 'bg-white border-[#5C3A21]/35'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <FurnitureArtwork item={item} size={48} />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">
                            {item.name}
                          </h3>
                          <span className="text-[11px] font-bold text-[#7E22CE] flex items-center gap-0.5 shrink-0">
                            <Sparkles className="w-3 h-3" /> +{item.luxury}
                          </span>
                        </div>

                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                          <span className="px-1.5 py-0.2 rounded bg-[#FDECC8] text-[#7C5134]">
                            {item.seasonId ? 'Mùa lễ hội' : `Lv.${item.unlockLevel}`}
                          </span>
                          {item.category === 'table' && (
                            <span className="px-1.5 py-0.2 rounded bg-[#E0F2FE] text-[#0369A1] border border-[#0284C7]/35 flex items-center gap-0.5">
                              <Users className="w-2.5 h-2.5" /> Tối đa {getTableMaxSeats(item)} khách
                            </span>
                          )}
                          {ownedQty > 0 && (
                            <span className="px-1.5 py-0.2 rounded bg-[#DCFCE7] text-[#15803D] border border-[#16A34A]/35">
                              Đang có: x{ownedQty}
                            </span>
                          )}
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
                          {isOwnedSurface ? 'Đã sở hữu' : `${item.priceCoins.toLocaleString('vi-VN')} Xu`}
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
        </div>
      )}
    </LandscapeModal>
  );
};
