import { ChevronDown, Heart, Home, Users } from 'lucide-react';
import React, { useState } from 'react';
import { AI_NEIGHBORS } from '../data/neighbors';
import { gameActions, useGameStore } from '../store/useGameStore';

// ============================================================================
// THANH HÀNG XÓM AI ZING ME (MẶC ĐỊNH THU GỌN TRÊN MOBILE LANDSCAPE 844x390)
// ============================================================================

export const NeighborBar: React.FC = () => {
  const visitingId = useGameStore((s) => s.visitingNeighborId);
  const neighborStates = useGameStore((s) => s.neighborStates);
  const buildMode = useGameStore((s) => s.buildMode);

  // Mặc định thu gọn trên màn hình thấp/nhỏ (Mobile Landscape 844x390) để không che sàn quán
  const [expanded, setExpanded] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 && window.innerHeight >= 560 : false
  );

  if (buildMode) return null;

  return (
    <aside
      aria-label="Thanh hàng xóm AI Zing Me"
      style={{
        bottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        left: 'max(0.5rem, env(safe-area-inset-left))',
      }}
      className="fixed z-20 pointer-events-none max-w-[calc(100vw-80px)]"
    >
      {!expanded ? (
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="min-h-11 px-3 rounded-2xl bg-[#FFF8EC]/96 hover:bg-[#FEF3C7] border-2 border-[#4A2E1B] shadow-[0_4px_0_#4A2E1B] flex items-center gap-1.5 text-xs font-extrabold text-[#4A2E1B] cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#EA580C]" />
            <span>Bạn bè ({AI_NEIGHBORS.length})</span>
          </button>

          {visitingId && (
            <button
              type="button"
              onClick={() => gameActions.visitNeighbor(null)}
              className="min-h-11 px-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] shadow-[0_4px_0_#4A2E1B] flex items-center gap-1 text-xs font-extrabold cursor-pointer"
            >
              <Home className="w-4 h-4" /> Về quán
            </button>
          )}
        </div>
      ) : (
        <div className="pointer-events-auto bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-2 shadow-[0_4px_0_#4A2E1B] w-[min(560px,calc(100vw-80px))]">
          <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
            <span className="text-xs font-extrabold text-[#4A2E1B] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#EA580C]" />
              Hàng Xóm Zing Me (10 nhà hàng bạn bè)
            </span>
            <div className="flex items-center gap-1.5">
              {visitingId && (
                <button
                  type="button"
                  onClick={() => gameActions.visitNeighbor(null)}
                  className="min-h-7 px-2.5 rounded-lg bg-[#16A34A] text-white text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Home className="w-3 h-3" /> Về quán mình
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Thu gọn thanh bạn bè"
                className="min-w-7 min-h-7 rounded-lg bg-[#FDECC8] hover:bg-[#FCD34D]/60 border border-[#5C3A21]/40 flex items-center justify-center text-[#4A2E1B] cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-stretch gap-2 overflow-x-auto pb-0.5">
            {AI_NEIGHBORS.map((nb) => {
              const isVisiting = visitingId === nb.id;
              const friendly = neighborStates[nb.id]?.friendlyPoints ?? 15;

              return (
                <button
                  key={nb.id}
                  type="button"
                  onClick={() => gameActions.visitNeighbor(isVisiting ? null : nb.id)}
                  className={`min-w-[116px] max-w-[126px] rounded-xl p-1.5 border-2 text-left shrink-0 transition-transform active:scale-95 cursor-pointer ${
                    isVisiting
                      ? 'bg-[#FEF3C7] border-[#EA580C]'
                      : 'bg-white hover:bg-[#FFFBEB] border-[#5C3A21]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="px-1.5 py-0.2 rounded-md text-[10px] font-extrabold text-white border border-[#4A2E1B]"
                      style={{ backgroundColor: nb.ownerAppearance.outfitColor }}
                    >
                      Lv.{nb.level}
                    </span>
                    <span className="text-[10px] font-bold text-[#E11D48] flex items-center gap-0.5">
                      <Heart className="w-2.5 h-2.5 fill-current" />
                      {friendly}
                    </span>
                  </div>
                  <div className="text-[11px] font-extrabold text-[#4A2E1B] truncate mt-1">
                    {nb.ownerName}
                  </div>
                  <div className="text-[10px] text-[#7C5134] truncate">{nb.name}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
