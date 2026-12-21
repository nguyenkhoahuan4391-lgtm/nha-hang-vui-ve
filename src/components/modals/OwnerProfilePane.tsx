import { CheckCircle2, Lock, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { ORBITAL_AURA_PRESET_LIST } from '../../data/platinumRewardsV226';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { ChibiAppearance } from '../../types/game';

// ============================================================================
// TAB CHỈNH SỬA CHỦ QUÁN, BIỂN HIỆU & TRANG BỊ 6 PRESET HÀO QUANG BAY 2.5D
// ============================================================================

const OUTFIT_COLORS = ['#DC2626', '#EA580C', '#0284C7', '#16A34A', '#9333EA', '#EC4899'];
const HAIR_STYLES: ChibiAppearance['hairStyle'][] = ['short', 'ponytail', 'bun', 'bob', 'spiky'];

export const OwnerProfilePane: React.FC = () => {
  const restaurantName = useGameStore((s) => s.restaurantName);
  const owner = useGameStore((s) => s.owner);
  const unlockedAuraPresets = useGameStore((s) => s.unlockedAuraPresets);
  const ownerAuraPreset = useGameStore((s) => s.ownerAuraPreset);

  const [ownerNameInput, setOwnerNameInput] = useState(owner.name);
  const [restNameInput, setRestNameInput] = useState(restaurantName);
  const [draftAppearance, setDraftAppearance] = useState<ChibiAppearance>(owner.appearance);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="space-y-3">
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

      {/* Bảng 6 Preset Hào Quang bay 2.5D Hàng Rong HD */}
      <div className="rounded-2xl bg-white/95 border-2 border-[#10B981]/60 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs sm:text-sm font-black text-[#065F46] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#10B981]" />
            Hào Quang Bay 2.5D ({unlockedAuraPresets.length}/6)
          </h4>
          {ownerAuraPreset && (
            <button
              type="button"
              data-testid="owner-aura-unequip"
              onClick={() => gameActions.setOwnerOrbitalAura(null)}
              className="px-2 py-1 rounded-lg bg-[#F5F5F4] border border-[#5C3A21]/30 text-[10px] font-bold text-[#5C3A21] cursor-pointer"
            >
              Gỡ bỏ
            </button>
          )}
        </div>
        <p className="text-[11px] font-semibold text-[#5C3A21] leading-snug">
          Mở khóa cùng 6 Phần thưởng Bạch Kim trong mục <strong>Thử thách Danh vọng</strong>. Trang bị được cho Chủ quán và từng Nhân viên đang làm.
        </p>

        <div className="space-y-1.5">
          {ORBITAL_AURA_PRESET_LIST.map((preset) => {
            const unlocked = unlockedAuraPresets.includes(preset.id);
            const equipped = ownerAuraPreset === preset.id;
            return (
              <div
                key={preset.id}
                data-testid={`owner-aura-row-${preset.id}`}
                className={`rounded-xl p-2 border flex items-center justify-between gap-2 ${
                  equipped
                    ? 'bg-[#ECFDF5] border-[#059669]'
                    : unlocked
                      ? 'bg-[#FFFBEB] border-[#5C3A21]/25'
                      : 'bg-[#F5F5F4] border-[#D6D3D1] opacity-85'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-7 h-7 rounded-full border-2 border-[#4A2E1B]/50 shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${preset.primaryHex}, ${preset.secondaryHex}, ${preset.accentHex})`,
                    }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#4A2E1B] truncate">{preset.name}</div>
                    <div className="text-[10px] font-semibold text-[#7C5134] leading-tight">
                      {preset.subtitle}
                    </div>
                  </div>
                </div>
                {unlocked ? (
                  <button
                    type="button"
                    data-testid={`owner-aura-equip-${preset.id}`}
                    onClick={() => gameActions.setOwnerOrbitalAura(equipped ? null : preset.id)}
                    className={`min-h-8 px-2.5 rounded-xl border text-[11px] font-extrabold shrink-0 flex items-center gap-1 cursor-pointer ${
                      equipped
                        ? 'bg-[#047857] text-white border-[#022C22]'
                        : 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B]'
                    }`}
                  >
                    {equipped ? <><CheckCircle2 className="w-3.5 h-3.5" /> Đang bật</> : 'Trang bị'}
                  </button>
                ) : (
                  <span className="px-2 py-1 rounded-lg bg-white border border-[#A8A29E] text-[10px] font-bold text-[#78716C] flex items-center gap-1 shrink-0">
                    <Lock className="w-3 h-3" /> Danh vọng
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
