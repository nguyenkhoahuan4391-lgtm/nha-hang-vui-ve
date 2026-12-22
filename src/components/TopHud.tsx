import { Calendar, Coins, Compass, EyeOff, Heart, Maximize, Minimize, Settings, Sparkles, Star, Volume2, VolumeX, Zap, ZoomIn, ZoomOut } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MAX_DEBT_COINS } from '../constants/balance';
import { getActiveRealSeason, getEffectiveVisualSeason, getReunificationAnniversaryYears, getSeasonBannerTitle, getSeasonDef } from '../engine/seasonEngine';
import { computeLuxuryScore, gameActions, getNextLevelExp, useGameStore } from '../store/useGameStore';
import { isCurrentlyFullscreen, triggerCrossPlatformFullscreen } from '../utils/fullscreen';
import { ReviewHistoryPopover } from './ReviewHistoryPopover';

// ============================================================================
// THANH HUD V2.1: BANNER 7 MÙA LỄ HỘI, PREVIEW-ONLY BAR, GIỜ VÀNG & CẢNH BÁO NỢ -500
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
  const unpaidSalaryDebt = useGameStore((s) => s.unpaidSalaryDebt);
  const zingStars = useGameStore((s) => s.zingStars);
  const popularity = useGameStore((s) => s.popularity);
  const gridSize = useGameStore((s) => s.gridSize);
  const audio = useGameStore((s) => s.audio);
  const rushBoostUntil = useGameStore((s) => s.rushBoostUntil);
  const goldenHourUntil = useGameStore((s) => s.goldenHourUntil);
  const previewSeasonId = useGameStore((s) => s.previewSeasonId);
  const architectMode = useGameStore((s) => s.architectMode);
  const luxury = useGameStore(computeLuxuryScore);
  const recentReviewsCount = useGameStore((s) => s.recentReviews.length);
  const [isFullscreen, setIsFullscreen] = useState(() => isCurrentlyFullscreen());
  const [reviewsOpen, setReviewsOpen] = useState(false);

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

  const now = Date.now();
  const nextExp = getNextLevelExp(level);
  const expPct = Math.min(100, Math.round((exp / nextExp) * 100));
  const soundOn = audio.bgmEnabled || audio.sfxEnabled;
  const rushRemSec = rushBoostUntil > now ? Math.ceil((rushBoostUntil - now) / 1000) : 0;
  const goldenRemSec = goldenHourUntil > now ? Math.ceil((goldenHourUntil - now) / 1000) : 0;

  const realSeason = getActiveRealSeason();
  const visualSeason = getEffectiveVisualSeason(previewSeasonId);
  const seasonDef = getSeasonDef(visualSeason);
  const previewDef = getSeasonDef(previewSeasonId);
  const isInDebt = coins < 0;

  const seasonPillText = seasonDef
    ? seasonDef.id === 'reunification'
      ? `${seasonDef.emoji} 30/4 (${getReunificationAnniversaryYears()} năm)`
      : `${seasonDef.emoji} ${seasonDef.shortName}`
    : 'Lễ hội';

  if (architectMode) {
    return (
      <header className="pointer-events-none fixed top-0 inset-x-0 z-20 safe-top flex items-center justify-between gap-1.5">
        <div
          data-testid="virtual-studio-badge"
          className="hud-bar-pill pointer-events-auto h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 flex items-center gap-1.5 bg-[#EFF6FF]/96 border-2 border-[#1E3A8A] rounded-xl md:rounded-2xl px-2.5 shadow-[0_3px_0_#1E3A8A]"
        >
          <Compass className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span className="font-extrabold text-xs sm:text-sm text-[#1E3A8A] whitespace-nowrap">
            Thế Giới Ảo Kiến Trúc Sư
          </span>
          <span className="hidden sm:inline text-[11px] font-bold text-[#3B82F6] whitespace-nowrap">
            • Quán thật đang tạm dừng an toàn
          </span>
        </div>
        <div className="pointer-events-auto hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 flex items-center gap-0.5 bg-[#EFF6FF]/96 border-2 border-[#1E3A8A] rounded-xl px-1 shadow-[0_3px_0_#1E3A8A] shrink-0">
          <HudIconBtn onClick={onZoomOut} label="Thu nhỏ bản vẽ" title="Thu nhỏ"><ZoomOut className="w-3.5 h-3.5" /></HudIconBtn>
          <HudIconBtn onClick={onResetView} label="Căn giữa bản vẽ" title="Căn giữa"><Compass className="w-3.5 h-3.5" /></HudIconBtn>
          <HudIconBtn onClick={onZoomIn} label="Phóng to bản vẽ" title="Phóng to"><ZoomIn className="w-3.5 h-3.5" /></HudIconBtn>
          <HudIconBtn onClick={handleFullscreenClick} label="Bật tắt toàn màn hình" title="Toàn màn hình" dataAttr="hud-fullscreen">
            {isFullscreen ? <Minimize className="w-3.5 h-3.5 text-[#16A34A]" /> : <Maximize className="w-3.5 h-3.5 text-[#2563EB]" />}
          </HudIconBtn>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="pointer-events-none fixed top-0 inset-x-0 z-20 safe-top flex items-center justify-between gap-1 sm:gap-1.5">
        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink">
          <div className="hud-bar-pill pointer-events-auto h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 flex items-center gap-1.5 sm:gap-2 bg-[#FFF8EC]/96 border-2 border-[#5C3A21] rounded-xl md:rounded-2xl px-2 sm:px-2.5 shadow-[0_3px_0_#5C3A21] ring-1 ring-inset ring-white/75 min-w-0">
            <div className="px-1.5 py-0.5 rounded-lg bg-gradient-to-br from-[#FB923C] to-[#DC2626] border border-[#4A2E1B] text-white font-extrabold text-[11px] sm:text-xs shrink-0">
              Lv.{level}
            </div>
            <div className="min-w-[68px] sm:min-w-[96px] lg:min-w-[140px]">
              <div className="flex items-center justify-between gap-1 leading-none">
                <span className="font-bold text-[11px] sm:text-xs text-[#4A2E1B] truncate max-w-[72px] sm:max-w-[106px] lg:max-w-[160px]">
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

          {/* Nút Catalog 7 Mùa Lễ Hội gọn ngay trên HUD */}
          <button
            type="button"
            data-testid="hud-season-btn"
            onClick={() => gameActions.setActiveModal('season_catalog')}
            title={
              realSeason
                ? `Sự kiện đang diễn ra: ${getSeasonBannerTitle(realSeason)}`
                : 'Xem Catalog 7 Mùa Lễ Hội'
            }
            className={`hud-bar-pill pointer-events-auto h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 px-2 sm:px-2.5 rounded-xl border-2 border-[#5C3A21] shadow-[0_3px_0_#5C3A21] ring-1 ring-inset ring-white/35 flex items-center gap-1 text-[11px] sm:text-xs font-extrabold cursor-pointer shrink-0 transition-transform hover:-translate-y-[1px] active:translate-y-[1px] ${
              seasonDef
                ? `bg-gradient-to-r ${seasonDef.bannerBg} text-white`
                : 'bg-[#FFF8EC]/96 text-[#4A2E1B]'
            }`}
          >
            {!seasonDef && <Calendar className="w-3.5 h-3.5 text-[#EA580C]" />}
            <span className="whitespace-nowrap">{seasonPillText}</span>
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0 overflow-x-auto max-w-full">
          {goldenRemSec > 0 && (
            <div
              data-testid="hud-golden-hour-pill"
              title="Lễ Hội Hoàng Kim: x2 lượng khách, +20% tốc NV, +20% Xu & +30% EXP"
              className="hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 bg-[#FEF9C3] border-2 border-[#B45309] rounded-xl px-1.5 sm:px-2 [@media(max-height:460px)]:px-1.5 shadow-[0_3px_0_#5C3A21] flex items-center gap-1 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#CA8A04] fill-[#FACC15]" />
              <span className="text-xs sm:text-sm [@media(max-height:460px)]:text-xs font-extrabold text-[#92400E] whitespace-nowrap">
                Giờ Vàng: {goldenRemSec}s
              </span>
            </div>
          )}
          {rushRemSec > 0 && (
            <CompactPill
              icon={<Zap className="w-3.5 h-3.5 text-[#EA580C] fill-[#FACC15]" />}
              value={`x2 (${rushRemSec}s)`}
              bg="bg-[#FEF9C3]"
            />
          )}
          <div
            data-testid="hud-coins-pill"
            title={
              isInDebt || unpaidSalaryDebt > 0
                ? `Hạn mức nợ tối đa ${MAX_DEBT_COINS} Xu (chỉ cho lương & nấu món).${
                    unpaidSalaryDebt > 0
                      ? ` Đang chờ trả bù lương: ${unpaidSalaryDebt.toLocaleString('vi-VN')} Xu.`
                      : ''
                  }`
                : 'Số dư Xu nhà hàng'
            }
            className={`hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 border-2 rounded-xl px-1.5 sm:px-2 [@media(max-height:460px)]:px-1.5 shadow-[0_3px_0_#5C3A21] flex items-center gap-1 shrink-0 ${
              isInDebt
                ? 'bg-[#FFE4E6] border-[#DC2626]'
                : 'bg-[#FFFBEB] border-[#5C3A21]'
            }`}
          >
            <Coins className={`w-3.5 h-3.5 ${isInDebt ? 'text-[#DC2626]' : 'text-[#D97706]'}`} />
            <span
              className={`text-xs sm:text-sm [@media(max-height:460px)]:text-xs font-extrabold whitespace-nowrap ${
                isInDebt ? 'text-[#B91C1C]' : 'text-[#4A2E1B]'
              }`}
            >
              {coins.toLocaleString('vi-VN')}
            </span>
            {unpaidSalaryDebt > 0 && (
              <span className="px-1 py-0.2 rounded bg-[#DC2626] text-white text-[9px] font-black whitespace-nowrap">
                Nợ lương {unpaidSalaryDebt}
              </span>
            )}
          </div>
          <CompactPill
            icon={<Star className="w-3.5 h-3.5 text-[#EAB308] fill-[#FACC15]" />}
            value={String(zingStars)}
            bg="bg-[#FEFCE8]"
          />
          <button
            type="button"
            data-testid="hud-heart-btn"
            onClick={() => setReviewsOpen((prev) => !prev)}
            title="Độ nổi tiếng — Bấm xem Đánh giá gần đây của khách"
            aria-label="Mở bảng Đánh giá gần đây"
            className="hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 bg-[#FFF1F2] hover:bg-[#FFE4E6] border-2 border-[#5C3A21] rounded-xl px-1.5 sm:px-2 [@media(max-height:460px)]:px-1.5 shadow-[0_3px_0_#5C3A21] ring-1 ring-inset ring-white/70 flex items-center gap-1 shrink-0 cursor-pointer focus:ring-2 focus:ring-[#EA580C]"
          >
            <Heart className="w-3.5 h-3.5 text-[#E11D48] fill-[#F43F5E]" />
            <span className="text-xs sm:text-sm [@media(max-height:460px)]:text-xs font-extrabold text-[#4A2E1B] whitespace-nowrap">
              {popularity}
            </span>
            {recentReviewsCount > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#EAB308]" />
            )}
          </button>
          <CompactPill
            icon={<Sparkles className="w-3.5 h-3.5 text-[#9333EA]" />}
            value={String(luxury)}
            bg="bg-[#FAF5FF]"
          />

          <div className="hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 flex items-center gap-0.5 bg-[#FFF8EC]/96 border-2 border-[#5C3A21] rounded-xl px-0.5 sm:px-1 shadow-[0_3px_0_#5C3A21] shrink-0">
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

      {/* Thanh nổi Preview-only rõ ràng khi đang bật chế độ Xem trước mùa lễ hội */}
      {previewDef && (
        <div
          data-testid="season-preview-banner"
          className="pointer-events-auto fixed top-11 md:top-13 left-1/2 -translate-x-1/2 z-25 bg-[#4A2E1B]/95 text-[#FFF8EC] border-2 border-[#FACC15] rounded-2xl px-3 py-1 shadow-lg flex items-center gap-2 max-w-[92vw]"
        >
          <span className="text-[11px] sm:text-xs font-extrabold truncate">
            👁 Đang ở chế độ Xem trước: {getSeasonBannerTitle(previewDef.id)}
          </span>
          <button
            type="button"
            data-testid="exit-season-preview-btn"
            onClick={() => gameActions.setPreviewSeason(null)}
            className="min-h-7 px-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#4A2E1B] text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0"
          >
            <EyeOff className="w-3 h-3" /> Thoát xem trước
          </button>
        </div>
      )}
      <ReviewHistoryPopover open={reviewsOpen} onClose={() => setReviewsOpen(false)} />
    </>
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
    className="w-7.5 h-7.5 md:w-9 md:h-9 [@media(max-height:460px)]:w-7 [@media(max-height:460px)]:h-7 flex items-center justify-center hover:bg-[#FDECC8] active:scale-95 transition-all rounded-lg text-[#4A2E1B] cursor-pointer"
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
    className={`hud-bar-pill h-9.5 md:h-11 [@media(max-height:460px)]:h-8.5 ${bg} border-2 border-[#5C3A21] rounded-xl px-1.5 sm:px-2 [@media(max-height:460px)]:px-1.5 shadow-[0_3px_0_#5C3A21] ring-1 ring-inset ring-white/70 flex items-center gap-1 shrink-0`}
  >
    {icon}
    <span className="text-xs sm:text-sm [@media(max-height:460px)]:text-xs font-extrabold text-[#4A2E1B] whitespace-nowrap">
      {value}
    </span>
  </div>
);
