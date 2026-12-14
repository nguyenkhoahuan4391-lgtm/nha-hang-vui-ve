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
  Zap,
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
import {
  isCurrentlyFullscreen,
  triggerCrossPlatformFullscreen,
} from '../utils/fullscreen';

// ============================================================================
// THANH HUD TRÊN CÙNG V2.0.1 (ĐỒNG BỘ 4 THIẾT BỊ + SAFE AREA + FULLSCREEN ĐA NỀN TẢNG)
// ============================================================================

interface TopHudProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onOpenIosFullscreenGuide: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  onZoomIn,
  onZoomOut,
  onResetView,
  onOpenIosFullscreenGuide,
}) => {
  const restaurantName = useGameStore((s) => s.restaurantName);
  const level = useGameStore((s) => s.level);
  const exp = useGameStore((s) => s.exp);
  const coins = useGameStore((s) => s.coins);
  const zingStars = useGameStore((s) => s.zingStars);
  const popularity = useGameStore((s) => s.popularity);
  const gridSize = useGameStore((s) => s.gridSize);
  const audio = useGameStore((s) => s.audio);
  const rushBoostUntil = useGameStore((s) => s.rushBoostUntil);
  const luxury = useGameStore(computeLuxuryScore);
  const [isFullscreen, setIsFullscreen] = useState(() => isCurrentlyFullscreen());

  useEffect(() => {
    const syncFs = () => setIsFullscreen(isCurrentlyFullscreen());
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      document.removeEventListener('webkitfullscreenchange', syncFs);
    };
  }, []);

  const handleFullscreenClick = async () => {
    const res = await triggerCrossPlatformFullscreen();
    setIsFullscreen(isCurrentlyFullscreen());
    if (res === 'pwa_active') {
      gameActions.showToast('Đang chạy ở chế độ Ứng dụng Toàn màn hình 100%!');
    } else if (res === 'ios_guide') {
      onOpenIosFullscreenGuide();
    }
  };

  const nextExp = getNextLevelExp(level);
  const expPct = Math.min(100, Math.round((exp / nextExp) * 100));
  const soundOn = audio.bgmEnabled || audio.sfxEnabled;
  const rushRemSec = rushBoostUntil > Date.now() ? Math.ceil((rushBoostUntil - Date.now()) / 1000) : 0;

  return (
    <header className="pointer-events-none fixed top-0 inset-x-0 z-20 safe-top flex items-center justify-between gap-1.5">
      <div className="hud-bar-pill pointer-events-auto h-9.5 md:h-11 [@media(max-height:460px)]:h-9 flex items-center gap-2 bg-[#FFF8EC]/96 border-2 border-[#5C3A21] rounded-xl md:rounded-2xl px-2.5 shadow-[0_3px_0_#5C3A21] shrink-0">
        <div className="px-1.5 py-0.5 rounded-lg bg-gradient-to-br from-[#FB923C] to-[#DC2626] border border-[#4A2E1B] text-white font-extrabold text-xs shrink-0">
          Lv.{level}
        </div>
        <div className="min-w-[88px] sm:min-w-[130px] lg:min-w-[155px]">
          <div className="flex items-center justify-between gap-1 leading-none">
            <span className="font-bold text-[11px] sm:text-xs text-[#4A2E1B] truncate max-w-[92px] sm:max-w-[135px] lg:max-w-[175px]">
              {restaurantName}
            </span>
            <span className="text-[10px] font-bold px-1 rounded bg-[#FDECC8] text-[#5C3A21] whitespace-nowrap">
              {gridSize}×{gridSize}
            </span>
          </div>
          <div className="mt-1 w-full h-1.5 md:h-2 [@media(max-height:460px)]:h-1.5 bg-[#E7D4B5] rounded-full overflow-hidden border border-[#5C3A21]/50">
            <div
              className="h-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] transition-all duration-300"
              style={{ width: `${expPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto">
        {rushRemSec > 0 && (
          <CompactPill
            icon={<Zap className="w-3.5 h-3.5 text-[#EA580C] fill-[#FACC15]" />}
            value={`x2 (${rushRemSec}s)`}
            bg="bg-[#FEF9C3]"
          />
        )}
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

        <div className="hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-9 flex items-center gap-0.5 bg-[#FFF8EC]/96 border-2 border-[#5C3A21] rounded-xl px-1 shadow-[0_3px_0_#5C3A21] shrink-0">
          <HudIconBtn onClick={onZoomOut} label="Thu nhỏ bản đồ" title="Thu nhỏ">
            <ZoomOut className="w-3.5 h-3.5" />
          </HudIconBtn>
          <HudIconBtn onClick={onResetView} label="Căn giữa nhà hàng" title="Căn giữa quán">
            <Compass className="w-3.5 h-3.5" />
          </HudIconBtn>
          <HudIconBtn onClick={onZoomIn} label="Phóng to bản đồ" title="Phóng to">
            <ZoomIn className="w-3.5 h-3.5" />
          </HudIconBtn>
          <HudIconBtn
            onClick={() => gameActions.toggleQuickMute()}
            label="Bật tắt âm thanh"
            title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundOn ? (
              <Volume2 className="w-3.5 h-3.5 text-[#16A34A]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#DC2626]" />
            )}
          </HudIconBtn>
          <HudIconBtn
            onClick={() => gameActions.setActiveModal('settings')}
            label="Mở cài đặt"
            title="Cài đặt & Lưu trữ"
          >
            <Settings className="w-3.5 h-3.5" />
          </HudIconBtn>
          <HudIconBtn
            onClick={handleFullscreenClick}
            label="Bật tắt toàn màn hình"
            title="Toàn màn hình"
            dataAttr="hud-fullscreen"
          >
            {isFullscreen ? (
              <Minimize className="w-3.5 h-3.5 text-[#16A34A]" />
            ) : (
              <Maximize className="w-3.5 h-3.5 text-[#EA580C]" />
            )}
          </HudIconBtn>
        </div>
      </div>
    </header>
  );
};

const HudIconBtn: React.FC<{
  onClick: () => void;
  label: string;
  title: string;
  dataAttr?: string;
  children: React.ReactNode;
}> = ({ onClick, label, title, dataAttr, children }) => (
  <button
    type="button"
    data-testid={dataAttr}
    onClick={onClick}
    title={title}
    aria-label={label}
    className="w-8 h-8 md:w-9 md:h-9 [@media(max-height:460px)]:w-7.5 [@media(max-height:460px)]:h-7.5 flex items-center justify-center hover:bg-[#FDECC8] rounded-lg text-[#4A2E1B] cursor-pointer"
  >
    {children}
  </button>
);

const CompactPill: React.FC<{ icon: React.ReactNode; value: string; bg: string }> = ({
  icon,
  value,
  bg,
}) => (
  <div
    className={`hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-9 ${bg} border-2 border-[#5C3A21] rounded-xl px-2 sm:px-2.5 shadow-[0_3px_0_#5C3A21] flex items-center gap-1 shrink-0`}
  >
    {icon}
    <span className="text-xs sm:text-sm [@media(max-height:460px)]:text-xs font-extrabold text-[#4A2E1B] whitespace-nowrap">
      {value}
    </span>
  </div>
);
