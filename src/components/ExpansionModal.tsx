import { CheckCircle2, Coins, Lock, Maximize2, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { EXPANSION_TIERS } from '../constants/balance';
import { computeLuxuryScore, gameActions, useGameStore } from '../store/useGameStore';
import { LandscapeModal } from './modals/LandscapeModal';

// ============================================================================
// MODAL 10 MỐC MẶT BẰNG (8x8 -> 26x26) CHUẨN 2 CỘT NGANG LANDSCAPE 844x390
// ============================================================================

export const ExpansionModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const gridSize = useGameStore((s) => s.gridSize);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const luxury = useGameStore(computeLuxuryScore);
  const [sandboxPreview, setSandboxPreview] = useState(false);

  if (activeModal !== 'expansion') return null;

  const sidebar = (
    <div className="space-y-2 text-xs">
      <div className="rounded-xl bg-white p-2.5 border border-[#5C3A21]/30 space-y-1">
        <div className="font-extrabold text-[#4A2E1B]">Quy mô hiện tại</div>
        <div className="text-base font-extrabold text-[#EA580C]">
          {gridSize}×{gridSize} ô
        </div>
        <div className="text-[#5C3A21]">Cấp độ: Lv.{level}</div>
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
        <span>Chế độ Test Nhanh Mọi Mốc (8×8 – 26×26)</span>
      </label>
    </div>
  );

  return (
    <LandscapeModal
      title="Mở Rộng Mặt Bằng Quán (10 Mốc: 8×8 ➔ 26×26)"
      icon={<Maximize2 className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {EXPANSION_TIERS.map((tier) => {
          const isCurrent = tier.size === gridSize;
          const isUnlockedAlready = tier.size < gridSize;
          const meetsReqs =
            level >= tier.requiredLevel &&
            luxury >= tier.requiredLuxury &&
            coins >= tier.priceCoins;

          return (
            <div
              key={tier.tier}
              className={`rounded-2xl p-2.5 border-2 flex flex-col justify-between gap-2 ${
                isCurrent ? 'bg-[#FEF3C7] border-[#EA580C]' : 'bg-white border-[#5C3A21]/35'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-[#FDECC8] text-[#7C2D12]">
                    Mốc {tier.tier}/10 • {tier.size}×{tier.size}
                  </span>
                  {isCurrent && (
                    <span className="text-xs font-bold text-[#EA580C] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đang dùng
                    </span>
                  )}
                </div>
                <div className="font-extrabold text-sm text-[#4A2E1B] mt-1">{tier.name}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#5C3A21]">
                  <span>Lv.{tier.requiredLevel}</span>
                  <span className="flex items-center gap-0.5 text-[#7E22CE]">
                    <Sparkles className="w-3 h-3" /> {tier.requiredLuxury}
                  </span>
                  <span className="flex items-center gap-0.5 text-[#B45309]">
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
