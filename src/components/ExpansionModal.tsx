import { CheckCircle2, Coins, Lock, Maximize2, Sparkles, Star, Users } from 'lucide-react';
import React, { useState } from 'react';
import { EXPANSION_TIERS, getMaxStaffForGridSize } from '../constants/balance';
import { computeLuxuryScore, gameActions, useGameStore } from '../store/useGameStore';
import { LandscapeModal } from './modals/LandscapeModal';

// ============================================================================
// MODAL 20 MỐC MẶT BẰNG (8×8 -> 46×46, CÁCH 5 LEVEL) CHUẨN 2 CỘT NGANG LANDSCAPE
// ============================================================================

export const ExpansionModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const gridSize = useGameStore((s) => s.gridSize);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const zingStars = useGameStore((s) => s.zingStars);
  const luxury = useGameStore(computeLuxuryScore);
  const [sandboxPreview, setSandboxPreview] = useState(false);

  if (activeModal !== 'expansion') return null;

  const currentTier = EXPANSION_TIERS.find((t) => t.size === gridSize)?.tier ?? 1;
  const currentMaxStaff = getMaxStaffForGridSize(gridSize);

  const sidebar = (
    <div className="space-y-2 text-xs">
      <div className="rounded-xl bg-white p-2.5 border border-[#5C3A21]/30 space-y-1">
        <div className="font-extrabold text-[#4A2E1B]">Quy mô hiện tại</div>
        <div className="text-base font-extrabold text-[#EA580C]">
          {gridSize}×{gridSize} ô (Mốc {currentTier}/20)
        </div>
        <div className="text-[#0369A1] font-extrabold flex items-center gap-1">
          <Users className="w-3.5 h-3.5" /> Trần nhân sự: {currentMaxStaff} NV
        </div>
        <div className="text-[#5C3A21]">Cấp độ: Lv.{level}</div>
        <div className="text-[#D97706] font-bold">Zing Sao: {zingStars} ★</div>
        <div className="text-[#7E22CE] font-bold">Độ sang trọng: {luxury}</div>
      </div>

      <label className="rounded-xl bg-[#FEF3C7] p-2.5 border border-[#EA580C]/50 flex items-start gap-2 font-bold text-[#9A3412] cursor-pointer">
        <input
          id="expansion-sandbox-toggle"
          name="expansionSandbox"
          type="checkbox"
          checked={sandboxPreview}
          onChange={(e) => setSandboxPreview(e.target.checked)}
          className="accent-[#EA580C] w-4 h-4 mt-0.5 shrink-0 cursor-pointer"
        />
        <span>Chế độ Test Nhanh Mọi Mốc (8×8 – 46×46)</span>
      </label>
    </div>
  );

  return (
    <LandscapeModal
      title="Mở Rộng Mặt Bằng Quán (20 Mốc: 8×8 ➔ 46×46)"
      icon={<Maximize2 className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {EXPANSION_TIERS.map((tier) => {
          const isCurrent = tier.size === gridSize;
          const isUnlockedAlready = tier.size < gridSize;
          const meetsLevel = level >= tier.requiredLevel;
          const meetsStars = zingStars >= tier.requiredStars;
          const meetsLuxury = luxury >= tier.requiredLuxury;
          const meetsCoins = coins >= tier.priceCoins;
          const meetsReqs = meetsLevel && meetsStars && meetsLuxury && meetsCoins;

          return (
            <div
              key={tier.tier}
              className={`rounded-2xl p-2.5 border-2 flex flex-col justify-between gap-2 ${
                isCurrent ? 'bg-[#FEF3C7] border-[#EA580C]' : 'bg-white border-[#5C3A21]/35'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-[#FDECC8] text-[#7C2D12]">
                    Mốc {tier.tier}/20 • {tier.size}×{tier.size}
                  </span>
                  <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] flex items-center gap-0.5">
                    <Users className="w-3 h-3" /> {tier.maxStaff} NV
                  </span>
                  {isCurrent && (
                    <span className="text-xs font-bold text-[#EA580C] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đang dùng
                    </span>
                  )}
                </div>
                <div className="font-extrabold text-sm text-[#4A2E1B] mt-1">{tier.name}</div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold">
                  <span className={meetsLevel ? 'text-[#15803D]' : 'text-[#5C3A21]'}>
                    Lv.{tier.requiredLevel}
                  </span>
                  {tier.requiredStars > 0 && (
                    <span
                      className={`flex items-center gap-0.5 ${meetsStars ? 'text-[#15803D]' : 'text-[#D97706]'}`}
                    >
                      <Star className="w-3 h-3" /> {tier.requiredStars} Sao
                    </span>
                  )}
                  <span
                    className={`flex items-center gap-0.5 ${meetsLuxury ? 'text-[#15803D]' : 'text-[#7E22CE]'}`}
                  >
                    <Sparkles className="w-3 h-3" /> {tier.requiredLuxury}
                  </span>
                  <span
                    className={`flex items-center gap-0.5 ${meetsCoins ? 'text-[#15803D]' : 'text-[#B45309]'}`}
                  >
                    <Coins className="w-3 h-3" /> {tier.priceCoins.toLocaleString('vi-VN')}
                  </span>
                </div>
              </div>

              {!isCurrent && (
                <button
                  type="button"
                  onClick={() => gameActions.expandToTier(tier.size, sandboxPreview)}
                  disabled={!sandboxPreview && (!meetsReqs || isUnlockedAlready)}
                  className={`w-full min-h-9 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1 ${
                    sandboxPreview || (meetsReqs && !isUnlockedAlready)
                      ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                      : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                  }`}
                >
                  {sandboxPreview ? (
                    `Chuyển thử ${tier.size}×${tier.size}`
                  ) : isUnlockedAlready ? (
                    'Đã vượt qua'
                  ) : meetsReqs ? (
                    `Mở rộng ${tier.size}×${tier.size}`
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" /> Chưa đủ điều kiện
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </LandscapeModal>
  );
};
