import { Archive, Armchair, ChefHat, Eraser, Frame, Layers, Move, RotateCw, SlidersHorizontal, Trees, X } from 'lucide-react';
import React, { useMemo } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { ARCHITECT_RUG_CATALOG, ARCHITECT_WALL_DECOR_CATALOG } from '../../data/architectPalettesAndPresets';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { ArchitectDecorFilter } from '../../types/architect';
import type { FurnitureCategory, FurnitureNudge } from '../../types/game';

// ============================================================================
// THANH STUDIO TAB "NỘI THẤT & DECOR" V3.1.5
// 5 nhóm lọc công năng + Lớp Thảm nền + Lớp Treo tường + Dịch vị trí (Sub-tile Nudge)
// ============================================================================

const FILTER_TABS: readonly { id: ArchitectDecorFilter; label: string; icon: React.ReactNode }[] = [
  { id: 'seating', label: 'Bàn ghế', icon: <Armchair className="w-3.5 h-3.5" /> },
  { id: 'kitchen', label: 'Quầy & Bếp', icon: <ChefHat className="w-3.5 h-3.5" /> },
  { id: 'rugs', label: 'Thảm & Sàn', icon: <Layers className="w-3.5 h-3.5" /> },
  { id: 'wall_decor', label: 'Treo tường', icon: <Frame className="w-3.5 h-3.5" /> },
  { id: 'nature', label: 'Cây & Tiểu cảnh', icon: <Trees className="w-3.5 h-3.5" /> },
];

const NUDGE_TEXT: Record<FurnitureNudge, string> = {
  center: 'Giữa ô',
  left: 'Lệch trái',
  right: 'Lệch phải',
  wall: 'Sát tường',
};

function matchesDecorFilter(cat: FurnitureCategory, filter: ArchitectDecorFilter): boolean {
  if (filter === 'seating') return cat === 'table' || cat === 'chair';
  if (filter === 'kitchen') return cat === 'counter' || cat === 'stove' || cat === 'wc';
  if (filter === 'nature') return cat === 'decor';
  return false;
}

export const ArchitectDecorBar: React.FC = () => {
  const filter = useGameStore((s) => s.architectDecorFilter);
  const invDraft = useGameStore((s) => s.architectInventoryDraft);
  const furnDraft = useGameStore((s) => s.architectFurnitureDraft);
  const selectedUid = useGameStore((s) => s.architectSelectedFurnUid);
  const placingItemId = useGameStore((s) => s.architectPlacingItemId);
  const movingUid = useGameStore((s) => s.architectMovingFurnUid);
  const selectedRug = useGameStore((s) => s.architectSelectedRugStyle);
  const selectedWallDecor = useGameStore((s) => s.architectSelectedWallDecor);
  const eraseMode = useGameStore((s) => s.architectEraseLayerMode);
  const edgeSide = useGameStore((s) => s.architectEdgeSide);

  const selectedFurn = useMemo(
    () => (selectedUid && furnDraft ? furnDraft.find((f) => f.uid === selectedUid) ?? null : null),
    [selectedUid, furnDraft]
  );
  const selectedMeta = selectedFurn ? CATALOG_MAP.get(selectedFurn.itemId) : null;

  const inventoryItems = useMemo(() => {
    if (!invDraft) return [];
    return Object.entries(invDraft)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => ({ id, count, meta: CATALOG_MAP.get(id) }))
      .filter((e): e is { id: string; count: number; meta: NonNullable<typeof e.meta> } =>
        Boolean(e.meta && matchesDecorFilter(e.meta.category, filter))
      );
  }, [invDraft, filter]);

  return (
    <div
      data-testid="architect-decor-bar"
      style={{ bottom: 'var(--safe-bottom)', left: '50%', transform: 'translateX(-50%)' }}
      className="fixed z-30 max-w-[98vw] flex flex-col items-center gap-1.5"
    >
      {/* Thanh thao tác nhanh cho vật phẩm đang chọn trên sàn Studio */}
      {selectedFurn && selectedMeta && (
        <div
          data-testid="studio-selected-furn-bar"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-2xl bg-[#FFFBEB]/96 border-2 border-[#4A2E1B] shadow-[0_3px_0_#4A2E1B] max-w-full overflow-x-auto whitespace-nowrap"
        >
          <span className="text-[11px] font-extrabold text-[#7C3F1D] shrink-0">
            Đang chọn: {selectedMeta.name}
          </span>
          <button
            type="button"
            onClick={() => gameActions.rotateStudioDecorTool()}
            className="px-2 py-0.5 rounded-lg bg-[#FEF08A] hover:bg-[#FDE047] text-[#4A2E1B] border border-[#4A2E1B] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <RotateCw className="w-3 h-3" /> Xoay
          </button>
          <button
            type="button"
            data-testid="studio-nudge-btn"
            onClick={() => gameActions.cycleSelectedStudioFurnitureNudge()}
            className="px-2 py-0.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] border border-[#0284C7] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-3 h-3" />
            Dịch: {NUDGE_TEXT[selectedFurn.nudge ?? 'center']}
          </button>
          <button
            type="button"
            onClick={() => gameActions.beginMoveSelectedStudioFurniture()}
            className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${
              movingUid === selectedFurn.uid
                ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                : 'bg-white text-[#4A2E1B] border-[#5C3A21]/50 hover:bg-[#FEF3C7]'
            }`}
          >
            <Move className="w-3 h-3" /> {movingUid === selectedFurn.uid ? 'Chạm ô đích...' : 'Di chuyển'}
          </button>
          <button
            type="button"
            onClick={() => gameActions.stashSelectedStudioFurniture()}
            className="px-2 py-0.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] border border-[#DC2626]/60 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Archive className="w-3 h-3" /> Cất kho
          </button>
          <button
            type="button"
            onClick={() => gameActions.selectStudioPlacingItem(null)}
            className="p-0.5 rounded-md text-[#7C5134] hover:bg-[#FDE68A]/50 cursor-pointer shrink-0"
            aria-label="Bỏ chọn"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Khay chính 5 nhóm lọc + danh sách Thảm / Treo tường / Kho đồ */}
      <div className="w-full bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-1.5 shadow-[0_4px_0_#4A2E1B] flex flex-col gap-1.5">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {FILTER_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              data-decor-filter={t.id}
              onClick={() => gameActions.setArchitectDecorFilter(t.id)}
              className={`px-2.5 py-1 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                filter === t.id
                  ? 'bg-[#4A2E1B] text-[#FFF8EC] border-[#4A2E1B]'
                  : 'bg-[#FFF3DA] text-[#4A2E1B] border-[#5C3A21]/40 hover:bg-[#FDE68A]/70'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}

          {(placingItemId || movingUid) && (
            <button
              type="button"
              onClick={() => gameActions.rotateStudioDecorTool()}
              className="ml-auto px-2 py-1 rounded-xl bg-[#FEF08A] text-[#4A2E1B] border border-[#4A2E1B] text-[11px] font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RotateCw className="w-3 h-3" /> Xoay (R)
            </button>
          )}
          {filter === 'wall_decor' && (
            <button
              type="button"
              onClick={() => gameActions.toggleArchitectEdgeSide()}
              className="ml-auto px-2 py-1 rounded-xl bg-[#E0F2FE] text-[#0369A1] border border-[#0284C7] text-[11px] font-extrabold shrink-0 cursor-pointer"
            >
              Mặt tường: {edgeSide === 'N' ? 'Bắc (↗)' : 'Tây (↖)'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {filter === 'rugs' && (
            <>
              {ARCHITECT_RUG_CATALOG.map((rug) => {
                const active = selectedRug === rug.id;
                return (
                  <button
                    key={rug.id}
                    type="button"
                    data-rug-id={rug.id}
                    onClick={() => gameActions.selectStudioRugStyle(active ? null : rug.id)}
                    className={`px-2.5 py-1 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-b from-[#F97316] to-[#EA580C] text-white border-[#4A2E1B]'
                        : 'bg-white text-[#4A2E1B] border-[#5C3A21]/40 hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full border border-[#4A2E1B]/40 shrink-0" style={{ backgroundColor: rug.primary }} />
                    <span>{rug.name}</span>
                    <span className="text-[10px] opacity-80">({rug.sizeLabel})</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => gameActions.setStudioEraseLayerMode(eraseMode === 'rug' ? 'none' : 'rug')}
                className={`px-2.5 py-1 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  eraseMode === 'rug' ? 'bg-[#DC2626] text-white border-[#4A2E1B]' : 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]/40'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" /> Gỡ thảm
              </button>
            </>
          )}

          {filter === 'wall_decor' && (
            <>
              {ARCHITECT_WALL_DECOR_CATALOG.map((wd) => {
                const active = selectedWallDecor === wd.kind;
                return (
                  <button
                    key={wd.kind}
                    type="button"
                    data-wall-decor={wd.kind}
                    onClick={() => gameActions.selectStudioWallDecor(active ? null : wd.kind)}
                    className={`px-2.5 py-1 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-b from-[#F97316] to-[#EA580C] text-white border-[#4A2E1B]'
                        : 'bg-white text-[#4A2E1B] border-[#5C3A21]/40 hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: wd.accentHex }} />
                    <span>{wd.name}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => gameActions.setStudioEraseLayerMode(eraseMode === 'wall_decor' ? 'none' : 'wall_decor')}
                className={`px-2.5 py-1 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  eraseMode === 'wall_decor' ? 'bg-[#DC2626] text-white border-[#4A2E1B]' : 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]/40'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" /> Gỡ đồ tường
              </button>
            </>
          )}

          {filter !== 'rugs' && filter !== 'wall_decor' && (
            inventoryItems.length > 0 ? (
              inventoryItems.map(({ id, count, meta }) => {
                const active = placingItemId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => gameActions.selectStudioPlacingItem(active ? null : id)}
                    className={`px-2.5 py-1 rounded-xl border-2 text-[11px] font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-b from-[#F97316] to-[#EA580C] text-white border-[#4A2E1B]'
                        : 'bg-white text-[#4A2E1B] border-[#5C3A21]/40 hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-sm border border-[#4A2E1B]/40 shrink-0" style={{ backgroundColor: meta.primaryColor }} />
                    <span>{meta.name}</span>
                    <span className="px-1 rounded bg-[#FEF3C7] text-[#9A3412] text-[10px]">×{count}</span>
                  </button>
                );
              })
            ) : (
              <span className="text-[11px] font-bold text-[#7C5134] px-2 py-1">
                Chạm trực tiếp vào đồ trên sàn để Xoay, Dịch vị trí, Di chuyển hoặc Cất kho! (Đang hết đồ nhóm này trong Kho nháp)
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
};
