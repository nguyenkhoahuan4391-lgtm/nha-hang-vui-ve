import { ArrowLeftRight, BatteryCharging, Coffee, Coins, Lock, Sparkles, UserCheck, UserMinus } from 'lucide-react';
import React from 'react';
import { GACHA_RARITY_META } from '../../data/gachaBoxes';
import { ORBITAL_AURA_PRESET_LIST } from '../../data/platinumRewardsV226';
import { canAffordPositivePurchase } from '../../store/financeAndPayroll';
import { gameActions } from '../../store/useGameStore';
import type { OrbitalAuraPresetId, StaffMember, StaffRole } from '../../types/game';
import { STAFF_ROLE_SHORT_VI } from './StaffSwapAndDismissDialogs';

// ============================================================================
// CÁC THẺ NHÂN VIÊN ĐANG LÀM / DỰ BỊ / TUYỂN DỤNG (TÁCH KHỎI STAFFMODAL < 350)
// ============================================================================

const ROLE_LABELS: Record<StaffRole, string> = {
  chef: 'Đầu bếp (Bưng bếp +4% tốc nấu)',
  waiter: 'Phục vụ (Bưng món bàn)',
  janitor: 'Dọn dẹp (Quét & dọn đĩa)',
};

function getStaffCardStyle(m: StaffMember): React.CSSProperties | undefined {
  if (m.isAchievementExclusive) return { borderColor: '#10B981', backgroundColor: '#ECFDF5' };
  const rm = m.gachaRarity ? GACHA_RARITY_META[m.gachaRarity] : null;
  return rm ? { borderColor: rm.border, backgroundColor: rm.bg } : undefined;
}

interface ActiveStaffGridProps {
  list: readonly StaffMember[];
  energyDrinks: number;
  unlockedAuras: readonly OrbitalAuraPresetId[];
  staffAuraPresets: Record<string, OrbitalAuraPresetId | null>;
  onOpenSwap: (member: StaffMember) => void;
  onOpenDismiss: (member: StaffMember) => void;
}

export const ActiveStaffGrid: React.FC<ActiveStaffGridProps> = ({
  list,
  energyDrinks,
  unlockedAuras,
  staffAuraPresets,
  onOpenSwap,
  onOpenDismiss,
}) => {
  if (list.length === 0) {
    return (
      <div className="py-10 text-center text-xs font-bold text-[#7C5134]">
        Không có nhân viên nào khớp bộ lọc vai trò hiện tại.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
      {list.map((member) => {
        const pct = Math.round(member.stamina);
        const barCol = pct <= 20 ? 'bg-[#DC2626]' : pct <= 50 ? 'bg-[#F59E0B]' : 'bg-[#16A34A]';
        const equippedAura = staffAuraPresets[member.id] ?? null;

        return (
          <div
            key={member.id}
            data-testid={`staff-active-card-${member.id}`}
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
                      {member.salaryPerCycle} Xu/15p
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
                  {STAFF_ROLE_SHORT_VI[r]}
                </button>
              ))}
            </div>

            {unlockedAuras.length > 0 && (
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#0F766E]">
                <Sparkles className="w-3 h-3 shrink-0" />
                <select
                  aria-label={`Chọn Hào Quang cho ${member.name}`}
                  data-testid={`staff-aura-select-${member.id}`}
                  value={equippedAura ?? ''}
                  onChange={(e) =>
                    gameActions.setStaffOrbitalAura(
                      member.id,
                      (e.target.value || null) as OrbitalAuraPresetId | null
                    )
                  }
                  className="flex-1 h-7 px-2 rounded-lg bg-[#F0FDFA] border border-[#0D9488]/40 text-[10px] font-extrabold text-[#115E59] cursor-pointer"
                >
                  <option value="">Hào Quang bay: Tắt</option>
                  {ORBITAL_AURA_PRESET_LIST.filter((p) => unlockedAuras.includes(p.id)).map((p) => (
                    <option key={p.id} value={p.id}>
                      ✦ {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => gameActions.toggleStaffRest(member.id)}
                className={`flex-1 min-h-8 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                  member.isResting
                    ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                    : 'bg-[#FEF3C7] text-[#9A3412] border-[#5C3A21]/50'
                }`}
              >
                <Coffee className="w-3 h-3" /> {member.isResting ? 'Gọi làm' : 'Nghỉ'}
              </button>
              <button
                type="button"
                onClick={() => gameActions.feedStaffConsumable(member.id, 'energy_drink')}
                className="min-h-8 px-2 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#0284C7] text-[11px] font-bold text-[#0369A1] flex items-center gap-1 cursor-pointer"
              >
                <BatteryCharging className="w-3 h-3" /> +45% [{energyDrinks}]
              </button>
              <button
                type="button"
                data-testid={`staff-swap-btn-${member.id}`}
                onClick={() => onOpenSwap(member)}
                className="min-h-8 px-2 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#0284C7]/60 text-[11px] font-bold text-[#0369A1] flex items-center gap-0.5 cursor-pointer"
              >
                <ArrowLeftRight className="w-3 h-3" /> Đổi
              </button>
              <button
                type="button"
                onClick={() => gameActions.moveActiveStaffToReserve(member.id)}
                className="min-h-8 px-2 rounded-xl bg-[#F5F5F4] hover:bg-[#E7E5E4] border border-[#5C3A21]/40 text-[11px] font-bold text-[#5C3A21] cursor-pointer"
              >
                Dự bị
              </button>
              <button
                type="button"
                data-testid={`staff-dismiss-btn-${member.id}`}
                onClick={() => onOpenDismiss(member)}
                className="min-h-8 px-2 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] border border-[#DC2626]/60 text-[11px] font-bold text-[#991B1B] flex items-center gap-0.5 cursor-pointer"
              >
                <UserMinus className="w-3 h-3" /> Sa thải
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface ReserveAndHireGridProps {
  mode: 'reserve' | 'hire';
  list: readonly StaffMember[];
  activeCount: number;
  maxStaff: number;
  level: number;
  coins: number;
  onDeployReserve: (member: StaffMember) => void;
  onHireCandidate: (member: StaffMember) => void;
  onOpenDismiss: (member: StaffMember) => void;
}

export const ReserveAndHireGrid: React.FC<ReserveAndHireGridProps> = ({
  mode,
  list,
  activeCount,
  maxStaff,
  level,
  coins,
  onDeployReserve,
  onHireCandidate,
  onOpenDismiss,
}) => {
  if (list.length === 0) {
    return (
      <div className="py-10 text-center text-xs font-bold text-[#7C5134]">
        {mode === 'reserve'
          ? 'Danh sách dự bị đang trống hoặc không có vai trò này.'
          : 'Không có ứng viên tuyển dụng nào khớp bộ lọc vai trò.'}
      </div>
    );
  }

  if (mode === 'reserve') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {list.map((member) => (
          <div
            key={member.id}
            style={getStaffCardStyle(member)}
            className="rounded-2xl p-3 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-[#4A2E1B]">{member.name}</span>
                <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] text-[11px] font-extrabold text-[#B45309]">
                  {STAFF_ROLE_SHORT_VI[member.role]} • {member.salaryPerCycle} Xu/15p
                </span>
              </div>
              {member.exclusiveSkillName && (
                <div className="text-[11px] font-bold text-[#7E22CE] mt-1">
                  ✦ {member.exclusiveSkillName}: {member.exclusiveSkillDesc}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid={`staff-reserve-deploy-${member.id}`}
                onClick={() => onDeployReserve(member)}
                className="flex-1 min-h-9 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border border-[#4A2E1B] text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                {activeCount < maxStaff ? 'Đưa ra sàn' : `Hoán đổi (${activeCount}/${maxStaff})`}
              </button>
              <button
                type="button"
                data-testid={`staff-dismiss-btn-${member.id}`}
                onClick={() => onOpenDismiss(member)}
                className="min-h-9 px-2.5 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] border border-[#DC2626]/60 text-xs font-bold text-[#991B1B] flex items-center gap-1 cursor-pointer"
              >
                <UserMinus className="w-3.5 h-3.5" /> Sa thải
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
      {list.map((m) => {
        const locked = level < m.unlockLevel;
        const canAfford = canAffordPositivePurchase(coins, m.hireCostCoins);
        const atCap = activeCount >= maxStaff;

        return (
          <div
            key={m.id}
            data-testid={`staff-hire-card-${m.id}`}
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
                    {STAFF_ROLE_SHORT_VI[m.role]} • {m.salaryPerCycle} Xu/15p
                  </span>
                )}
              </div>
              <p className="text-xs text-[#7C5134] mt-1">{m.bio}</p>
              <div className="text-[10px] font-bold text-[#15803D] mt-1">
                Tốc độ: ×{(m.speedMultiplier ?? 1).toFixed(2)} • Bền sức: +{Math.round((1 / (m.staminaDrainFactor ?? 1) - 1) * 100)}% • Hiệu suất: ×{(m.workEfficiency ?? 1).toFixed(2)}
              </div>
            </div>

            {!m.hired && (
              <button
                type="button"
                data-testid={`staff-hire-btn-${m.id}`}
                disabled={locked || !canAfford}
                onClick={() => onHireCandidate(m)}
                className={`min-h-9 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1 ${
                  !locked && canAfford
                    ? atCap
                      ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white border-[#4A2E1B] cursor-pointer'
                      : 'bg-[#16A34A] hover:bg-[#15803D] text-white border-[#4A2E1B] cursor-pointer'
                    : 'bg-[#E7E5E4] text-[#78716C] border-[#A8A29E] cursor-not-allowed'
                }`}
              >
                {locked ? (
                  <><Lock className="w-3.5 h-3.5" /> Mở ở Cấp {m.unlockLevel}</>
                ) : atCap ? (
                  <><ArrowLeftRight className="w-3.5 h-3.5" /> Tuyển & Hoán đổi ({m.hireCostCoins.toLocaleString('vi-VN')} Xu)</>
                ) : (
                  <><Coins className="w-3.5 h-3.5" /> Tuyển ({m.hireCostCoins.toLocaleString('vi-VN')} Xu)</>
                )}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
