import { Award, CheckCircle2, Coins, Gift, Sparkles, Star } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CATALOG_MAP } from '../../constants/starterData';
import {
  ACHIEVEMENT_TABS,
  ACHIEVEMENTS,
  getAchievementMetricValue,
} from '../../data/achievements';
import { getFameAchievementSubProgress } from '../../data/fameChallenges';
import { getHardAchievementSubProgress } from '../../data/hardAchievements';
import { computeLuxuryScore, gameActions, useGameStore } from '../../store/useGameStore';
import type { AchievementCategory } from '../../types/game';
import { UNSELLABLE_PLATINUM_TOOLTIP } from '../../utils/inventorySell';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// BẢNG 70 THÀNH TỰU V2.2.2 (60 THƯỜNG + 10 THÀNH TỰU KHÓ TRONG CÙNG DANH SÁCH)
// 6 thành tựu có quà độc quyền Bạch Kim/Ngọc Bích hiển thị khung đặc biệt & preview quà
// ============================================================================

export const AchievementsModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const gridSize = useGameStore((s) => s.gridSize);
  const popularity = useGameStore((s) => s.popularity);
  const furniture = useGameStore((s) => s.furniture);
  const inventory = useGameStore((s) => s.inventory);
  const staff = useGameStore((s) => s.staff);
  const recipeMastery = useGameStore((s) => s.recipeMastery);
  const ownedGachaRecipes = useGameStore((s) => s.ownedGachaRecipes);
  const hardTrackers = useGameStore((s) => s.hardTrackers);
  const stats = useGameStore((s) => s.stats);
  const claimed = useGameStore((s) => s.claimedAchievements);
  const luxuryScore = useGameStore(computeLuxuryScore);

  const [category, setCategory] = useState<AchievementCategory | 'all'>('all');

  const metricCtx = useMemo(
    () => ({
      level,
      gridSize,
      popularity,
      luxuryScore,
      furniture,
      inventory,
      staff,
      recipeMastery,
      ownedGachaRecipes,
      claimedAchievements: claimed,
      hardTrackers,
      stats,
    }),
    [
      level,
      gridSize,
      popularity,
      luxuryScore,
      furniture,
      inventory,
      staff,
      recipeMastery,
      ownedGachaRecipes,
      claimed,
      hardTrackers,
      stats,
    ]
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

      const rankA = readyA ? 0 : !claimA ? 1 : 2;
      const rankB = readyB ? 0 : !claimB ? 1 : 2;
      if (rankA !== rankB) return rankA - rankB;

      // Trong nhóm chưa đạt, ưu tiên nhẹ các thành tựu có quà Bạch Kim để dễ theo dõi cùng % tiến độ
      const pctA = Math.min(1, valA / a.target);
      const pctB = Math.min(1, valB / b.target);
      if (rankA === 1 && Math.abs(pctB - pctA) > 0.01) return pctB - pctA;
      const exA = a.exclusiveReward ? 0 : 1;
      const exB = b.exclusiveReward ? 0 : 1;
      if (exA !== exB) return exA - exB;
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
        <div className="text-[10px] font-bold text-[#047857] mt-0.5">
          Gồm 6 Quà Bạch Kim Danh Vọng + 6 Hào Quang bay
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
          data-testid={`ach-tab-${t.id}`}
          onClick={() => setCategory(t.id)}
          className={`min-h-8 px-2.5 py-1 rounded-xl text-left text-xs font-bold border cursor-pointer ${
            category === t.id
              ? t.id === 'fame'
                ? 'bg-[#047857] text-white border-[#022C22]'
                : 'bg-[#EA580C] text-white border-[#4A2E1B]'
              : t.id === 'fame'
                ? 'bg-[#ECFDF5] text-[#065F46] border-[#10B981]/60 hover:bg-[#D1FAE5]'
                : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
          }`}
        >
          {t.id === 'fame' ? `❖ ${t.label}` : t.label}
        </button>
      ))}
    </>
  );

  return (
    <LandscapeModal
      title={`Thành Tựu Nhà Hàng (${claimed.length}/${ACHIEVEMENTS.length} Hoàn Thành)`}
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
          const hasPlatinumGift = Boolean(ach.exclusiveReward);
          const subProgress = ach.isHard
            ? (getFameAchievementSubProgress(ach.metric, metricCtx) ??
              getHardAchievementSubProgress(ach.metric, metricCtx))
            : null;
          const rewardFurnMeta =
            ach.exclusiveReward?.kind === 'furniture'
              ? CATALOG_MAP.get(ach.exclusiveReward.targetId)
              : undefined;

          const cardClass = canClaim
            ? hasPlatinumGift
              ? 'bg-gradient-to-br from-[#ECFDF5] via-[#FEF9C3] to-[#D1FAE5] border-[#059669] ring-1 ring-inset ring-[#34D399]'
              : 'bg-[#FEF9C3] border-[#EA580C]'
            : isClaimed
              ? hasPlatinumGift
                ? 'bg-gradient-to-br from-[#F0FDF4] to-[#ECFDF5] border-[#059669]/80'
                : 'bg-[#F0FDF4] border-[#16A34A]/60'
              : hasPlatinumGift
                ? 'bg-gradient-to-br from-[#F8FAFC] via-[#ECFDF5]/60 to-[#F1F5F9] border-[#10B981] ring-1 ring-inset ring-white/80'
                : ach.isHard
                  ? 'bg-[#FFFBEB] border-[#D97706]/70'
                  : 'bg-white border-[#5C3A21]/35';

          return (
            <div
              key={ach.id}
              data-testid={`ach-card-${ach.id}`}
              className={`rounded-2xl p-3 border-2 flex flex-col justify-between gap-2 ${cardClass}`}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1 min-w-0">
                    {hasPlatinumGift && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[#047857] text-[#ECFDF5] text-[9px] font-black shrink-0">
                        ❖ BẠCH KIM
                      </span>
                    )}
                    {!hasPlatinumGift && ach.isHard && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[#D97706] text-white text-[9px] font-black shrink-0">
                        ★ THỬ THÁCH
                      </span>
                    )}
                    <h3 className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">
                      {ach.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#7C5134] shrink-0">
                    {Math.min(currentVal, ach.target).toLocaleString('vi-VN')}/
                    {ach.target.toLocaleString('vi-VN')}
                  </span>
                </div>
                <p className="text-[11px] text-[#5C3A21] mt-0.5 leading-snug">{ach.description}</p>

                {subProgress && (
                  <p className="text-[10px] font-extrabold text-[#047857] mt-1">{subProgress}</p>
                )}

                {ach.exclusiveReward && (
                  <div
                    title={UNSELLABLE_PLATINUM_TOOLTIP}
                    className="mt-1.5 rounded-xl bg-white/90 border border-[#10B981]/60 px-2 py-1.5 flex items-center gap-2"
                  >
                    {rewardFurnMeta && <FurnitureArtwork item={rewardFurnMeta} size={38} />}
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[10px] font-black text-[#047857] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span className="truncate">{ach.exclusiveReward.label}</span>
                      </div>
                      <p className="text-[10px] font-semibold text-[#065F46] leading-snug">
                        {ach.exclusiveReward.summary}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-2 w-full h-2 bg-[#E7E5E4] rounded-full overflow-hidden border border-[#5C3A21]/30">
                  <div
                    className={`h-full ${
                      isClaimed || canClaim
                        ? 'bg-[#16A34A]'
                        : hasPlatinumGift
                          ? 'bg-[#10B981]'
                          : 'bg-[#F59E0B]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#5C3A21]/15">
                <div className="flex items-center gap-2 text-[11px] font-extrabold flex-wrap">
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
                    data-testid={`ach-claim-${ach.id}`}
                    disabled={!canClaim}
                    onClick={() => gameActions.claimAchievement(ach.id)}
                    className={`min-h-8 px-3 rounded-xl border text-xs font-extrabold shrink-0 ${
                      canClaim
                        ? hasPlatinumGift
                          ? 'bg-[#047857] hover:bg-[#065F46] text-white border-[#022C22] cursor-pointer'
                          : 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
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
