import {
  BookOpen,
  Clock,
  Coins,
  Sparkles,
  Star,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import { countChairsAdjacentToTable, getTableMaxSeats } from '../engine/diningHelpers';
import { gameActions, useGameStore } from '../store/useGameStore';
import type { OrderedDishItem, TableDiningSnapshot } from '../types/game';
import { DishArtwork } from './DishArtwork';
import type { CameraBridgeHandle } from './TutorialOverlay';

// ============================================================================
// THẺ XEM THÔNG TIN BÀN ĂN (1-4 MÓN + TIẾN ĐỘ) & QUẦY THỨC ĂN V2.0.2
// ============================================================================

interface FloorInspectPopoverProps {
  cameraActionRef: React.MutableRefObject<CameraBridgeHandle | null>;
}

interface GroupedDishLine {
  recipeId: string;
  starLevel: number;
  unitPrice: number;
  qty: number;
}

function groupOrderedDishes(dishes: readonly OrderedDishItem[]): GroupedDishLine[] {
  const map = new Map<string, GroupedDishLine>();
  for (const d of dishes) {
    const key = `${d.recipeId}:${d.starLevel}`;
    const existing = map.get(key);
    if (existing) {
      existing.qty += 1;
    } else {
      map.set(key, {
        recipeId: d.recipeId,
        starLevel: d.starLevel,
        unitPrice: d.unitPrice,
        qty: 1,
      });
    }
  }
  return Array.from(map.values());
}

export const FloorInspectPopover: React.FC<FloorInspectPopoverProps> = ({ cameraActionRef }) => {
  const inspectedUid = useGameStore((s) => s.inspectedFurnitureUid);
  const activeModal = useGameStore((s) => s.activeModal);
  const buildMode = useGameStore((s) => s.buildMode);
  const draftMode = useGameStore((s) => s.draft.mode);
  const furniture = useGameStore((s) => s.furniture);
  const gridSize = useGameStore((s) => s.gridSize);

  const [tableSnap, setTableSnap] = useState<TableDiningSnapshot | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const placed = inspectedUid ? furniture.find((f) => f.uid === inspectedUid) : null;
  const meta = placed ? CATALOG_MAP.get(placed.itemId) : null;
  const isVisible =
    Boolean(placed && meta) && activeModal === 'none' && !buildMode && draftMode === 'none';

  useEffect(() => {
    setConfirmDiscard(false);
  }, [inspectedUid]);

  useEffect(() => {
    if (!isVisible || !placed || meta?.category !== 'table') {
      setTableSnap(null);
      return;
    }
    const refresh = () => {
      const snap = cameraActionRef.current?.getTableDiningInfo?.(placed.uid) ?? null;
      setTableSnap(snap);
    };
    refresh();
    const id = window.setInterval(refresh, 200);
    return () => window.clearInterval(id);
  }, [isVisible, placed?.uid, meta?.category, cameraActionRef]);

  if (!isVisible || !placed || !meta) return null;

  // -------------------- 1. THẺ THÔNG TIN BÀN ĂN --------------------
  if (meta.category === 'table') {
    const dirtyCount = placed.dirtyPlates ?? 0;
    const maxSeats = getTableMaxSeats(meta);
    const chairsPlaced = countChairsAdjacentToTable(furniture, placed, gridSize);
    const dishes = tableSnap?.dishes.length ? tableSnap.dishes : (placed.activeDishes ?? []);
    const grouped = groupOrderedDishes(dishes);
    const status =
      tableSnap?.status ??
      (dishes.length > 0 ? 'eating' : dirtyCount > 0 ? 'dirty' : 'empty');
    const totalCoins =
      tableSnap && tableSnap.totalCoins > 0
        ? tableSnap.totalCoins
        : dishes.reduce((s, d) => s + d.unitPrice, 0);
    const totalExp =
      tableSnap && tableSnap.totalExp > 0 ? tableSnap.totalExp : Math.max(0, dishes.length * 2);

    const statusBadge =
      status === 'eating'
        ? { label: `Đang thưởng thức (${dishes.length} món)`, cls: 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]' }
        : status === 'waiting_food'
          ? { label: 'Đang chờ món', cls: 'bg-[#FEF3C7] text-[#B45309] border-[#D97706]' }
          : status === 'dirty'
            ? { label: `Cần dọn đĩa (×${dirtyCount})`, cls: 'bg-[#E0F2FE] text-[#0369A1] border-[#0284C7]' }
            : { label: 'Bàn đang trống', cls: 'bg-[#F5F5F4] text-[#57534E] border-[#A8A29E]' };

    return (
      <section
        role="dialog"
        aria-label={`Thông tin ${meta.name}`}
        data-testid="floor-inspect-popover"
        style={{ maxHeight: 'calc(var(--app-height) - 7.4rem)' }}
        className="pointer-events-auto fixed top-12 md:top-14 left-1/2 -translate-x-1/2 z-25 w-[min(420px,calc(100vw-var(--safe-left)-var(--safe-right)))] overflow-y-auto bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl p-2.5 sm:p-3 shadow-[0_5px_0_#4A2E1B] space-y-2"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#5C3A21]/20 pb-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Utensils className="w-4 h-4 text-[#EA580C] shrink-0" />
            <h3 className="text-xs sm:text-sm font-black text-[#4A2E1B] truncate">{meta.name}</h3>
            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold shrink-0 ${statusBadge.cls}`}>
              {statusBadge.label}
            </span>
          </div>
          <button
            type="button"
            onClick={() => gameActions.setInspectedFurniture(null)}
            aria-label="Đóng thông tin bàn ăn"
            className="min-w-8 min-h-8 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
          <span className="px-2 py-0.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] border border-[#0284C7]/40">
            Tối đa {maxSeats} khách
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[#FDECC8] text-[#5C3A21] border border-[#5C3A21]/30">
            Ghế đã kê: {chairsPlaced} / {maxSeats}
          </span>
          {meta.passiveTitle && (
            <span className="px-2 py-0.5 rounded-lg bg-[#FAF5FF] text-[#7E22CE] border border-[#9333EA]/40">
              ✦ {meta.passiveTitle}
            </span>
          )}
        </div>

        {status === 'eating' && grouped.length > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {grouped.map((line) => {
                const rec = RECIPE_MAP.get(line.recipeId);
                if (!rec) return null;
                return (
                  <div
                    key={`${line.recipeId}:${line.starLevel}`}
                    className="rounded-xl bg-white border border-[#5C3A21]/25 p-1.5 flex items-center gap-2"
                  >
                    <DishArtwork recipe={rec} size={38} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-extrabold text-[#4A2E1B] truncate">
                        {rec.name}
                        {line.qty > 1 ? ` ×${line.qty}` : ''}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold">
                        <span className="text-[#D97706] flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-[#FACC15]" /> {line.starLevel}★
                        </span>
                        <span className="text-[#15803D]">
                          +{(line.unitPrice * line.qty).toLocaleString('vi-VN')} Xu
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#FEF3C7]/75 border border-[#D97706]/50 px-2.5 py-1.5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-extrabold">
                <span className="text-[#4A2E1B] flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-[#D97706]" />
                  Tổng: <span className="text-[#15803D]">+{totalCoins.toLocaleString('vi-VN')} Xu</span>
                  <span className="text-[#7E22CE] ml-1">+{totalExp} EXP</span>
                </span>
                <span className="text-[#B45309] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Còn {tableSnap?.remainingSec ?? 0}s / {tableSnap?.totalSec ?? 9}s
                </span>
              </div>
              <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-[#5C3A21]/35">
                <div
                  className="h-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] transition-all duration-200"
                  style={{ width: `${Math.round((tableSnap?.progressRatio ?? 0) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {status === 'waiting_food' && (
          <p className="text-xs font-semibold text-[#7C5134]">
            Thực khách đã ngồi vào bàn, đang chờ Chủ quán hoặc Phục vụ bưng món từ Quầy ra!
          </p>
        )}

        {status === 'empty' && dirtyCount === 0 && (
          <p className="text-xs font-semibold text-[#7C5134]">
            Bàn sạch sẽ và sẵn sàng đón thực khách mới khi Quầy thức ăn có món.
          </p>
        )}

        {dirtyCount > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#E0F2FE]/80 border border-[#0284C7]/50 px-2.5 py-1.5">
            <span className="text-xs font-extrabold text-[#0369A1]">
              Đang có {dirtyCount} đĩa bẩn trên bàn
            </span>
            <button
              type="button"
              onClick={() => gameActions.cleanTablePlates(placed.uid, placed.gx, placed.gy)}
              className="min-h-8 px-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white border border-[#4A2E1B] text-xs font-extrabold cursor-pointer shrink-0"
            >
              Dọn đĩa ngay
            </button>
          </div>
        )}
      </section>
    );
  }

  // -------------------- 2. THẺ THÔNG TIN QUẦY / TỦ THỨC ĂN --------------------
  if (meta.category === 'counter') {
    const cs = placed.counterState;
    const maxCap = meta.counterCapacity ?? cs?.maxServings ?? 30;
    const servings = cs?.servingsRemaining ?? 0;
    const recipe = cs?.recipeId ? RECIPE_MAP.get(cs.recipeId) : null;

    return (
      <section
        role="dialog"
        aria-label={`Thông tin ${meta.name}`}
        data-testid="floor-inspect-popover"
        style={{ maxHeight: 'calc(var(--app-height) - 7.4rem)' }}
        className="pointer-events-auto fixed top-12 md:top-14 left-1/2 -translate-x-1/2 z-25 w-[min(400px,calc(100vw-var(--safe-left)-var(--safe-right)))] overflow-y-auto bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl p-2.5 sm:p-3 shadow-[0_5px_0_#4A2E1B] space-y-2"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#5C3A21]/20 pb-1.5">
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-[#4A2E1B] truncate">{meta.name}</h3>
            <div className="text-[11px] font-bold text-[#7C5134]">
              Đang bày: <span className="text-[#EA580C]">{servings} / {maxCap} đĩa</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => gameActions.setInspectedFurniture(null)}
            aria-label="Đóng thông tin quầy thức ăn"
            className="min-w-8 min-h-8 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {recipe && servings > 0 && cs ? (
          <div className="space-y-2">
            <div className="rounded-xl bg-white border border-[#5C3A21]/25 p-2 flex items-center gap-2.5">
              <DishArtwork recipe={recipe} size={50} />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs sm:text-sm font-black text-[#4A2E1B] truncate">
                    {recipe.name}
                  </span>
                  <span className="text-xs font-extrabold text-[#D97706] flex items-center gap-0.5 shrink-0">
                    <Star className="w-3.5 h-3.5 fill-[#FACC15]" /> {cs.starLevel}★
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-bold">
                  <span className="px-1.5 py-0.2 rounded bg-[#FEF3C7] text-[#9A3412]">
                    Còn: ×{servings} đĩa
                  </span>
                  <span className="text-[#15803D] flex items-center gap-0.5">
                    <Coins className="w-3 h-3 text-[#D97706]" /> +{cs.unitPrice} Xu/đĩa
                  </span>
                  <span className="text-[#7E22CE] flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3" /> +2 EXP/đĩa
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              {!confirmDiscard ? (
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(true)}
                  className="min-h-8 px-2.5 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#9F1239]/50 text-[11px] font-bold text-[#9F1239] flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Dọn bỏ món
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setConfirmDiscard(false)}
                    className="min-h-8 px-2.5 rounded-xl bg-[#F5F5F4] border border-[#5C3A21]/40 text-[11px] font-bold text-[#5C3A21] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => gameActions.clearCounterDish(placed.uid)}
                    className="min-h-8 px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white border border-[#4A2E1B] text-[11px] font-extrabold cursor-pointer"
                  >
                    Xác nhận bỏ ×{servings} đĩa?
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 py-1">
            <p className="text-xs font-semibold text-[#7C5134]">
              Quầy đang trống — Hãy nấu món trên Bếp rồi bưng ra đây!
            </p>
            <button
              type="button"
              onClick={() => gameActions.openCookbookForStove(null)}
              className="min-h-8 px-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" /> Nấu món
            </button>
          </div>
        )}
      </section>
    );
  }

  return null;
};
