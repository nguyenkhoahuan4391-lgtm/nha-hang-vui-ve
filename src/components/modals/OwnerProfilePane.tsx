import React, { useState } from 'react';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { ChibiAppearance } from '../../types/game';

// ============================================================================
// TAB CHỈNH SỬA CHỦ QUÁN & BIỂN HIỆU NHÀ HÀNG (TÁCH KHỎI STAFFMODAL < 350 DÒNG)
// ============================================================================

const OUTFIT_COLORS = ['#DC2626', '#EA580C', '#0284C7', '#16A34A', '#9333EA', '#EC4899'];
const HAIR_STYLES: ChibiAppearance['hairStyle'][] = ['short', 'ponytail', 'bun', 'bob', 'spiky'];

export const OwnerProfilePane: React.FC = () => {
  const restaurantName = useGameStore((s) => s.restaurantName);
  const owner = useGameStore((s) => s.owner);
  const [ownerNameInput, setOwnerNameInput] = useState(owner.name);
  const [restNameInput, setRestNameInput] = useState(restaurantName);
  const [draftAppearance, setDraftAppearance] = useState<ChibiAppearance>(owner.appearance);

  return (
    <div className="max-w-md space-y-3">
      <div>
        <label className="block text-xs font-extrabold text-[#4A2E1B] mb-1">
          Tên bảng hiệu nhà hàng
        </label>
        <input
          id="restaurant-name-input"
          name="restaurantName"
          type="text"
          value={restNameInput}
          onChange={(e) => setRestNameInput(e.target.value)}
          maxLength={28}
          className="w-full h-10 px-3 rounded-xl bg-white border-2 border-[#5C3A21] text-xs font-bold"
        />
      </div>
      <div>
        <label className="block text-xs font-extrabold text-[#4A2E1B] mb-1">
          Tên Chủ quán Chibi
        </label>
        <input
          id="owner-name-input"
          name="ownerName"
          type="text"
          value={ownerNameInput}
          onChange={(e) => setOwnerNameInput(e.target.value)}
          maxLength={22}
          className="w-full h-10 px-3 rounded-xl bg-white border-2 border-[#5C3A21] text-xs font-bold"
        />
      </div>
      <div>
        <span className="block text-xs font-extrabold text-[#4A2E1B] mb-1">Kiểu tóc Chibi</span>
        <div className="flex flex-wrap gap-2">
          {HAIR_STYLES.map((hs) => (
            <button
              key={hs}
              type="button"
              onClick={() => setDraftAppearance({ ...draftAppearance, hairStyle: hs })}
              className={`min-h-9 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                draftAppearance.hairStyle === hs
                  ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                  : 'bg-[#FDECC8] text-[#4A2E1B] border-[#5C3A21]/40'
              }`}
            >
              {hs}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="block text-xs font-extrabold text-[#4A2E1B] mb-1">Màu trang phục</span>
        <div className="flex items-center gap-2.5">
          {OUTFIT_COLORS.map((col) => (
            <button
              key={col}
              type="button"
              aria-label={`Chọn màu áo ${col}`}
              onClick={() => setDraftAppearance({ ...draftAppearance, outfitColor: col })}
              style={{ backgroundColor: col }}
              className={`w-9 h-9 rounded-xl border-2 cursor-pointer ${
                draftAppearance.outfitColor === col ? 'border-[#4A2E1B] scale-110' : 'border-white'
              }`}
            />
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() =>
          gameActions.updateOwnerProfile(ownerNameInput, restNameInput, draftAppearance)
        }
        className="min-h-10 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
      >
        Lưu diện mạo Chủ quán
      </button>
    </div>
  );
};
