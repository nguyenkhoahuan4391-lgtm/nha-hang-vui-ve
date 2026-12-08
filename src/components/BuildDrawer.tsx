import { Archive, Coins, Move, RotateCw, Store, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import { SELL_REFUND_RATIO } from '../constants/balance';
import { CATALOG_MAP, STARTER_CATALOG } from '../constants/starterData';
import { gameActions, useGameStore } from '../store/useGameStore';
import type { FurnitureCatalogItem } from '../types/game';
import { FurnitureArtwork } from './FurnitureArtwork';

// ============================================================================
// KHAY CHẾ ĐỘ XẾP QUÁN GỌN CHO LANDSCAPE 844x390 + THAO TÁC CẢM ỨNG
// ============================================================================

type BuildTab = 'cook' | 'dining' | 'decor' | 'floor' | 'wall' | 'inventory';

const TABS: readonly { id: BuildTab; label: string }[] = [
  { id: 'cook', label: 'Bếp & Quầy' },
  { id: 'dining', label: 'Bàn & Ghế' },
  { id: 'decor', label: 'Trang trí' },
  { id: 'floor', label: 'Sàn' },
  { id: 'wall', label: 'Tường' },
  { id: 'inventory', label: 'Kho đồ' },
];

export const BuildDrawer: React.FC = () => {
  const buildMode = useGameStore((s) => s.buildMode);
  const level = useGameStore((s) => s.level);
  const selectedUid = useGameStore((s) => s.selectedPlacedUid);
  const furniture = useGameStore((s) => s.furniture);
  const inventory = useGameStore((s) => s.inventory);
  const floorId = useGameStore((s) => s.floorId);
  const wallId = useGameStore((s) => s.wallId);
  const ownedSurfaces = useGameStore((s) => s.ownedSurfaces);
  const draft = useGameStore((s) => s.draft);

  const [tab, setTab] = useState<BuildTab>('dining');

  if (!buildMode) return null;

  const selectedPlaced = selectedUid ? furniture.find((f) => f.uid === selectedUid) : null;
  const selectedMeta = selectedPlaced ? CATALOG_MAP.get(selectedPlaced.itemId) : null;

  const filteredItems: FurnitureCatalogItem[] = STARTER_CATALOG.filter((item) => {
    if (tab !== 'inventory' && item.unlockLevel > level + 5) return false;
    if (tab === 'cook') return item.category === 'stove' || item.category === 'counter';
    if (tab === 'dining') return item.category === 'table' || item.category === 'chair';
    if (tab === 'decor') return item.category === 'decor' || item.category === 'wc';
    if (tab === 'floor') return item.category === 'floor';
    if (tab === 'wall') return item.category === 'wall';
    return (inventory[item.id] ?? 0) > 0;
  }).sort((a, b) => {
    const unA = level >= a.unlockLevel ? 0 : 1;
    const unB = level >= b.unlockLevel ? 0 : 1;
    if (unA !== unB) return unA - unB;
    return a.unlockLevel - b.unlockLevel || a.priceCoins - b.priceCoins;
  });

  return (
    <section
      aria-label="Khay chế độ xếp quán"
      className="fixed bottom-14 left-2 right-14 sm:left-4 sm:right-auto sm:w-[650px] z-20 flex flex-col gap-1.5"
    >
      {selectedPlaced && selectedMeta && draft.mode === 'none' ? (
        <div className="bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl px-2.5 py-1.5 shadow-[0_3px_0_#4A2E1B] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#4A2E1B] truncate">
            Đang chọn: <span className="text-[#D97706]">{selectedMeta.name}</span>
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => gameActions.startMoveSelected()}
              className="min-h-10 px-2.5 py-1 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#5C3A21] text-xs font-bold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
            >
              <Move className="w-3.5 h-3.5" /> Di chuyển
            </button>
            <button
              type="button"
              onClick={() => gameActions.rotateActiveSelectionOrDraft()}
              className="min-h-10 px-2.5 py-1 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#5C3A21] text-xs font-bold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" /> Xoay ↻
            </button>
            <button
              type="button"
              onClick={() => gameActions.storeSelectedToInventory()}
              className="min-h-10 px-2.5 py-1 rounded-xl bg-[#DCFCE7] hover:bg-[#BBF7D0] border border-[#5C3A21] text-xs font-bold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" /> Cất kho
            </button>
            <button
              type="button"
              onClick={() => gameActions.sellSelectedFurniture()}
              className="min-h-10 px-2.5 py-1 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] text-xs font-bold text-[#9F1239] flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> +{Math.floor(selectedMeta.priceCoins * SELL_REFUND_RATIO)}
            </button>
          </div>
        </div>
      ) : null}

      {draft.mode === 'none' && (
        <div className="bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-2 shadow-[0_4px_0_#4A2E1B]">
          <div className="flex items-center justify-between gap-1.5 mb-1.5">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-8 px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap border cursor-pointer ${
                    tab === t.id
                      ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                      : 'bg-[#FDECC8] text-[#4A2E1B] border-[#5C3A21]/40'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => gameActions.setActiveModal('shop')}
                className="min-h-8 px-2 py-1 rounded-xl bg-[#FEF3C7] border border-[#5C3A21] text-[11px] font-bold text-[#9A3412] flex items-center gap-1 cursor-pointer"
              >
                <Store className="w-3.5 h-3.5" /> Siêu thị 126+
              </button>
              <button
                type="button"
                onClick={() => gameActions.toggleBuildMode(false)}
                aria-label="Đóng chế độ xếp quán"
                className="min-w-8 min-h-8 rounded-xl bg-[#FFE4E6] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-stretch gap-2 overflow-x-auto pb-0.5">
            {filteredItems.map((item) => {
              const isInv = tab === 'inventory';
              const invCount = inventory[item.id] ?? 0;
              const isEquipped = item.id === floorId || item.id === wallId;
              const isOwnedSurface = ownedSurfaces.includes(item.id);
              const locked = !isInv && level < item.unlockLevel;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    isInv
                      ? gameActions.startPlaceFromInventory(item.id)
                      : gameActions.startPlaceFromCatalog(item.id)
                  }
                  className={`min-w-[124px] max-w-[136px] text-left rounded-xl p-1.5 border-2 cursor-pointer shrink-0 flex flex-col justify-between ${
                    isEquipped
                      ? 'bg-[#FEF3C7] border-[#EA580C]'
                      : locked
                        ? 'bg-[#F5F5F4] border-[#A8A29E] opacity-75'
                        : 'bg-white hover:bg-[#FFFBEB] border-[#5C3A21]/45'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <FurnitureArtwork item={item} size={34} />
                      <span className="text-[10px] font-bold text-[#7E22CE]">+{item.luxury}✨</span>
                    </div>
                    <div className="text-[11px] font-bold text-[#4A2E1B] truncate mt-0.5">
                      {item.name}
                    </div>
                  </div>
                  <div className="mt-1 pt-1 border-t border-[#5C3A21]/15 text-[11px] font-extrabold">
                    {isInv ? (
                      <span className="text-[#15803D]">Kho ×{invCount}</span>
                    ) : locked ? (
                      <span className="text-[#78716C]">Mở Lv.{item.unlockLevel}</span>
                    ) : isEquipped ? (
                      <span className="text-[#EA580C]">Đang ốp</span>
                    ) : isOwnedSurface ? (
                      <span className="text-[#15803D]">Đã mua</span>
                    ) : (
                      <span className="flex items-center gap-0.5 text-[#B45309]">
                        <Coins className="w-3 h-3" />
                        {item.priceCoins.toLocaleString('vi-VN')}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
