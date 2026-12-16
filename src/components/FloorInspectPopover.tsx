import { BookOpen, Clock, Coins, MapPin, Sparkles, Star, Trash2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CATALOG_MAP } from '../constants/starterData';
import { GACHA_RARITY_META } from '../data/gachaBoxes';
import { RECIPE_MAP } from '../data/recipes';
import { countChairsAdjacentToTable, getTableMaxSeats } from '../engine/diningHelpers';
import { AWAKENING_BRANCH_META } from '../engine/dishAwakening';
import { gameActions, useGameStore } from '../store/useGameStore';
import type { OrderedDishItem, TableDiningSnapshot } from '../types/game';
import {
  getCategoryLabelVi, getFurnitureOriginBadge, getFurnitureStatChips,
  getPlacementZoneLabelVi, getRegularItemFunctionSummary, getStatChipClassName,
} from '../utils/furnitureDetails';
import { DishArtwork } from './DishArtwork';
import { FloorItemInspectCard } from './FloorItemInspectCard';
import { FurnitureArtwork } from './FurnitureArtwork';
import type { CameraBridgeHandle } from './TutorialOverlay';

// ============================================================================
// BẢNG XEM THÔNG TIN & SKILL TOÀN BỘ VẬT PHẨM TRÊN SÀN V2.1.5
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
    const ex = map.get(key);
    if (ex) ex.qty += 1;
    else map.set(key, { recipeId: d.recipeId, starLevel: d.starLevel, unitPrice: d.unitPrice, qty: 1 });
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
  const awakenedDishes = useGameStore((s) => s.awakenedDishes);

  const [tableSnap, setTableSnap] = useState<TableDiningSnapshot | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const placed = inspectedUid ? furniture.find((f) => f.uid === inspectedUid) : null;
  const meta = placed ? CATALOG_MAP.get(placed.itemId) : null;
  const isVisible = Boolean(placed && meta) && activeModal === 'none' && !buildMode && draftMode === 'none';

  useEffect(() => { setConfirmDiscard(false); }, [inspectedUid]);

  useEffect(() => {
    if (!isVisible || !placed || meta?.category !== 'table') {
      setTableSnap(null);
      return;
    }
    const refresh = () => setTableSnap(cameraActionRef.current?.getTableDiningInfo?.(placed.uid) ?? null);
    refresh();
    const id = window.setInterval(refresh, 200);
    return () => window.clearInterval(id);
  }, [isVisible, placed?.uid, meta?.category, cameraActionRef]);

  if (!isVisible || !placed || !meta) return null;
  if (meta.category !== 'table' && meta.category !== 'counter') return <FloorItemInspectCard placed={placed} meta={meta} />;

  const origin = getFurnitureOriginBadge(meta);
  const rm = meta.gachaRarity && meta.gachaRarity !== 'common' ? GACHA_RARITY_META[meta.gachaRarity] : null;
  const chips = getFurnitureStatChips(meta);

  // Dữ liệu hiển thị cho Bàn ăn hoặc Quầy thức ăn
  const isTable = meta.category === 'table';
  const dirtyCount = placed.dirtyPlates ?? 0;
  const maxSeats = isTable ? getTableMaxSeats(meta) : 0;
  const chairsPlaced = isTable ? countChairsAdjacentToTable(furniture, placed, gridSize) : 0;
  const dishes = tableSnap?.dishes.length ? tableSnap.dishes : (placed.activeDishes ?? []);
  const grouped = groupOrderedDishes(dishes);
  const tableStatus = tableSnap?.status ?? (dishes.length > 0 ? 'eating' : dirtyCount > 0 ? 'dirty' : 'empty');
  const totalCoins = tableSnap && tableSnap.totalCoins > 0 ? tableSnap.totalCoins : dishes.reduce((s, d) => s + d.unitPrice, 0);
  const totalExp = tableSnap && tableSnap.totalExp > 0 ? tableSnap.totalExp : Math.max(0, dishes.length * 2);

  const cs = placed.counterState;
  const maxCap = meta.counterCapacity ?? cs?.maxServings ?? 30;
  const servings = cs?.servingsRemaining ?? 0;
  const counterRecipe = cs?.recipeId ? RECIPE_MAP.get(cs.recipeId) : null;
  const counterBranch = counterRecipe && awakenedDishes[counterRecipe.id] ? AWAKENING_BRANCH_META[awakenedDishes[counterRecipe.id]] : null;

  const subBadge = isTable
    ? tableStatus === 'eating'
      ? { label: `Đang ăn (${dishes.length} món)`, cls: 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]' }
      : tableStatus === 'waiting_food'
        ? { label: 'Chờ món', cls: 'bg-[#FEF3C7] text-[#B45309] border-[#D97706]' }
        : tableStatus === 'dirty'
          ? { label: `Đĩa bẩn ×${dirtyCount}`, cls: 'bg-[#E0F2FE] text-[#0369A1] border-[#0284C7]' }
          : { label: 'Bàn trống', cls: 'bg-[#F5F5F4] text-[#57534E] border-[#A8A29E]' }
    : {
        label: `${getCategoryLabelVi(meta.category)}: ${servings}/${maxCap} đĩa`,
        cls: 'bg-[#FDECC8] text-[#5C3A21] border-[#5C3A21]/30',
      };

  return (
    <section
      role="dialog"
      aria-label={`Thông tin ${meta.name}`}
      data-testid="floor-inspect-popover"
      style={{
        maxHeight: 'calc(var(--app-height) - 7.4rem)',
        borderColor: meta.isAchievementExclusive ? '#10B981' : rm ? rm.border : '#4A2E1B',
      }}
      className={`pointer-events-auto fixed top-12 md:top-14 left-1/2 -translate-x-1/2 z-25 w-[min(435px,calc(100vw-var(--safe-left)-var(--safe-right)))] overflow-y-auto bg-[#FFF8EC]/98 border-2 rounded-2xl p-2.5 sm:p-3 shadow-[0_5px_0_#4A2E1B] space-y-2 ${
        rm ? 'ring-1 ring-inset ring-white/75' : ''
      }`}
    >
      {/* Tiêu đề chung có Hình minh họa + Badge độ hiếm/lễ hội */}
      <div className="flex items-start justify-between gap-2 border-b border-[#5C3A21]/20 pb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <div
            style={rm ? { borderColor: rm.border, backgroundColor: rm.bg } : undefined}
            className="w-11 h-11 rounded-xl border border-[#5C3A21]/25 bg-white flex items-center justify-center shrink-0"
          >
            <FurnitureArtwork item={meta} size={38} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h3 className="text-xs sm:text-sm font-black text-[#4A2E1B] truncate">{meta.name}</h3>
            <div className="flex flex-wrap items-center gap-1">
              <span className={`px-1.5 py-0.2 rounded-full border text-[10px] font-extrabold ${subBadge.cls}`}>
                {subBadge.label}
              </span>
              {origin && (
                <span
                  style={{ backgroundColor: origin.bg, color: origin.text, borderColor: origin.border }}
                  className="px-1.5 py-0.2 rounded-md border text-[10px] font-extrabold"
                >
                  {origin.label}
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => gameActions.setInspectedFurniture(null)}
          aria-label={`Đóng thông tin ${meta.name}`}
          className="min-w-8 min-h-8 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Toàn bộ chỉ số kỹ thuật & Vùng đặt */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
        {chips.map((c) => (
          <span key={c.label} className={`px-2 py-0.5 rounded-lg border ${getStatChipClassName(c.tone)}`}>
            {c.label}
          </span>
        ))}
        {isTable && (
          <span className="px-2 py-0.5 rounded-lg bg-[#FDECC8] text-[#5C3A21] border border-[#5C3A21]/30">
            Ghế đã kê: {chairsPlaced} / {maxSeats}
          </span>
        )}
        <span className="px-2 py-0.5 rounded-lg bg-[#FFFBEB] text-[#7C5134] border border-[#5C3A21]/25 inline-flex items-center gap-1">
          <MapPin className="w-3 h-3 text-[#EA580C]" /> {getPlacementZoneLabelVi(meta.category)}
        </span>
      </div>

      {/* Mục Skill / Nội tại đặc biệt (hoặc công dụng gốc cho đồ thường) */}
      {meta.passiveTitle ? (
        <div
          data-testid="inspect-skill-box"
          className="rounded-xl bg-[#FAF5FF] border border-[#9333EA]/45 px-2.5 py-1.5 space-y-0.5"
        >
          <div className="text-[11px] font-black text-[#7E22CE] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 shrink-0" /> Skill / Nội tại: {meta.passiveTitle}
          </div>
          <p className="text-[11px] font-semibold text-[#581C87] leading-snug">{meta.passiveDescription}</p>
        </div>
      ) : (
        <div
          data-testid="inspect-skill-box"
          className="rounded-xl bg-white/85 border border-[#5C3A21]/20 px-2.5 py-1.5"
        >
          <p className="text-[11px] font-semibold text-[#5C3A21] leading-snug">
            {getRegularItemFunctionSummary(meta)}
          </p>
        </div>
      )}

      {/* Nội dung động theo Bàn ăn hoặc Quầy thức ăn */}
      {isTable ? (
        <>
          {tableStatus === 'eating' && grouped.length > 0 && (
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
                      <DishArtwork recipe={rec} size={36} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-extrabold text-[#4A2E1B] truncate">
                          {rec.name}{line.qty > 1 ? ` ×${line.qty}` : ''}
                          {awakenedDishes[rec.id] ? ` ${AWAKENING_BRANCH_META[awakenedDishes[rec.id]].icon}` : ''}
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
                    <Clock className="w-3 h-3" /> Còn {tableSnap?.remainingSec ?? 0}s / {tableSnap?.totalSec ?? 9}s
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

          {dirtyCount > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#E0F2FE]/80 border border-[#0284C7]/50 px-2.5 py-1.5">
              <span className="text-xs font-extrabold text-[#0369A1]">Đang có {dirtyCount} đĩa bẩn trên bàn</span>
              <button
                type="button"
                onClick={() => gameActions.cleanTablePlates(placed.uid, placed.gx, placed.gy)}
                className="min-h-8 px-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white border border-[#4A2E1B] text-xs font-extrabold cursor-pointer shrink-0"
              >
                Dọn đĩa ngay
              </button>
            </div>
          )}
        </>
      ) : counterRecipe && servings > 0 && cs ? (
        <div className="space-y-2">
          <div
            className={`rounded-xl bg-white border border-[#5C3A21]/25 p-2 flex items-center gap-2.5 ${
              counterRecipe.isAchievementExclusive
                ? 'luxury-dish-sheen luxury-sheen-platinum border-[#10B981]'
                : counterRecipe.gachaRarity && counterRecipe.gachaRarity !== 'common'
                  ? `luxury-dish-sheen luxury-sheen-${counterRecipe.gachaRarity}` : ''
            }`}
          >
            <DishArtwork recipe={counterRecipe} size={46} />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs sm:text-sm font-black text-[#4A2E1B] truncate">
                  {counterRecipe.name}
                  {counterBranch ? ` ${counterBranch.icon}` : ''}
                </span>
                <span className="text-xs font-extrabold text-[#D97706] flex items-center gap-0.5 shrink-0">
                  <Star className="w-3.5 h-3.5 fill-[#FACC15]" /> {cs.starLevel}★
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-bold">
                <span className="px-1.5 py-0.2 rounded bg-[#FEF3C7] text-[#9A3412]">Còn: ×{servings} đĩa</span>
                <span className="text-[#15803D] flex items-center gap-0.5"><Coins className="w-3 h-3 text-[#D97706]" /> +{cs.unitPrice} Xu/đĩa</span>
                <span className="text-[#7E22CE] flex items-center gap-0.5"><Sparkles className="w-3 h-3" /> +2 EXP/đĩa</span>
                {(cs.risottoMarks ?? 0) > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-[#FEF9C3] border border-[#CA8A04]/50 text-[#92400E]">Dấu ấn Risotto: {cs.risottoMarks}/20</span>
                )}
                {cs.royalBuffUntil && cs.royalBuffUntil > Date.now() && (
                  <span className="px-1.5 py-0.2 rounded bg-[#FEF08A] border border-[#CA8A04] text-[#854D0E] font-black">👑 Quầy Hoàng Gia ({Math.ceil((cs.royalBuffUntil - Date.now()) / 1000)}s)</span>
                )}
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
                <button type="button" onClick={() => setConfirmDiscard(false)} className="min-h-8 px-2.5 rounded-xl bg-[#F5F5F4] border border-[#5C3A21]/40 text-[11px] font-bold text-[#5C3A21] cursor-pointer">Hủy</button>
                <button type="button" onClick={() => gameActions.clearCounterDish(placed.uid)} className="min-h-8 px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white border border-[#4A2E1B] text-[11px] font-extrabold cursor-pointer">
                  Xác nhận bỏ ×{servings} đĩa?
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 py-0.5">
          <p className="text-xs font-semibold text-[#7C5134]">Quầy đang trống — Hãy nấu món trên Bếp rồi bưng ra đây!</p>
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
};
