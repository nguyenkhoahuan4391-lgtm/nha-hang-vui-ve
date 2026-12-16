import { ArrowRight, BookOpen, ChefHat, Clock, Flame, MapPin, Sparkles, Utensils, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { formatDurationVi } from '../constants/balance';
import { GACHA_RARITY_META } from '../data/gachaBoxes';
import { RECIPE_MAP } from '../data/recipes';
import { AWAKENING_BRANCH_META } from '../engine/dishAwakening';
import { findAdjacentTable } from '../engine/simTaskRouter';
import { getCelestialOrbStatus } from '../engine/v225CelestialMechanics';
import { gameActions, useGameStore } from '../store/useGameStore';
import type { FurnitureCatalogItem, PlacedFurniture } from '../types/game';
import {
  getCategoryLabelVi, getFurnitureOriginBadge, getFurnitureStatChips,
  getPlacementZoneLabelVi, getRegularItemFunctionSummary, getStatChipClassName,
} from '../utils/furnitureDetails';
import { DishArtwork } from './DishArtwork';
import { FurnitureArtwork } from './FurnitureArtwork';

// ============================================================================
// THẺ INSPECT CHI TIẾT CHO BẾP (MỌI TRẠNG THÁI), GHẾ, ĐỒ TRANG TRÍ & WC V2.1.5
// ============================================================================

interface FloorItemInspectCardProps {
  placed: PlacedFurniture;
  meta: FurnitureCatalogItem;
}

export const FloorItemInspectCard: React.FC<FloorItemInspectCardProps> = ({ placed, meta }) => {
  const consumables = useGameStore((s) => s.consumables);
  const furniture = useGameStore((s) => s.furniture);
  const gridSize = useGameStore((s) => s.gridSize);
  const awakenedDishes = useGameStore((s) => s.awakenedDishes);
  const celestialCycleSec = useGameStore((s) => s.celestialCycleSec ?? 0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const celestialOrb = meta.passiveId === 'celestial_zodiac_cycle' ? getCelestialOrbStatus(furniture, celestialCycleSec) : null;

  const stoveState = placed.stoveState;
  const isCooking = meta.category === 'stove' && stoveState?.status === 'cooking';

  useEffect(() => {
    if (!isCooking) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [isCooking]);

  const origin = getFurnitureOriginBadge(meta);
  const rm = meta.gachaRarity && meta.gachaRarity !== 'common' ? GACHA_RARITY_META[meta.gachaRarity] : null;
  const chips = getFurnitureStatChips(meta);
  const adjacentTable =
    meta.category === 'chair' ? findAdjacentTable(furniture, placed.gx, placed.gy, gridSize) : null;

  const stoveRecipe = stoveState?.recipeId ? RECIPE_MAP.get(stoveState.recipeId) : null;
  const stoveBranch = stoveRecipe && awakenedDishes[stoveRecipe.id]
    ? AWAKENING_BRANCH_META[awakenedDishes[stoveRecipe.id]]
    : null;
  const isHanokStove = meta.passiveId === 'seoul_hanok_queue';
  const isPhoenixStove = meta.passiveId === 'phoenix_free_4th_batch';
  const queuedRecipe = stoveState?.queuedRecipeId ? RECIPE_MAP.get(stoveState.queuedRecipeId) : null;
  const phoenixCount = stoveState?.phoenixBatchCounter ?? 0;
  const remSec =
    isCooking && stoveState?.finishAt ? Math.max(0, Math.ceil((stoveState.finishAt - nowMs) / 1000)) : 0;
  const cookPct =
    isCooking && stoveState?.startedAt && stoveState?.finishAt && stoveState.finishAt > stoveState.startedAt
      ? Math.min(100, Math.max(4, Math.round(((nowMs - stoveState.startedAt) / (stoveState.finishAt - stoveState.startedAt)) * 100)))
      : 0;

  return (
    <section
      role="dialog"
      aria-label={`Thông tin ${meta.name}`}
      data-testid="floor-inspect-popover"
      style={{
        maxHeight: 'calc(var(--app-height) - 7.4rem)',
        borderColor: meta.isAchievementExclusive ? '#10B981' : rm ? rm.border : '#4A2E1B',
      }}
      className={`pointer-events-auto fixed top-12 md:top-14 left-1/2 -translate-x-1/2 z-25 w-[min(430px,calc(100vw-var(--safe-left)-var(--safe-right)))] overflow-y-auto bg-[#FFF8EC]/98 border-2 rounded-2xl p-2.5 sm:p-3 shadow-[0_5px_0_#4A2E1B] space-y-2 ${
        rm ? 'ring-1 ring-inset ring-white/75' : ''
      }`}
    >
      {/* Tiêu đề & Hình minh họa */}
      <div className="flex items-start justify-between gap-2 border-b border-[#5C3A21]/20 pb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            style={rm ? { borderColor: rm.border, backgroundColor: rm.bg } : undefined}
            className="w-12 h-12 rounded-xl border border-[#5C3A21]/25 bg-white flex items-center justify-center shrink-0"
          >
            <FurnitureArtwork item={meta} size={42} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h3 className="text-xs sm:text-sm font-black text-[#4A2E1B] leading-tight">
              {meta.name}
            </h3>
            <div className="flex flex-wrap items-center gap-1">
              <span className="px-1.5 py-0.2 rounded-md bg-[#FDECC8] text-[#5C3A21] border border-[#5C3A21]/25 text-[10px] font-extrabold">
                {getCategoryLabelVi(meta.category)}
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

      {/* Toàn bộ chỉ số kỹ thuật & vùng đặt */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
        {chips.map((chip) => (
          <span
            key={chip.label}
            className={`px-2 py-0.5 rounded-lg border ${getStatChipClassName(chip.tone)}`}
          >
            {chip.label}
          </span>
        ))}
        <span className="px-2 py-0.5 rounded-lg bg-[#FFFBEB] text-[#7C5134] border border-[#5C3A21]/25 inline-flex items-center gap-1">
          <MapPin className="w-3 h-3 text-[#EA580C]" />
          {getPlacementZoneLabelVi(meta.category)}
        </span>
      </div>

      {/* Mục Skill / Nội tại đặc biệt (đầy đủ cho cả đồ thường lẫn độc quyền) */}
      {meta.passiveTitle ? (
        <div
          data-testid="inspect-skill-box"
          className="rounded-xl bg-[#FAF5FF] border border-[#9333EA]/45 px-2.5 py-2 space-y-0.5"
        >
          <div className="text-[11px] font-black text-[#7E22CE] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            Skill / Nội tại: {meta.passiveTitle}
          </div>
          <p className="text-[11px] font-semibold text-[#581C87] leading-snug">
            {meta.passiveDescription}
          </p>
          {meta.passiveId === 'fiesta_pinata_lamp' && (
            <div className="text-[10px] font-black text-[#DC2626] pt-0.5">
              🎉 Tiến độ Piñata: {placed.pinataPoints ?? 0}/15 lượt combo ≥2 món
            </div>
          )}
          {meta.passiveId === 'fiesta_comal_streak' && (
            <div className="text-[10px] font-black text-[#EA580C] pt-0.5">
              🔥 Chuỗi Giữ Lửa: {stoveState?.comalStreakCount ?? 0}/5 tầng (+{(stoveState?.comalStreakCount ?? 0) * 4}% tốc nấu)
            </div>
          )}
          {celestialOrb && (
            <div data-testid="celestial-orb-phase-box" className="mt-1 rounded-lg bg-[#E0F2FE] border border-[#0284C7]/60 px-2 py-1 text-[10px] font-extrabold text-[#0369A1] space-y-0.5">
              <div>🌌 {celestialOrb.phaseLabel} — Đổi pha sau {formatDurationVi(celestialOrb.remainingSec)}</div>
              <div className="font-semibold text-[#0C4A6E]">{celestialOrb.phaseEffectSummary}</div>
              {celestialOrb.mercuryShieldActive && (
                <div className="text-[#0284C7]">⚡ Miễn tụt thể lực toàn NV: còn {celestialOrb.mercuryShieldRemainingSec}s</div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div
          data-testid="inspect-skill-box"
          className="rounded-xl bg-white/85 border border-[#5C3A21]/20 px-2.5 py-2 space-y-0.5"
        >
          <div className="text-[11px] font-black text-[#4A2E1B]">Công dụng & Mô tả</div>
          <p className="text-[11px] font-semibold text-[#5C3A21] leading-snug">
            {getRegularItemFunctionSummary(meta)}
          </p>
        </div>
      )}

      {/* Trạng thái & Hành động riêng cho Bếp */}
      {meta.category === 'stove' && (
        <div className="rounded-xl bg-white border border-[#5C3A21]/25 p-2 space-y-2">
          {(!stoveState || stoveState.status === 'idle') && (
            <div className="space-y-1.5">
              {stoveState?.prepDiscountReady && (
                <div className="px-2 py-1 rounded-lg bg-[#FEF3C7] border border-[#D97706]/50 text-[11px] font-black text-[#9A3412]">
                  🔪 Chuẩn Bị Sẵn (Kenji): Mẻ nấu kế tiếp giảm -30% giờ nấu & -30% vốn!
                </div>
              )}
              {stoveState?.celestialStarSeal && (
                <div className="px-2 py-1 rounded-lg bg-[#E0F2FE] border border-[#0284C7]/60 text-[11px] font-black text-[#0369A1]">
                  ✦ Ấn Tinh Tú (Orion): Mẻ nấu kế tiếp tăng +20% số đĩa thành phẩm (0 tốn thêm vốn)!
                </div>
              )}
              {isPhoenixStove && (
                <div className="px-2 py-1 rounded-lg bg-[#FEFCE8] border border-[#EAB308]/60 text-[11px] font-black text-[#A16207]">
                  {phoenixCount >= 3
                    ? '🔥 Lò Phượng Hoàng sẵn sàng: Mẻ kế tiếp MIỄN PHÍ 100% vốn nguyên liệu!'
                    : `🔥 Lò Phượng Hoàng: Tiến độ miễn phí vốn ${phoenixCount}/3 mẻ`}
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#7C5134] flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4 text-[#EA580C]" /> Bếp đang trống — Sẵn sàng đỏ lửa!
                </span>
                <button
                  type="button"
                  data-testid="inspect-stove-cook-btn"
                  onClick={() => gameActions.openCookbookForStove(placed.uid)}
                  className="min-h-9 px-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Chọn món nấu
                </button>
              </div>
            </div>
          )}

          {stoveState?.status === 'cooking' && stoveRecipe && (
            <div className="space-y-2">
              <div
                className={`flex items-center gap-2.5 rounded-xl p-1 ${
                  stoveRecipe.isAchievementExclusive
                    ? 'luxury-dish-sheen luxury-sheen-platinum'
                    : stoveRecipe.gachaRarity && stoveRecipe.gachaRarity !== 'common'
                      ? `luxury-dish-sheen luxury-sheen-${stoveRecipe.gachaRarity}`
                      : ''
                }`}
              >
                <DishArtwork recipe={stoveRecipe} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-[#4A2E1B] truncate flex items-center gap-1">
                    <span className="truncate">Đang nấu: {stoveRecipe.name}</span>
                    {stoveBranch && (
                      <span
                        style={{ backgroundColor: stoveBranch.badgeBg, color: stoveBranch.badgeText, borderColor: stoveBranch.badgeBorder }}
                        className="px-1 py-0.1 rounded border text-[9px] font-black shrink-0"
                      >
                        {stoveBranch.icon} {stoveBranch.shortLabel}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-bold text-[#B45309] flex items-center gap-1.5">
                    <Clock className="w-3 h-3" /> Còn {formatDurationVi(remSec)} • {stoveState.servingsReady} đĩa
                  </div>
                </div>
              </div>
              <div className="w-full h-2 bg-[#FDECC8] rounded-full overflow-hidden border border-[#5C3A21]/30">
                <div
                  className="h-full bg-gradient-to-r from-[#F97316] to-[#EA580C] transition-all duration-300"
                  style={{ width: `${cookPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-[#15803D]">
                  Món chín sẽ giữ nóng chờ sẵn (không thiu/cháy)
                </span>
                <button
                  type="button"
                  onClick={() => gameActions.useStoveSpice(placed.uid)}
                  className="min-h-8 px-2.5 rounded-xl bg-[#FFEDD5] hover:bg-[#FED7AA] border border-[#EA580C] text-[11px] font-extrabold text-[#9A3412] flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Flame className="w-3.5 h-3.5 text-[#EA580C]" />
                  Gia vị -35% [{consumables.spice_speed ?? 0}]
                </button>
              </div>
              {isHanokStove && (
                <div className="rounded-lg bg-[#E0F2FE]/80 border border-[#0284C7]/50 px-2 py-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 text-[10px] font-extrabold text-[#0369A1] truncate">
                    {queuedRecipe
                      ? `Hàng chờ Hanok: ${queuedRecipe.name}`
                      : 'Hàng chờ Hanok (1 ô): Chưa xếp món kế tiếp'}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {queuedRecipe && (
                      <button
                        type="button"
                        onClick={() => gameActions.queueRecipeOnHanokStove(placed.uid, null)}
                        className="min-h-7 px-2 rounded-lg bg-white border border-[#0284C7]/50 text-[10px] font-bold text-[#0369A1] cursor-pointer"
                      >
                        Bỏ chờ
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="hanok-queue-pick-btn"
                      onClick={() => gameActions.openCookbookForStove(placed.uid)}
                      className="min-h-7 px-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white border border-[#4A2E1B] text-[10px] font-extrabold cursor-pointer"
                    >
                      {queuedRecipe ? 'Đổi món chờ' : 'Xếp hàng 1 món'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {(stoveState?.status === 'ready' || stoveState?.status === 'leftover') && stoveRecipe && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <DishArtwork recipe={stoveRecipe} size={44} />
                <div className="min-w-0">
                  <div className="text-xs font-black text-[#4A2E1B] truncate">
                    {stoveRecipe.name}
                  </div>
                  <div
                    className={`text-[11px] font-extrabold ${
                      stoveState.status === 'leftover' ? 'text-[#0369A1]' : 'text-[#15803D]'
                    }`}
                  >
                    {stoveState.status === 'leftover'
                      ? `Chờ bưng phần dư: ×${stoveState.servingsReady} đĩa (bếp đã tắt lửa)`
                      : `Đã chín thơm ngon: ×${stoveState.servingsReady} đĩa`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                data-testid="inspect-stove-serve-btn"
                onClick={() => gameActions.serveStoveToCounter(placed.uid)}
                className="min-h-9 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold cursor-pointer shrink-0"
              >
                Bưng ra Quầy
              </button>
            </div>
          )}
        </div>
      )}

      {/* Nút chuyển nhanh sang xem Bàn ăn kế bên khi đang inspect Ghế */}
      {meta.category === 'chair' && adjacentTable && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#E0F2FE]/70 border border-[#0284C7]/40 px-2.5 py-1.5">
          <span className="text-[11px] font-bold text-[#0369A1] flex items-center gap-1">
            <Utensils className="w-3.5 h-3.5" /> Đang ghép với bàn ăn kế bên
          </span>
          <button
            type="button"
            onClick={() => gameActions.setInspectedFurniture(adjacentTable.uid)}
            className="min-h-8 px-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white border border-[#4A2E1B] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            Xem bàn ăn <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </section>
  );
};
