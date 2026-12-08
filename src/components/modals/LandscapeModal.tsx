import { Coins, Star, X } from 'lucide-react';
import React from 'react';
import { useGameStore } from '../../store/useGameStore';

// ============================================================================
// KHUNG MODAL 2 CỘT NGANG CHUẨN LANDSCAPE-FIRST (844x390 & DESKTOP 1280x720)
// Cột trái: Tab danh mục & bộ lọc | Cột phải: Lưới thẻ cuộn mượt 1 ngón
// ============================================================================

interface LandscapeModalProps {
  title: string;
  icon: React.ReactNode;
  onClose: () => void;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

export const LandscapeModal: React.FC<LandscapeModalProps> = ({
  title,
  icon,
  onClose,
  sidebar,
  children,
}) => {
  const coins = useGameStore((s) => s.coins);
  const zingStars = useGameStore((s) => s.zingStars);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-30 bg-black/55 flex items-center justify-center p-2 sm:p-3"
    >
      <div className="bg-[#FFF8EC] border-3 border-[#4A2E1B] rounded-2xl sm:rounded-3xl w-full max-w-[920px] h-[90dvh] max-h-[620px] flex flex-col shadow-[0_6px_0_#4A2E1B] overflow-hidden">
        {/* Thanh tiêu đề siêu gọn cho màn hình ngang */}
        <div className="h-11 shrink-0 px-3 sm:px-4 bg-gradient-to-r from-[#F59E0B] to-[#EA580C] border-b-2 border-[#4A2E1B] flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-2 min-w-0">
            {icon}
            <h2 className="font-extrabold text-sm sm:text-base truncate">{title}</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-[#4A2E1B]/85 px-2.5 py-1 rounded-xl text-xs font-bold text-[#FEF3C7]">
              <Coins className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>{coins.toLocaleString('vi-VN')}</span>
            </div>
            <div className="flex items-center gap-1 bg-[#4A2E1B]/85 px-2 py-1 rounded-xl text-xs font-bold text-[#FEF08A]">
              <Star className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
              <span>{zingStars}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ"
              className="min-w-9 min-h-9 rounded-xl bg-white/20 hover:bg-white/35 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Thân Modal bắt buộc chia 2 cột ngang */}
        <div className="flex-1 min-h-0 flex flex-row overflow-hidden">
          <aside className="w-[170px] sm:w-[215px] shrink-0 bg-[#FDECC8]/75 border-r-2 border-[#5C3A21]/25 p-2 overflow-y-auto flex flex-col gap-1.5">
            {sidebar}
          </aside>
          <div className="flex-1 min-w-0 p-2.5 sm:p-3.5 overflow-y-auto bg-[#FFFDF8]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
