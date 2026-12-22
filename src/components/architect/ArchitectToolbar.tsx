import { ArrowDown, ArrowUp, Check, Compass, Eraser, Eye, EyeOff, FolderKanban, Grid2x2, HelpCircle, PaintBucket, Paintbrush, Redo2, RotateCw, ShieldCheck, Trash2, Trees, Undo2, UtensilsCrossed, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { hasSeenArchitectTutorial, setArchitectTutorialSeen } from '../../data/architectTutorialSteps';
import { countArchitectTiles } from '../../engine/architect/architectGrid';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { ArchitectToolId } from '../../types/architect';
import { MAX_SAVED_BLUEPRINTS } from '../../types/architect';
import { ArchitectBlueprintDrawer } from './ArchitectBlueprintDrawer';
import { ArchitectTutorialModal } from './ArchitectTutorialModal';

// ============================================================================
// THANH CÔNG CỤ CHẾ ĐỘ KIẾN TRÚC SƯ V3.1.0 (MOBILE LANDSCAPE & DESKTOP READY)
// Vẽ sàn 28×28, Xóa miễn phí, Nâng nền +1 & Cầu thang 4 hướng, Cọ/Đổ vùng, Vách ngăn
// ============================================================================

const TOOL_GROUPS: readonly {
  id: ArchitectToolId;
  label: string;
  short: string;
  accent?: string;
}[] = [
  { id: 'paint_indoor', label: 'Trong nhà', short: 'Nhà' },
  { id: 'paint_patio', label: 'Sân vườn', short: 'Sân' },
  { id: 'paint_kitchen', label: 'Nhà bếp', short: 'Bếp' },
  { id: 'erase_tile', label: 'Xóa ô (0đ)', short: 'Xóa', accent: 'danger' },
  { id: 'raise_elev', label: 'Nâng nền +1', short: '+1' },
  { id: 'lower_elev', label: 'Hạ nền 0', short: 'Hạ 0' },
  { id: 'place_stair', label: 'Cầu thang', short: 'Thang' },
  { id: 'floor_brush', label: 'Cọ gạch', short: 'Cọ' },
  { id: 'floor_bucket', label: 'Đổ vùng', short: 'Đổ' },
  { id: 'edge_wall', label: 'Tường', short: 'Tường' },
  { id: 'edge_half', label: 'Vách lửng', short: 'Lửng' },
  { id: 'edge_glass', label: 'Vách kính', short: 'Kính' },
  { id: 'edge_arch', label: 'Cửa vòm', short: 'Vòm' },
  { id: 'edge_window', label: 'Cửa sổ', short: 'C.Sổ' },
  { id: 'edge_door', label: 'Cửa chính', short: 'Cửa' },
  { id: 'erase_edge', label: 'Xóa vách', short: 'Bỏ vách', accent: 'danger' },
];

const STAIR_DIR_LABELS = ['Đông-Nam', 'Tây-Nam', 'Tây-Bắc', 'Đông-Bắc'] as const;

export const ArchitectToolbar: React.FC = () => {
  const architectMode = useGameStore((s) => s.architectMode);
  const draft = useGameStore((s) => s.architectDraft);
  const tool = useGameStore((s) => s.architectTool);
  const floorId = useGameStore((s) => s.architectFloorId);
  const edgeSide = useGameStore((s) => s.architectEdgeSide);
  const stairDir = useGameStore((s) => s.architectStairDir);
  const stairStyle = useGameStore((s) => s.architectStairStyle);
  const riserStyle = useGameStore((s) => s.architectRiserStyle);
  const validation = useGameStore((s) => s.architectValidation);
  const ownedSurfaces = useGameStore((s) => s.ownedSurfaces);
  const blueprintsCount = useGameStore((s) => s.savedBlueprints.length);
  const undoCount = useGameStore((s) => s.architectUndoStack.length);
  const redoCount = useGameStore((s) => s.architectRedoStack.length);
  const showGhost = useGameStore((s) => s.architectShowFurnitureGhost);

  const [bpOpen, setBpOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const wasArchModeRef = useRef(false);

  // Tự động mở Hướng dẫn đúng 1 lần duy nhất khi người chơi lần đầu vào Thế giới ảo Kiến trúc sư
  useEffect(() => {
    if (architectMode && !wasArchModeRef.current && !hasSeenArchitectTutorial()) {
      setTutorialOpen(true);
      setArchitectTutorialSeen(true);
    }
    if (!architectMode) setTutorialOpen(false);
    wasArchModeRef.current = architectMode;
  }, [architectMode]);

  const ownedFloors = useMemo(() => {
    return ownedSurfaces
      .map((id) => CATALOG_MAP.get(id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m && m.category === 'floor'));
  }, [ownedSurfaces]);

  if (!architectMode || !draft) return null;

  const usedTiles = countArchitectTiles(draft);
  const budget = draft.tileBudget;
  const overBudget = usedTiles > budget;
  const isMaterialTool = tool === 'paint_indoor' || tool === 'floor_brush' || tool === 'floor_bucket';
  const isEdgeTool = tool.startsWith('edge_') || tool === 'erase_edge';

  return (
    <>
      {/* Cụm tiêu đề Kiến trúc sư + Cảnh báo kiểm định xếp dọc 1 cột (0 bao giờ đè nút trên cả Desktop & Mobile) */}
      <div
        style={{ top: 'calc(var(--safe-top) + 3.1rem)', left: '50%', transform: 'translateX(-50%)' }}
        className="fixed z-30 flex flex-col items-center gap-1.5 max-w-[96vw] pointer-events-none"
      >
        <div
          data-testid="architect-header-bar"
          className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-2xl bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] shadow-[0_4px_0_#4A2E1B] max-w-full overflow-x-auto whitespace-nowrap"
        >
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#7C3F1D] shrink-0">
            <Compass className="w-4 h-4 text-[#EA580C]" />
            Kiến Trúc Sư
          </span>
          <span
            className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold border shrink-0 ${
              overBudget
                ? 'bg-[#FEE2E2] text-[#B91C1C] border-[#DC2626]'
                : 'bg-[#FEF3C7] text-[#4A2E1B] border-[#D97706]/50'
            }`}
          >
            Ô sàn: {usedTiles}/{budget}
          </span>

          {tool === 'place_stair' && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => gameActions.rotateArchitectStairDir()}
                className="px-2 py-0.5 rounded-lg bg-[#FEF08A] text-[#4A2E1B] border border-[#4A2E1B] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className="w-3 h-3" />
                {STAIR_DIR_LABELS[stairDir]}
              </button>
              <button
                type="button"
                onClick={() => gameActions.setArchitectStairStyle(stairStyle === 'wood' ? 'stone' : 'wood')}
                className="px-2 py-0.5 rounded-lg bg-white text-[#4A2E1B] border border-[#5C3A21]/50 text-[11px] font-bold cursor-pointer"
              >
                Thang: {stairStyle === 'wood' ? 'Gỗ' : 'Đá'}
              </button>
            </div>
          )}

          {tool === 'raise_elev' && (
            <button
              type="button"
              onClick={() => gameActions.setArchitectRiserStyle(riserStyle === 'stone' ? 'wood' : 'stone')}
              className="px-2 py-0.5 rounded-lg bg-white text-[#4A2E1B] border border-[#5C3A21]/50 text-[11px] font-bold cursor-pointer shrink-0"
            >
              Bậc đế: {riserStyle === 'stone' ? 'Đá chẻ' : 'Gỗ trầm'}
            </button>
          )}

          {isEdgeTool && (
            <button
              type="button"
              onClick={() => gameActions.toggleArchitectEdgeSide()}
              className="px-2 py-0.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] border border-[#0284C7] text-[11px] font-extrabold cursor-pointer shrink-0"
            >
              Cạnh: {edgeSide === 'N' ? 'Bắc (↗)' : 'Tây (↖)'}
            </button>
          )}

          <button
            type="button"
            data-testid="architect-undo-btn"
            disabled={undoCount === 0}
            title="Hoàn tác (Ctrl+Z)"
            onClick={() => { setConfirmClear(false); gameActions.undoArchitectDraft(); }}
            className="px-2 py-0.5 rounded-lg bg-white hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed text-[#4A2E1B] border border-[#5C3A21]/60 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Hoàn tác
          </button>

          <button
            type="button"
            data-testid="architect-redo-btn"
            disabled={redoCount === 0}
            title="Làm lại (Ctrl+Y)"
            onClick={() => { setConfirmClear(false); gameActions.redoArchitectDraft(); }}
            className="px-2 py-0.5 rounded-lg bg-white hover:bg-[#F3F4F6] disabled:opacity-40 disabled:cursor-not-allowed text-[#4A2E1B] border border-[#5C3A21]/60 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Redo2 className="w-3.5 h-3.5" />
            Làm lại
          </button>

          <button
            type="button"
            data-testid="architect-clear-btn"
            onClick={() => {
              if (!confirmClear) { setConfirmClear(true); return; }
              setConfirmClear(false);
              gameActions.clearArchitectDraft();
            }}
            onMouseLeave={() => setConfirmClear(false)}
            className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${
              confirmClear
                ? 'bg-[#DC2626] text-white border-[#4A2E1B]'
                : 'bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#BE123C] border-[#E11D48]/60'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            {confirmClear ? 'Bấm nữa để xóa trắng!' : 'Xóa trắng'}
          </button>

          <button
            type="button"
            data-testid="architect-ghost-toggle"
            onClick={() => gameActions.toggleArchitectFurnitureGhost()}
            title="Bật/tắt bóng mờ vị trí nội thất cũ để dễ căn tường"
            className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${
              showGhost
                ? 'bg-[#2563EB] text-white border-[#1E3A8A]'
                : 'bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#334155] border-[#94A3B8]'
            }`}
          >
            {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Bóng mờ đồ cũ
          </button>

          <button
            type="button"
            data-testid="architect-blueprints-btn"
            onClick={() => setBpOpen(true)}
            className="px-2 py-0.5 rounded-lg bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#5B21B6] border border-[#7C3AED] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <FolderKanban className="w-3.5 h-3.5" />
            Bản vẽ ({blueprintsCount}/{MAX_SAVED_BLUEPRINTS})
          </button>

          <button type="button" data-testid="architect-tutorial-btn" onClick={() => setTutorialOpen(true)} title="Mở hướng dẫn chi tiết Kiến trúc sư" className="px-2 py-0.5 rounded-lg bg-[#FEF08A] hover:bg-[#FDE047] text-[#7C3F1D] border border-[#D97706] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <HelpCircle className="w-3.5 h-3.5 text-[#EA580C]" />
            ? Hướng dẫn
          </button>

          <button type="button" data-testid="architect-check-btn" onClick={() => gameActions.runArchitectPreviewCheck()} className="px-2 py-0.5 rounded-lg bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#1D4ED8] border border-[#2563EB] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            Kiểm tra
          </button>

          <button type="button" data-testid="architect-save-btn" onClick={() => gameActions.validateAndApplyArchitectMode()} className="px-2.5 py-0.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <Check className="w-3.5 h-3.5" />
            Lưu & Áp dụng
          </button>

          <button type="button" data-testid="architect-cancel-btn" onClick={() => gameActions.cancelArchitectMode()} className="px-2 py-0.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] border border-[#DC2626] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <X className="w-3.5 h-3.5" />
            Hủy & Quay lại
          </button>
        </div>

        {/* Cảnh báo lỗi kiểm định bản vẽ nằm gọn ngay dưới header, KHÔNG bao giờ che nút! */}
        {validation && !validation.valid && (
          <div
            data-testid="architect-validation-errors"
            className="pointer-events-auto max-w-[92vw] px-3.5 py-1.5 rounded-xl bg-[#FEF2F2]/96 border-2 border-[#DC2626] text-[#991B1B] shadow-lg text-xs font-bold space-y-0.5"
          >
            {validation.errors.map((err, i) => (
              <div key={i}>⚠ {err}</div>
            ))}
          </div>
        )}
      </div>

      {/* Thanh chọn Công cụ & Vật liệu sàn ghim gọn đáy màn hình (hỗ trợ cuộn ngang 1 ngón Mobile Landscape) */}
      <div
        data-testid="architect-toolbar"
        style={{ bottom: 'var(--safe-bottom)', left: '50%', transform: 'translateX(-50%)' }}
        className="fixed z-30 max-w-[98vw] bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-1.5 shadow-[0_4px_0_#4A2E1B] flex flex-col gap-1"
      >
        {isMaterialTool && ownedFloors.length > 0 && (
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 px-0.5">
            <span className="text-[10px] font-extrabold text-[#7C5134] shrink-0 mr-1">Gạch lát:</span>
            {ownedFloors.map((fl) => (
              <button
                key={fl.id}
                type="button"
                onClick={() => gameActions.setArchitectFloorId(fl.id)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1 shrink-0 cursor-pointer ${
                  floorId === fl.id
                    ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                    : 'bg-white text-[#4A2E1B] border-[#5C3A21]/40'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#4A2E1B]/50 shrink-0"
                  style={{ backgroundColor: fl.primaryColor }}
                />
                {fl.name.replace(/^Sàn\s+/i, '').slice(0, 16)}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 overflow-x-auto">
          {TOOL_GROUPS.map((item) => {
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-arch-tool={item.id}
                onClick={() => gameActions.setArchitectTool(item.id)}
                className={`px-2 py-1.5 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? item.accent === 'danger'
                      ? 'bg-[#DC2626] text-white border-[#4A2E1B]'
                      : 'bg-gradient-to-b from-[#F97316] to-[#EA580C] text-white border-[#4A2E1B]'
                    : item.accent === 'danger'
                      ? 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]/40 hover:bg-[#FECACA]'
                      : 'bg-[#FFF3DA] text-[#4A2E1B] border-[#5C3A21]/45 hover:bg-[#FDE68A]/70'
                }`}
              >
                {renderToolIcon(item.id)}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ArchitectBlueprintDrawer open={bpOpen} onClose={() => setBpOpen(false)} />
      <ArchitectTutorialModal open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </>
  );
};

function renderToolIcon(id: ArchitectToolId): React.ReactNode {
  switch (id) {
    case 'paint_indoor': return <Grid2x2 className="w-3.5 h-3.5" />;
    case 'paint_patio': return <Trees className="w-3.5 h-3.5" />;
    case 'paint_kitchen': return <UtensilsCrossed className="w-3.5 h-3.5" />;
    case 'erase_tile':
    case 'erase_edge': return <Eraser className="w-3.5 h-3.5" />;
    case 'raise_elev': return <ArrowUp className="w-3.5 h-3.5" />;
    case 'lower_elev': return <ArrowDown className="w-3.5 h-3.5" />;
    case 'floor_brush': return <Paintbrush className="w-3.5 h-3.5" />;
    case 'floor_bucket': return <PaintBucket className="w-3.5 h-3.5" />;
    default: return null;
  }
}
