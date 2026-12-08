import { Smartphone } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';

// ============================================================================
// LỚP PHỦ NHẮC XOAY NGANG ĐIỆN THOẠI CHO TRẢI NGHIỆM 844x390 TỐT NHẤT
// ============================================================================

export const OrientationOverlay: React.FC = () => {
  const hintEnabled = useGameStore((s) => s.audio.orientationHintEnabled);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsPortraitMobile(h > w && w < 900);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!hintEnabled || !isPortraitMobile || dismissed) return null;

  return (
    <div
      role="dialog"
      aria-label="Gợi ý xoay ngang màn hình"
      className="fixed inset-0 z-50 bg-[#2B1910]/92 backdrop-blur-xs flex items-center justify-center p-5"
    >
      <div className="bg-[#FFF8EC] border-3 border-[#4A2E1B] rounded-3xl p-5 max-w-sm w-full text-center shadow-[0_8px_0_#4A2E1B]">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FDECC8] border-2 border-[#5C3A21] flex items-center justify-center mb-3">
          <Smartphone className="w-8 h-8 text-[#EA580C] -rotate-90" />
        </div>
        <h2 className="font-extrabold text-base text-[#4A2E1B]">
          Xoay ngang điện thoại để trải nghiệm Nhà Hàng Vui Vẻ tốt nhất
        </h2>
        <p className="text-xs text-[#7C5134] mt-1.5 leading-relaxed">
          Màn hình ngang giúp bạn quan sát trọn vẹn không gian quán 2.5D, bếp nấu và thực khách rõ nét hơn.
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="mt-4 min-h-10 px-4 py-2 rounded-xl bg-[#FDECC8] hover:bg-[#FCD34D]/60 border-2 border-[#5C3A21] text-xs font-bold text-[#4A2E1B] cursor-pointer"
        >
          Vẫn tiếp tục ở màn hình dọc
        </button>
      </div>
    </div>
  );
};
