import { Check, Compass, Share, Smartphone, X } from 'lucide-react';
import React from 'react';

// ============================================================================
// HƯỚNG DẪN FULLSCREEN TRÀN VIỀN 2 CÁCH GỌN ĐẸP CHO iPHONE iOS SAFARI
// ============================================================================

interface IosFullscreenModalProps {
  open: boolean;
  onClose: () => void;
}

export const IosFullscreenModal: React.FC<IosFullscreenModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hướng dẫn toàn màn hình trên iPhone Safari"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-3 safe-modal-pad"
    >
      <div className="bg-[#FFF8EC] border-3 border-[#4A2E1B] rounded-3xl w-full max-w-[560px] max-h-[90dvh] overflow-y-auto p-3.5 sm:p-4 shadow-[0_6px_0_#4A2E1B] space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#5C3A21]/20 pb-2">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#EA580C]" />
            <h2 className="text-xs sm:text-sm font-black text-[#4A2E1B]">
              Chơi Toàn Màn Hình Tràn Viền Trên iPhone (iOS Safari)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn toàn màn hình"
            className="min-w-8 min-h-8 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] font-semibold text-[#7C5134]">
          Đã bật chế độ <strong>Thu gọn HUD tối đa</strong>! Do iOS khóa API Fullscreen trong tab Safari, bạn dùng 1 trong 2 cách sau để ẩn hoàn toàn thanh địa chỉ:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-2xl bg-white border-2 border-[#16A34A] p-2.5 space-y-1">
            <div className="font-extrabold text-[#15803D] flex items-center gap-1">
              <Share className="w-3.5 h-3.5" /> Cách 1: Tràn viền 100% vĩnh viễn
            </div>
            <p className="text-[11px] text-[#4A2E1B] leading-snug">
              Bấm nút{' '}
              <strong className="inline-flex items-center gap-0.5 align-baseline">
                Chia sẻ <Share className="inline w-3 h-3 text-[#0284C7]" />
              </strong>{' '}
              trên Safari ➔ chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong> ➔ mở game từ icon ngoài màn hình chính như App thật!
            </p>
          </div>

          <div className="rounded-2xl bg-white border-2 border-[#EA580C]/70 p-2.5 space-y-1">
            <div className="font-extrabold text-[#9A3412] flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Cách 2: Ẩn nhanh thanh Safari
            </div>
            <p className="text-[11px] text-[#4A2E1B] leading-snug">
              Bấm biểu tượng <strong>aA</strong> hoặc <strong>☰</strong> ở cạnh thanh địa chỉ Safari ➔ chọn <strong>Ẩn thanh công cụ (Hide Toolbar)</strong> để mở rộng khung nhìn ngay.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" /> Đã hiểu, vào chơi tiếp!
          </button>
        </div>
      </div>
    </div>
  );
};
