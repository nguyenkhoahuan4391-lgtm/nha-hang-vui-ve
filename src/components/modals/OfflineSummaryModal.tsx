import { Clock, Coins, Flame, Sparkles, Utensils } from 'lucide-react';
import React from 'react';
import { formatDurationVi } from '../../constants/balance';
import { gameActions, useGameStore } from '../../store/useGameStore';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// BẢNG TỔNG KẾT KHI BẠN VẮNG MẶT (2 CỘT NGANG CHUẨN MOBILE LANDSCAPE 844x390)
// ============================================================================

export const OfflineSummaryModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const report = useGameStore((s) => s.offlineReport);

  if (activeModal !== 'offline_summary' || !report) return null;

  const sidebar = (
    <div className="flex flex-col justify-between h-full gap-2 text-xs">
      <div className="rounded-xl bg-white p-3 border border-[#5C3A21]/30 space-y-1.5">
        <div className="text-[11px] font-bold text-[#7C5134]">Thời gian vắng mặt</div>
        <div className="text-base font-extrabold text-[#EA580C]">
          {formatDurationVi(report.awaySeconds)}
        </div>
        <p className="text-[11px] text-[#5C3A21] leading-relaxed">
          Đầu bếp và nhân viên vẫn chăm chỉ giữ lửa, đón khách trong lúc bạn nghỉ ngơi!
        </p>
      </div>

      <button
        type="button"
        onClick={() => gameActions.setActiveModal('none')}
        className="w-full min-h-10 px-3 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
      >
        Nhận doanh thu & Vào quán
      </button>
    </div>
  );

  return (
    <LandscapeModal
      title={`Tổng Kết Khi Bạn Vắng Mặt (${formatDurationVi(report.awaySeconds)})`}
      icon={<Clock className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30">
          <div className="text-xs text-[#7C5134] font-bold flex items-center gap-1.5">
            <Utensils className="w-4 h-4 text-[#16A34A]" /> Số đĩa đã phục vụ
          </div>
          <div className="text-lg font-extrabold text-[#4A2E1B] mt-1">
            {report.platesSold} đĩa
          </div>
        </div>

        <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30">
          <div className="text-xs text-[#7C5134] font-bold flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-[#D97706]" /> Doanh thu Xu mang về
          </div>
          <div className="text-lg font-extrabold text-[#B45309] mt-1">
            +{report.coinsEarned.toLocaleString('vi-VN')} Xu
          </div>
        </div>

        <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30">
          <div className="text-xs text-[#7C5134] font-bold flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#EA580C]" /> Tiến độ bếp nấu
          </div>
          <div className="text-base font-extrabold text-[#15803D] mt-1">
            {report.dishesFinished} mẻ chín
            {report.dishesSpoiled > 0 ? (
              <span className="text-[#DC2626]"> ({report.dishesSpoiled} mẻ cháy)</span>
            ) : null}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-3.5 border-2 border-[#5C3A21]/30">
          <div className="text-xs text-[#7C5134] font-bold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#7E22CE]" /> Kinh nghiệm tích lũy
          </div>
          <div className="text-lg font-extrabold text-[#7E22CE] mt-1">
            +{report.expEarned} EXP
          </div>
        </div>
      </div>
    </LandscapeModal>
  );
};
