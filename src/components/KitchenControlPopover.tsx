import { ChefHat, Flame, Power, Sparkles, Timer, TrendingUp, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { MAX_DEBT_COINS } from '../constants/balance';
import { CATALOG_MAP, isKitchenTile } from '../constants/starterData';
import { listAutoCookEligibleRecipes } from '../engine/autoCookEngine';
import { gameActions, useGameStore } from '../store/useGameStore';
import type { AutoCookFilterMode } from '../types/game';

// ============================================================================
// BẢNG ĐIỀU KHIỂN "TỰ ĐỘNG NẤU" 4 BỘ LỌC THÔNG MINH TRONG NHÀ BẾP V2.2.0
// ============================================================================

const FILTER_OPTIONS: readonly {
  id: AutoCookFilterMode;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'random_all',
    label: 'Ngẫu nhiên tất cả',
    desc: 'Chọn ngẫu nhiên mọi món đã mở khóa chưa có trên bếp & quầy.',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  {
    id: 'high_profit',
    label: 'Ưu tiên lãi cao / cấp cao',
    desc: 'Ưu tiên món lợi nhuận ròng cao nhất và cấp mở khóa cao nhất.',
    icon: <TrendingUp className="w-3.5 h-3.5" />,
  },
  {
    id: 'fast_only',
    label: 'Chỉ món nấu nhanh (≤ 5p)',
    desc: 'Xoay vòng liên tục cho quán đông khách, phục vụ không ngớt.',
    icon: <Flame className="w-3.5 h-3.5" />,
  },
  {
    id: 'slow_only',
    label: 'Chỉ món nấu lâu (> 5p)',
    desc: 'Chơi nhàn tay, sản lượng nhiều đĩa, ít phải bưng liên tục.',
    icon: <Timer className="w-3.5 h-3.5" />,
  },
];

export const KitchenControlPopover: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const buildMode = useGameStore((s) => s.buildMode);
  const autoCookEnabled = useGameStore((s) => s.autoCookEnabled);
  const autoCookFilter = useGameStore((s) => s.autoCookFilter);
  const furniture = useGameStore((s) => s.furniture);
  const gridSize = useGameStore((s) => s.gridSize);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const recipeMastery = useGameStore((s) => s.recipeMastery);
  const ownedGachaRecipes = useGameStore((s) => s.ownedGachaRecipes);
  const ownedAchievementRecipes = useGameStore((s) => s.ownedAchievementRecipes);
  const tutorialStep = useGameStore((s) => s.tutorialStep);

  const [open, setOpen] = useState(false);

  const eligibleCount = useMemo(
    () =>
      listAutoCookEligibleRecipes(autoCookFilter, {
        furniture,
        level,
        recipeMastery,
        ownedGachaRecipes,
        ownedAchievementRecipes,
      }).length,
    [autoCookFilter, furniture, level, recipeMastery, ownedGachaRecipes, ownedAchievementRecipes]
  );

  const idleKitchenStoves = useMemo(
    () =>
      furniture.filter(
        (f) =>
          CATALOG_MAP.get(f.itemId)?.category === 'stove' &&
          isKitchenTile(gridSize, f.gx, f.gy) &&
          (!f.stoveState || f.stoveState.status === 'idle')
      ).length,
    [furniture, gridSize]
  );

  if (activeModal !== 'none' || buildMode || tutorialStep !== 'done') return null;

  return (
    <div
      style={{ right: 'var(--safe-right)' }}
      className="pointer-events-auto fixed top-[3.1rem] md:top-[3.75rem] z-24 flex flex-col items-end gap-1.5"
    >
      <button
        type="button"
        data-testid="kitchen-autocook-toggle"
        onClick={() => setOpen((v) => !v)}
        className={`min-h-8 md:min-h-9 px-2.5 md:px-3 rounded-xl border-2 text-[11px] md:text-xs font-black flex items-center gap-1.5 shadow-[0_2px_0_#4A2E1B] cursor-pointer transition-colors ${
          autoCookEnabled
            ? 'bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] border-[#15803D]'
            : 'bg-[#FFF8EC]/96 hover:bg-[#FDECC8] text-[#4A2E1B] border-[#4A2E1B]'
        }`}
      >
        <ChefHat className="w-3.5 h-3.5 shrink-0" />
        <span>Tự động nấu: {autoCookEnabled ? 'BẬT' : 'TẮT'}</span>
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="Cấu hình Tự động nấu Nhà bếp"
          data-testid="kitchen-autocook-popover"
          className="w-[min(330px,calc(100vw-var(--safe-left)-var(--safe-right)))] [@media(max-height:520px)]:w-[min(460px,calc(100vw-var(--safe-left)-var(--safe-right)))] max-h-[calc(var(--app-height,100dvh)-94px)] overflow-y-auto overscroll-contain bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl p-2 md:p-2.5 [@media(max-height:520px)]:p-2 shadow-[0_5px_0_#4A2E1B] space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#5C3A21]/20 pb-1">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#4A2E1B]">
              <ChefHat className="w-4 h-4 text-[#EA580C]" />
              Nhà Bếp — Tự Động Nấu
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng cấu hình Tự động nấu"
              className="w-6 h-6 rounded-lg bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            data-testid="autocook-power-btn"
            onClick={() => gameActions.setAutoCookEnabled(!autoCookEnabled)}
            className={`w-full min-h-8 px-3 rounded-xl border-2 text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer ${
              autoCookEnabled
                ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B]'
                : 'bg-[#E7E5E4] hover:bg-[#D6D3D1] text-[#4A2E1B] border-[#5C3A21]'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {autoCookEnabled ? 'Đang BẬT Tự động nấu (Bấm để Tắt)' : 'Đang TẮT (Bấm để Bật Tự động nấu)'}
          </button>

          <div className="space-y-1">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134]">
              4 Chế độ lọc chọn món
            </div>
            <div className="grid grid-cols-1 [@media(max-height:520px)]:grid-cols-2 gap-1">
              {FILTER_OPTIONS.map((opt) => {
                const active = autoCookFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`autocook-filter-${opt.id}`}
                    onClick={() => gameActions.setAutoCookFilter(opt.id)}
                    className={`w-full px-2 py-1.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                        : 'bg-white hover:bg-[#FEF3C7] text-[#4A2E1B] border-[#5C3A21]/30'
                    }`}
                  >
                    <div className="text-[11px] font-black flex items-center gap-1 leading-tight">
                      {opt.icon}
                      <span>{opt.label}</span>
                    </div>
                    <div className={`text-[9.5px] md:text-[10px] leading-tight mt-0.5 ${active ? 'text-[#FEF3C7]' : 'text-[#7C5134]'}`}>
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-white/90 border border-[#5C3A21]/25 px-2.5 py-1.5 text-[10px] font-bold text-[#5C3A21] leading-snug">
            {coins <= MAX_DEBT_COINS + 20 ? (
              <span className="text-[#DC2626]">
                Đang chạm sát đáy nợ -500 Xu — tạm dừng tự đặt nấu tới khi bán thêm món.
              </span>
            ) : eligibleCount === 0 ? (
              <span className="text-[#B45309]">
                Đang chờ món phù hợp (mọi món khớp bộ lọc hiện đều đã có trên bếp hoặc quầy line).
              </span>
            ) : (
              <span>
                Sẵn sàng: <b className="text-[#15803D]">{eligibleCount} món hợp lệ</b> •{' '}
                <b>{idleKitchenStoves} bếp trống</b> trong Nhà bếp.
              </span>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
