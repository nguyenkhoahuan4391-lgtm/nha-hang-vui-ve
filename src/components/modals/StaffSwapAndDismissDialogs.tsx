import { AlertTriangle, ArrowLeftRight, Sparkles, UserMinus, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type { StaffMember, StaffRole } from '../../types/game';

// ============================================================================
// HỘP THOẠI XÁC NHẬN SA THẢI & MENU HOÁN ĐỔI NHÂN VIÊN CÓ MỤC TIÊU (V2.2.6)
// So sánh trực quan chỉ số giữa 2 nhân viên & lọc nhanh vai trò trước khi đổi 1 bước
// ============================================================================

export type StaffRoleFilter = 'all' | StaffRole;

export const STAFF_ROLE_SHORT_VI: Record<StaffRole, string> = {
  chef: 'Đầu bếp',
  waiter: 'Phục vụ',
  janitor: 'Dọn dẹp',
};

interface StaffDismissDialogProps {
  member: StaffMember;
  onCancel: () => void;
  onConfirm: () => void;
}

export const StaffDismissDialog: React.FC<StaffDismissDialogProps> = ({
  member,
  onCancel,
  onConfirm,
}) => {
  const isExclusive = Boolean(member.gachaRarity || member.isAchievementExclusive);

  return (
    <div
      role="alertdialog"
      aria-label="Xác nhận sa thải nhân viên"
      data-testid="staff-dismiss-dialog"
      className="mb-3 rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-3 space-y-2.5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#FEE2E2] border border-[#DC2626] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-[#DC2626]" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h4 className="text-xs sm:text-sm font-black text-[#7F1D1D]">
              Xác nhận sa thải: {member.name}
            </h4>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#991B1B]">
              <span className="px-1.5 py-0.5 rounded bg-white border border-[#DC2626]/30">
                Vai trò: {STAFF_ROLE_SHORT_VI[member.role]}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-white border border-[#DC2626]/30">
                Mở ở Lv.{member.unlockLevel}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-white border border-[#DC2626]/30">
                Thể lực: {Math.round(member.stamina)}%
              </span>
              <span className="px-1.5 py-0.5 rounded bg-white border border-[#DC2626]/30">
                Lương: {member.salaryPerCycle} Xu/15p
              </span>
            </div>
            <p className="text-[11px] font-semibold text-[#7F1D1D] leading-snug pt-0.5">
              {isExclusive
                ? 'Cảnh báo: Đây là nhân viên Độc quyền! Sau khi sa thải sẽ rời khỏi đội ngũ. Toàn bộ món đang bưng/bàn đang dọn được hoàn trả sạch sẽ.'
                : 'Toàn bộ tác vụ đang thực hiện (nấu món, bưng món, dọn bàn) sẽ hủy sạch và trả đơn/bàn về trạng thái hợp lệ ngay lập tức.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Đóng hộp thoại sa thải"
          className="w-7 h-7 rounded-lg bg-white border border-[#DC2626]/40 flex items-center justify-center text-[#991B1B] cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-8 px-3 rounded-xl bg-white hover:bg-[#F5F5F4] border border-[#5C3A21]/40 text-xs font-bold text-[#4A2E1B] cursor-pointer"
        >
          Hủy bỏ
        </button>
        <button
          type="button"
          data-testid="staff-dismiss-confirm-btn"
          onClick={onConfirm}
          className="min-h-8 px-3.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white border border-[#4A2E1B] text-xs font-black flex items-center gap-1 cursor-pointer"
        >
          <UserMinus className="w-3.5 h-3.5" /> Xác nhận sa thải
        </button>
      </div>
    </div>
  );
};

export interface TargetedSwapRequest {
  incoming: StaffMember;
  isNewHire: boolean;
  presetOutgoingId?: string;
}

interface StaffTargetedSwapDialogProps {
  request: TargetedSwapRequest;
  activeStaff: readonly StaffMember[];
  maxStaff: number;
  onCancel: () => void;
  onConfirmSwap: (outgoingStaffId: string, dismissOutgoing: boolean) => void;
  onHireToReserve?: () => void;
}

function statDeltaClass(nextVal: number, curVal: number, higherIsBetter = true): string {
  if (Math.abs(nextVal - curVal) < 0.005) return 'text-[#5C3A21]';
  const better = higherIsBetter ? nextVal > curVal : nextVal < curVal;
  return better ? 'text-[#15803D]' : 'text-[#DC2626]';
}

export const StaffTargetedSwapDialog: React.FC<StaffTargetedSwapDialogProps> = ({
  request,
  activeStaff,
  maxStaff,
  onCancel,
  onConfirmSwap,
  onHireToReserve,
}) => {
  const [roleFilter, setRoleFilter] = useState<StaffRoleFilter>('all');
  const [selectedOutgoingId, setSelectedOutgoingId] = useState<string>(
    request.presetOutgoingId ?? activeStaff[0]?.id ?? ''
  );
  const [dismissOutgoing, setDismissOutgoing] = useState(false);

  const filteredTargets = useMemo(
    () => activeStaff.filter((m) => roleFilter === 'all' || m.role === roleFilter),
    [activeStaff, roleFilter]
  );

  const effectiveTarget =
    filteredTargets.find((m) => m.id === selectedOutgoingId) ?? filteredTargets[0] ?? null;

  const inc = request.incoming;
  const incEndurance = Math.round((1 / (inc.staminaDrainFactor ?? 1) - 1) * 100);
  const outEndurance = effectiveTarget
    ? Math.round((1 / (effectiveTarget.staminaDrainFactor ?? 1) - 1) * 100)
    : 0;

  return (
    <div
      role="dialog"
      aria-label="Hoán đổi nhân viên có mục tiêu"
      data-testid="staff-targeted-swap-dialog"
      className="mb-3 rounded-2xl border-2 border-[#0284C7] bg-[#F0F9FF] p-3 space-y-2.5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-black text-[#0C4A6E] flex items-center gap-1.5">
            <ArrowLeftRight className="w-4 h-4 text-[#0284C7]" />
            Hoán đổi có mục tiêu ({activeStaff.length}/{maxStaff} nhân viên trên sàn)
          </h4>
          <p className="text-[11px] font-semibold text-[#0369A1]">
            Chọn đích danh nhân viên đang làm để thay bằng <strong>{inc.name}</strong>
            {request.isNewHire ? ` (Phí tuyển: ${inc.hireCostCoins.toLocaleString('vi-VN')} Xu)` : ''}:
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Đóng bảng hoán đổi"
          className="w-7 h-7 rounded-lg bg-white border border-[#0284C7]/40 flex items-center justify-center text-[#0369A1] cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bộ lọc nhanh theo vai trò cho danh sách mục tiêu */}
      <div className="flex flex-wrap items-center gap-1">
        {(
          [
            ['all', `Tất cả (${activeStaff.length})`],
            ['chef', `Đầu bếp (${activeStaff.filter((m) => m.role === 'chef').length})`],
            ['waiter', `Phục vụ (${activeStaff.filter((m) => m.role === 'waiter').length})`],
            ['janitor', `Dọn dẹp (${activeStaff.filter((m) => m.role === 'janitor').length})`],
          ] as const
        ).map(([fid, flabel]) => (
          <button
            key={fid}
            type="button"
            data-testid={`swap-filter-${fid}`}
            onClick={() => setRoleFilter(fid)}
            className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold cursor-pointer ${
              roleFilter === fid
                ? 'bg-[#0284C7] text-white border-[#0C4A6E]'
                : 'bg-white text-[#0369A1] border-[#0284C7]/35'
            }`}
          >
            {flabel}
          </button>
        ))}
      </div>

      {/* Danh sách chọn đích danh nhân viên cần thay */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
        {filteredTargets.map((cand) => {
          const picked = effectiveTarget?.id === cand.id;
          return (
            <button
              key={cand.id}
              type="button"
              data-testid={`swap-target-${cand.id}`}
              onClick={() => setSelectedOutgoingId(cand.id)}
              className={`p-2 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                picked
                  ? 'bg-[#FEF3C7] border-[#EA580C]'
                  : 'bg-white border-[#5C3A21]/25 hover:border-[#0284C7]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="w-5 h-5 rounded-md border border-[#4A2E1B] shrink-0"
                  style={{ backgroundColor: cand.appearance.outfitColor }}
                />
                <span className="text-[11px] font-extrabold text-[#4A2E1B] truncate">
                  {cand.name}
                </span>
              </div>
              <div className="text-[10px] font-bold text-[#7C5134] mt-0.5 flex items-center justify-between">
                <span>{STAFF_ROLE_SHORT_VI[cand.role]}</span>
                <span>×{(cand.speedMultiplier ?? 1).toFixed(2)} • {cand.salaryPerCycle} Xu</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bảng so sánh trực quan chỉ số giữa 2 nhân viên */}
      {effectiveTarget && (
        <div
          data-testid="swap-stat-comparison"
          className="rounded-xl bg-white border border-[#0284C7]/40 p-2.5 grid grid-cols-2 gap-2.5 text-[11px]"
        >
          <div className="space-y-1 border-r border-[#5C3A21]/15 pr-2">
            <div className="text-[10px] font-black uppercase text-[#15803D]">➔ Lên sàn (Vào)</div>
            <div className="font-extrabold text-xs text-[#4A2E1B] truncate">{inc.name}</div>
            <div className="font-bold text-[#5C3A21]">Vai trò: {STAFF_ROLE_SHORT_VI[inc.role]}</div>
            <div className={`font-extrabold ${statDeltaClass(inc.speedMultiplier ?? 1, effectiveTarget.speedMultiplier ?? 1, true)}`}>
              Tốc độ: ×{(inc.speedMultiplier ?? 1).toFixed(2)}
            </div>
            <div className={`font-extrabold ${statDeltaClass(incEndurance, outEndurance, true)}`}>
              Bền sức: +{incEndurance}%
            </div>
            <div className={`font-extrabold ${statDeltaClass(inc.workEfficiency ?? 1, effectiveTarget.workEfficiency ?? 1, true)}`}>
              Hiệu suất: ×{(inc.workEfficiency ?? 1).toFixed(2)}
            </div>
            <div className={`font-extrabold ${statDeltaClass(inc.salaryPerCycle, effectiveTarget.salaryPerCycle, false)}`}>
              Lương: {inc.salaryPerCycle} Xu/15p
            </div>
            {inc.exclusiveSkillName && (
              <div className="text-[10px] font-bold text-[#7E22CE] leading-tight">
                <Sparkles className="w-3 h-3 inline mr-0.5" />
                {inc.exclusiveSkillName}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <div className="text-[10px] font-black uppercase text-[#EA580C]">⟵ Rời sàn (Thay thế)</div>
            <div className="font-extrabold text-xs text-[#4A2E1B] truncate">{effectiveTarget.name}</div>
            <div className="font-bold text-[#5C3A21]">Vai trò: {STAFF_ROLE_SHORT_VI[effectiveTarget.role]}</div>
            <div className="font-bold text-[#5C3A21]">Tốc độ: ×{(effectiveTarget.speedMultiplier ?? 1).toFixed(2)}</div>
            <div className="font-bold text-[#5C3A21]">Bền sức: +{outEndurance}%</div>
            <div className="font-bold text-[#5C3A21]">Hiệu suất: ×{(effectiveTarget.workEfficiency ?? 1).toFixed(2)}</div>
            <div className="font-bold text-[#5C3A21]">Lương: {effectiveTarget.salaryPerCycle} Xu/15p</div>
            {effectiveTarget.exclusiveSkillName && (
              <div className="text-[10px] font-bold text-[#7E22CE] leading-tight">
                <Sparkles className="w-3 h-3 inline mr-0.5" />
                {effectiveTarget.exclusiveSkillName}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#5C3A21] cursor-pointer">
          <input
            type="checkbox"
            checked={dismissOutgoing}
            onChange={(e) => setDismissOutgoing(e.target.checked)}
            className="w-4 h-4 accent-[#DC2626] cursor-pointer"
          />
          <span>Sa thải luôn người bị thay (mặc định cất Dự bị)</span>
        </label>

        <div className="flex items-center gap-1.5 ml-auto">
          {request.isNewHire && onHireToReserve && (
            <button
              type="button"
              onClick={onHireToReserve}
              className="min-h-8 px-2.5 rounded-xl bg-white hover:bg-[#FEF3C7] border border-[#5C3A21]/40 text-[11px] font-bold text-[#4A2E1B] cursor-pointer"
            >
              Tuyển vào Dự bị
            </button>
          )}
          <button
            type="button"
            data-testid="swap-confirm-btn"
            disabled={!effectiveTarget}
            onClick={() => effectiveTarget && onConfirmSwap(effectiveTarget.id, dismissOutgoing)}
            className="min-h-8 px-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:bg-[#A8A29E] text-white border border-[#4A2E1B] text-xs font-black flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" /> Xác nhận hoán đổi
          </button>
        </div>
      </div>
    </div>
  );
};
