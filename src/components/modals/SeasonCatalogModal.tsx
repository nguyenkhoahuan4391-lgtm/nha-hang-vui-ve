import { Calendar, Eye, EyeOff, Flame, Lock, Sparkles, Star, Store } from 'lucide-react';
import React, { useState } from 'react';
import { formatDurationVi } from '../../constants/balance';
import { CATALOG_MAP } from '../../constants/starterData';
import { RECIPE_MAP } from '../../data/recipes';
import { SEASON_LIST } from '../../data/seasonalEvents';
import {
  getActiveRealSeason,
  getReunificationAnniversaryLabel,
  getSeasonStatus,
} from '../../engine/seasonEngine';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { SeasonId } from '../../types/game';
import { DishArtwork } from '../DishArtwork';
import { FurnitureArtwork } from '../FurnitureArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// CATALOG 7 MÙA LỄ HỘI & CHẾ ĐỘ XEM TRƯỚC (PREVIEW-ONLY — KHÓA NẤU/MUA TRÁI MÙA)
// ============================================================================

export const SeasonCatalogModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const previewSeasonId = useGameStore((s) => s.previewSeasonId);
  const masteryMap = useGameStore((s) => s.recipeMastery);
  const coins = useGameStore((s) => s.coins);

  const now = new Date();
  const realActiveSeason = getActiveRealSeason(now);
  const [selectedSeasonId, setSelectedSeasonId] = useState<SeasonId>(
    realActiveSeason ?? 'christmas'
  );

  if (activeModal !== 'season_catalog') return null;

  const selectedSeason =
    SEASON_LIST.find((s) => s.id === selectedSeasonId) ?? SEASON_LIST[0];
  const isReallyActive = realActiveSeason === selectedSeason.id;
  const isPreviewingThis = previewSeasonId === selectedSeason.id;
  const status = getSeasonStatus(selectedSeason.id, now);
  const statusMeta =
    status === 'active'
      ? { label: 'Đang diễn ra', cls: 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]' }
      : status === 'upcoming'
        ? { label: 'Sắp tới', cls: 'bg-[#FEF3C7] text-[#B45309] border-[#D97706]' }
        : { label: 'Chờ mùa năm sau', cls: 'bg-[#F5F5F4] text-[#57534E] border-[#A8A29E]' };

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        7 Mùa Lễ Hội Tự Động
      </div>
      {SEASON_LIST.map((season) => {
        const st = getSeasonStatus(season.id, now);
        const isSel = season.id === selectedSeason.id;
        return (
          <button
            key={season.id}
            type="button"
            onClick={() => setSelectedSeasonId(season.id)}
            className={`min-h-9 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border flex items-center justify-between gap-1 cursor-pointer ${
              isSel
                ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                : 'bg-white/85 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
            }`}
          >
            <span className="truncate">
              {season.emoji} {season.shortName}
            </span>
            {st === 'active' && (
              <span className="w-2 h-2 rounded-full bg-[#22C55E] border border-white shrink-0" />
            )}
          </button>
        );
      })}
    </>
  );

  return (
    <LandscapeModal
      title="Catalog 7 Mùa Lễ Hội & Xem Trước"
      icon={<Calendar className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      <div className="space-y-3">
        {/* Banner tóm tắt mùa + nút Xem trước */}
        <div
          className={`rounded-2xl p-3 border-2 border-[#4A2E1B] bg-gradient-to-r ${selectedSeason.bannerBg} text-white shadow-sm space-y-2`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-black">
                  {selectedSeason.emoji} {selectedSeason.name}
                </h3>
                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${statusMeta.cls}`}>
                  {statusMeta.label}
                </span>
              </div>
              <div className="text-[11px] font-bold text-[#FEF3C7] mt-0.5">
                Thời gian: {selectedSeason.dateRangeLabel}
                {selectedSeason.id === 'reunification' && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-[#FACC15] text-[#4A2E1B] font-black">
                    {getReunificationAnniversaryLabel(now)}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              data-testid={`preview-season-${selectedSeason.id}`}
              onClick={() =>
                gameActions.setPreviewSeason(isPreviewingThis ? null : selectedSeason.id)
              }
              className={`min-h-9 px-3 rounded-xl border-2 border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                isPreviewingThis
                  ? 'bg-[#FFE4E6] text-[#9F1239]'
                  : 'bg-[#FFF8EC] hover:bg-[#FEF3C7] text-[#4A2E1B]'
              }`}
            >
              {isPreviewingThis ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Thoát xem trước
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> Xem trước mùa này
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-white/95 font-medium">{selectedSeason.description}</p>
          <div className="text-[10px] font-bold text-[#FEF08A]">
            Lưu ý: Chế độ Xem trước chỉ mô phỏng không khí (phố, tường, nhạc, trang phục) — không mở nấu món hay mua đồ trái mùa.
          </div>
        </div>

        {/* 3 Món Signature theo mùa */}
        <div>
          <h4 className="text-xs font-black uppercase tracking-wide text-[#5C3A21] mb-1.5">
            3 Món Signature Độc Quyền (Mở nấu trong mùa, giữ nguyên cấp sao)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {selectedSeason.signatureRecipeIds.map((recId) => {
              const rec = RECIPE_MAP.get(recId);
              if (!rec) return null;
              const m = masteryMap[rec.id];
              return (
                <div
                  key={rec.id}
                  className="rounded-2xl p-2 border-2 border-[#5C3A21]/30 bg-white flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-center gap-2">
                    <div className="bg-[#FFF8EC] rounded-xl p-1 border border-[#5C3A21]/20 shrink-0">
                      <DishArtwork recipe={rec} size={46} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#4A2E1B] truncate">{rec.name}</div>
                      <div className="text-[10px] font-bold text-[#7C5134]">
                        {formatDurationVi(rec.cookTimeSec)} • +{rec.basePricePerPlate} Xu/đĩa
                      </div>
                      <div className="text-[10px] font-bold text-[#15803D] flex items-center gap-1">
                        <span>+{rec.expReward} EXP</span>
                        {m && m.cooksCompleted > 0 && (
                          <span className="text-[#D97706] flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-[#FACC15]" /> {m.starLevel}★
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!isReallyActive}
                    onClick={() => gameActions.startCookingOnStove(rec.id, null)}
                    className={`min-h-8 px-2 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1 ${
                      isReallyActive
                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                        : 'bg-[#F5F5F4] text-[#78716C] border-[#D6D3D1] cursor-not-allowed'
                    }`}
                  >
                    {isReallyActive ? (
                      <>
                        <Flame className="w-3 h-3" /> Nấu ({rec.ingredientCost} Xu)
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Mở khi đúng mùa
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2 Đồ trang trí theo mùa */}
        <div>
          <h4 className="text-xs font-black uppercase tracking-wide text-[#5C3A21] mb-1.5">
            Đồ Trang Trí Mùa Lễ Hội (Mua xong giữ vĩnh viễn trong Kho/Sàn)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {selectedSeason.decorItemIds.map((itemId) => {
              const item = CATALOG_MAP.get(itemId);
              if (!item) return null;
              const canBuy = isReallyActive && coins >= item.priceCoins && coins >= 0;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl p-2 border-2 border-[#5C3A21]/30 bg-white flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FurnitureArtwork item={item} size={46} />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#4A2E1B] truncate">{item.name}</div>
                      <div className="text-[10px] font-bold text-[#7E22CE] flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> +{item.luxury} Sang trọng •{' '}
                        <span className="text-[#B45309]">{item.priceCoins} Xu</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => gameActions.startPlaceFromCatalog(item.id)}
                    className={`min-h-8 px-2.5 rounded-xl border text-[11px] font-extrabold flex items-center gap-1 shrink-0 ${
                      canBuy
                        ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white border-[#4A2E1B] cursor-pointer'
                        : 'bg-[#F5F5F4] text-[#78716C] border-[#D6D3D1] cursor-not-allowed'
                    }`}
                  >
                    {isReallyActive ? (
                      <>
                        <Store className="w-3 h-3" /> Mua đặt
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Chờ mùa
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </LandscapeModal>
  );
};
