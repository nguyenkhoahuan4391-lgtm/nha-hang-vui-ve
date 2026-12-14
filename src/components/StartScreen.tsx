import {
  Coins,
  Maximize,
  Minimize,
  Play,
  RotateCcw,
  Sparkles,
  Store,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { gameActions, useGameStore } from '../store/useGameStore';
import {
  isCurrentlyFullscreen,
  triggerCrossPlatformFullscreen,
} from '../utils/fullscreen';

// ============================================================================
// MÀN HÌNH CHÀO (TITLE SCREEN V2.0.1): ĐỒNG BỘ 4 MÀN HÌNH + FULLSCREEN iOS/PWA
// ============================================================================

interface StartScreenProps {
  onOpenIosFullscreenGuide: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onOpenIosFullscreenGuide }) => {
  const isPlayerInitialized = useGameStore((s) => s.isPlayerInitialized);
  const restaurantName = useGameStore((s) => s.restaurantName);
  const owner = useGameStore((s) => s.owner);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const zingStars = useGameStore((s) => s.zingStars);
  const gridSize = useGameStore((s) => s.gridSize);
  const audio = useGameStore((s) => s.audio);

  const [confirmNewStep, setConfirmNewStep] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(() => isCurrentlyFullscreen());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onFs = () => setIsFullscreen(isCurrentlyFullscreen());
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
    };
  }, []);

  const toggleFullscreen = async () => {
    const res = await triggerCrossPlatformFullscreen();
    setIsFullscreen(isCurrentlyFullscreen());
    if (res === 'pwa_active') {
      gameActions.showToast('Đang chạy ở chế độ Ứng dụng Toàn màn hình 100%!');
    } else if (res === 'ios_guide') {
      onOpenIosFullscreenGuide();
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      gameActions.importSaveFromJsonText(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const soundOn = audio.bgmEnabled || audio.sfxEnabled;

  return (
    <section
      aria-label="Màn hình chào Nhà Hàng Vui Vẻ HD"
      className="relative app-viewport-shell overflow-hidden bg-gradient-to-b from-[#FEF9C3] via-[#D9F99D] to-[#86BC59] flex items-center justify-center safe-modal-pad"
    >
      {/* Khung cảnh phố & cây xanh minh họa phía sau */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-[#6E6259] via-[#6E6259] to-transparent opacity-90"
      >
        <div className="w-full h-4 bg-[#EAD5B3] border-y-2 border-[#4A2E1B]" />
        <div className="mt-6 sm:mt-8 border-t-4 border-dashed border-[#FDE68A]/80 w-full" />
      </div>

      {/* Cụm nút Âm thanh & Toàn màn hình góc trên phải theo Safe Area */}
      <div
        style={{ top: 'var(--safe-top)', right: 'var(--safe-right)' }}
        className="fixed z-20 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => gameActions.toggleQuickMute()}
          aria-label={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
          className="min-h-10 px-3 rounded-2xl bg-[#FFF8EC]/95 hover:bg-[#FEF3C7] border-2 border-[#4A2E1B] shadow-[0_3px_0_#4A2E1B] flex items-center gap-1.5 text-xs font-extrabold text-[#4A2E1B] cursor-pointer focus:ring-2 focus:ring-[#EA580C]"
        >
          {soundOn ? (
            <Volume2 className="w-4 h-4 text-[#16A34A]" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#DC2626]" />
          )}
          <span>{soundOn ? 'Âm thanh: BẬT' : 'Âm thanh: TẮT'}</span>
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label="Bật tắt toàn màn hình"
          title="Toàn màn hình"
          className="min-w-10 min-h-10 rounded-2xl bg-[#FFF8EC]/95 hover:bg-[#FEF3C7] border-2 border-[#4A2E1B] shadow-[0_3px_0_#4A2E1B] flex items-center justify-center text-[#EA580C] cursor-pointer focus:ring-2 focus:ring-[#EA580C]"
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>
      </div>

      {/* Khung chính 2 cột ngang vừa khít cả Mobile Landscape 844x390 lẫn Desktop 1280x720 */}
      <div className="relative z-10 w-full max-w-[920px] max-h-[92dvh] grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-center">
        {/* Cột trái: Mặt tiền quán vẽ tay & Bảng gỗ lớn NHÀ HÀNG VUI VẺ HD */}
        <div className="sm:col-span-7 flex flex-col items-center text-center">
          <div className="relative w-full max-w-[470px] bg-[#7C3F1D] border-3 border-[#4A2E1B] rounded-3xl px-4 py-3 sm:px-6 sm:py-5 shadow-[0_6px_0_#4A2E1B]">
            <div className="border-2 border-[#F59E0B] rounded-2xl px-3 py-2 sm:py-3 bg-gradient-to-b from-[#9A4A21] to-[#6B3316]">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border border-[#4A2E1B] text-[10px] sm:text-xs font-extrabold text-[#9A3412] mb-1">
                <Sparkles className="w-3 h-3 text-[#EA580C]" />
                KỶ NIỆM ZING ME 2009 • ĐỒ HỌA 2.5D VẼ TAY
              </div>
              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-[#FEF3C7] drop-shadow-[0_2px_0_#4A2E1B]">
                NHÀ HÀNG VUI VẺ HD
              </h1>
            </div>

            {/* Minh họa mặt tiền quán mái hiên sọc đỏ kem & đèn lồng ấm */}
            <div className="hidden sm:flex mt-3 bg-[#FFF8EC] border-2 border-[#4A2E1B] rounded-2xl p-2.5 items-center justify-around gap-2">
              <StorefrontArtwork />
              <div className="text-left space-y-1 text-xs font-bold text-[#5C3A21]">
                <div>• 200 Món ăn vẽ tay 8 nền ẩm thực</div>
                <div>• 10 Mốc mở rộng quán (8×8 ➔ 26×26)</div>
                <div>• 126 Nội thất 6 chủ đề, 10 Nhân viên, Tiệc VIP & 60 Thành tựu</div>
              </div>
            </div>
          </div>
        </div>

        {/* Cột phải: Thẻ điều khiển Khởi tạo quán mới / Tiếp tục kinh doanh */}
        <div className="sm:col-span-5 bg-[#FFF8EC]/98 border-3 border-[#4A2E1B] rounded-3xl p-3.5 sm:p-5 shadow-[0_6px_0_#4A2E1B] flex flex-col gap-2.5">
          <input
            ref={fileInputRef}
            id="start-import-save-input"
            name="startImportSaveFile"
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {!isPlayerInitialized ? (
            <>
              <div className="text-center sm:text-left">
                <h2 className="text-sm sm:text-base font-black text-[#4A2E1B]">
                  Khởi Nghiệp Từ Căn Bếp Nhỏ!
                </h2>
                <p className="text-[11px] sm:text-xs font-semibold text-[#7C5134] mt-0.5 leading-snug">
                  Tự tay đặt tên quán, vào bếp từ Cấp 1 với 1.500 Xu vốn khởi điểm và xây dựng đại tửu lầu của riêng bạn.
                </p>
              </div>

              <button
                type="button"
                onClick={() => gameActions.openCreateRestaurantModal()}
                className="w-full min-h-11 sm:min-h-12 px-4 rounded-2xl bg-gradient-to-r from-[#16A34A] to-[#15803D] hover:from-[#15803D] hover:to-[#166534] text-white border-2 border-[#4A2E1B] shadow-[0_4px_0_#4A2E1B] active:translate-y-0.5 text-sm font-black flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-[#EA580C]"
              >
                <Store className="w-4 h-4" />
                Bắt Đầu Mở Quán Mới
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-10 px-3.5 rounded-2xl bg-[#FDECC8] hover:bg-[#FDE68A] text-[#4A2E1B] border-2 border-[#5C3A21] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer focus:ring-2 focus:ring-[#EA580C]"
              >
                <Upload className="w-3.5 h-3.5 text-[#EA580C]" />
                Nhập File Save (.json)
              </button>
            </>
          ) : (
            <>
              {/* Thẻ tóm tắt quán đã lưu */}
              <div className="rounded-2xl bg-white border-2 border-[#5C3A21]/40 p-2.5 sm:p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-black text-[#EA580C] truncate">
                    {restaurantName}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#4A2E1B] text-[#FEF3C7] text-[11px] font-extrabold shrink-0">
                    Lv.{level} • {gridSize}×{gridSize}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-[#5C3A21]">
                  <span className="truncate">Chủ quán: {owner.name}</span>
                  <span className="text-[#B45309] font-extrabold flex items-center gap-1 shrink-0">
                    <Coins className="w-3.5 h-3.5 text-[#D97706]" />
                    {coins.toLocaleString('vi-VN')} Xu • {zingStars}★
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => gameActions.continueSavedRestaurant()}
                className="w-full min-h-11 px-4 rounded-2xl bg-gradient-to-r from-[#EA580C] to-[#DC2626] hover:from-[#C2410C] hover:to-[#B91C1C] text-white border-2 border-[#4A2E1B] shadow-[0_4px_0_#4A2E1B] active:translate-y-0.5 text-sm font-black flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-[#F59E0B]"
              >
                <Play className="w-4 h-4 fill-current" />
                Tiếp Tục Kinh Doanh
              </button>

              {!confirmNewStep ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmNewStep(true)}
                    className="min-h-10 px-2.5 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] text-[#9F1239] border-2 border-[#5C3A21]/60 text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Mở Quán Mới Từ Đầu
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-10 px-2.5 rounded-xl bg-[#FDECC8] hover:bg-[#FDE68A] text-[#4A2E1B] border-2 border-[#5C3A21]/60 text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#EA580C]" />
                    Nhập Save (.json)
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#FFF1F2] border-2 border-[#E11D48] p-2 space-y-1.5">
                  <div className="text-[11px] font-extrabold text-[#9F1239] text-center">
                    Xóa quán hiện tại để mở quán mới từ Cấp 1?
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmNewStep(false);
                        gameActions.resetRestaurantToNew();
                      }}
                      className="min-h-9 px-2 rounded-lg bg-[#DC2626] text-white border border-[#4A2E1B] text-[11px] font-extrabold cursor-pointer"
                    >
                      Xác nhận mở mới
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmNewStep(false)}
                      className="min-h-9 px-2 rounded-lg bg-white text-[#4A2E1B] border border-[#5C3A21] text-[11px] font-bold cursor-pointer"
                    >
                      Giữ quán cũ
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

const StorefrontArtwork: React.FC = () => (
  <svg
    viewBox="0 0 120 82"
    className="w-28 h-20 shrink-0"
    aria-hidden="true"
  >
    <rect x="10" y="20" width="100" height="54" rx="8" fill="#F7DC9C" stroke="#4A2E1B" strokeWidth="3" />
    <path d="M6 22 L114 22 L108 36 L12 36 Z" fill="#EA580C" stroke="#4A2E1B" strokeWidth="2.5" />
    <rect x="24" y="42" width="32" height="22" rx="4" fill="#BAE6FD" stroke="#4A2E1B" strokeWidth="2.5" />
    <rect x="68" y="40" width="24" height="34" rx="4" fill="#9A5229" stroke="#4A2E1B" strokeWidth="2.5" />
    <circle cx="86" cy="57" r="2.2" fill="#FACC15" />
    <circle cx="20" cy="42" r="5.5" fill="#EF4444" stroke="#4A2E1B" strokeWidth="2" />
    <circle cx="100" cy="42" r="5.5" fill="#EF4444" stroke="#4A2E1B" strokeWidth="2" />
    <circle cx="14" cy="69" r="8" fill="#84CC16" stroke="#4A2E1B" strokeWidth="2" />
    <circle cx="106" cy="69" r="8" fill="#84CC16" stroke="#4A2E1B" strokeWidth="2" />
  </svg>
);
