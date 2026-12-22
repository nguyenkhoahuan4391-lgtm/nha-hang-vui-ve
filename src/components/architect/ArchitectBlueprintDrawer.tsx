import { FolderOpen, Pencil, Plus, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import { MAX_SAVED_BLUEPRINTS } from '../../types/architect';
import { gameActions, useGameStore } from '../../store/useGameStore';

// ============================================================================
// NGĂN QUẢN LÝ 5 BẢN VẼ BLUEPRINT KIẾN TRÚC SƯ (LƯU / NẠP / ĐỔI TÊN / XÓA)
// ============================================================================

interface ArchitectBlueprintDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const ArchitectBlueprintDrawer: React.FC<ArchitectBlueprintDrawerProps> = ({ open, onClose }) => {
  const blueprints = useGameStore((s) => s.savedBlueprints);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (gameActions.saveArchitectBlueprint(newName)) {
      setNewName('');
    }
  };

  return (
    <div
      data-testid="architect-blueprint-drawer"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#2A180D]/55 p-3 pointer-events-auto"
    >
      <div className="w-full max-w-lg max-h-[88dvh] bg-[#FFF8EC] border-2 border-[#4A2E1B] rounded-2xl shadow-[0_6px_0_#4A2E1B] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#7C3F1D] to-[#9A5226] text-[#FEF3C7] border-b-2 border-[#4A2E1B]">
          <div>
            <h3 className="text-sm font-extrabold">
              Kho Bản Vẽ Kiến Trúc ({blueprints.length}/{MAX_SAVED_BLUEPRINTS})
            </h3>
            <p className="text-[11px] text-[#FDE68A]">
              Lưu & chuyển nhanh tối đa 5 thiết kế quán (đồ ngoài vùng tự cất gọn vào Kho)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng kho bản vẽ"
            className="w-8 h-8 rounded-xl bg-[#4A2E1B]/70 hover:bg-[#4A2E1B] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-3 bg-[#FEF3C7]/60 border-b border-[#4A2E1B]/20 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={28}
            placeholder={`Đặt tên bản vẽ #${blueprints.length + 1} (vd: Quán Chữ L VIP)...`}
            className="flex-1 px-3 py-1.5 rounded-xl bg-white border-2 border-[#5C3A21]/45 text-xs font-semibold text-[#4A2E1B] focus:outline-none focus:border-[#EA580C]"
          />
          <button
            type="submit"
            disabled={blueprints.length >= MAX_SAVED_BLUEPRINTS}
            className="px-3 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-45 text-white text-xs font-extrabold border-2 border-[#4A2E1B] shadow-[0_2px_0_#4A2E1B] flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Lưu bản vẽ
          </button>
        </form>

        <div className="p-3 space-y-2 overflow-y-auto flex-1">
          {blueprints.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#7C5134] font-semibold">
              Chưa có Bản vẽ nào được lưu. Nhập tên ở trên để lưu thiết kế hiện tại!
            </div>
          ) : (
            blueprints.map((bp, idx) => (
              <div
                key={bp.id}
                className="p-2.5 rounded-xl bg-white border-2 border-[#5C3A21]/35 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  {renamingId === bp.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        maxLength={28}
                        className="flex-1 px-2 py-1 rounded-lg border border-[#EA580C] text-xs font-bold text-[#4A2E1B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          gameActions.renameArchitectBlueprint(bp.id, renameText);
                          setRenamingId(null);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#EA580C] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Lưu
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="text-xs font-extrabold text-[#4A2E1B] truncate">
                        #{idx + 1} • {bp.name}
                      </div>
                      <div className="text-[11px] text-[#7C5134]">
                        {bp.tileCount} ô sàn • Lưu lúc {new Date(bp.savedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      gameActions.loadArchitectBlueprint(bp.id);
                      onClose();
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-white text-[11px] font-extrabold border border-[#4A2E1B] flex items-center gap-1 cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Nạp
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(bp.id);
                      setRenameText(bp.name);
                    }}
                    title="Đổi tên"
                    className="p-1.5 rounded-lg bg-[#FFF3DA] hover:bg-[#FDE68A] text-[#4A2E1B] border border-[#5C3A21]/45 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => gameActions.deleteArchitectBlueprint(bp.id)}
                    title="Xóa bản vẽ"
                    className="p-1.5 rounded-lg bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] border border-[#B91C1C]/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
