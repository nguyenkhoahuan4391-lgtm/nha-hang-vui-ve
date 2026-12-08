import { Bell, Bug, Gift, ScrollText, Sparkles, UserPlus } from 'lucide-react';
import React, { useState } from 'react';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { JournalEventType } from '../../types/game';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// NHẬT KÝ NHÀ HÀNG (2 CỘT NGANG): LỊCH SỬ BẠN BÈ GHÉ TẶNG QUÀ, DỌN GIÚP & TRÊU CHỌC
// ============================================================================

type JournalFilter = 'all' | 'gift_help' | 'prank' | 'player';

export const JournalModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const journal = useGameStore((s) => s.journal);
  const [filter, setFilter] = useState<JournalFilter>('all');

  if (activeModal !== 'journal') return null;

  const filtered = journal.filter((entry) => {
    if (filter === 'gift_help') return entry.type === 'gift' || entry.type === 'help';
    if (filter === 'prank') return entry.type === 'prank';
    if (filter === 'player') return entry.type === 'player_action' || entry.type === 'vip';
    return true;
  });

  const sidebar = (
    <div className="flex flex-col justify-between h-full gap-2">
      <div className="space-y-1.5">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
          Lọc nhật ký
        </div>
        {(
          [
            ['all', `Tất cả (${journal.length})`],
            ['gift_help', 'Quà & Dọn giúp'],
            ['prank', 'Trò đùa rải rác/gián'],
            ['player', 'Hoạt động & Tiệc VIP'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`w-full min-h-8 px-2.5 py-1 rounded-xl text-left text-xs font-bold border cursor-pointer ${
              filter === id
                ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30 hover:bg-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => gameActions.simulateNeighborVisitToPlayer()}
        className="w-full min-h-10 px-2.5 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border-2 border-[#EA580C] text-xs font-extrabold text-[#9A3412] flex items-center justify-center gap-1 cursor-pointer"
      >
        <UserPlus className="w-3.5 h-3.5" /> Mời hàng xóm ghé quán
      </button>
    </div>
  );

  return (
    <LandscapeModal
      title="Nhật Ký Nhà Hàng & Tin Tức Hàng Xóm"
      icon={<ScrollText className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      {filtered.length === 0 ? (
        <div className="py-12 text-center text-xs font-bold text-[#7C5134]">
          Chưa có bản ghi nào trong mục này.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl p-3 border-2 border-[#5C3A21]/30 bg-white flex items-start gap-2.5"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FDECC8] border border-[#5C3A21]/40 flex items-center justify-center shrink-0">
                {renderEventIcon(item.type)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-xs text-[#EA580C]">{item.actorName}</span>
                  <span className="text-[10px] font-semibold text-[#7C5134]">
                    {formatTimestampVi(item.timestamp)}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#4A2E1B] mt-0.5 leading-relaxed">
                  {item.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </LandscapeModal>
  );
};

function renderEventIcon(type: JournalEventType): React.ReactNode {
  switch (type) {
    case 'gift':
      return <Gift className="w-4 h-4 text-[#E11D48]" />;
    case 'help':
      return <Sparkles className="w-4 h-4 text-[#16A34A]" />;
    case 'prank':
      return <Bug className="w-4 h-4 text-[#9333EA]" />;
    default:
      return <Bell className="w-4 h-4 text-[#D97706]" />;
  }
}

function formatTimestampVi(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const sec = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${sec}`;
}
