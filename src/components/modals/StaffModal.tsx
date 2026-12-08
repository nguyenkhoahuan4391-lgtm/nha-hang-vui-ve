import { BatteryCharging, Coffee, Coins, Lock, UserCheck, Users } from 'lucide-react';
import React, { useState } from 'react';
import { gameActions, useGameStore } from '../../store/useGameStore';
import type { ChibiAppearance, StaffRole } from '../../types/game';
import { LandscapeModal } from './LandscapeModal';

// ============================================================================
// QUẢN LÝ CHỦ QUÁN & 10 NHÂN VIÊN (2 CỘT NGANG): ĐỔI 3 VAI TRÒ & HỒI THỂ LỰC
// ============================================================================

const ROLE_LABELS: Record<StaffRole, string> = {
  chef: 'Đầu bếp (+4% tốc nấu)',
  waiter: 'Phục vụ (Bưng món)',
  janitor: 'Lao công (Dọn nhanh)',
};

const OUTFIT_COLORS = ['#DC2626', '#EA580C', '#0284C7', '#16A34A', '#9333EA', '#EC4899'];
const HAIR_STYLES: ChibiAppearance['hairStyle'][] = ['short', 'ponytail', 'bun', 'bob', 'spiky'];

export const StaffModal: React.FC = () => {
  const activeModal = useGameStore((s) => s.activeModal);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const restaurantName = useGameStore((s) => s.restaurantName);
  const owner = useGameStore((s) => s.owner);
  const staff = useGameStore((s) => s.staff);
  const consumables = useGameStore((s) => s.consumables);

  const [tab, setTab] = useState<'active' | 'hire' | 'owner'>('active');
  const [ownerNameInput, setOwnerNameInput] = useState(owner.name);
  const [restNameInput, setRestNameInput] = useState(restaurantName);
  const [draftAppearance, setDraftAppearance] = useState<ChibiAppearance>(owner.appearance);

  if (activeModal !== 'staff') return null;

  const hiredList = staff.filter((s) => s.hired);

  const sidebar = (
    <>
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C5134] px-1">
        Nhân sự quán
      </div>
      <button
        type="button"
        onClick={() => setTab('active')}
        className={`min-h-9 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
          tab === 'active'
            ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
            : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30'
        }`}
      >
        Đội ngũ đang làm ({hiredList.length}/10)
      </button>
      <button
        type="button"
        onClick={() => setTab('hire')}
        className={`min-h-9 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
          tab === 'hire'
            ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
            : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30'
        }`}
      >
        Tuyển bạn bè ({staff.length})
      </button>
      <button
        type="button"
        onClick={() => setTab('owner')}
        className={`min-h-9 px-2.5 py-1.5 rounded-xl text-left text-xs font-bold border cursor-pointer ${
          tab === 'owner'
            ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
            : 'bg-white/80 text-[#4A2E1B] border-[#5C3A21]/30'
        }`}
      >
        Chủ quán & Biển hiệu
      </button>

      <div className="mt-auto pt-2 border-t border-[#5C3A21]/20">
        <button
          type="button"
          onClick={() => gameActions.feedStaffConsumable('all', 'feast_meal')}
          className="w-full min-h-10 px-2.5 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
        >
          Suất ăn đại bổ 100% [×{consumables.feast_meal ?? 0}]
        </button>
      </div>
    </>
  );

  return (
    <LandscapeModal
      title="Quản Lý Nhân Viên & Thể Lực"
      icon={<Users className="w-5 h-5" />}
      onClose={() => gameActions.setActiveModal('none')}
      sidebar={sidebar}
    >
      {tab === 'owner' ? (
        <div className="max-w-md space-y-3">
          <div>
            <label className="block text-xs font-extrabold text-[#4A2E1B] mb-1">
              Tên bảng hiệu nhà hàng
            </label>
            <input
              id="restaurant-name-input"
              name="restaurantName"
              type="text"
              value={restNameInput}
              onChange={(e) => setRestNameInput(e.target.value)}
              maxLength={28}
              className="w-full h-10 px-3 rounded-xl bg-white border-2 border-[#5C3A21] text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-[#4A2E1B] mb-1">
              Tên Chủ quán Chibi
            </label>
            <input
              id="owner-name-input"
              name="ownerName"
              type="text"
              value={ownerNameInput}
              onChange={(e) => setOwnerNameInput(e.target.value)}
              maxLength={22}
              className="w-full h-10 px-3 rounded-xl bg-white border-2 border-[#5C3A21] text-xs font-bold"
            />
          </div>
          <div>
            <span className="block text-xs font-extrabold text-[#4A2E1B] mb-1">Kiểu tóc Chibi</span>
            <div className="flex flex-wrap gap-2">
              {HAIR_STYLES.map((hs) => (
                <button
                  key={hs}
                  type="button"
                  onClick={() => setDraftAppearance({ ...draftAppearance, hairStyle: hs })}
                  className={`min-h-9 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                    draftAppearance.hairStyle === hs
                      ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                      : 'bg-[#FDECC8] text-[#4A2E1B] border-[#5C3A21]/40'
                  }`}
                >
                  {hs}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="block text-xs font-extrabold text-[#4A2E1B] mb-1">Màu trang phục</span>
            <div className="flex items-center gap-2.5">
              {OUTFIT_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  aria-label={`Chọn màu áo ${col}`}
                  onClick={() => setDraftAppearance({ ...draftAppearance, outfitColor: col })}
                  style={{ backgroundColor: col }}
                  className={`w-9 h-9 rounded-xl border-2 cursor-pointer ${
                    draftAppearance.outfitColor === col ? 'border-[#4A2E1B] scale-110' : 'border-white'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              gameActions.updateOwnerProfile(ownerNameInput, restNameInput, draftAppearance)
            }
            className="min-h-10 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white border-2 border-[#4A2E1B] text-xs font-extrabold cursor-pointer"
          >
            Lưu diện mạo Chủ quán
          </button>
        </div>
      ) : tab === 'active' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {hiredList.map((member) => {
            const pct = Math.round(member.stamina);
            const barCol = pct <= 20 ? 'bg-[#DC2626]' : pct <= 50 ? 'bg-[#F59E0B]' : 'bg-[#16A34A]';

            return (
              <div
                key={member.id}
                className="rounded-2xl p-3 border-2 border-[#5C3A21]/35 bg-white flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-8 h-8 rounded-xl border-2 border-[#4A2E1B] shrink-0"
                      style={{ backgroundColor: member.appearance.outfitColor }}
                    />
                    <div>
                      <div className="font-extrabold text-xs sm:text-sm text-[#4A2E1B]">
                        {member.name}
                      </div>
                      <div className="text-[10px] font-bold text-[#7C5134]">
                        {ROLE_LABELS[member.role]}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#4A2E1B]">
                    {member.isResting ? 'Đang nghỉ (1.5x)' : pct === 0 ? '💤 Ngủ gục' : `${pct}%`}
                  </span>
                </div>

                <div className="w-full h-2.5 bg-[#E7E5E4] rounded-full overflow-hidden border border-[#5C3A21]/40">
                  <div className={`h-full ${barCol}`} style={{ width: `${pct}%` }} />
                </div>

                {/* Chuyển đổi linh hoạt 3 vai trò */}
                <div className="flex items-center gap-1.5">
                  {(['chef', 'waiter', 'janitor'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => gameActions.setStaffRole(member.id, r)}
                      className={`flex-1 min-h-8 rounded-xl border text-[11px] font-extrabold cursor-pointer ${
                        member.role === r
                          ? 'bg-[#EA580C] text-white border-[#4A2E1B]'
                          : 'bg-[#FDECC8] text-[#4A2E1B] border-[#5C3A21]/40'
                      }`}
                    >
                      {r === 'chef' ? 'Đầu bếp' : r === 'waiter' ? 'Phục vụ' : 'Lao công'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => gameActions.toggleStaffRest(member.id)}
                    className={`flex-1 min-h-9 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                      member.isResting
                        ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                        : 'bg-[#FEF3C7] text-[#9A3412] border-[#5C3A21]/50'
                    }`}
                  >
                    <Coffee className="w-3.5 h-3.5" />
                    {member.isResting ? 'Gọi làm lại' : 'Cho nghỉ'}
                  </button>
                  <button
                    type="button"
                    onClick={() => gameActions.feedStaffConsumable(member.id, 'energy_drink')}
                    className="flex-1 min-h-9 px-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#0284C7] text-xs font-bold text-[#0369A1] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <BatteryCharging className="w-3.5 h-3.5" /> +45% [×{consumables.energy_drink ?? 0}]
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {staff.map((m) => {
            const locked = level < m.unlockLevel;
            const canAfford = coins >= m.hireCostCoins;

            return (
              <div
                key={m.id}
                className="rounded-2xl p-3 border-2 border-[#5C3A21]/35 bg-white flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#4A2E1B]">{m.name}</span>
                    {m.hired && (
                      <span className="text-xs font-bold text-[#15803D] flex items-center gap-1">
                        <UserCheck className="w-4 h-4" /> Đã tuyển
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#7C5134] mt-1">{m.bio}</p>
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
