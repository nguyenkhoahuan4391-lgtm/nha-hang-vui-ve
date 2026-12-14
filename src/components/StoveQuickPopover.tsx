import { Flame, Sparkles, X } from 'lucide-react';
import React from 'react';
import { formatDurationVi } from '../constants/balance';
import { RECIPE_MAP } from '../data/recipes';
import { gameActions, useGameStore } from '../store/useGameStore';
import { DishArtwork } from './DishArtwork';

// ============================================================================
// THANH HỖ TRỢ NHANH BẾP ĐANG NẤU V2.0.2 (GIA VỊ TĂNG TỐC — KHÔNG THIU/CHÁY)
// ============================================================================

export const StoveQuickPopover: React.FC = () => {
  const selectedStoveUid = useGameStore((s) => s.selectedStoveUid);
  const activeModal = useGameStore((s) => s.activeModal);
  const buildMode = useGameStore((s) => s.buildMode);
  const furniture = useGameStore((s) => s.furniture);
  const consumables = useGameStore((s) => s.consumables);

  if (!selectedStoveUid || activeModal !== 'none' || buildMode) return null;

  const stove = furniture.find((f) => f.uid === selectedStoveUid);
  const st = stove?.stoveState;
  if (!stove || !st || st.status !== 'cooking' || !st.recipeId) return null;
  const recipe = RECIPE_MAP.get(st.recipeId);
  if (!recipe) return null;

  const remSec = st.finishAt ? Math.max(0, Math.ceil((st.finishAt - Date.now()) / 1000)) : 0;

  return (
    <div className="fixed top-12 md:top-14 left-1/2 -translate-x-1/2 z-25 bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl px-3 py-2 shadow-[0_4px_0_#4A2E1B] flex flex-wrap items-center gap-2.5 max-w-[95vw]">
      <DishArtwork recipe={recipe} size={40} />
      <div className="min-w-[125px]">
        <div className="text-xs font-extrabold text-[#4A2E1B]">{recipe.name}</div>
        <div className="text-[11px] font-semibold text-[#B45309]">
          Còn lại: {formatDurationVi(remSec)} • {st.servingsReady} đĩa
        </div>
        <div className="text-[10px] font-bold text-[#15803D] flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Món chín sẽ giữ nóng chờ sẵn trên bếp
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => gameActions.useStoveSpice(stove.uid)}
          className="min-h-10 px-2.5 py-1.5 rounded-xl bg-[#FFEDD5] hover:bg-[#FED7AA] border-2 border-[#EA580C] text-xs font-bold text-[#9A3412] flex items-center gap-1 cursor-pointer"
        >
          <Flame className="w-3.5 h-3.5 text-[#EA580C]" />
          Gia vị (-35%) [{consumables.spice_speed ?? 0}]
        </button>

        <button
          type="button"
          onClick={() => gameActions.handleStoveTap(stove.uid)}
          aria-label="Đóng bảng bếp"
          className="min-w-9 min-h-9 rounded-xl bg-[#FFE4E6] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
