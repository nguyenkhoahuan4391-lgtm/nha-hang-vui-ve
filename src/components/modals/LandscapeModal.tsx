import { Coins, Star, X } from 'lucide-react';
import React from 'react';
import { useGameStore } from '../../store/useGameStore';

// ============================================================================
// KHUNG MODAL 2 CỘT NGANG V2.0.1 (DESKTOP max-w-4xl 86dvh + TABLET + ANDROID + iOS SAFE AREA)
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
      className="fixed inset-0 z-30 bg-[#1F120A]/55 backdrop-blur-[2px] flex items-center justify-center safe-modal-pad"
    >
      <div className="landscape-modal-box bg-[#FFF8EC] border-3 border-[#4A2E1B] rounded-2xl sm:rounded-3xl w-full max-w-4xl flex flex-col shadow-[0_8px_0_#4A2E1B,0_20px_40px_rgba(30,16,6,0.38)] ring-1 ring-inset ring-white/60 overflow-hidden">
        {/* Thanh tiêu đề */}
        <div className="h-11 [@media(max-height:460px)]:h-10 shrink-0 px-3 sm:px-4 bg-gradient-to-b from-[#F59E0B] via-[#EA580C] to-[#C2410C] border-b-2 border-[#4A2E1B] flex items-center justify-between gap-2 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
          <div className="flex items-center gap-2 min-w-0">
            {icon}
            <h2 className="font-extrabold text-xs sm:text-base truncate">{title}</h2>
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
              className="min-w-9 min-h-9 md:min-w-10 md:min-h-10 rounded-xl bg-white/20 hover:bg-white/35 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Thân Modal 2 cột ngang */}
        <div className="flex-1 min-h-0 flex flex-row overflow-hidden">
          <aside className="w-[164px] sm:w-[210px] shrink-0 bg-[#FDECC8]/75 border-r-2 border-[#5C3A21]/25 p-2 overflow-y-auto flex flex-col gap-1.5">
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
