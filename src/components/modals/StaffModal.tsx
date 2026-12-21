import { Clock, Users } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { getMaxStaffForGridSize, SALARY_CYCLE_SEC } from '../../constants/balance';
import { computeTotalPayrollPerCycle } from '../../store/financeAndPayroll';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { StaffMember } from '../../types/game';
import { LandscapeModal } from './LandscapeModal';
import { OwnerProfilePane } from './OwnerProfilePane';
import { ActiveStaffGrid, ReserveAndHireGrid } from './StaffListCards';
import {
  StaffDismissDialog,
  type StaffRoleFilter,
  StaffTargetedSwapDialog,
  type TargetedSwapRequest,
} from './StaffSwapAndDismissDialogs';

// ============================================================================
// QUẢN LÝ NHÂN VIÊN V2.2.6: TRẦN 20 NV, LỌC 4 VAI TRÒ, SA THẢI & HOÁN ĐỔI ĐÍCH DANH
// ============================================================================

function formatCountdownMMSS(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const StaffModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const gridSize = useGameStore((s) => s.gridSize);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const staff = useGameStore((s) => s.staff);
  const furniture = useGameStore((s) => s.furniture);
  const consumables = useGameStore((s) => s.consumables);
  const payrollElapsedSec = useGameStore((s) => s.payrollElapsedSec);
  const unpaidSalaryDebt = useGameStore((s) => s.unpaidSalaryDebt);
  const celestialCycleSec = useGameStore((s) => s.celestialCycleSec ?? 0);
  const unlockedAuraPresets = useGameStore((s) => s.unlockedAuraPresets);
  const staffAuraPresets = useGameStore((s) => s.staffAuraPresets);

  const [tab, setTab] = useState<'active' | 'reserve' | 'hire' | 'owner'>('active');
  const [roleFilter, setRoleFilter] = useState<StaffRoleFilter>('all');
  const [dismissTarget, setDismissTarget] = useState<StaffMember | null>(null);
  const [swapRequest, setSwapRequest] = useState<TargetedSwapRequest | null>(null);

  const maxStaff = getMaxStaffForGridSize(gridSize);
  const activeList = useMemo(() => staff.filter((s) => s.hired && !s.isReserve), [staff]);
  const reserveList = useMemo(() => staff.filter((s) => s.hired && s.isReserve), [staff]);
  const shopCandidates = useMemo(
    () => staff.filter((s) => !s.gachaRarity && !s.isAchievementExclusive),
    [staff]
  );

  const currentPool = tab === 'active' ? activeList : tab === 'reserve' ? reserveList : shopCandidates;
  const filteredPool = useMemo(
    () => currentPool.filter((m) => roleFilter === 'all' || m.role === roleFilter),
    [currentPool, roleFilter]
  );

  if (activeModal !== 'staff') return null;

  const payroll = computeTotalPayrollPerCycle(staff, furniture, celestialCycleSec);
  const nextPayrollSec = Math.max(0, SALARY_CYCLE_SEC - payrollElapsedSec);
  const roleCounts = {
    all: currentPool.length,
    chef: currentPool.filter((m) => m.role === 'chef').length,
    waiter: currentPool.filter((m) => m.role === 'waiter').length,
    janitor: currentPool.filter((m) => m.role === 'janitor').length,
  };

  const openSwapFromActive = (outgoing: StaffMember) => {
    const incoming = reserveList[0] ?? shopCandidates.find((c) => !c.hired && level >= c.unlockLevel);
    if (!incoming) {
      gameActions.showToast('Chưa có nhân viên Dự bị hoặc ứng viên đủ cấp để hoán đổi!');
      return;
    }
    setDismissTarget(null);
    setSwapRequest({ incoming, isNewHire: !incoming.hired, presetOutgoingId: outgoing.id });
  };

  const handleHireCandidate = (candidate: StaffMember) => {
    if (activeList.length >= maxStaff) {
      setDismissTarget(null);
      setSwapRequest({ incoming: candidate, isNewHire: true });
      return;
    }
    gameActions.hireStaffMember(candidate.id);
  };

  const handleDeployReserve = (member: StaffMember) => {
    if (activeList.length < maxStaff) {
      gameActions.swapReserveStaff(member.id);
    } else {
      setDismissTarget(null);
      setSwapRequest({ incoming: member, isNewHire: false });
    }
  };

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        Nhân sự quán ({activeList.length}/{maxStaff})
      </div>
      {(
        [
          ['active', `Đang làm (${activeList.length}/${maxStaff})`],
          ['reserve', `Dự bị (${reserveList.length})`],
          ['hire', `Tuyển nhân viên (${shopCandidates.length})`],
          ['owner', 'Chủ quán & Hào Quang'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          data-testid={`staff-tab-${id}`}
          onClick={() => {
            setTab(id);
            setDismissTarget(null);
            setSwapRequest(null);
          }}
          className={`min-h-8 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
            tab === id
              ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
              : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30'
          }`}
        >
          {label}
        </button>
      ))}

      <div className="rounded-xl bg-[#FEF3C7] border border-[#D97706] p-2 space-y-0.5 text-[10px] font-bold text-[#4A2E1B]">
        <div className="flex items-center justify-between">
          <span>Trần nhân sự:</span>
          <span className="font-black text-[#0369A1]">{activeList.length}/{maxStaff} NV</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Quỹ lương / 15p:</span>
          <span className="font-black text-[#B45309]">{payroll.finalTotal.toLocaleString('vi-VN')} Xu</span>
        </div>
        {payroll.discountRatio > 0 && (
          <div className="text-[9px] text-[#15803D]">
            Giảm -{Math.round(payroll.discountRatio * 100)}% từ Bàn Hoàng Gia 24K
          </div>
        )}
        {payroll.jupiterDiscountApplied && (
          <div className="text-[9px] text-[#0284C7] font-black">
            ✦ Pha Sao Mộc (Thiên Cầu): Giảm thêm -18% quỹ lương
          </div>
        )}
        <div className="flex items-center justify-between text-[#7C5134]">
          <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> Kỳ lương kế:</span>
          <span className="font-black">{formatCountdownMMSS(nextPayrollSec)}</span>
        </div>
        {unpaidSalaryDebt > 0 && (
          <div className="text-[10px] font-black text-[#DC2626]">
            Nợ lương chờ bù: {unpaidSalaryDebt.toLocaleString('vi-VN')} Xu
          </div>
        )}
      </div>

      <div className="mt-auto pt-1 border-t border-[#5C3A21]/20">
        <button
          type="button"
          onClick={() => gameActions.feedStaffConsumable('all', 'feast_meal')}
          className="w-full min-h-9 px-2.5 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
        >
          Suất ăn đại bổ 100% [×{consumables.feast_meal ?? 0}]
        </button>
      </div>
    </>
  );

  return (
    <LandscapeModal
      title={`Quản Lý Nhân Viên (${activeList.length}/${maxStaff} Đang Làm — Tối Đa 20 NV)`}
      icon={<Users className="w-5 h-5" />}
      onClose={() => {
        setDismissTarget(null);
        setSwapRequest(null);
        gameActions.setActiveModal('none');
      }}
      sidebar={sidebar}
    >
      {tab === 'owner' ? (
        <OwnerProfilePane />
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Lọc nhân viên theo vai trò"
            className="flex flex-wrap items-center gap-1.5 mb-2.5 pb-2 border-b border-[#5C3A21]/15"
          >
            {(
              [
                ['all', `Tất cả (${roleCounts.all})`],
                ['chef', `Đầu bếp (${roleCounts.chef})`],
                ['waiter', `Phục vụ (${roleCounts.waiter})`],
                ['janitor', `Dọn dẹp (${roleCounts.janitor})`],
              ] as const
            ).map(([fid, label]) => (
              <button
                key={fid}
                type="button"
                role="tab"
                aria-selected={roleFilter === fid}
                data-testid={`staff-role-filter-${fid}`}
                onClick={() => setRoleFilter(fid)}
                className={`min-h-8 px-3 rounded-xl border text-xs font-extrabold cursor-pointer ${
                  roleFilter === fid
                    ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                    : 'bg-white text-[#4A2E1B] border-[#5C3A21]/35 hover:bg-[#FEF3C7]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {dismissTarget && (
            <StaffDismissDialog
              member={dismissTarget}
              onCancel={() => setDismissTarget(null)}
              onConfirm={() => {
                gameActions.dismissStaffMember(dismissTarget.id);
                setDismissTarget(null);
              }}
            />
          )}

          {swapRequest && (
            <StaffTargetedSwapDialog
              request={swapRequest}
              activeStaff={activeList}
              maxStaff={maxStaff}
              onCancel={() => setSwapRequest(null)}
              onConfirmSwap={(outgoingId, dismissOut) => {
                gameActions.swapActiveStaffTargeted(swapRequest.incoming.id, outgoingId, {
                  isNewHire: swapRequest.isNewHire,
                  dismissOutgoing: dismissOut,
                });
                setSwapRequest(null);
              }}
              onHireToReserve={
                swapRequest.isNewHire
                  ? () => {
                      gameActions.hireStaffMember(swapRequest.incoming.id);
                      setSwapRequest(null);
                    }
                  : undefined
              }
            />
          )}

          {tab === 'active' ? (
            <ActiveStaffGrid
              list={filteredPool}
              energyDrinks={consumables.energy_drink ?? 0}
              unlockedAuras={unlockedAuraPresets}
              staffAuraPresets={staffAuraPresets}
              onOpenSwap={openSwapFromActive}
              onOpenDismiss={(m) => {
                setSwapRequest(null);
                setDismissTarget(m);
              }}
            />
          ) : (
            <ReserveAndHireGrid
              mode={tab}
              list={filteredPool}
              activeCount={activeList.length}
              maxStaff={maxStaff}
              level={level}
              coins={coins}
              onDeployReserve={handleDeployReserve}
              onHireCandidate={handleHireCandidate}
              onOpenDismiss={(m) => {
                setSwapRequest(null);
                setDismissTarget(m);
              }}
            />
          )}
        </>
      )}
    </LandscapeModal>
  );
};
