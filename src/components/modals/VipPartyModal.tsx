import { CheckCircle2, Coins, Crown, Gift, RefreshCw, Star } from 'lucide-react';
import React from 'react';
import { getTodayDayKey } from '../../data/neighbors';
import { RECIPE_MAP } from '../../data/recipes';
import { CONSUMABLE_ITEMS } from '../../data/shopItems';
import { gameActions, useGameStore } from '../../store/useGameStore';
import { DishArtwork } from '../DishArtwork';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// ĐƠN ĐẶT TIỆC VIP HẰNG NGÀY (2 CỘT NGANG): GIAO COMBO MÓN ĐÃ MỞ KHÓA NHẬN RƯƠNG LỚN
// ============================================================================

export const VipPartyModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const vipOrders = useGameStore((s) => s.vipOrders);
  const vipDayKey = useGameStore((s) => s.vipDayKey);
  const vipRefreshCount = useGameStore((s) => s.vipRefreshCount);
  const furniture = useGameStore((s) => s.furniture);
  const stats = useGameStore((s) => s.stats);

  if (activeModal !== 'vip') return null;

  // Đếm tổng số đĩa từng món đang bày sẵn trên các Quầy thức ăn
  const counterStock = new Map<string, number>();
  for (const item of furniture) {
    const cs = item.counterState;
    if (cs?.recipeId && cs.servingsRemaining > 0) {
      counterStock.set(cs.recipeId, (counterStock.get(cs.recipeId) ?? 0) + cs.servingsRemaining);
    }
  }

  const today = getTodayDayKey();
  const refreshLeft = vipDayKey === today ? Math.max(0, 1 - vipRefreshCount) : 1;

  const sidebar = (
    <div className="flex flex-col justify-between h-full gap-2 text-xs">
      <div className="space-y-2">
        <div className="rounded-xl bg-white p-2.5 border border-[#5C3A21]/30 space-y-1">
          <div className="font-extrabold text-[#4A2E1B]">Sảnh Đặt Tiệc VIP</div>
          <p className="text-[11px] text-[#5C3A21] leading-relaxed">
            Nấu món và bưng ra Quầy thức ăn, sau đó bấm <strong>Giao món từ Quầy</strong> để nhận rương thưởng!
          </p>
          <div className="pt-1 text-[11px] font-extrabold text-[#15803D]">
            Đã hoàn thành: {stats.vipCompleted} tiệc
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={refreshLeft === 0}
        onClick={() => gameActions.refreshVipOrdersFree()}
        className={`w-full min-h-10 px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 ${
          refreshLeft > 0
            ? 'bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#9A3412] border-[#EA580C] cursor-pointer'
            : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
        }`}
      >
        <RefreshCw className="w-3.5 h-3.5" />
        Đổi đơn miễn phí ({refreshLeft}/1)
      </button>
    </div>
  );

  return (
    <LandscapeModal
      title="Đơn Đặt Tiệc VIP Hằng Ngày (3 Thực Khách Thượng Lưu)"
      icon={<Crown className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      <div className="space-y-3">
        {vipOrders.map((order) => {
          const consumableName =
            CONSUMABLE_ITEMS.find((c) => c.id === order.rewardConsumable)?.name ?? 'Quà VIP';
          const canDeliverAny =
            !order.completed &&
            order.requirements.some(
              (r) =>
                r.platesDelivered < r.platesRequired && (counterStock.get(r.recipeId) ?? 0) > 0
            );

          return (
            <div
              key={order.id}
              className={`rounded-2xl p-3 border-2 flex flex-col gap-2.5 ${
                order.completed
                  ? 'bg-[#F0FDF4] border-[#16A34A]'
                  : order.tier === 'royal'
                    ? 'bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border-[#D97706]'
                    : 'bg-white border-[#5C3A21]/35'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold text-[#EA580C]">{order.clientName}</span>
                  <h3 className="font-extrabold text-sm text-[#4A2E1B]">{order.title}</h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFFBEB] border border-[#D97706]/40 text-[#B45309] flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" /> +{order.rewardCoins.toLocaleString('vi-VN')}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FAF5FF] border border-[#9333EA]/30 text-[#7E22CE]">
                    +{order.rewardExp} EXP
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FEFCE8] border border-[#EAB308]/50 text-[#A16207] flex items-center gap-0.5">
                    <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#EAB308]" /> +{order.rewardStars}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFF1F2] border border-[#E11D48]/30 text-[#BE123C] flex items-center gap-1">
                    <Gift className="w-3.5 h-3.5" /> +1 {consumableName}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {order.requirements.map((req) => {
                  const rec = RECIPE_MAP.get(req.recipeId);
                  const onCounter = counterStock.get(req.recipeId) ?? 0;
                  const done = req.platesDelivered >= req.platesRequired;

                  return (
                    <div
                      key={req.recipeId}
                      className={`rounded-xl p-2 border flex items-center gap-2 ${
                        done ? 'bg-[#DCFCE7]/70 border-[#16A34A]' : 'bg-[#FFF8EC] border-[#5C3A21]/25'
                      }`}
                    >
                      {rec && <DishArtwork recipe={rec} size={42} />}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-extrabold text-[#4A2E1B] truncate">
                          {rec?.name ?? req.recipeId}
                        </div>
                        <div className="text-[11px] font-bold text-[#15803D]">
                          Đã giao: {req.platesDelivered}/{req.platesRequired} đĩa
                        </div>
                        {!done && (
                          <div className="text-[10px] font-semibold text-[#B45309]">
                            Trên quầy đang có: {onCounter} đĩa
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                {order.completed ? (
                  <span className="text-xs font-extrabold text-[#15803D] flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Đã giao tiệc & nhận rương thưởng!
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => gameActions.deliverToVipOrder(order.id)}
                    className={`min-h-9 px-4 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${
                      canDeliverAny
                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B]'
                        : 'bg-[#FDECC8] hover:bg-[#FCD34D]/60 text-[#4A2E1B] border-[#5C3A21]/60'
                    }`}
                  >
                    {canDeliverAny ? 'Giao món từ Quầy ngay!' : 'Kiểm tra / Giao món từ Quầy'}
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
