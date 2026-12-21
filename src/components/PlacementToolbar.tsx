import { Archive, Check, Hammer, Lock, Move, RotateCw, Trash2, X } from 'lucide-react';
import React from 'react';
import { SELL_REFUND_RATIO } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { canPlaceFurnitureAt, gameActions, useGameStore } from '../store/useGameStore';
import { isInventoryItemLockedFromSale, UNSELLABLE_PLATINUM_TOOLTIP } from '../utils/inventorySell';

// ============================================================================
// THANH ĐẶT ĐỒ & SẮP XẾP QUÁN TỐI GIẢN V2.0.2 (GHIM CẠNH DƯỚI, KHÔNG CHE SÀN QUÁN)
// ============================================================================

export const PlacementToolbar: React.FC = () => {
  const buildMode = useGameStore((s) => s.buildMode);
  const draft = useGameStore((s) => s.draft);
  const selectedUid = useGameStore((s) => s.selectedPlacedUid);
  const furniture = useGameStore((s) => s.furniture);
  const gridSize = useGameStore((s) => s.gridSize);
  const activeModal = useGameStore((s) => s.activeModal);

  if (activeModal !== 'none') return null;

  const draftMeta = draft.mode !== 'none' && draft.itemId ? CATALOG_MAP.get(draft.itemId) : null;

  // 1. Trạng thái đang cầm vật phẩm canh vị trí đặt (từ Cửa hàng, Kho đồ hoặc Di chuyển)
  if (draft.mode !== 'none' && draftMeta) {
    const ignoreUid = draft.mode === 'move_placed' ? draft.placedUid : null;
    const valid = canPlaceFurnitureAt(
      gridSize,
      furniture,
      draftMeta,
      draft.hoverGx,
      draft.hoverGy,
      draft.rotation,
      ignoreUid
    );

    return (
      <div
        role="toolbar"
        aria-label="Thanh xác nhận đặt nội thất"
        style={{ bottom: 'calc(var(--safe-bottom) + 3.55rem)' }}
        className="fixed left-1/2 -translate-x-1/2 z-25 [@media(max-height:460px)]:!bottom-[calc(var(--safe-bottom)+3.15rem)] bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl px-2.5 py-1.5 shadow-[0_4px_0_#4A2E1B] flex items-center gap-2 max-w-[calc(100vw-var(--safe-left)-var(--safe-right))]"
      >
        <span className="hidden sm:inline-block text-xs font-extrabold text-[#4A2E1B] px-1 truncate max-w-[180px]">
          {draftMeta.name}
        </span>

        <button
          type="button"
          data-testid="placement-rotate"
          onClick={() => gameActions.rotateActiveSelectionOrDraft()}
          className="min-h-9 px-3 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#5C3A21] text-xs font-extrabold text-[#4A2E1B] flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Xoay</span>
        </button>

        <button
          type="button"
          data-testid="placement-commit"
          data-tutorial="floating-commit-place"
          onClick={() => gameActions.commitDraftAt(draft.hoverGx, draft.hoverGy)}
          disabled={!valid}
          className={`min-h-9 px-3.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 shrink-0 ${
            valid
              ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
              : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>Đặt</span>
        </button>

        <button
          type="button"
          data-testid="placement-cancel"
          onClick={() => gameActions.cancelDraft()}
          className="min-h-9 px-3 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] text-xs font-extrabold text-[#9F1239] flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
          <span>Hủy</span>
        </button>
      </div>
    );
  }

  // 2. Chế độ "Sắp xếp quán" không bật danh sách mua đồ mini gây rối mắt
  if (!buildMode) return null;

  const selectedPlaced = selectedUid ? furniture.find((f) => f.uid === selectedUid) : null;
  const selectedMeta = selectedPlaced ? CATALOG_MAP.get(selectedPlaced.itemId) : null;

  if (selectedPlaced && selectedMeta) {
    const refund = Math.floor(selectedMeta.priceCoins * SELL_REFUND_RATIO);
    return (
      <div
        role="toolbar"
        aria-label="Thanh thao tác nội thất đang chọn"
        style={{ bottom: 'calc(var(--safe-bottom) + 3.55rem)' }}
        className="fixed left-1/2 -translate-x-1/2 z-25 [@media(max-height:460px)]:!bottom-[calc(var(--safe-bottom)+3.15rem)] bg-[#FFF8EC]/98 border-2 border-[#4A2E1B] rounded-2xl px-2.5 py-1.5 shadow-[0_4px_0_#4A2E1B] flex flex-wrap items-center justify-center gap-2 max-w-[calc(100vw-var(--safe-left)-var(--safe-right))]"
      >
        <span className="text-xs font-extrabold text-[#4A2E1B] px-1 truncate max-w-[165px]">
          {selectedMeta.name}
        </span>

        <button
          type="button"
          onClick={() => gameActions.startMoveSelected()}
          className="min-h-9 px-2.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#5C3A21] text-xs font-bold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
        >
          <Move className="w-3.5 h-3.5" />
          <span>Di chuyển</span>
        </button>

        <button
          type="button"
          onClick={() => gameActions.rotateActiveSelectionOrDraft()}
          className="min-h-9 px-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#5C3A21] text-xs font-bold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Xoay</span>
        </button>

        <button
          type="button"
          onClick={() => gameActions.storeSelectedToInventory()}
          className="min-h-9 px-2.5 rounded-xl bg-[#DCFCE7] hover:bg-[#BBF7D0] border border-[#5C3A21] text-xs font-bold text-[#4A2E1B] flex items-center gap-1 cursor-pointer"
        >
          <Archive className="w-3.5 h-3.5" />
          <span>Cất kho</span>
        </button>

        {isInventoryItemLockedFromSale(selectedMeta) ? (
          <span
            title={UNSELLABLE_PLATINUM_TOOLTIP}
            aria-label={UNSELLABLE_PLATINUM_TOOLTIP}
            data-testid="placement-unsellable-badge"
            className="min-h-9 px-2.5 rounded-xl bg-[#D1FAE5] border border-[#10B981] text-[11px] font-black text-[#065F46] flex items-center gap-1"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>❖ Bạch Kim</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => gameActions.sellSelectedFurniture()}
            className="min-h-9 px-2.5 rounded-xl bg-[#FFE4E6] hover:bg-[#FECDD3] border border-[#5C3A21] text-xs font-bold text-[#9F1239] flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>+{refund.toLocaleString('vi-VN')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => gameActions.selectPlacedFurniture(null)}
          aria-label="Bỏ chọn nội thất"
          className="min-w-9 min-h-9 rounded-xl bg-[#F5F5F4] hover:bg-[#E7E5E4] border border-[#5C3A21] flex items-center justify-center text-[#5C3A21] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      role="status"
      style={{ bottom: 'calc(var(--safe-bottom) + 3.55rem)' }}
      className="fixed left-1/2 -translate-x-1/2 z-25 [@media(max-height:460px)]:!bottom-[calc(var(--safe-bottom)+3.15rem)] bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl px-3 py-1.5 shadow-[0_4px_0_#4A2E1B] flex items-center gap-2.5 max-w-[calc(100vw-var(--safe-left)-var(--safe-right))]"
    >
      <Hammer className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
      <span className="text-xs font-bold text-[#4A2E1B] truncate">
        Sắp xếp quán: Chạm đồ trên sàn để Di chuyển, Xoay, Cất kho hoặc Bán
      </span>
      <button
        type="button"
        onClick={() => gameActions.toggleBuildMode(false)}
        className="min-h-8 px-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
      >
        <Check className="w-3.5 h-3.5" />
        <span>Xong</span>
      </button>
    </div>
  );
};
