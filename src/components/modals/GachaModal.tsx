import { Coins, Gift, Info, Sparkles, UserCheck } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import { GACHA_BOXES, GACHA_RARITY_META } from '../../data/gachaBoxes';
import { GACHA_EXCLUSIVE_STAFF_MAP } from '../../data/gachaExclusives';
import { RECIPE_MAP } from '../../data/recipes';
import { getTableMaxSeats } from '../../engine/diningHelpers';
import { canAffordPositivePurchase } from '../../store/financeAndPayroll';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { GachaBoxRewardEntry, GachaSpinResult } from '../../types/game';
import { DishArtwork } from '../DishArtwork';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { GachaRouletteStrip } from './GachaRouletteStrip';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// MODAL KHU QUAY HÒM KHO BÁU CS:GO / CS2 (5 HÒM KHỞI ĐIỂM, 0 PITY, XU DƯƠNG)
// ============================================================================

export const GachaModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const coins = useGameStore((s) => s.coins);

  const [selectedBoxId, setSelectedBoxId] = useState(GACHA_BOXES[0].id);
  const [spinSeq, setSpinSeq] = useState(0);
  const [activeResult, setActiveResult] = useState<GachaSpinResult | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [revealedResult, setRevealedResult] = useState<GachaSpinResult | null>(null);
  const [inspectedEntry, setInspectedEntry] = useState<GachaBoxRewardEntry | null>(null);

  const handleSpinFinish = useCallback(() => {
    setIsSpinning(false);
    setRevealedResult((prev) => prev ?? activeResult);
  }, [activeResult]);

  if (activeModal !== 'gacha') return null;

  const box = GACHA_BOXES.find((b) => b.id === selectedBoxId) ?? GACHA_BOXES[0];
  const canSpin = !isSpinning && canAffordPositivePurchase(coins, box.priceCoins);

  const handleSelectBox = (id: string) => {
    if (isSpinning) return;
    setSelectedBoxId(id);
    setActiveResult(null);
    setRevealedResult(null);
    setInspectedEntry(null);
    setSpinSeq(0);
  };

  const handleStartSpin = () => {
    if (!canSpin) return;
    const res = gameActions.spinGachaBox(box.id);
    if (!res) return;
    setRevealedResult(null);
    setActiveResult(res);
    setIsSpinning(true);
    setSpinSeq((n) => n + 1);
  };

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        {GACHA_BOXES.length} Hòm Kho Báu (Giá tăng dần)
      </div>
      <div className="flex flex-col gap-1.5 max-h-[55dvh] overflow-y-auto pr-0.5">
        {GACHA_BOXES.map((b) => {
          const rm = GACHA_RARITY_META[b.rarityTier];
          const isSel = b.id === box.id;
          return (
            <button
              key={b.id}
              type="button"
              data-testid={`gacha-box-tab-${b.id}`}
              disabled={isSpinning}
              onClick={() => handleSelectBox(b.id)}
              style={{ borderColor: isSel ? '#4A2E1B' : rm.border }}
              className={`min-h-10 px-2.5 py-1.5 rounded-xl text-left border-2 cursor-pointer transition-colors shrink-0 ${
                isSel ? 'bg-[#EA580C] text-white' : 'bg-white text-[#4A2E1B] hover:bg-[#FFFBEB]'
              }`}
            >
              <div className="text-xs font-black truncate">{b.name}</div>
              <div className={`text-[10px] font-bold ${isSel ? 'text-[#FEF3C7]' : 'text-[#B45309]'}`}>
                {b.priceCoins.toLocaleString('vi-VN')} Xu
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-auto pt-2 border-t border-[#5C3A21]/20 text-[10px] font-semibold text-[#7C5134] leading-snug">
        Thuần nhân phẩm 100% (chỉ quay bằng Xu dương). Trùng món ăn/NV hoàn 50% Xu; trùng nội thất +1 vào Kho.
      </div>
    </>
  );

  const inspectedFurn =
    inspectedEntry?.kind === 'furniture' ? CATALOG_MAP.get(inspectedEntry.targetId) : null;
  const inspectedRec =
    inspectedEntry?.kind === 'recipe' ? RECIPE_MAP.get(inspectedEntry.targetId) : null;
  const inspectedStaff =
    inspectedEntry?.kind === 'staff' ? GACHA_EXCLUSIVE_STAFF_MAP.get(inspectedEntry.targetId) : null;

  return (
    <LandscapeModal
      title={`Khu Quay Hòm Kho Báu — ${box.name}`}
      icon={<Gift className="w-5 h-5" />}
      onClose={() => {
        if (!isSpinning) gameActions.setActiveModal('none');
      }}
      sidebar={sidebar}
    >
      <div className="space-y-2.5">
        {/* Băng chuyền CS2 + Nút Quay */}
        <GachaRouletteStrip
          box={box}
          spinSeq={spinSeq}
          activeResult={activeResult}
          onSpinFinish={handleSpinFinish}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFF8EC] border-2 border-[#5C3A21]/30 px-3 py-2">
          <div>
            <div className="text-xs sm:text-sm font-black text-[#4A2E1B]">{box.name}</div>
            <div className="text-[11px] font-bold text-[#7C5134]">{box.subtitle}</div>
          </div>

          <button
            type="button"
            data-testid="gacha-spin-btn"
            disabled={!canSpin}
            onClick={handleStartSpin}
            className={`min-h-10 px-4 rounded-xl border-2 text-xs sm:text-sm font-black flex items-center gap-1.5 ${
              canSpin
                ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer shadow-[0_3px_0_#4A2E1B]'
                : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
            }`}
          >
            <Coins className="w-4 h-4" />
            {isSpinning ? 'Đang quay...' : `Mở Hòm (${box.priceCoins.toLocaleString('vi-VN')} Xu)`}
          </button>
        </div>

        {/* Kết quả trúng thưởng */}
        {revealedResult && !isSpinning && (
          <div
            data-testid="gacha-result-banner"
            style={{
              borderColor: GACHA_RARITY_META[revealedResult.reward.rarity].border,
              backgroundColor: GACHA_RARITY_META[revealedResult.reward.rarity].bg,
            }}
            className="rounded-2xl border-2 p-2.5 flex items-center justify-between gap-2 shadow-sm"
          >
            <div>
              <div className="text-[10px] font-black uppercase tracking-wide text-[#7C5134]">
                🎉 Chúc mừng trúng — {GACHA_RARITY_META[revealedResult.reward.rarity].label}
              </div>
              <div className="text-sm font-black text-[#4A2E1B]">{revealedResult.displayName}</div>
              <div className="text-xs font-bold text-[#15803D]">{revealedResult.summaryNote}</div>
            </div>
          </div>
        )}

        {/* Khung xem chi tiết vật phẩm khi bấm vào ô phần thưởng */}
        {inspectedEntry && (
          <div className="rounded-2xl border-2 border-[#4A2E1B] bg-[#FFFBEB] p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-[#4A2E1B] flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-[#EA580C]" />
                {inspectedFurn?.name ?? inspectedRec?.name ?? inspectedStaff?.name}
                <span className="px-1.5 py-0.2 rounded bg-[#4A2E1B] text-[#FEF08A] text-[10px]">
                  Tỷ lệ {inspectedEntry.weightPct}%
                </span>
              </span>
              <button
                type="button"
                onClick={() => setInspectedEntry(null)}
                className="text-[11px] font-bold text-[#9F1239] cursor-pointer"
              >
                Đóng
              </button>
            </div>
            {inspectedFurn && (
              <div className="text-[11px] font-semibold text-[#5C3A21] space-y-0.5">
                <div>
                  Độ sang trọng: +{inspectedFurn.luxury}
                  {inspectedFurn.category === 'table' && ` • Tối đa ${getTableMaxSeats(inspectedFurn)} khách`}
                  {inspectedFurn.counterCapacity && ` • Sức chứa ${inspectedFurn.counterCapacity} đĩa`}
                </div>
                {inspectedFurn.passiveTitle && (
                  <div className="font-extrabold text-[#7E22CE]">
                    ✦ {inspectedFurn.passiveTitle}: {inspectedFurn.passiveDescription}
                  </div>
                )}
              </div>
            )}
            {inspectedRec && (
              <div className="text-[11px] font-semibold text-[#5C3A21] space-y-0.5">
                <div>
                  Vốn nấu: {inspectedRec.ingredientCost.toLocaleString('vi-VN')} Xu • Giá bán: +{inspectedRec.basePricePerPlate} Xu/đĩa • +{inspectedRec.expReward} EXP • {inspectedRec.baseServings} đĩa/mẻ
                </div>
                {inspectedRec.exclusivePassiveDesc && (
                  <div className="font-extrabold text-[#B45309]">✦ {inspectedRec.exclusivePassiveDesc}</div>
                )}
              </div>
            )}
            {inspectedStaff && (
              <div className="text-[11px] font-semibold text-[#5C3A21] space-y-0.5">
                <div>
                  Vai trò: {inspectedStaff.role === 'chef' ? 'Đầu bếp' : inspectedStaff.role === 'waiter' ? 'Phục vụ' : 'Lao công'} • Lương: {inspectedStaff.salaryPerCycle} Xu / 15 phút
                </div>
                <div className="font-extrabold text-[#DC2626]">
                  ✦ Skill {inspectedStaff.exclusiveSkillName}: {inspectedStaff.exclusiveSkillDesc}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Lưới Xem trước đủ 10 phần thưởng & tỷ lệ rơi % chính xác */}
        <div>
          <div className="text-[11px] font-black uppercase tracking-wide text-[#5C3A21] mb-1.5">
            10 Phần thưởng trong {box.name} (Bấm thẻ để xem chi tiết)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {box.rewards.map((entry) => {
              const rm = GACHA_RARITY_META[entry.rarity];
              const furn = entry.kind === 'furniture' ? CATALOG_MAP.get(entry.targetId) : null;
              const rec = entry.kind === 'recipe' ? RECIPE_MAP.get(entry.targetId) : null;
              const staff = entry.kind === 'staff' ? GACHA_EXCLUSIVE_STAFF_MAP.get(entry.targetId) : null;
              const title = furn?.name ?? rec?.name ?? staff?.name ?? entry.targetId;
              const isPicked = inspectedEntry?.targetId === entry.targetId;

              return (
                <button
                  key={`${entry.kind}_${entry.targetId}`}
                  type="button"
                  onClick={() => setInspectedEntry(entry)}
                  style={{ borderColor: rm.border, backgroundColor: rm.bg }}
                  className={`rounded-xl border-2 p-1.5 flex flex-col items-center text-center gap-1 cursor-pointer transition-transform hover:scale-[1.02] ${
                    entry.rarity !== 'common' ? 'ring-1 ring-inset ring-white/75' : ''
                  } ${isPicked ? 'ring-2 ring-[#4A2E1B]' : ''}`}
                >
                  <span
                    style={{ backgroundColor: rm.badgeBg }}
                    className="px-1.5 py-0.2 rounded-full text-[9px] font-black text-white"
                  >
                    {entry.rarity !== 'common' ? `◆ ${entry.weightPct}%` : `${entry.weightPct}%`}
                  </span>
                  <div className="h-[42px] flex items-center justify-center">
                    {furn && <FurnitureArtwork item={furn} size={40} />}
                    {rec && <DishArtwork recipe={rec} size={40} />}
                    {staff && (
                      <div
                        style={{ backgroundColor: staff.appearance.outfitColor, borderColor: rm.border }}
                        className="w-9 h-9 rounded-full border-2 flex items-center justify-center text-white"
                      >
                        <UserCheck className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <div className="w-full text-[10px] font-extrabold text-[#4A2E1B] line-clamp-2 leading-tight">
                    {title}
                  </div>
                  {entry.rarity !== 'common' && (
                    <span className="text-[9px] font-bold text-[#7E22CE] flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> Độc quyền
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </LandscapeModal>
  );
};
