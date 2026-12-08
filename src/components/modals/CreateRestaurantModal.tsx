import { Sparkles, Store, X } from 'lucide-react';
import React, { useState } from 'react';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { ChibiAppearance } from '../../types/game';

// ============================================================================
// MODAL KHỞI TẠO QUÁN MỚI TỪ CON SỐ 0 (ĐẶT TÊN QUÁN, CHỦ QUÁN & CHIBI AVATAR)
// ============================================================================

const NAME_SUGGESTIONS = [
  'Bếp Nhỏ Phố Cổ',
  'Quán Ngon Sài Gòn',
  'Tiệm Cơm Nhà Mình',
  'Góc Bếp Vui Vẻ',
] as const;

const HAIR_OPTIONS: readonly { id: ChibiAppearance['hairStyle']; label: string }[] = [
  { id: 'short', label: 'Tóc ngắn' },
  { id: 'bob', label: 'Tóc Bob' },
  { id: 'bun', label: 'Búi tròn' },
  { id: 'ponytail', label: 'Đuôi gà' },
  { id: 'spiky', label: 'Tóc dựng' },
];

const OUTFIT_COLORS = [
  { hex: '#DC2626', label: 'Đỏ may mắn' },
  { hex: '#EA580C', label: 'Cam năng động' },
  { hex: '#16A34A', label: 'Xanh lá tươi' },
  { hex: '#0284C7', label: 'Xanh biển' },
  { hex: '#9333EA', label: 'Tím hoàng gia' },
  { hex: '#D97706', label: 'Vàng mật ong' },
] as const;

const HAIR_COLORS = ['#4A2E1B', '#292524', '#7C2D12', '#92400E'] as const;

export const CreateRestaurantModal: React.FC = () => {
  const isOpen = useGameStore((s) => s.isCreateModalOpen);
  const [restName, setRestName] = useState<string>('Bếp Nhỏ Phố Cổ');
  const [ownerName, setOwnerName] = useState<string>('Chủ Quán Trẻ');
  const [hairStyle, setHairStyle] = useState<ChibiAppearance['hairStyle']>('short');
  const [hairColor, setHairColor] = useState<string>('#4A2E1B');
  const [outfitColor, setOutfitColor] = useState<string>('#DC2626');

  if (!isOpen) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    gameActions.startNewRestaurant(restName, ownerName, {
      skinColor: '#FDE2C4',
      hairStyle,
      hairColor,
      outfitColor,
      accentColor: '#FDE047',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Khởi tạo nhà hàng mới từ Cấp 1"
      className="fixed inset-0 z-30 bg-black/55 flex items-center justify-center p-2 sm:p-4"
    >
      <form
        onSubmit={handleConfirm}
        className="bg-[#FFF8EC] border-3 border-[#4A2E1B] rounded-2xl sm:rounded-3xl w-full max-w-[760px] max-h-[92dvh] flex flex-col shadow-[0_6px_0_#4A2E1B] overflow-hidden"
      >
        {/* Header gọn */}
        <div className="h-11 shrink-0 px-3.5 bg-gradient-to-r from-[#F59E0B] to-[#EA580C] border-b-2 border-[#4A2E1B] flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5" />
            <h2 className="font-extrabold text-sm sm:text-base">
              Đăng Ký Khai Trương Nhà Hàng Mới (Level 1)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => gameActions.closeCreateRestaurantModal()}
            aria-label="Đóng bảng tạo quán"
            className="min-w-8 min-h-8 rounded-xl bg-white/20 hover:bg-white/35 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thân 2 cột ngang tương thích Mobile Landscape 844x390 */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
          {/* Cột trái: Xem trước Chibi Chủ Quán & Tùy chỉnh ngoại hình */}
          <div className="sm:col-span-5 bg-[#FDECC8]/75 border-2 border-[#5C3A21]/30 rounded-2xl p-2.5 flex flex-col items-center justify-between gap-2">
            <div className="flex items-center gap-3 sm:flex-col sm:gap-1.5">
              <ChibiPreviewAvatar
                hairStyle={hairStyle}
                hairColor={hairColor}
                outfitColor={outfitColor}
              />
              <div className="text-center">
                <div className="text-xs font-black text-[#4A2E1B]">{ownerName || 'Chủ Quán'}</div>
                <div className="text-[11px] font-bold text-[#EA580C]">{restName || 'Quán Mới'}</div>
              </div>
            </div>

            <div className="w-full space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase text-[#7C5134]">Kiểu tóc</div>
              <div className="flex flex-wrap gap-1">
                {HAIR_OPTIONS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHairStyle(h.id)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      hairStyle === h.id
                        ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                        : 'bg-white text-[#4A2E1B] border-[#5C3A21]/35'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div>
                  <div className="text-[10px] font-extrabold uppercase text-[#7C5134] mb-1">
                    Màu áo
                  </div>
                  <div className="flex items-center gap-1.5">
                    {OUTFIT_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        aria-label={c.label}
                        title={c.label}
                        onClick={() => setOutfitColor(c.hex)}
                        style={{ backgroundColor: c.hex }}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                          outfitColor === c.hex ? 'border-[#4A2E1B] scale-110' : 'border-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-extrabold uppercase text-[#7C5134] mb-1">
                    Màu tóc
                  </div>
                  <div className="flex items-center gap-1">
                    {HAIR_COLORS.map((hc) => (
                      <button
                        key={hc}
                        type="button"
                        aria-label={`Màu tóc ${hc}`}
                        onClick={() => setHairColor(hc)}
                        style={{ backgroundColor: hc }}
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                          hairColor === hc ? 'border-[#EA580C] scale-110' : 'border-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cột phải: Đặt tên nhà hàng, tên chủ quán & Nút Khai Trương */}
          <div className="sm:col-span-7 flex flex-col justify-between gap-2.5">
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="create-rest-name"
                  className="block text-xs font-extrabold text-[#4A2E1B] mb-1"
                >
                  Tên nhà hàng của bạn
                </label>
                <input
                  id="create-rest-name"
                  name="createRestaurantName"
                  type="text"
                  maxLength={26}
                  required
                  value={restName}
                  onChange={(e) => setRestName(e.target.value)}
                  placeholder="Nhập tên quán..."
                  className="w-full h-10 px-3 rounded-xl bg-white border-2 border-[#5C3A21] text-xs sm:text-sm font-extrabold text-[#4A2E1B] focus:outline-none focus:border-[#EA580C]"
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {NAME_SUGGESTIONS.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setRestName(sug)}
                      className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#5C3A21]/40 text-[10px] font-bold text-[#9A3412] cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="create-owner-name"
                  className="block text-xs font-extrabold text-[#4A2E1B] mb-1"
                >
                  Tên chủ quán
                </label>
                <input
                  id="create-owner-name"
                  name="createOwnerName"
                  type="text"
                  maxLength={22}
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Nhập tên chủ quán..."
                  className="w-full h-10 px-3 rounded-xl bg-white border-2 border-[#5C3A21] text-xs sm:text-sm font-bold text-[#4A2E1B] focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="rounded-xl bg-white border border-[#5C3A21]/30 px-3 py-2 text-[11px] font-semibold text-[#5C3A21]">
                <span className="font-extrabold text-[#15803D]">Vốn khởi nghiệp Level 1:</span> 1.500 Xu • 5 Zing Sao • Mặt bằng 8×8 • 1 Bếp + 1 Quầy + 2 Bộ bàn ghế gỗ mộc.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => gameActions.closeCreateRestaurantModal()}
                className="min-h-10 px-3.5 rounded-xl bg-white border-2 border-[#5C3A21]/60 text-xs font-bold text-[#4A2E1B] cursor-pointer"
              >
                Quay lại
              </button>
              <button
                type="submit"
                className="min-h-11 px-5 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#15803D] hover:from-[#15803D] hover:to-[#166534] text-white border-2 border-[#4A2E1B] shadow-[0_3px_0_#4A2E1B] text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Khai Trương Quán!
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

const ChibiPreviewAvatar: React.FC<{
  hairStyle: ChibiAppearance['hairStyle'];
  hairColor: string;
  outfitColor: string;
}> = ({ hairStyle, hairColor, outfitColor }) => (
  <svg viewBox="0 0 80 86" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" aria-hidden="true">
    <ellipse cx="40" cy="79" rx="18" ry="5" fill="rgba(74,46,27,0.22)" />
    {hairStyle === 'ponytail' && (
      <ellipse cx="57" cy="34" rx="6" ry="11" transform="rotate(18 57 34)" fill={hairColor} stroke="#4A2E1B" strokeWidth="2.2" />
    )}
    {hairStyle === 'bun' && (
      <circle cx="40" cy="12" r="7.5" fill={hairColor} stroke="#4A2E1B" strokeWidth="2.2" />
    )}
    <rect x="26" y="48" width="28" height="25" rx="9" fill={outfitColor} stroke="#4A2E1B" strokeWidth="2.4" />
    <rect x="31" y="55" width="18" height="15" rx="4" fill="#FFFBEB" stroke="#5C3A21" strokeWidth="1.6" />
    <circle cx="46" cy="52" r="2.8" fill="#FACC15" stroke="#4A2E1B" strokeWidth="1.2" />
    <circle cx="40" cy="33" r="17" fill="#FDE2C4" stroke="#4A2E1B" strokeWidth="2.4" />
    {hairStyle === 'bob' && (
      <>
        <ellipse cx="23" cy="36" rx="4" ry="9" fill={hairColor} stroke="#4A2E1B" strokeWidth="2" />
        <ellipse cx="57" cy="36" rx="4" ry="9" fill={hairColor} stroke="#4A2E1B" strokeWidth="2" />
      </>
    )}
    <path d="M23 30 C24 16, 56 16, 57 30 Q42 24, 23 30 Z" fill={hairColor} stroke="#4A2E1B" strokeWidth="2.2" />
    {hairStyle === 'spiky' && (
      <path d="M29 21 L34 11 L40 19 L47 11 L52 21 Z" fill={hairColor} stroke="#4A2E1B" strokeWidth="2" />
    )}
    <ellipse cx="40" cy="17" rx="13" ry="5.5" fill="#E11D48" stroke="#4A2E1B" strokeWidth="2" />
    <ellipse cx="31" cy="38" rx="3.2" ry="1.8" fill="#F472B6" opacity="0.55" />
    <ellipse cx="49" cy="38" rx="3.2" ry="1.8" fill="#F472B6" opacity="0.55" />
    <circle cx="34" cy="34" r="2.6" fill="#4A2E1B" />
    <circle cx="46" cy="34" r="2.6" fill="#4A2E1B" />
    <circle cx="33.2" cy="33" r="1" fill="#FFFFFF" />
    <circle cx="45.2" cy="33" r="1" fill="#FFFFFF" />
    <path d="M36 40 Q40 44, 44 40" fill="none" stroke="#4A2E1B" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
