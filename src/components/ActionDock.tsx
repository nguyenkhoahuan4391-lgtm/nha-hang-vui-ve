import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Crown,
  Hammer,
  Maximize2,
  Package,
  ScrollText,
  Store,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { ACHIEVEMENTS, getAchievementMetricValue } from '../data/achievements';
import { computeLuxuryScore, gameActions, useGameStore } from '../store/useGameStore';

// ============================================================================
// THANH DOCK ĐẦY ĐỦ 9 CHỨC NĂNG ZING ME HD (CÓ CHẤM ĐỎ THÔNG BÁO & NÚT THU GỌN)
// ============================================================================

export const ActionDock: React.FC = () => {
  const buildMode = useGameStore((s) => s.buildMode);
  const activeModal = useGameStore((s) => s.activeModal);
  const visitingNeighborId = useGameStore((s) => s.visitingNeighborId);
  const journal = useGameStore((s) => s.journal);
  const vipOrders = useGameStore((s) => s.vipOrders);
  const furniture = useGameStore((s) => s.furniture);
  const claimed = useGameStore((s) => s.claimedAchievements);
  const level = useGameStore((s) => s.level);
  const gridSize = useGameStore((s) => s.gridSize);
  const popularity = useGameStore((s) => s.popularity);
  const staff = useGameStore((s) => s.staff);
  const recipeMastery = useGameStore((s) => s.recipeMastery);
  const stats = useGameStore((s) => s.stats);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const luxuryScore = useGameStore(computeLuxuryScore);

  const [collapsed, setCollapsed] = useState(false);
  const showDock = !collapsed || tutorialStep !== 'done';

  const unreadJournal = journal.some((j) => j.unread);

  // Kiểm tra có Đơn Tiệc VIP nào đang có sẵn đĩa trên Quầy để giao ngay không
  const stockedIds = new Set(
    furniture
      .filter((f) => f.counterState?.recipeId && f.counterState.servingsRemaining > 0)
      .map((f) => f.counterState!.recipeId!)
  );
  const vipReady = vipOrders.some(
    (o) =>
      !o.completed &&
      o.requirements.some((r) => r.platesDelivered < r.platesRequired && stockedIds.has(r.recipeId))
  );

  const metricCtx = { level, gridSize, popularity, luxuryScore, staff, recipeMastery, stats };
  const achReady = ACHIEVEMENTS.some(
    (a) => !claimed.includes(a.id) && getAchievementMetricValue(a.metric, metricCtx) >= a.target
  );

  return (
    <nav
      aria-label="Thanh chức năng nhà hàng"
      className="fixed safe-bottom-right z-20 flex items-center gap-2 pointer-events-none"
    >
      {showDock && (
        <div className="pointer-events-auto bg-[#FFF8EC]/96 border-2 border-[#4A2E1B] rounded-2xl p-1.5 shadow-[0_4px_0_#4A2E1B] flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-[calc(100vw-195px)]">
          <DockButton
            icon={<BookOpen className="w-4 h-4" />}
            label="Thực đơn"
            dataTutorial="dock-cookbook"
            active={activeModal === 'cookbook'}
            onClick={() => {
              if (visitingNeighborId) gameActions.visitNeighbor(null);
              gameActions.openCookbookForStove(null);
            }}
          />
          <DockButton
            icon={<Store className="w-4 h-4" />}
            label="Cửa hàng"
            dataTutorial="dock-shop"
            active={activeModal === 'shop'}
            onClick={() => gameActions.setActiveModal('shop')}
          />
          <DockButton
            icon={<Package className="w-4 h-4" />}
            label="Kho đồ"
            active={activeModal === 'inventory'}
            onClick={() => gameActions.setActiveModal('inventory')}
          />
          <DockButton
            icon={<Users className="w-4 h-4" />}
            label="Nhân viên"
            active={activeModal === 'staff'}
            onClick={() => gameActions.setActiveModal('staff')}
          />
          {!visitingNeighborId && (
            <DockButton
              icon={<Hammer className="w-4 h-4" />}
              label="Xếp quán"
              active={buildMode}
              onClick={() => gameActions.toggleBuildMode()}
            />
          )}
          <DockButton
            icon={<Crown className="w-4 h-4" />}
            label="Tiệc VIP"
            active={activeModal === 'vip'}
            notify={vipReady}
            onClick={() => gameActions.setActiveModal('vip')}
          />
          <DockButton
            icon={<Award className="w-4 h-4" />}
            label="Thành tựu"
            active={activeModal === 'achievements'}
            notify={achReady}
            onClick={() => gameActions.setActiveModal('achievements')}
          />
          <DockButton
            icon={<ScrollText className="w-4 h-4" />}
            label="Nhật ký"
            active={activeModal === 'journal'}
            notify={unreadJournal}
            onClick={() => gameActions.setActiveModal('journal')}
          />
          <DockButton
            icon={<Maximize2 className="w-4 h-4" />}
            label="Mở rộng"
            active={activeModal === 'expansion'}
            onClick={() => gameActions.setActiveModal('expansion')}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? 'Mở thanh chức năng' : 'Thu gọn thanh chức năng'}
        title={collapsed ? 'Mở menu chức năng' : 'Thu gọn menu'}
        className="pointer-events-auto relative min-w-11 min-h-11 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] text-white border-2 border-[#4A2E1B] shadow-[0_4px_0_#4A2E1B] flex items-center justify-center cursor-pointer shrink-0"
      >
        {collapsed ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        {collapsed && (unreadJournal || vipReady || achReady) && (
          <span className="w-3 h-3 rounded-full bg-[#E11D48] border-2 border-white absolute -top-1 -right-1" />
        )}
      </button>
    </nav>
  );
};

interface DockButtonProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  notify?: boolean;
  dataTutorial?: string;
  onClick: () => void;
}

const DockButton: React.FC<DockButtonProps> = ({ icon, label, active, notify, dataTutorial, onClick }) => (
  <button
    type="button"
    data-tutorial={dataTutorial}
    onClick={onClick}
    className={`relative min-h-10 px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-95 cursor-pointer shrink-0 ${
      active
        ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
        : 'bg-[#FDECC8] hover:bg-[#FCD34D]/60 text-[#4A2E1B] border-[#5C3A21]/60'
    }`}
  >
    {icon}
    <span>{label}</span>
    {notify && (
      <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] border border-white absolute -top-1 -right-1" />
    )}
  </button>
);
