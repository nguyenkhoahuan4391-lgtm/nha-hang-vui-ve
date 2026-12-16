import { AlertTriangle, Coins, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import {
  AWAKENING_BRANCH_META,
  AWAKENING_BRANCHES,
  getDishAwakeningCost,
} from '../../engine/dishAwakening';
import { useGameStore } from '../../store/useGameStore';
import { canAffordPositivePurchase } from '../../store/financeAndPayroll';
import type { DishAwakeningBranch, RecipeDef } from '../../types/game';
import { DishArtwork } from '../DishArtwork';

// ============================================================================
// HỘP THOẠI CHỌN NHÁNH & XÁC NHẬN TINH LUYỆN MÓN ĂN 5★ (KHÓA VĨNH VIỄN)
// ============================================================================

interface DishAwakeningDialogProps {
  recipe: RecipeDef;
  coins: number;
  onCancel: () => void;
  onConfirm: (branch: DishAwakeningBranch) => void;
}

export const DishAwakeningDialog: React.FC<DishAwakeningDialogProps> = ({
  recipe,
  coins,
  onCancel,
  onConfirm,
}) => {
  const [picked, setPicked] = useState<DishAwakeningBranch>('speed');
  const [confirmStep, setConfirmStep] = useState(false);

  const belugaCooked = useGameStore((s) => Boolean(s.belugaCookedInSession));
  const cost = getDishAwakeningCost(recipe, belugaCooked);
  const canAfford = canAffordPositivePurchase(coins, cost);
  const pickedMeta = AWAKENING_BRANCH_META[picked];

  return (
    <div
      role="dialog"
      aria-label={`Tinh luyện ${recipe.name}`}
      data-testid="dish-awakening-dialog"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-center justify-center p-2.5"
    >
      <div className="w-[min(520px,96vw)] max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#FFF8EC] border-2 border-[#4A2E1B] shadow-[0_8px_0_#4A2E1B] p-3.5 space-y-3">
        <div className="flex items-start justify-between gap-2 border-b border-[#5C3A21]/20 pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="rounded-2xl bg-white border border-[#5C3A21]/30 p-1 shrink-0">
              <DishArtwork recipe={recipe} size={46} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black text-[#7E22CE] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Tinh Luyện Món 5★ (Chọn vĩnh viễn 1 nhánh)
              </div>
              <h3 className="text-sm sm:text-base font-black text-[#4A2E1B] truncate">
                {recipe.name}
              </h3>
              <div className="text-xs font-extrabold text-[#B45309] flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> Phí Tinh Luyện: {cost.toLocaleString('vi-VN')} Xu dương
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng bảng tinh luyện"
            className="min-w-8 min-h-8 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {AWAKENING_BRANCHES.map((branchId) => {
            const meta = AWAKENING_BRANCH_META[branchId];
            const active = picked === branchId;
            return (
              <button
                key={branchId}
                type="button"
                data-testid={`awaken-branch-${branchId}`}
                onClick={() => {
                  setPicked(branchId);
                  setConfirmStep(false);
                }}
                style={
                  active
                    ? { borderColor: meta.badgeBorder, backgroundColor: meta.badgeBg }
                    : undefined
                }
                className={`rounded-2xl p-2.5 border-2 text-left transition-all cursor-pointer space-y-1 ${
                  active
                    ? 'shadow-sm ring-1 ring-inset ring-white/80'
                    : 'bg-white border-[#5C3A21]/30 hover:bg-[#FFFBEB]'
                }`}
              >
                <div className="text-sm font-black text-[#4A2E1B]">
                  {meta.icon} {meta.shortLabel}
                </div>
                <p className="text-[11px] font-semibold text-[#5C3A21] leading-snug">
                  {meta.effectSummary}
                </p>
              </button>
            );
          })}
        </div>

        {confirmStep ? (
          <div className="rounded-2xl bg-[#FEF2F2] border-2 border-[#DC2626] p-2.5 space-y-2">
            <div className="flex items-start gap-2 text-xs font-extrabold text-[#7F1D1D]">
              <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <span>
                Xác nhận khóa vĩnh viễn nhánh {pickedMeta.icon} {pickedMeta.shortLabel} cho món{' '}
                {recipe.name} với chi phí {cost.toLocaleString('vi-VN')} Xu dương? (Không thể đổi lại)
              </span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmStep(false)}
                className="min-h-8 px-3 rounded-xl bg-white border border-[#5C3A21]/40 text-xs font-bold text-[#5C3A21] cursor-pointer"
              >
                Chọn lại
              </button>
              <button
                type="button"
                data-testid="awaken-confirm-final"
                disabled={!canAfford}
                onClick={() => onConfirm(picked)}
                className="min-h-8 px-3.5 rounded-xl bg-[#7E22CE] hover:bg-[#6B21A8] text-white border border-[#4A2E1B] text-xs font-black cursor-pointer"
              >
                Xác nhận Tinh Luyện!
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-bold text-[#7C5134]">
              {canAfford
                ? `Đã chọn: ${pickedMeta.icon} ${pickedMeta.shortLabel}`
                : coins < 0
                  ? 'Không thể Tinh Luyện khi số dư Xu đang âm!'
                  : `Cần đủ ${cost.toLocaleString('vi-VN')} Xu dương để Tinh Luyện.`}
            </span>
            <button
              type="button"
              data-testid="awaken-next-confirm"
              disabled={!canAfford}
              onClick={() => setConfirmStep(true)}
              className={`min-h-9 px-3.5 rounded-xl border text-xs font-black shrink-0 ${
                canAfford
                  ? 'bg-[#7E22CE] hover:bg-[#6B21A8] text-white border-[#4A2E1B] cursor-pointer'
                  : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
              }`}
            >
              Tiếp tục ({cost.toLocaleString('vi-VN')} Xu)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
