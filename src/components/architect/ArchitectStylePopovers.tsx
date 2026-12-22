import { Check, Palette, Sparkles, X } from 'lucide-react';
import React from 'react';
import { ARCHITECT_PALETTES, ARCHITECT_STYLE_TEMPLATES } from '../../data/architectPalettesAndPresets';
import { gameActions, useGameStore } from '../../store/useGameStore';

// ============================================================================
// POPOVER BẢNG PHỐI TÔNG MÀU (7 BỘ) & GỢI Ý BỐ CỤC PHONG CÁCH (4 MẪU) V3.1.5
// ============================================================================

interface ArchitectPalettePopoverProps {
  open: boolean;
  onClose: () => void;
}

export const ArchitectPalettePopover: React.FC<ArchitectPalettePopoverProps> = ({ open, onClose }) => {
  const activePaletteId = useGameStore((s) => s.architectDraft?.paletteId ?? 'warm_cream');
  if (!open) return null;

  return (
    <div
      data-testid="architect-palette-popover"
      style={{ top: 'calc(var(--safe-top) + 6.2rem)', right: '12px' }}
      className="fixed z-40 w-[min(92vw,310px)] bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-2.5 shadow-[0_8px_24px_rgba(74,46,27,0.28)]"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4A2E1B]">
          <Palette className="w-4 h-4 text-[#A16207]" />
          Bảng Phối Màu (7 Bộ)
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-[#FDE68A]/50 text-[#4A2E1B] cursor-pointer"
          aria-label="Đóng bảng màu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5 max-h-[56dvh] overflow-y-auto pr-0.5">
        {ARCHITECT_PALETTES.map((pal) => {
          const active = pal.id === activePaletteId;
          return (
            <button
              key={pal.id}
              type="button"
              data-palette-id={pal.id}
              onClick={() => gameActions.applyArchitectPalette(pal.id)}
              className={`text-left p-2 rounded-xl border-2 transition-all cursor-pointer ${
                active
                  ? 'bg-[#FEF3C7] border-[#A16207] shadow-[0_2px_0_#A16207]'
                  : 'bg-white border-[#5C3A21]/30 hover:border-[#A16207]/70'
              }`}
            >
              <div className="flex items-center gap-1 mb-1.5">
                <span className="w-4 h-4 rounded-full border border-[#4A2E1B]/40" style={{ backgroundColor: pal.wallFace }} />
                <span className="w-4 h-4 rounded-full border border-[#4A2E1B]/40" style={{ backgroundColor: pal.frameColor }} />
                <span className="w-4 h-4 rounded-full border border-[#4A2E1B]/40" style={{ backgroundColor: pal.awningA }} />
                <span className="w-4 h-4 rounded-full border border-[#4A2E1B]/40" style={{ backgroundColor: pal.rugPrimary }} />
                {active && <Check className="w-3.5 h-3.5 text-[#15803D] ml-auto shrink-0" />}
              </div>
              <div className="text-[11px] font-extrabold text-[#4A2E1B] leading-tight">{pal.name}</div>
              <div className="text-[10px] font-semibold text-[#7C5134]">{pal.tag}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface ArchitectTemplatesPopoverProps {
  open: boolean;
  onClose: () => void;
}

export const ArchitectTemplatesPopover: React.FC<ArchitectTemplatesPopoverProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      data-testid="architect-templates-popover"
      style={{ top: 'calc(var(--safe-top) + 6.2rem)', right: '12px' }}
      className="fixed z-40 w-[min(92vw,340px)] bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-2.5 shadow-[0_8px_24px_rgba(74,46,27,0.28)]"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#4A2E1B]">
          <Sparkles className="w-4 h-4 text-[#EA580C]" />
          Gợi Ý Bố Cục (4 Mẫu)
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-[#FDE68A]/50 text-[#4A2E1B] cursor-pointer"
          aria-label="Đóng gợi ý bố cục"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2 max-h-[58dvh] overflow-y-auto pr-0.5">
        {ARCHITECT_STYLE_TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col justify-between p-2.5 rounded-xl bg-white border-2 border-[#5C3A21]/30 hover:border-[#EA580C] transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-extrabold text-[#4A2E1B]">{tpl.name}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-[#FEF3C7] text-[#9A3412] text-[10px] font-extrabold shrink-0">
                  {tpl.badge}
                </span>
              </div>
              <p className="text-[11px] text-[#5C3A21] leading-snug mb-2">{tpl.subtitle}</p>
            </div>
            <button
              type="button"
              data-template-id={tpl.id}
              onClick={() => {
                gameActions.applyArchitectStyleTemplate(tpl.id);
                onClose();
              }}
              className="w-full py-1.5 rounded-xl bg-gradient-to-b from-[#F97316] to-[#EA580C] hover:brightness-105 text-white border border-[#4A2E1B] text-[11px] font-extrabold cursor-pointer"
            >
              Áp dụng mẫu này vào bản nháp
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
