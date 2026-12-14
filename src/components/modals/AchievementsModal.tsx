import { Award, CheckCircle2, Coins, Gift, Star } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  ACHIEVEMENT_TABS,
  ACHIEVEMENTS,
  getAchievementMetricValue,
} from '../../data/achievements';
import { computeLuxuryScore, gameActions, useGameStore } from '../../store/useGameStore';
import type { AchievementCategory } from '../../types/game';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// BẢNG 60 THÀNH TỰU V2.0.1: SẮP XẾP TỪ TRÊN XUỐNG (NHẬN NGAY -> TIẾN ĐỘ -> ĐÃ NHẬN)
// ============================================================================

export const AchievementsModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const gridSize = useGameStore((s) => s.gridSize);
  const popularity = useGameStore((s) => s.popularity);
  const furniture = useGameStore((s) => s.furniture);
  const staff = useGameStore((s) => s.staff);
  const recipeMastery = useGameStore((s) => s.recipeMastery);
  const stats = useGameStore((s) => s.stats);
  const claimed = useGameStore((s) => s.claimedAchievements);
  const luxuryScore = useGameStore(computeLuxuryScore);

  const [category, setCategory] = useState<AchievementCategory | 'all'>('all');

  const metricCtx = useMemo(
    () => ({ level, gridSize, popularity, luxuryScore, furniture, staff, recipeMastery, stats }),
    [level, gridSize, popularity, luxuryScore, furniture, staff, recipeMastery, stats]
  );

  const visibleList = useMemo(() => {
    const raw = ACHIEVEMENTS.filter((a) => category === 'all' || a.category === category);
    return [...raw].sort((a, b) => {
      const claimA = claimed.includes(a.id);
      const claimB = claimed.includes(b.id);
      const valA = getAchievementMetricValue(a.metric, metricCtx);
      const valB = getAchievementMetricValue(b.metric, metricCtx);
      const readyA = !claimA && valA >= a.target;
      const readyB = !claimB && valB >= b.target;

      // Nhóm 1 (Trên cùng): Đã đạt chờ nhận thưởng -> Nhóm 2: Đang cày theo % giảm dần -> Nhóm 3: Đã nhận
      const rankA = readyA ? 0 : !claimA ? 1 : 2;
      const rankB = readyB ? 0 : !claimB ? 1 : 2;
      if (rankA !== rankB) return rankA - rankB;

      const pctA = Math.min(1, valA / a.target);
      const pctB = Math.min(1, valB / b.target);
      if (rankA === 1 && Math.abs(pctB - pctA) > 0.01) return pctB - pctA;
      if (a.rewardCoins !== b.rewardCoins) return a.rewardCoins - b.rewardCoins;
      return a.target - b.target;
    });
  }, [category, claimed, metricCtx]);

  if (activeModal !== 'achievements') return null;

  const readyCount = ACHIEVEMENTS.filter(
    (a) => !claimed.includes(a.id) && getAchievementMetricValue(a.metric, metricCtx) >= a.target
  ).length;

  const sidebar = (
    <>
      <div className="rounded-xl bg-white p-2 border border-[#5C3A21]/30 text-xs mb-1">
        <div className="font-extrabold text-[#4A2E1B]">
          Đã đạt: {claimed.length}/{ACHIEVEMENTS.length}
        </div>
        {readyCount > 0 && (
          <button
            type="button"
            onClick={() => gameActions.claimAllAchievements()}
            className="mt-1.5 w-full min-h-9 px-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Gift className="w-3.5 h-3.5" /> Nhận tất cả ({readyCount})
          </button>
        )}
      </div>

      {ACHIEVEMENT_TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setCategory(t.id)}
          className={`min-h-8 px-2.5 py-1 rounded-xl text-left text-xs font-bold border cursor-pointer ${
            category === t.id
              ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
              : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
          }`}
        >
          {t.label}
        </button>
      ))}
    </>
  );

  return (
    <LandscapeModal
      title={`Thành Tựu Nhà Hàng (${claimed.length}/60 Hoàn Thành)`}
      icon={<Award className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {visibleList.map((ach) => {
          const isClaimed = claimed.includes(ach.id);
          const currentVal = getAchievementMetricValue(ach.metric, metricCtx);
          const pct = Math.min(100, Math.round((currentVal / ach.target) * 100));
          const canClaim = !isClaimed && currentVal >= ach.target;

          return (
            <div
              key={ach.id}
              className={`rounded-2xl p-3 border-2 flex flex-col justify-between gap-2 ${
                canClaim
                  ? 'bg-[#FEF9C3] border-[#EA580C]'
                  : isClaimed
                    ? 'bg-[#F0FDF4] border-[#16A34A]/60'
                    : 'bg-white border-[#5C3A21]/35'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">
                    {ach.title}
                  </h3>
                  <span className="text-[11px] font-extrabold text-[#7C5134] shrink-0">
                    {Math.min(currentVal, ach.target).toLocaleString('vi-VN')}/
                    {ach.target.toLocaleString('vi-VN')}
                  </span>
                </div>
                <p className="text-[11px] text-[#5C3A21] mt-0.5">{ach.description}</p>

                <div className="mt-2 w-full h-2 bg-[#E7E5E4] rounded-full overflow-hidden border border-[#5C3A21]/30">
                  <div
                    className={`h-full ${isClaimed || canClaim ? 'bg-[#16A34A]' : 'bg-[#F59E0B]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#5C3A21]/15">
                <div className="flex items-center gap-2 text-[11px] font-extrabold">
                  <span className="text-[#B45309] flex items-center gap-0.5">
                    <Coins className="w-3 h-3" /> +{ach.rewardCoins.toLocaleString('vi-VN')}
                  </span>
                  <span className="text-[#7E22CE]">+{ach.rewardExp} EXP</span>
                  <span className="text-[#CA8A04] flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-[#FACC15]" /> +{ach.rewardStars}
                  </span>
                </div>

                {isClaimed ? (
                  <span className="text-xs font-extrabold text-[#15803D] flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã nhận
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canClaim}
                    onClick={() => gameActions.claimAchievement(ach.id)}
                    className={`min-h-8 px-3 rounded-xl border text-xs font-extrabold shrink-0 ${
                      canClaim
                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                        : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                    }`}
                  >
                    Nhận thưởng
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </LandscapeModal>
  );
};
