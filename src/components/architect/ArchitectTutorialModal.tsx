import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, X, ZoomIn } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  ARCHITECT_TUTORIAL_STEPS,
  hasSeenArchitectTutorial,
  setArchitectTutorialSeen,
} from '../../data/architectTutorialSteps';

// ============================================================================
// MODAL HƯỚNG DẪN CHẾ ĐỘ KIẾN TRÚC SƯ V3.1.4 (7 BƯỚC KÈM ẢNH THẬT + ZOOM LIGHTBOX)
// Bố cục 2 cột ngang chuẩn Desktop & Mobile Landscape (max-h 90dvh, 0 che nút)
// ============================================================================

interface ArchitectTutorialModalProps {
  open: boolean;
  onClose: () => void;
}

export const ArchitectTutorialModal: React.FC<ArchitectTutorialModalProps> = ({ open, onClose }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [dontAutoOpen, setDontAutoOpen] = useState<boolean>(() => hasSeenArchitectTutorial());
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!open) {
      setZoomed(false);
      return;
    }
    setDontAutoOpen(hasSeenArchitectTutorial());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (zoomed) setZoomed(false);
        else handleDismiss();
      } else if (e.key === 'ArrowRight' && !zoomed) {
        setStepIdx((i) => Math.min(ARCHITECT_TUTORIAL_STEPS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' && !zoomed) {
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  if (!open) return null;

  const step = ARCHITECT_TUTORIAL_STEPS[stepIdx] ?? ARCHITECT_TUTORIAL_STEPS[0];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === ARCHITECT_TUTORIAL_STEPS.length - 1;

  const handleToggleDontShow = (checked: boolean) => {
    setDontAutoOpen(checked);
    setArchitectTutorialSeen(checked);
  };

  const handleDismiss = () => {
    if (dontAutoOpen) setArchitectTutorialSeen(true);
    onClose();
  };

  const handleFinish = () => {
    setArchitectTutorialSeen(true);
    setDontAutoOpen(true);
    onClose();
  };

  return (
    <>
      <div
        data-testid="architect-tutorial-modal"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A180D]/65 backdrop-blur-[2px] p-2 sm:p-4 pointer-events-auto"
      >
        <div className="w-full max-w-4xl max-h-[90dvh] bg-[#FFF8EC] border-2 border-[#4A2E1B] rounded-2xl shadow-[0_8px_0_#4A2E1B] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-3.5 py-2 bg-gradient-to-r from-[#7C3F1D] via-[#9A5226] to-[#B45309] text-[#FEF3C7] border-b-2 border-[#4A2E1B] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-5 h-5 text-[#FDE047] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-extrabold truncate">
                  Hướng Dẫn Studio Kiến Trúc &amp; Nội Thất ({ARCHITECT_TUTORIAL_STEPS.length} Bước Trực Quan)
                </h2>
                <p className="text-[10px] sm:text-[11px] text-[#FDE68A] truncate">
                  Ảnh chụp thật 100% trong game — bấm vào ảnh để phóng to xem chi tiết nút bấm
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="architect-tutorial-close"
              onClick={handleDismiss}
              aria-label="Đóng hướng dẫn"
              className="w-8 h-8 rounded-xl bg-[#4A2E1B]/75 hover:bg-[#4A2E1B] text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 2-Column Body (Mobile Landscape & Desktop) */}
          <div className="flex flex-1 min-h-0 overflow-hidden">
            {/* Left TOC Sidebar */}
            <aside className="w-40 sm:w-52 shrink-0 bg-[#FEF3C7]/65 border-r-2 border-[#5C3A21]/25 p-2 overflow-y-auto space-y-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1.5 pb-0.5">
                Mục lục ({stepIdx + 1}/{ARCHITECT_TUTORIAL_STEPS.length})
              </div>
              {ARCHITECT_TUTORIAL_STEPS.map((s, idx) => {
                const active = idx === stepIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`architect-tut-toc-${s.stepNumber}`}
                    onClick={() => setStepIdx(idx)}
                    className={`w-full px-2 py-1.5 rounded-xl border text-left text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#EA580C] text-white border-[#4A2E1B] shadow-[0_2px_0_#4A2E1B]'
                        : 'bg-white/85 text-[#4A2E1B] border-[#5C3A21]/25 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 ${
                        active ? 'bg-white text-[#EA580C]' : 'bg-[#FEF3C7] text-[#7C3F1D]'
                      }`}
                    >
                      {s.stepNumber}
                    </span>
                    <span className="truncate">{s.shortTitle}</span>
                  </button>
                );
              })}
            </aside>

            {/* Right Active Step Panel */}
            <div className="flex-1 min-w-0 p-3 sm:p-4 overflow-y-auto space-y-2.5">
              <div className="relative group rounded-xl overflow-hidden border-2 border-[#4A2E1B] bg-[#1E293B] shadow-inner">
                <button
                  type="button"
                  data-testid="architect-tutorial-zoom-btn"
                  onClick={() => setZoomed(true)}
                  className="block w-full text-left cursor-zoom-in focus:outline-none"
                  aria-label="Phóng to ảnh minh họa"
                >
                  <img
                    src={step.imagePath}
                    alt={step.imageAlt}
                    className="w-full max-h-[38dvh] sm:max-h-[42dvh] object-contain bg-[#0F172A] mx-auto block"
                  />
                  <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-[#2A180D]/85 text-[#FEF3C7] border border-[#FDE047]/60 text-[11px] font-extrabold flex items-center gap-1 shadow">
                    <ZoomIn className="w-3.5 h-3.5 text-[#FDE047]" />
                    Bấm để phóng to
                  </span>
                </button>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-base font-extrabold text-[#4A2E1B] leading-snug">
                  {step.title}
                </h3>
                <p className="text-xs text-[#5C3A21] leading-relaxed">{step.summary}</p>
                <ul className="space-y-1 pt-0.5">
                  {step.highlights.map((line, i) => (
                    <li key={i} className="text-xs text-[#4A2E1B] flex items-start gap-1.5 leading-snug">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <div className="rounded-xl bg-[#FEF3C7] border border-[#D97706]/60 px-2.5 py-1.5 text-[11px] font-bold text-[#7C3F1D] flex items-start gap-1.5">
                  <Lightbulb className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                  <span>{step.proTip}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="px-3.5 py-2 bg-[#FEF3C7]/80 border-t-2 border-[#5C3A21]/25 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4A2E1B] cursor-pointer select-none">
              <input
                type="checkbox"
                data-testid="architect-tutorial-dont-show"
                checked={dontAutoOpen}
                onChange={(e) => handleToggleDontShow(e.target.checked)}
                className="w-4 h-4 accent-[#EA580C] cursor-pointer"
              />
              Không tự mở lại lần sau
            </label>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="architect-tutorial-skip"
                onClick={handleFinish}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FEE2E2] text-[#7C5134] border border-[#5C3A21]/40 text-xs font-bold cursor-pointer"
              >
                Bỏ qua
              </button>
              <button
                type="button"
                data-testid="architect-tutorial-prev"
                disabled={isFirst}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FEF3C7] disabled:opacity-40 text-[#4A2E1B] border-2 border-[#5C3A21]/50 text-xs font-extrabold flex items-center gap-0.5 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Trước
              </button>
              {isLast ? (
                <button
                  type="button"
                  data-testid="architect-tutorial-finish"
                  onClick={handleFinish}
                  className="px-3.5 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] shadow-[0_2px_0_#4A2E1B] text-xs font-extrabold cursor-pointer"
                >
                  Bắt đầu thiết kế!
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="architect-tutorial-next"
                  onClick={() => setStepIdx((i) => Math.min(ARCHITECT_TUTORIAL_STEPS.length - 1, i + 1))}
                  className="px-3.5 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white border-2 border-[#4A2E1B] shadow-[0_2px_0_#4A2E1B] text-xs font-extrabold flex items-center gap-0.5 cursor-pointer"
                >
                  Tiếp theo
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Zoom Overlay */}
      {zoomed && (
        <div
          data-testid="architect-tutorial-lightbox"
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-[60] bg-black/88 flex flex-col items-center justify-center p-3 sm:p-6 cursor-zoom-out pointer-events-auto"
        >
          <div className="w-full max-w-6xl flex items-center justify-between text-[#FEF3C7] mb-2">
            <span className="text-xs sm:text-sm font-extrabold">{step.title}</span>
            <button
              type="button"
              onClick={() => setZoomed(false)}
              className="px-3 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <X className="w-4 h-4" /> Thu nhỏ (Esc)
            </button>
          </div>
          <img
            src={step.imagePath}
            alt={step.imageAlt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85dvh] object-contain rounded-xl border-2 border-[#FDE047]/60 shadow-2xl cursor-default"
          />
        </div>
      )}
    </>
  );
};
