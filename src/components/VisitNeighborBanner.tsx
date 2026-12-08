import { Bug, Heart, Home, Sparkles, Trash2, Utensils } from 'lucide-react';
import React from 'react';
import {
  DAILY_HELP_LIMIT_PER_KIND,
  DAILY_PRANK_LIMIT,
  DAILY_TASTE_LIMIT,
  NEIGHBOR_MAP,
} from '../data/neighbors';
import { gameActions, useGameStore } from '../store/useGameStore';

// ============================================================================
// THANH TƯƠNG TÁC KHI ĐANG THĂM QUÁN HÀNG XÓM AI: QUÉT RÁC, ĐẬP GIÁN, ĂN CHỰC, TRÊU
// ============================================================================

export const VisitNeighborBanner: React.FC = () => {
  const visitingId = useGameStore((s) => s.visitingNeighborId);
  const neighborStates = useGameStore((s) => s.neighborStates);
  const activeModal = useGameStore((s) => s.activeModal);

  if (!visitingId || activeModal !== 'none') return null;
  const nb = NEIGHBOR_MAP.get(visitingId);
  if (!nb) return null;

  const st = neighborStates[nb.id];
  const trashOnFloor = (st?.activeHazards ?? nb.defaultHazards).filter((h) => h.kind === 'trash').length;
  const roachOnFloor = (st?.activeHazards ?? nb.defaultHazards).filter((h) => h.kind === 'roach').length;
  const sweepLeft = Math.max(0, DAILY_HELP_LIMIT_PER_KIND - (st?.sweptCount ?? 0));
  const stompLeft = Math.max(0, DAILY_HELP_LIMIT_PER_KIND - (st?.stompedCount ?? 0));
  const tasteLeft = Math.max(0, DAILY_TASTE_LIMIT - (st?.tastedCount ?? 0));
  const prankLeft = Math.max(0, DAILY_PRANK_LIMIT - (st?.prankedCount ?? 0));

  return (
    <div className="fixed top-12 left-1/2 -translate-x-1/2 z-20 bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl px-3 py-1.5 shadow-[0_4px_0_#4A2E1B] flex flex-wrap items-center justify-center gap-2 max-w-[96vw]">
      <div className="flex items-center gap-1.5 pr-1 border-r border-[#5C3A21]/25">
        <span className="text-xs font-extrabold text-[#4A2E1B]">
          Đang thăm: <span className="text-[#EA580C]">{nb.name}</span> (Lv.{nb.level})
        </span>
        <span className="text-xs font-bold text-[#E11D48] flex items-center gap-0.5">
          <Heart className="w-3.5 h-3.5 fill-current" /> {st?.friendlyPoints ?? 15}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={sweepLeft === 0 || trashOnFloor === 0}
          onClick={() => gameActions.interactNeighborHazard('trash')}
          className={`min-h-9 px-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
            sweepLeft > 0 && trashOnFloor > 0
              ? 'bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] border-[#16A34A] cursor-pointer'
              : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Quét rác ({sweepLeft})
        </button>

        <button
          type="button"
          disabled={stompLeft === 0 || roachOnFloor === 0}
          onClick={() => gameActions.interactNeighborHazard('roach')}
          className={`min-h-9 px-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
            stompLeft > 0 && roachOnFloor > 0
              ? 'bg-[#FEF9C3] hover:bg-[#FEF08A] text-[#854D0E] border-[#CA8A04] cursor-pointer'
              : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
          }`}
        >
          <Bug className="w-3.5 h-3.5" /> Đập gián ({stompLeft})
        </button>

        <button
          type="button"
          disabled={tasteLeft === 0}
          onClick={() => gameActions.tasteNeighborDish()}
          className={`min-h-9 px-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 ${
            tasteLeft > 0
              ? 'bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#9A3412] border-[#EA580C] cursor-pointer'
              : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
          }`}
        >
          <Utensils className="w-3.5 h-3.5" /> Ăn chực ({tasteLeft})
        </button>

        <button
          type="button"
          disabled={prankLeft === 0}
          onClick={() => gameActions.prankNeighbor('trash')}
          className={`min-h-9 px-2 rounded-xl border text-xs font-bold flex items-center gap-1 ${
            prankLeft > 0
              ? 'bg-[#FAF5FF] hover:bg-[#F3E8FF] text-[#7E22CE] border-[#9333EA] cursor-pointer'
              : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" /> Rải rác
        </button>

        <button
          type="button"
          disabled={prankLeft === 0}
          onClick={() => gameActions.prankNeighbor('roach')}
          className={`min-h-9 px-2 rounded-xl border text-xs font-bold flex items-center gap-1 ${
            prankLeft > 0
              ? 'bg-[#FAF5FF] hover:bg-[#F3E8FF] text-[#7E22CE] border-[#9333EA] cursor-pointer'
              : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
          }`}
        >
          <Bug className="w-3.5 h-3.5" /> Thả gián ({prankLeft})
        </button>

        <button
          type="button"
          onClick={() => gameActions.visitNeighbor(null)}
          className="min-h-9 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" /> Về Quán Mình
        </button>
      </div>
    </div>
  );
};
