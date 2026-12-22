import { Armchair, ArrowDown, ArrowUp, Check, Compass, Eraser, Eye, EyeOff, FolderKanban, Grid2x2, HelpCircle, PaintBucket, Paintbrush, Palette, Redo2, RotateCw, ShieldCheck, Sparkles, Trash2, Trees, Undo2, UtensilsCrossed, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { hasSeenArchitectTutorial, setArchitectTutorialSeen } from '../../data/architectTutorialSteps';
import { countArchitectTiles } from '../../engine/architect/architectGrid';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { ArchitectStairStyle, ArchitectToolId } from '../../types/architect';
import { MAX_SAVED_BLUEPRINTS } from '../../types/architect';
import { ArchitectBlueprintDrawer } from './ArchitectBlueprintDrawer';
import { ArchitectDecorBar } from './ArchitectDecorBar';
import { ArchitectPalettePopover, ArchitectTemplatesPopover } from './ArchitectStylePopovers';
import { ArchitectTutorialModal } from './ArchitectTutorialModal';

// ============================================================================
// THANH CÔNG CỤ STUDIO KIẾN TRÚC & NỘI THẤT SÁNG TẠO V3.1.5 (2 TAB + 4 NHÓM GỌN)
// ============================================================================

type ArchSubGroup = 'floor' | 'elev' | 'walls' | 'garden';

const ARCH_SUBGROUP_TABS: readonly { id: ArchSubGroup; label: string }[] = [
  { id: 'floor', label: 'Sàn & Vát góc' },
  { id: 'elev', label: 'Bục +1 & Lan can' },
  { id: 'walls', label: 'Tường & Vách' },
  { id: 'garden', label: 'Sân vườn' },
];

const ARCH_TOOLS_BY_GROUP: Record<ArchSubGroup, readonly { id: ArchitectToolId; label: string; accent?: string }[]> = {
  floor: [
    { id: 'paint_indoor', label: 'Trong nhà' },
    { id: 'paint_patio', label: 'Sân vườn' },
    { id: 'paint_kitchen', label: 'Nhà bếp' },
    { id: 'chamfer_corner', label: 'Vát góc 45°' },
    { id: 'floor_brush', label: 'Cọ gạch' },
    { id: 'floor_bucket', label: 'Đổ vùng' },
    { id: 'erase_tile', label: 'Xóa ô (0đ)', accent: 'danger' },
  ],
  elev: [
    { id: 'raise_elev', label: 'Nâng nền +1' },
    { id: 'lower_elev', label: 'Hạ nền 0' },
    { id: 'place_stair', label: 'Cầu thang' },
    { id: 'edge_rail_glass', label: 'Lan can kính' },
    { id: 'edge_rail_iron', label: 'Sắt mỹ thuật' },
    { id: 'edge_rail_wood', label: 'Lan can gỗ' },
    { id: 'edge_rail_planter', label: 'Bồn hoa xanh' },
    { id: 'erase_edge', label: 'Xóa vách/lan can', accent: 'danger' },
  ],
  walls: [
    { id: 'edge_wall', label: 'Tường sơn' },
    { id: 'edge_brick', label: 'Gạch thô' },
    { id: 'edge_wood_slat', label: 'Lam gỗ Nhật' },
    { id: 'edge_glass', label: 'Vách kính đen' },
    { id: 'edge_shoji', label: 'Bình phong' },
    { id: 'edge_arch', label: 'Cửa vòm' },
    { id: 'edge_half', label: 'Vách lửng' },
    { id: 'edge_window', label: 'Cửa sổ' },
    { id: 'edge_door', label: 'Cửa chính' },
    { id: 'erase_edge', label: 'Xóa vách', accent: 'danger' },
  ],
  garden: [
    { id: 'paint_patio', label: 'Sân vườn' },
    { id: 'garden_stepping', label: 'Đá bước dạo' },
    { id: 'garden_pergola', label: 'Giàn hoa leo' },
    { id: 'garden_awning', label: 'Mái hiên sọc' },
    { id: 'garden_pond', label: 'Hồ nước bo mềm' },
    { id: 'chamfer_corner', label: 'Vát góc 45°' },
  ],
};

const STAIR_DIR_LABELS = ['Đông-Nam', 'Tây-Nam', 'Tây-Bắc', 'Đông-Bắc'] as const;
const STAIR_STYLE_LABELS: Record<ArchitectStairStyle, string> = {
  wood: 'Gỗ tự nhiên',
  stone: 'Đá cẩm thạch',
  vip_carpet: 'Thảm đỏ VIP',
  wide_2: 'Rộng 2 ô',
};

export const ArchitectToolbar: React.FC = () => {
  const architectMode = useGameStore((s) => s.architectMode);
  const activeTab = useGameStore((s) => s.architectTab);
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

  const [subGroup, setSubGroup] = useState<ArchSubGroup>('floor');
  const [bpOpen, setBpOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const wasArchModeRef = useRef(false);

  useEffect(() => {
    if (architectMode && !wasArchModeRef.current && !hasSeenArchitectTutorial()) {
      setTutorialOpen(true);
      setArchitectTutorialSeen(true);
    }
    if (!architectMode) {
      setTutorialOpen(false);
      setPaletteOpen(false);
      setTemplatesOpen(false);
    }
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
      {/* Header Studio 2 Chế độ (Kiến trúc | Nội thất & Decor) + Bảng màu + Gợi ý mẫu + Điều khiển lưu */}
      <div
        style={{ top: 'calc(var(--safe-top) + 3.05rem)', left: '50%', transform: 'translateX(-50%)' }}
        className="fixed z-30 flex flex-col items-center gap-1.5 max-w-[97vw] pointer-events-none"
      >
        <div
          data-testid="architect-header-bar"
          className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-2xl bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] shadow-[0_4px_0_#4A2E1B] max-w-full overflow-x-auto whitespace-nowrap"
        >
          {/* Bộ chuyển nhanh 2 Tab ngay đầu thanh */}
          <div className="flex items-center p-0.5 rounded-xl bg-[#EFE1C6] border border-[#5C3A21]/40 shrink-0">
            <button
              type="button"
              data-testid="architect-tab-arch"
              onClick={() => gameActions.setArchitectTab('architecture')}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 cursor-pointer transition-all ${
                activeTab === 'architecture' ? 'bg-[#EA580C] text-white shadow-sm' : 'text-[#5C3A21] hover:bg-white/60'
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> Kiến trúc
            </button>
            <button
              type="button"
              data-testid="architect-tab-decor"
              onClick={() => { setPaletteOpen(false); setTemplatesOpen(false); gameActions.setArchitectTab('decor'); }}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1 cursor-pointer transition-all ${
                activeTab === 'decor' ? 'bg-[#4A2E1B] text-[#FFF8EC] shadow-sm' : 'text-[#5C3A21] hover:bg-white/60'
              }`}
            >
              <Armchair className="w-3.5 h-3.5" /> Nội thất & Decor
            </button>
          </div>

          <span className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold border shrink-0 ${overBudget ? 'bg-[#FEE2E2] text-[#B91C1C] border-[#DC2626]' : 'bg-[#FEF3C7] text-[#4A2E1B] border-[#D97706]/50'}`}>
            Ô: {usedTiles}/{budget}
          </span>

          <button
            type="button"
            data-testid="architect-palette-btn"
            onClick={() => { setTemplatesOpen(false); setPaletteOpen((v) => !v); }}
            className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${
              paletteOpen ? 'bg-[#A16207] text-white border-[#4A2E1B]' : 'bg-[#FEF9C3] hover:bg-[#FEF08A] text-[#713F12] border-[#CA8A04]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" /> Bảng màu
          </button>

          <button
            type="button"
            data-testid="architect-templates-btn"
            onClick={() => { setPaletteOpen(false); setTemplatesOpen((v) => !v); }}
            className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${
              templatesOpen ? 'bg-[#EA580C] text-white border-[#4A2E1B]' : 'bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#9A3412] border-[#EA580C]/70'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Gợi ý mẫu
          </button>

          {activeTab === 'architecture' && tool === 'place_stair' && (
            <div className="flex items-center gap-1 shrink-0">
              <button type="button" onClick={() => gameActions.rotateArchitectStairDir()} className="px-2 py-0.5 rounded-lg bg-[#FEF08A] text-[#4A2E1B] border border-[#4A2E1B] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer">
                <RotateCw className="w-3 h-3" /> {STAIR_DIR_LABELS[stairDir]}
              </button>
              <button type="button" onClick={() => gameActions.cycleArchitectStairStyle()} className="px-2 py-0.5 rounded-lg bg-white text-[#4A2E1B] border border-[#5C3A21]/50 text-[11px] font-bold cursor-pointer">
                Thang: {STAIR_STYLE_LABELS[stairStyle]}
              </button>
            </div>
          )}

          {activeTab === 'architecture' && tool === 'raise_elev' && (
            <button type="button" onClick={() => gameActions.setArchitectRiserStyle(riserStyle === 'stone' ? 'wood' : 'stone')} className="px-2 py-0.5 rounded-lg bg-white text-[#4A2E1B] border border-[#5C3A21]/50 text-[11px] font-bold cursor-pointer shrink-0">
              Đế: {riserStyle === 'stone' ? 'Đá chẻ' : 'Gỗ trầm'}
            </button>
          )}

          {activeTab === 'architecture' && isEdgeTool && (
            <button type="button" onClick={() => gameActions.toggleArchitectEdgeSide()} className="px-2 py-0.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] border border-[#0284C7] text-[11px] font-extrabold cursor-pointer shrink-0">
              Cạnh: {edgeSide === 'N' ? 'Bắc (↗)' : 'Tây (↖)'}
            </button>
          )}

          <button type="button" data-testid="architect-undo-btn" disabled={undoCount === 0} title="Hoàn tác (Ctrl+Z)" onClick={() => { setConfirmClear(false); gameActions.undoArchitectDraft(); }} className="px-1.5 py-0.5 rounded-lg bg-white hover:bg-[#F3F4F6] disabled:opacity-40 text-[#4A2E1B] border border-[#5C3A21]/60 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" data-testid="architect-redo-btn" disabled={redoCount === 0} title="Làm lại (Ctrl+Y)" onClick={() => { setConfirmClear(false); gameActions.redoArchitectDraft(); }} className="px-1.5 py-0.5 rounded-lg bg-white hover:bg-[#F3F4F6] disabled:opacity-40 text-[#4A2E1B] border border-[#5C3A21]/60 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          {activeTab === 'architecture' && (
            <>
              <button type="button" data-testid="architect-clear-btn" onClick={() => { if (!confirmClear) { setConfirmClear(true); return; } setConfirmClear(false); gameActions.clearArchitectDraft(); }} onMouseLeave={() => setConfirmClear(false)} className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${confirmClear ? 'bg-[#DC2626] text-white border-[#4A2E1B]' : 'bg-[#FFF1F2] text-[#BE123C] border-[#E11D48]/60'}`}>
                <Trash2 className="w-3.5 h-3.5" /> {confirmClear ? 'Xác nhận xóa!' : 'Xóa trắng'}
              </button>
              <button type="button" data-testid="architect-ghost-toggle" onClick={() => gameActions.toggleArchitectFurnitureGhost()} className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${showGhost ? 'bg-[#2563EB] text-white border-[#1E3A8A]' : 'bg-[#F8FAFC] text-[#334155] border-[#94A3B8]'}`}>
                {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} Bóng đồ cũ
              </button>
            </>
          )}

          <button type="button" data-testid="architect-blueprints-btn" onClick={() => setBpOpen(true)} className="px-2 py-0.5 rounded-lg bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#5B21B6] border border-[#7C3AED] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <FolderKanban className="w-3.5 h-3.5" /> Bản vẽ ({blueprintsCount}/{MAX_SAVED_BLUEPRINTS})
          </button>
          <button type="button" data-testid="architect-tutorial-btn" onClick={() => setTutorialOpen(true)} className="px-2 py-0.5 rounded-lg bg-[#FEF08A] hover:bg-[#FDE047] text-[#7C3F1D] border border-[#D97706] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <HelpCircle className="w-3.5 h-3.5 text-[#EA580C]" /> ?
          </button>
          <button type="button" data-testid="architect-check-btn" onClick={() => gameActions.runArchitectPreviewCheck()} className="px-2 py-0.5 rounded-lg bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#1D4ED8] border border-[#2563EB] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" /> Kiểm tra
          </button>
          <button type="button" data-testid="architect-save-btn" onClick={() => gameActions.validateAndApplyArchitectMode()} className="px-2.5 py-0.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <Check className="w-3.5 h-3.5" /> Lưu & Áp dụng
          </button>
          <button type="button" data-testid="architect-cancel-btn" onClick={() => gameActions.cancelArchitectMode()} className="px-2 py-0.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] border border-[#DC2626] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0">
            <X className="w-3.5 h-3.5" /> Hủy
          </button>
        </div>

        {validation && !validation.valid && (
          <div data-testid="architect-validation-errors" className="pointer-events-auto max-w-[92vw] px-3.5 py-1.5 rounded-xl bg-[#FEF2F2]/96 border-2 border-[#DC2626] text-[#991B1B] shadow-lg text-xs font-bold space-y-0.5">
            {validation.errors.map((err, i) => (<div key={i}>⚠ {err}</div>))}
          </div>
        )}
      </div>

      {/* Thanh đáy đổi theo Tab: Kiến trúc (4 nhóm gọn) vs Nội thất & Decor (5 bộ lọc) */}
      {activeTab === 'decor' ? (
        <ArchitectDecorBar />
      ) : (
        <div
          data-testid="architect-toolbar"
          style={{ bottom: 'var(--safe-bottom)', left: '50%', transform: 'translateX(-50%)' }}
          className="fixed z-30 max-w-[98vw] bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-1.5 shadow-[0_4px_0_#4A2E1B] flex flex-col gap-1"
        >
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {ARCH_SUBGROUP_TABS.map((g) => (
              <button
                key={g.id}
                type="button"
                data-arch-group={g.id}
                onClick={() => {
                  setSubGroup(g.id);
                  const first = ARCH_TOOLS_BY_GROUP[g.id][0];
                  if (first) gameActions.setArchitectTool(first.id);
                }}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border shrink-0 cursor-pointer ${
                  subGroup === g.id ? 'bg-[#4A2E1B] text-[#FFF8EC] border-[#4A2E1B]' : 'bg-[#F5E6CA] text-[#5C3A21] border-[#5C3A21]/30'
                }`}
              >
                {g.label}
              </button>
            ))}

            {isMaterialTool && ownedFloors.length > 0 && (
              <div className="flex items-center gap-1 pl-2 ml-1 border-l border-[#5C3A21]/30 overflow-x-auto">
                <span className="text-[10px] font-extrabold text-[#7C5134] shrink-0">Gạch:</span>
                {ownedFloors.map((fl) => (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => gameActions.setArchitectFloorId(fl.id)}
                    className={`px-1.5 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1 shrink-0 cursor-pointer ${
                      floorId === fl.id ? 'bg-[#EA580C] text-white border-[#4A2E1B]' : 'bg-white text-[#4A2E1B] border-[#5C3A21]/40'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full border border-[#4A2E1B]/50 shrink-0" style={{ backgroundColor: fl.primaryColor }} />
                    {fl.name.replace(/^Sàn\s+/i, '').slice(0, 14)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {ARCH_TOOLS_BY_GROUP[subGroup].map((item) => {
              const active = tool === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-arch-tool={item.id}
                  onClick={() => gameActions.setArchitectTool(item.id)}
                  className={`px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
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
      )}

      <ArchitectPalettePopover open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ArchitectTemplatesPopover open={templatesOpen} onClose={() => setTemplatesOpen(false)} />
      <ArchitectBlueprintDrawer open={bpOpen} onClose={() => setBpOpen(false)} />
      <ArchitectTutorialModal open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </>
  );
};

function renderToolIcon(id: ArchitectToolId): React.ReactNode {
  if (id === 'paint_indoor') return <Grid2x2 className="w-3.5 h-3.5" />;
  if (id === 'paint_patio') return <Trees className="w-3.5 h-3.5" />;
  if (id === 'paint_kitchen') return <UtensilsCrossed className="w-3.5 h-3.5" />;
  if (id === 'erase_tile' || id === 'erase_edge') return <Eraser className="w-3.5 h-3.5" />;
  if (id === 'raise_elev') return <ArrowUp className="w-3.5 h-3.5" />;
  if (id === 'lower_elev') return <ArrowDown className="w-3.5 h-3.5" />;
  if (id === 'floor_brush') return <Paintbrush className="w-3.5 h-3.5" />;
  if (id === 'floor_bucket') return <PaintBucket className="w-3.5 h-3.5" />;
  return null;
}
