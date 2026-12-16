import { Heart, MessageSquareText, Star, X } from 'lucide-react';
import React from 'react';
import { summarizeRecentReviews } from '../engine/customerReviews';
import { useGameStore } from '../store/useGameStore';

// ============================================================================
// POPOVER "⭐ ĐÁNH GIÁ GẦN ĐÂY" GẮN KÈM CHỈ SỐ TIM TRÊN HUD (TỐI ĐA 20 ĐÁNH GIÁ)
// ============================================================================

interface ReviewHistoryPopoverProps {
  open: boolean;
  onClose: () => void;
}

function formatAgeVi(createdAt: number, nowMs: number): string {
  const sec = Math.max(0, Math.floor((nowMs - createdAt) / 1000));
  if (sec < 60) return `${sec}s trước`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}p trước`;
  return `${Math.floor(min / 60)}g trước`;
}

export const ReviewHistoryPopover: React.FC<ReviewHistoryPopoverProps> = ({ open, onClose }) => {
  const recentReviews = useGameStore((s) => s.recentReviews);
  const popularity = useGameStore((s) => s.popularity);

  if (!open) return null;

  const summary = summarizeRecentReviews(recentReviews);
  const nowMs = Date.now();

  return (
    <section
      role="dialog"
      aria-label="Đánh giá gần đây của thực khách"
      data-testid="review-history-popover"
      style={{
        maxHeight: 'calc(var(--app-height) - 5.5rem)',
        right: 'var(--safe-right)',
      }}
      className="pointer-events-auto fixed top-11 md:top-13 z-30 w-[min(360px,calc(100vw-var(--safe-left)-var(--safe-right)))] bg-[#FFF8EC] border-2 border-[#4A2E1B] rounded-2xl p-2.5 shadow-[0_5px_0_#4A2E1B] flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#5C3A21]/20 pb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Star className="w-4 h-4 text-[#EAB308] fill-[#FACC15] shrink-0" />
          <h3 className="text-xs sm:text-sm font-black text-[#4A2E1B] truncate">
            Đánh giá gần đây
          </h3>
          <span className="px-1.5 py-0.2 rounded-lg bg-[#FEF3C7] border border-[#D97706]/50 text-[11px] font-black text-[#92400E] shrink-0">
            {summary.avgRating.toFixed(1)}★
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng đánh giá"
          className="w-7 h-7 rounded-lg bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] flex items-center justify-center text-[#9F1239] cursor-pointer shrink-0 focus:ring-2 focus:ring-[#EA580C]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FFF1F2] border border-[#E11D48]/30 px-2.5 py-1.5 text-[11px] font-bold text-[#881337]">
        <span className="flex items-center gap-1">
          <Heart className="w-3.5 h-3.5 text-[#E11D48] fill-[#F43F5E]" />
          Độ nổi tiếng: <strong>{popularity}/100</strong>
        </span>
        <span className="text-[10px] font-semibold text-[#9F1239]">
          {popularity < 60 ? 'Dưới 60: khách vào chậm nhẹ' : 'Tốc độ đón khách tối ưu'}
        </span>
      </div>

      {summary.topMissingCuisines.length > 0 && (
        <div
          data-testid="review-missing-hint"
          className="rounded-xl bg-[#FEF3C7] border border-[#D97706]/50 px-2.5 py-1.5 text-[11px] font-extrabold text-[#92400E]"
        >
          💡 Khách vừa tìm: {summary.topMissingCuisines.join(', ')}
        </div>
      )}

      <div className="overflow-y-auto space-y-1.5 max-h-[42dvh] pr-0.5">
        {recentReviews.length === 0 ? (
          <div className="rounded-xl bg-white/80 border border-[#5C3A21]/20 p-3 text-center text-xs font-semibold text-[#7C5134] flex flex-col items-center gap-1">
            <MessageSquareText className="w-5 h-5 text-[#D97706]" />
            <span>Chưa có đánh giá nào. Hãy đón những vị khách đầu tiên nhé!</span>
          </div>
        ) : (
          recentReviews.map((rev) => (
            <div
              key={rev.id}
              data-testid={`review-item-${rev.rating}`}
              className={`rounded-xl border px-2.5 py-1.5 space-y-0.5 ${
                rev.rating === 5
                  ? 'bg-white border-[#16A34A]/35'
                  : 'bg-[#FFF7ED] border-[#EA580C]/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-black ${
                    rev.rating === 5 ? 'text-[#15803D]' : 'text-[#C2410C]'
                  }`}
                >
                  {rev.rating === 5 ? '⭐⭐⭐⭐⭐ 5★' : '⭐⭐ 2★'}
                </span>
                <span className="text-[10px] font-semibold text-[#7C5134]">
                  {formatAgeVi(rev.createdAt, nowMs)}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-[#4A2E1B] leading-snug">{rev.comment}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
