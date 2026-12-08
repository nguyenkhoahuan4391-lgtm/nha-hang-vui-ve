import {
  Coins,
  Compass,
  Heart,
  Maximize,
  Minimize,
  Settings,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  computeLuxuryScore,
  gameActions,
  getNextLevelExp,
  useGameStore,
} from '../store/useGameStore';

// ============================================================================
// THANH HUD TRÊN CÙNG ZING ME HD (SIÊU MẢNH CHO MOBILE LANDSCAPE + ÂM THANH & CÀI ĐẶT)
// ============================================================================

interface TopHudProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({ onZoomIn, onZoomOut, onResetView }) => {
  const restaurantName = useGameStore((s) => s.restaurantName);
  const level = useGameStore((s) => s.level);
  const exp = useGameStore((s) => s.exp);
  const coins = useGameStore((s) => s.coins);
  const zingStars = useGameStore((s) => s.zingStars);
  const popularity = useGameStore((s) => s.popularity);
  const gridSize = useGameStore((s) => s.gridSize);
  const audio = useGameStore((s) => s.audio);
  const luxury = useGameStore(computeLuxuryScore);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const nextExp = getNextLevelExp(level);
  const expPct = Math.min(100, Math.round((exp / nextExp) * 100));
  const soundOn = audio.bgmEnabled || audio.sfxEnabled;

  return (
    <header className="pointer-events-none fixed top-0 inset-x-0 z-20 safe-top flex items-center justify-between gap-1.5">
      <div className="pointer-events-auto h-9 sm:h-11 flex items-center gap-2 bg-[#FFF8EC]/95 border-2 border-[#5C3A21] rounded-xl sm:rounded-2xl px-2.5 shadow-[0_3px_0_#5C3A21]">
        <div className="px-1.5 py-0.5 rounded-lg bg-gradient-to-br from-[#FB923C] to-[#DC2626] border border-[#4A2E1B] text-white font-extrabold text-xs shrink-0">
          Lv.{level}
        </div>
        <div className="min-w-[92px] sm:min-w-[142px]">
          <div className="flex items-center justify-between gap-1 leading-none">
            <span className="font-bold text-[11px] sm:text-xs text-[#4A2E1B] truncate max-w-[92px] sm:max-w-[155px]">
              {restaurantName}
            </span>
            <span className="text-[10px] font-bold px-1 rounded bg-[#FDECC8] text-[#5C3A21] whitespace-nowrap">
              {gridSize}×{gridSize}
            </span>
          </div>
          <div className="mt-1 w-full h-1.5 sm:h-2 bg-[#E7D4B5] rounded-full overflow-hidden border border-[#5C3A21]/50">
            <div
              className="h-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] transition-all duration-300"
              style={{ width: `${expPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto">
        <CompactPill
          icon={<Coins className="w-3.5 h-3.5 text-[#D97706]" />}
          value={coins.toLocaleString('vi-VN')}
          bg="bg-[#FFFBEB]"
        />
        <CompactPill
          icon={<Star className="w-3.5 h-3.5 text-[#EAB308] fill-[#FACC15]" />}
          value={String(zingStars)}
          bg="bg-[#FEFCE8]"
        />
        <CompactPill
          icon={<Heart className="w-3.5 h-3.5 text-[#E11D48] fill-[#F43F5E]" />}
          value={`${popularity}`}
          bg="bg-[#FFF1F2]"
        />
        <CompactPill
          icon={<Sparkles className="w-3.5 h-3.5 text-[#9333EA]" />}
          value={String(luxury)}
          bg="bg-[#FAF5FF]"
        />

        <div className="h-9 sm:h-10 flex items-center gap-0.5 bg-[#FFF8EC]/95 border-2 border-[#5C3A21] rounded-xl px-1 shadow-[0_3px_0_#5C3A21]">
          <button
            type="button"
            onClick={onZoomOut}
            title="Thu nhỏ"
            aria-label="Thu nhỏ bản đồ"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#FDECC8] rounded-lg text-[#4A2E1B] cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onResetView}
            title="Căn giữa quán"
            aria-label="Căn giữa nhà hàng"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#FDECC8] rounded-lg text-[#4A2E1B] cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            title="Phóng to"
            aria-label="Phóng to bản đồ"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#FDECC8] rounded-lg text-[#4A2E1B] cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => gameActions.toggleQuickMute()}
            title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            aria-label="Bật tắt âm thanh"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#FDECC8] rounded-lg text-[#4A2E1B] cursor-pointer"
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5 text-[#16A34A]" /> : <VolumeX className="w-3.5 h-3.5 text-[#DC2626]" />}
          </button>
          <button
            type="button"
            onClick={() => gameActions.setActiveModal('settings')}
            title="Cài đặt & Lưu trữ"
            aria-label="Mở cài đặt"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#FDECC8] rounded-lg text-[#4A2E1B] cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toàn màn hình"
            aria-label="Bật tắt toàn màn hình"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#FDECC8] rounded-lg text-[#EA580C] cursor-pointer"
          >
            {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </header>
  );
};

const CompactPill: React.FC<{ icon: React.ReactNode; value: string; bg: string }> = ({
  icon,
  value,
  bg,
}) => (
  <div
    className={`h-9 sm:h-10 ${bg} border-2 border-[#5C3A21] rounded-xl px-2 sm:px-2.5 shadow-[0_3px_0_#5C3A21] flex items-center gap-1 shrink-0`}
  >
    {icon}
    <span className="text-xs sm:text-sm font-extrabold text-[#4A2E1B] whitespace-nowrap">{value}</span>
  </div>
);
