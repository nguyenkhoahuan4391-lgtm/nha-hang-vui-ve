import { ArrowLeftRight, BatteryCharging, Clock, Coffee, Coins, Lock, Sparkles, UserCheck, Users } from 'lucide-react';
import React, { useState } from 'react';
import { MAX_HIRED_STAFF, SALARY_CYCLE_SEC } from '../../constants/balance';
import { GACHA_RARITY_META } from '../../data/gachaBoxes';
import { canAffordPositivePurchase, computeTotalPayrollPerCycle } from '../../store/financeAndPayroll';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { StaffMember, StaffRole } from '../../types/game';
import { LandscapeModal } from './LandscapeModal';
import { OwnerProfilePane } from './OwnerProfilePane';

function getStaffCardStyle(m: StaffMember): React.CSSProperties | undefined {
  if (m.isAchievementExclusive) return { borderColor: '#10B981', backgroundColor: '#ECFDF5' };
  const rm = m.gachaRarity ? GACHA_RARITY_META[m.gachaRarity] : null;
  return rm ? { borderColor: rm.border, backgroundColor: rm.bg } : undefined;
}

// ============================================================================
// QUẢN LÝ NHÂN VIÊN V2.1: LƯƠNG 15 PHÚT, ĐẾM NGƯỢC QUỸ LƯƠNG, DỰ BỊ & SKILL GACHA
// ============================================================================

const ROLE_LABELS: Record<StaffRole, string> = {
  chef: 'Đầu bếp (Tự bưng món +4% tốc nấu)',
  waiter: 'Phục vụ (Bưng món)',
  janitor: 'Lao công (Dọn nhanh)',
};

function formatCountdownMMSS(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const StaffModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const staff = useGameStore((s) => s.staff);
  const furniture = useGameStore((s) => s.furniture);
  const consumables = useGameStore((s) => s.consumables);
  const payrollElapsedSec = useGameStore((s) => s.payrollElapsedSec);
  const unpaidSalaryDebt = useGameStore((s) => s.unpaidSalaryDebt);
  const celestialCycleSec = useGameStore((s) => s.celestialCycleSec ?? 0);

  const [tab, setTab] = useState<'active' | 'reserve' | 'hire' | 'owner'>('active');

  if (activeModal !== 'staff') return null;

  const activeList = staff.filter((s) => s.hired && !s.isReserve);
  const reserveList = staff.filter((s) => s.hired && s.isReserve);
  const shopCandidates = staff.filter((s) => !s.gachaRarity && !s.isAchievementExclusive);
  const payroll = computeTotalPayrollPerCycle(staff, furniture, celestialCycleSec);
  const nextPayrollSec = Math.max(0, SALARY_CYCLE_SEC - payrollElapsedSec);

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        Nhân sự quán
      </div>
      {(
        [
          ['active', `Đang làm (${activeList.length}/${MAX_HIRED_STAFF})`],
          ['reserve', `Dự bị (${reserveList.length})`],
          ['hire', `Tuyển nhân viên (${shopCandidates.length})`],
          ['owner', 'Chủ quán & Biển hiệu'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setTab(id)}
          className={`min-h-8 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
            tab === id
              ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
              : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30'
          }`}
        >
          {label}
        </button>
      ))}

      {/* Quỹ lương định kỳ 15 phút (chỉ tính lúc mở game, không trừ khi tắt tab) */}
      <div className="rounded-xl bg-[#FEF3C7] border border-[#D97706] p-2 space-y-0.5 text-[10px] font-bold text-[#4A2E1B]">
        <div className="flex items-center justify-between">
          <span>Quỹ lương / 15p:</span>
          <span className="font-black text-[#B45309]">
            {payroll.finalTotal.toLocaleString('vi-VN')} Xu
          </span>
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
          <span className="flex items-center gap-0.5">
            <Clock className="w-3 h-3" /> Kỳ lương kế:
          </span>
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
      title="Quản Lý Nhân Viên, Quỹ Lương 15 Phút & Thể Lực"
      icon={<Users className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      {tab === 'owner' ? (
        <OwnerProfilePane />
      ) : tab === 'active' ? (
        activeList.length === 0 ? (
          <div className="py-10 text-center text-xs font-bold text-[#7C5134]">
            Chưa có nhân viên nào trên sàn. Hãy tuyển nhân viên hoặc hoán đổi từ Danh sách dự bị!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeList.map((member) => {
              const pct = Math.round(member.stamina);
              const barCol = pct <= 20 ? 'bg-[#DC2626]' : pct <= 50 ? 'bg-[#F59E0B]' : 'bg-[#16A34A]';
              return (
                <div
                  key={member.id}
                  style={getStaffCardStyle(member)}
                  className="rounded-2xl p-2.5 border-2 border-[#5C3A21]/35 bg-white flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-8 h-8 rounded-xl border-2 border-[#4A2E1B] shrink-0"
                        style={{ backgroundColor: member.appearance.outfitColor }}
                      />
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs sm:text-sm text-[#4A2E1B] truncate">
                          {member.name}
                        </div>
                        <div className="text-[10px] font-bold text-[#7C5134] flex flex-wrap items-center gap-1.5">
                          <span>{ROLE_LABELS[member.role]}</span>
                          <span className="px-1.5 rounded bg-[#FEF3C7] text-[#B45309]">
                            Lương: {member.salaryPerCycle} Xu / 15p
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#4A2E1B] shrink-0">
                      {member.isResting ? 'Nghỉ (1.5x)' : pct === 0 ? '💤 Ngủ' : `${pct}%`}
                    </span>
                  </div>

                  {member.exclusiveSkillName && (
                    <div className="rounded-xl bg-white/80 border border-[#5C3A21]/20 px-2 py-1 text-[10px] font-bold text-[#7E22CE]">
                      <Sparkles className="w-3 h-3 inline mr-1" />
                      {member.exclusiveSkillName}: {member.exclusiveSkillDesc}
                    </div>
                  )}

                  <div className="w-full h-2 bg-[#E7E5E4] rounded-full overflow-hidden border border-[#5C3A21]/40">
                    <div className={`h-full ${barCol}`} style={{ width: `${pct}%` }} />
                  </div>

                  <div className="flex items-center gap-1">
                    {(['chef', 'waiter', 'janitor'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => gameActions.setStaffRole(member.id, r)}
                        className={`flex-1 min-h-7.5 rounded-xl border text-[11px] font-extrabold cursor-pointer ${
                          member.role === r
                            ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                            : 'bg-[#FDECC8] text-[#4A2E1B] border-[#5C3A21]/40'
                        }`}
                      >
                        {r === 'chef' ? 'Đầu bếp' : r === 'waiter' ? 'Phục vụ' : 'Lao công'}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => gameActions.toggleStaffRest(member.id)}
                      className={`flex-1 min-h-8 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                        member.isResting
                          ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                          : 'bg-[#FEF3C7] text-[#9A3412] border-[#5C3A21]/50'
                      }`}
                    >
                      <Coffee className="w-3 h-3" />
                      {member.isResting ? 'Gọi làm' : 'Cho nghỉ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => gameActions.feedStaffConsumable(member.id, 'energy_drink')}
                      className="flex-1 min-h-8 px-2 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#0284C7] text-[11px] font-bold text-[#0369A1] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <BatteryCharging className="w-3 h-3" /> +45% [×{consumables.energy_drink ?? 0}]
                    </button>
                    <button
                      type="button"
                      onClick={() => gameActions.moveActiveStaffToReserve(member.id)}
                      title="Cất về danh sách dự bị"
                      className="min-h-8 px-2 rounded-xl bg-[#F5F5F4] hover:bg-[#E7E5E4] border border-[#5C3A21]/40 text-[11px] font-bold text-[#5C3A21] cursor-pointer"
                    >
                      Dự bị
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : tab === 'reserve' ? (
        reserveList.length === 0 ? (
          <div className="py-10 text-center text-xs font-bold text-[#7C5134]">
            Danh sách dự bị đang trống. Nhân viên quay trúng Hòm khi sàn đủ 10/10 sẽ tự cất tại đây để bạn hoán đổi bất cứ lúc nào!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {reserveList.map((member) => (
                <div
                  key={member.id}
                  style={getStaffCardStyle(member)}
                  className="rounded-2xl p-3 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-sm text-[#4A2E1B]">{member.name}</span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] text-[11px] font-extrabold text-[#B45309]">
                        Lương: {member.salaryPerCycle} Xu / 15p
                      </span>
                    </div>
                    {member.exclusiveSkillName && (
                      <div className="text-[11px] font-bold text-[#7E22CE] mt-1">
                        ✦ {member.exclusiveSkillName}: {member.exclusiveSkillDesc}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => gameActions.swapReserveStaff(member.id)}
                    className="min-h-9 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    {activeList.length < MAX_HIRED_STAFF ? 'Đưa ra sàn làm việc' : 'Hoán đổi lên sàn (10/10)'}
                  </button>
                </div>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {shopCandidates.map((m) => {
            const locked = level < m.unlockLevel;
            const canAfford = canAffordPositivePurchase(coins, m.hireCostCoins);

            return (
              <div
                key={m.id}
                className="rounded-2xl p-3 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-extrabold text-sm text-[#4A2E1B]">{m.name}</span>
                    {m.hired ? (
                      <span className="text-xs font-bold text-[#15803D] flex items-center gap-1">
                        <UserCheck className="w-4 h-4" /> Đã tuyển
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[10px] font-extrabold text-[#B45309]">
                        Lương: {m.salaryPerCycle} Xu / 15p
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#7C5134] mt-1">{m.bio}</p>
                  <div className="text-[10px] font-bold text-[#15803D] mt-1">
                    Tốc độ: ×{(m.speedMultiplier ?? 1).toFixed(2)} • Bền sức: +{Math.round((1 / (m.staminaDrainFactor ?? 1) - 1) * 100)}%
                  </div>
                </div>

                {!m.hired && (
                  <button
                    type="button"
                    disabled={locked || !canAfford}
                    onClick={() => gameActions.hireStaffMember(m.id)}
                    className={`min-h-9 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1 ${
                      !locked && canAfford
                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                        : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                    }`}
                  >
                    {locked ? (
                      <>
                        <Lock className="w-3.5 h-3.5" /> Mở ở Cấp {m.unlockLevel}
                      </>
                    ) : (
                      <>
                        <Coins className="w-3.5 h-3.5" /> Tuyển ({m.hireCostCoins.toLocaleString('vi-VN')} Xu)
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </LandscapeModal>
  );
};
