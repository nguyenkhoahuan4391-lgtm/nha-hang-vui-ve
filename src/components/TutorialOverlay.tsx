import { ArrowDown, Award, FastForward, Gift, Hammer, Save, Sparkles } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CATALOG_MAP } from '../constants/starterData';
import { gameActions, useGameStore } from '../store/useGameStore';

// ============================================================================
// HƯỚNG DẪN TÂN THỦ TƯƠNG TÁC 5 BƯỚC (NPC BẾP TRƯỞNG + SPOTLIGHT + QUÀ KHAI TRƯƠNG)
// ============================================================================

export interface CameraBridgeHandle {
  zoomBy: (factor: number) => void;
  resetView: () => void;
  getTileScreenPos: (gx: number, gy: number) => { sx: number; sy: number } | null;
  getTableDiningInfo?: (tableUid: string) => import('../types/game').TableDiningSnapshot;
}

interface TutorialOverlayProps {
  cameraActionRef: React.MutableRefObject<CameraBridgeHandle | null>;
}

interface SpotlightTarget {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ cameraActionRef }) => {
  const appScreen = useGameStore((s) => s.appScreen);
  const step = useGameStore((s) => s.tutorialStep);
  const activeModal = useGameStore((s) => s.activeModal);
  const furniture = useGameStore((s) => s.furniture);
  const draft = useGameStore((s) => s.draft);

  const [spotlight, setSpotlight] = useState<SpotlightTarget | null>(null);

  useEffect(() => {
    if (appScreen !== 'playing' || step === 'done' || step === 5) {
      setSpotlight(null);
      return;
    }

    const computeTarget = () => {
      const allowedModal = step === 1 ? 'cookbook' : step === 4 ? 'shop' : 'none';
      if (activeModal !== 'none' && activeModal !== allowedModal) {
        setSpotlight(null);
        return;
      }

      const fromSelector = (sel: string): SpotlightTarget | null => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return null;
        return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, w: r.width + 12, h: r.height + 12 };
      };

      const fromTile = (gx: number, gy: number): SpotlightTarget | null => {
        const pt = cameraActionRef.current?.getTileScreenPos(gx, gy);
        if (!pt) return null;
        return { x: pt.sx, y: pt.sy - 10, w: 82, h: 66 };
      };

      if (step === 1) {
        if (activeModal === 'cookbook') {
          setSpotlight(fromSelector('[data-tutorial="cook-vn_01"]'));
          return;
        }
        const stove = furniture.find((f) => CATALOG_MAP.get(f.itemId)?.category === 'stove');
        setSpotlight(stove ? fromTile(stove.gx, stove.gy) : fromSelector('[data-tutorial="dock-cookbook"]'));
        return;
      }

      if (step === 2) {
        const readyStove = furniture.find(
          (f) => CATALOG_MAP.get(f.itemId)?.category === 'stove' && f.stoveState?.status === 'ready'
        );
        setSpotlight(readyStove ? fromTile(readyStove.gx, readyStove.gy) : null);
        return;
      }

      if (step === 3) {
        const dirtyTable = furniture.find(
          (f) => CATALOG_MAP.get(f.itemId)?.category === 'table' && (f.dirtyPlates ?? 0) > 0
        );
        setSpotlight(dirtyTable ? fromTile(dirtyTable.gx, dirtyTable.gy) : null);
        return;
      }

      if (step === 4) {
        if (activeModal === 'shop') {
          setSpotlight(fromSelector('[data-tutorial="shop-place-starter"]'));
          return;
        }
        if (draft.mode !== 'none') {
          const commitEl = fromSelector('[data-tutorial="floating-commit-place"]');
          setSpotlight(commitEl ?? fromTile(draft.hoverGx, draft.hoverGy));
          return;
        }
        setSpotlight(fromSelector('[data-tutorial="dock-shop"]'));
      }
    };

    computeTarget();
    const id = window.setInterval(computeTarget, 140);
    return () => window.clearInterval(id);
  }, [appScreen, step, activeModal, furniture, draft, cameraActionRef]);

  if (appScreen !== 'playing' || step === 'done') return null;

  // Bước 5: Màn hình Tổng kết Tân thủ & Trao Gói Quà Khai Trương
  if (step === 5) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Hoàn tất hướng dẫn khai trương"
        className="fixed inset-0 z-40 bg-black/55 flex items-center justify-center p-2.5 sm:p-4"
      >
        <div className="bg-[#FFF8EC] border-3 border-[#4A2E1B] rounded-3xl w-full max-w-[680px] max-h-[92dvh] overflow-y-auto p-3.5 sm:p-5 shadow-[0_6px_0_#4A2E1B] space-y-3">
          <div className="flex items-center gap-3">
            <ChefNpcAvatar />
            <div>
              <span className="px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-extrabold">
                BƯỚC 5/5 • HOÀN TẤT KHAI TRƯƠNG
              </span>
              <h2 className="text-sm sm:text-lg font-black text-[#4A2E1B] mt-0.5">
                Tuyệt Vời! Quán Đã Đi Vào Vận Hành Trơn Tru!
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="rounded-2xl bg-white border-2 border-[#5C3A21]/30 p-2.5">
              <div className="font-extrabold text-[#EA580C] flex items-center gap-1">
                <Hammer className="w-3.5 h-3.5" /> Nhân Viên & Sắp Xếp Quán
              </div>
              <p className="text-[11px] text-[#5C3A21] mt-0.5">
                Thuê <strong>10 Nhân viên</strong> (Đầu bếp / Phục vụ / Lao công) và bấm <strong>Sắp xếp quán</strong> để tự do bài trí 6 chủ đề nội thất.
              </p>
            </div>

            <div className="rounded-2xl bg-white border-2 border-[#5C3A21]/30 p-2.5">
              <div className="font-extrabold text-[#B45309] flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> 60 Thành Tựu & 20 Mốc Mở Rộng
              </div>
              <p className="text-[11px] text-[#5C3A21] mt-0.5">
                Hoàn thành <strong>60 Thành tựu</strong> nhận Xu + Zing Sao và mở rộng mặt bằng từ <strong>8×8</strong> lên tới <strong>46×46</strong>!
              </p>
            </div>

            <div className="rounded-2xl bg-white border-2 border-[#5C3A21]/30 p-2.5">
              <div className="font-extrabold text-[#0284C7] flex items-center gap-1">
                <Save className="w-3.5 h-3.5" /> Sao Lưu Save (.json)
              </div>
              <p className="text-[11px] text-[#5C3A21] mt-0.5">
                Nút <strong>Cài đặt ⚙️</strong> góc trên-phải: tải file Save `.json` khi muốn chuyển máy hoặc cất giữ lâu dài.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-[#FEF3C7] to-[#FFEDD5] border-2 border-[#EA580C] p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#EA580C] shrink-0" />
              <div className="text-xs font-extrabold text-[#4A2E1B]">
                Quà Khai Trương Hồng Phát:{' '}
                <span className="text-[#15803D]">+500 Xu • +3 Zing Sao • +1 Gia vị tăng tốc</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => gameActions.completeTutorialAndClaimGift()}
              className="min-h-10 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] shadow-[0_3px_0_#4A2E1B] text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Nhận Quà & Bắt Đầu Kinh Doanh!
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCookingStep1 =
    step === 1 &&
    furniture.some(
      (f) => CATALOG_MAP.get(f.itemId)?.category === 'stove' && f.stoveState?.status === 'cooking'
    );
  const hasDirtyPlateStep3 =
    step === 3 &&
    furniture.some(
      (f) => CATALOG_MAP.get(f.itemId)?.category === 'table' && (f.dirtyPlates ?? 0) > 0
    );

  const message = getStepInstruction(step, activeModal, isCookingStep1, hasDirtyPlateStep3, draft.mode !== 'none');
  const dockBottomForModal = activeModal !== 'none';

  return (
    <>
      {/* Vòng sáng Spotlight & Mũi tên nhấp nháy chỉ đúng mục tiêu (không chặn click) */}
      {spotlight && (
        <div
          aria-hidden="true"
          style={{
            left: spotlight.x - spotlight.w * 0.5,
            top: spotlight.y - spotlight.h * 0.5,
            width: spotlight.w,
            height: spotlight.h,
          }}
          className="pointer-events-none fixed z-35 rounded-2xl border-3 border-[#FACC15] shadow-[0_0_0_5px_rgba(234,88,12,0.42)] animate-pulse"
        >
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#EA580C] text-white border-2 border-[#4A2E1B] rounded-full p-1 shadow animate-bounce">
            <ArrowDown className="w-3.5 h-3.5" />
          </div>
        </div>
      )}

      {/* Hộp thoại NPC Bếp Trưởng Chibi gọn gàng góc trái-trên theo Safe Area */}
      <aside
        aria-label={`Hướng dẫn tân thủ bước ${step} trên 5`}
        style={{ left: 'var(--safe-left)' }}
        className={`pointer-events-auto fixed z-35 bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl px-3 py-2 shadow-[0_4px_0_#4A2E1B] flex items-center gap-2.5 max-w-[min(440px,calc(100vw-24px))] ${
          dockBottomForModal ? 'bottom-2' : 'top-12 md:top-14'
        }`}
      >
        <ChefNpcAvatar />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-black uppercase tracking-wide text-[#EA580C]">
              Hướng dẫn Tân thủ • Bước {step}/5
            </span>
            <button
              type="button"
              onClick={() => gameActions.skipTutorial()}
              className="px-2 py-0.5 rounded-lg bg-[#FDECC8] hover:bg-[#FDE68A] border border-[#5C3A21]/40 text-[10px] font-extrabold text-[#7C5134] flex items-center gap-0.5 cursor-pointer shrink-0"
            >
              <FastForward className="w-3 h-3" /> Bỏ qua hướng dẫn
            </button>
          </div>
          <p className="text-xs font-bold text-[#4A2E1B] leading-snug mt-0.5">{message}</p>
        </div>
      </aside>
    </>
  );
};

function getStepInstruction(
  step: 1 | 2 | 3 | 4,
  activeModal: string,
  isCookingStep1: boolean,
  hasDirtyPlateStep3: boolean,
  inDraftPlacement: boolean
): string {
  if (step === 1) {
    if (isCookingStep1) {
      return 'Chảo đang xèo xèo thơm phức! Mẻ đầu tiên được Tăng tốc hướng dẫn chỉ 5 giây — chờ chuông chín nhé!';
    }
    if (activeModal === 'cookbook') {
      return 'Bấm nút "Nấu (40)" ở món Trứng Chiên Hành Lá (Tăng tốc hướng dẫn còn 5 giây)!';
    }
    return 'Chào Chủ quán mới! Hãy chạm vào Bếp đất nung có chữ "+ Nấu" trong phòng Nhà bếp bên phải để nấu món đầu tiên.';
  }
  if (step === 2) {
    return 'Món chín hiện Chuông vàng rồi! Chạm ngay vào Bếp để bưng 15 đĩa nóng hổi ra Quầy mặt kính.';
  }
  if (step === 3) {
    if (hasDirtyPlateStep3) {
      return 'Khách ăn ngon trả +Xu & +EXP rồi! Hãy chạm vào Bàn ăn có "Dọn đĩa ×1" để dọn sạch bàn (+1 EXP).';
    }
    return 'Quầy đã có món thơm! Vị khách đầu tiên đang bước vào ngồi bàn, xem Chủ quán bưng món ra phục vụ kìa!';
  }
  if (activeModal === 'shop') {
    return 'Chọn "Ghế Tựa Gỗ Mộc" hoặc "Chậu Bonsai Lộc Vừng" (Lv.1) rồi bấm nút "Đặt quán"!';
  }
  if (inDraftPlacement) {
    return 'Chạm vào một ô gạch trống (khung xanh lá) trên sàn quán rồi bấm "✓ Đặt" ở thanh dưới để hoàn tất!';
  }
  return 'Giờ hãy bấm nút "Cửa hàng" ở thanh dưới để mua & đặt thêm 1 chiếc Ghế gỗ hoặc Chậu cây tăng Độ sang trọng!';
}

const ChefNpcAvatar: React.FC = () => (
  <svg viewBox="0 0 56 58" className="w-11 h-11 shrink-0" aria-hidden="true">
    <circle cx="28" cy="31" r="22" fill="#FDECC8" stroke="#4A2E1B" strokeWidth="2" />
    <circle cx="21" cy="12" r="6" fill="#FFFFFF" stroke="#4A2E1B" strokeWidth="1.8" />
    <circle cx="35" cy="12" r="6" fill="#FFFFFF" stroke="#4A2E1B" strokeWidth="1.8" />
    <circle cx="28" cy="9" r="7" fill="#FFFFFF" stroke="#4A2E1B" strokeWidth="1.8" />
    <rect x="17" y="15" width="22" height="5" rx="2" fill="#FEF3C7" stroke="#4A2E1B" strokeWidth="1.6" />
    <circle cx="28" cy="31" r="12" fill="#FAD5B0" stroke="#4A2E1B" strokeWidth="2" />
    <circle cx="23.5" cy="30" r="2" fill="#4A2E1B" />
    <circle cx="32.5" cy="30" r="2" fill="#4A2E1B" />
    <path d="M24.5 35.5 Q28 38.5, 31.5 35.5" fill="none" stroke="#4A2E1B" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="18" y="43" width="20" height="10" rx="4" fill="#FFFFFF" stroke="#4A2E1B" strokeWidth="1.8" />
    <path d="M24 43 L32 43 L28 48 Z" fill="#DC2626" />
  </svg>
);
