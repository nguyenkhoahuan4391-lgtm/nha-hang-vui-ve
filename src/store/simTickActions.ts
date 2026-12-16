import {
  GOLDEN_FOUNTAIN_CYCLE_SEC,
  GOLDEN_FOUNTAIN_DURATION_SEC,
  SALARY_CYCLE_SEC,
} from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { soundEngine } from '../engine/audio';
import { runAutoCookCycle } from '../engine/autoCookEngine';
import { applyExpAndLevelUp, tickStaffStamina, tickStovesByClock } from '../engine/cookingEngine';
import {
  pickSeoulNeonSpotlightCounter, resetHappyStreakOnWalkout, tickHardAchievementTrackers,
} from '../engine/hardAchievementTracker';
import {
  applyEclipseConstellationSync, applyOrionCravingStoveRescue,
  CELESTIAL_TOTAL_CYCLE_SEC, getCelestialOrbStatus, hasCelestialOrb,
} from '../engine/v225CelestialMechanics';
import type { CuisineId, OrderedDishItem } from '../types/game';
import { createDiningBillingActions } from './diningBillingActions';
import {
  applyCoinIncomeWithDebtRepayment,
  applyPayrollCycleDeduction,
  computeTotalPayrollPerCycle,
} from './financeAndPayroll';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// TICK THỜI GIAN THỰC V2.1: LƯƠNG 15P, GIỜ VÀNG, DỌN BÁN KÍNH CÔ BA & MỒI MÓN
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

export function createSimTickActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void,
  pushFloatingText: (gx: number, gy: number, text: string, color: string) => void
) {
  const diningBilling = createDiningBillingActions(getState, setState, showToast, pushFloatingText);

  return {
    ...diningBilling,

    setTableActiveDishes(tableUid: string, dishes: OrderedDishItem[]): void {
      const s = getState();
      setState(
        {
          furniture: s.furniture.map((f) =>
            f.uid === tableUid ? { ...f, activeDishes: dishes } : f
          ),
        },
        true
      );
    },

    cleanTablePlates(tableUid: string, gx: number, gy: number, staffId?: string): void {
      const s = getState();
      const tbl = s.furniture.find((f) => f.uid === tableUid);
      if (!tbl || (tbl.dirtyPlates ?? 0) <= 0) return;

      const staffMember = staffId ? s.staff.find((m) => m.id === staffId) : undefined;
      const isRadiusSweep = staffMember?.exclusiveSkillId === 'radius_clean_tip';
      const isMai = staffMember?.exclusiveSkillId === 'mai_lemongrass_exp';
      const isMinhChau = staffMember?.exclusiveSkillId === 'minhchau_clean_fortune';
      const isUtHau = staffMember?.exclusiveSkillId === 'ut_hau_chain_recycle';

      const cleanedUids = new Set<string>([tableUid]);
      let totalPlatesCleaned = tbl.dirtyPlates ?? 1;

      if (isRadiusSweep) {
        for (const other of s.furniture) {
          if (other.uid === tableUid || (other.dirtyPlates ?? 0) <= 0) continue;
          if (Math.hypot(other.gx - tbl.gx, other.gy - tbl.gy) <= 4) {
            cleanedUids.add(other.uid);
            totalPlatesCleaned += other.dirtyPlates ?? 0;
          }
        }
      }

      const minhChauCoins = isMinhChau
        ? Math.max(8, Math.round((tbl.lastBillCoins ?? 40) * 0.2))
        : 0;
      const utHauCoins = isUtHau && totalPlatesCleaned >= 3 ? 5 : 0;
      const tipCoins =
        (isRadiusSweep ? Math.max(4, Math.round(totalPlatesCleaned * 6 * 0.15) + 4) : 0) +
        minhChauCoins +
        utHauCoins;
      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, tipCoins);
      const expGain = Math.max(1, Math.min(8, totalPlatesCleaned));
      const lvRes = applyExpAndLevelUp(s.level, s.exp, expGain);
      const nextTut = s.tutorialStep === 3 ? 4 : s.tutorialStep;
      soundEngine.playSfx('sweep_trash');
      setState(
        {
          coins: repaid.coins,
          unpaidSalaryDebt: repaid.unpaidSalaryDebt,
          level: lvRes.level,
          exp: lvRes.exp,
          tutorialStep: nextTut,
          inspectedFurnitureUid:
            s.inspectedFurnitureUid && cleanedUids.has(s.inspectedFurnitureUid)
              ? null
              : s.inspectedFurnitureUid,
          stats: {
            ...s.stats,
            totalTablesCleaned: (s.stats.totalTablesCleaned ?? 0) + cleanedUids.size,
            totalCoinsEarned: s.stats.totalCoinsEarned + tipCoins,
          },
          furniture: s.furniture.map((f) =>
            cleanedUids.has(f.uid)
              ? {
                  ...f,
                  dirtyPlates: 0,
                  maiExpBoostNext: isMai ? true : f.maiExpBoostNext,
                  minhChauFastEatNext: isMinhChau ? true : f.minhChauFastEatNext,
                }
              : f
          ),
        },
        nextTut === s.tutorialStep
      );
      if (repaid.repaidDebt > 0) {
        showToast(
          `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
        );
      }
      pushFloatingText(
        gx,
        gy,
        minhChauCoins > 0
          ? `🪶 Minh Châu +${minhChauCoins} Xu!`
          : utHauCoins > 0
            ? `♻️ Út Hậu +${utHauCoins} Xu!`
            : isMai
              ? '🌿 Sạch thơm (+20% EXP kế)'
              : tipCoins > 0
                ? `🌪 Sạch ${cleanedUids.size} bàn (+${tipCoins} Xu)`
                : `+${expGain} EXP`,
        minhChauCoins > 0 ? '#CA8A04' : utHauCoins > 0 ? '#9333EA' : isMai ? '#9333EA' : tipCoins > 0 ? '#9333EA' : '#0EA5E9'
      );
    },

    cleanOwnFloorHazard(hazardId: string, byJanitor = false): void {
      const s = getState();
      const target = s.floorHazards.find((h) => h.id === hazardId);
      if (!target) return;
      const gainCoins = byJanitor ? 6 : 10;
      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, gainCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, 3);
      if (!byJanitor) {
        soundEngine.playSfx(target.kind === 'trash' ? 'sweep_trash' : 'stomp_roach');
      }
      setState({
        coins: repaid.coins,
        unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        level: lvRes.level,
        exp: lvRes.exp,
        stats: { ...s.stats, totalCoinsEarned: s.stats.totalCoinsEarned + gainCoins },
        floorHazards: s.floorHazards.filter((h) => h.id !== hazardId),
      });
      if (repaid.repaidDebt > 0) {
        showToast(
          `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`
        );
      }
      pushFloatingText(target.gx, target.gy, `+${gainCoins} Xu`, '#16A34A');
    },

    adjustPopularity(delta: number): void {
      const s = getState();
      const next = Math.min(100, Math.max(0, s.popularity + delta));
      if (next !== s.popularity) setState({ popularity: next }, true);
    },

    recordCustomerWalkout(): void {
      const s = getState();
      const nextTrackers = resetHappyStreakOnWalkout(s.hardTrackers);
      if (nextTrackers !== s.hardTrackers) setState({ hardTrackers: nextTrackers }, true);
    },

    consumeMinhChauFastEatFlag(tableUid: string): void {
      const s = getState();
      if (!s.furniture.some((f) => f.uid === tableUid && f.minhChauFastEatNext)) return;
      setState(
        {
          furniture: s.furniture.map((f) =>
            f.uid === tableUid ? { ...f, minhChauFastEatNext: false } : f
          ),
        },
        true
      );
    },

    healTiredStaffByHenri(henriStaffId: string, gx: number, gy: number): void {
      const s = getState();
      const candidates = s.staff
        .filter((m) => m.hired && !m.isReserve && m.id !== henriStaffId && m.stamina < 100)
        .sort((a, b) => a.stamina - b.stamina);
      const target = candidates[0];
      if (!target) return;
      setState(
        {
          staff: s.staff.map((m) =>
            m.id === target.id
              ? { ...m, stamina: Math.min(100, m.stamina + 15), isResting: false }
              : m
          ),
        },
        true
      );
      pushFloatingText(gx, gy, `🎩 +15% thể lực (${target.name})`, '#D97706');
    },

    triggerOrionCravingRescue(waitingCuisines: readonly CuisineId[], gx: number, gy: number): void {
      const s = getState();
      const now = Date.now();
      const res = applyOrionCravingStoveRescue(s.furniture, waitingCuisines, now, s.orionRescueCooldownUntil ?? 0);
      if (!res.rescuedStoveUid) return;
      setState({ furniture: res.furniture, orionRescueCooldownUntil: res.nextCooldownUntil }, true);
      pushFloatingText(gx, gy, `🌙 Orion cứu đơn -45s (${res.rescuedDishName})!`, '#0284C7');
    },

    tickRealtimeOneSecond(): void {
      const s = getState();
      if (s.appScreen !== 'playing' || !s.isPlayerInitialized) return;
      const now = Date.now();
      const hasStaminaShield = s.furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'stamina_shield_50');
      const rawStoveTick = tickStovesByClock(s.furniture, now);
      const eclipseSync = applyEclipseConstellationSync(rawStoveTick.furniture, rawStoveTick.finishedStoveUids, now);
      const syncedFurniture = eclipseSync.furniture;
      const nextCelestialSec = hasCelestialOrb(syncedFurniture)
        ? ((s.celestialCycleSec ?? 0) + 1) % CELESTIAL_TOTAL_CYCLE_SEC
        : 0;
      const orbStatus = getCelestialOrbStatus(syncedFurniture, nextCelestialSec);
      const nextStaff = tickStaffStamina(s.staff, 1, hasStaminaShield, orbStatus.mercuryShieldActive);
      const aliveFloats =
        s.floatingTexts.length === 0
          ? s.floatingTexts
          : (() => {
              const filtered = s.floatingTexts.filter((f) => now - f.bornAt < 1450);
              return filtered.length === s.floatingTexts.length ? s.floatingTexts : filtered;
            })();

      if (rawStoveTick.newlyFinished > 0) soundEngine.playSfx('dish_ready');
      if (eclipseSync.boostedCount > 0) {
        showToast(`✨ Nhịp Chòm Sao: Lò Nguyệt Thực đẩy +20% tiến độ cho ${eclipseSync.boostedCount} bếp khác!`);
      }
      const hasReadyStove = syncedFurniture.some((f) => f.stoveState?.status === 'ready');
      const nextTut = s.tutorialStep === 1 && hasReadyStove ? 2 : s.tutorialStep;

      const payrollInfo = computeTotalPayrollPerCycle(nextStaff, syncedFurniture, nextCelestialSec);
      let nextPayrollSec = payrollInfo.activeCount > 0 ? s.payrollElapsedSec + 1 : s.payrollElapsedSec;
      let nextCoins = s.coins;
      let nextDebt = s.unpaidSalaryDebt;
      let payrollFired = false;

      if (payrollInfo.activeCount > 0 && nextPayrollSec >= SALARY_CYCLE_SEC) {
        nextPayrollSec = 0;
        payrollFired = true;
        const payRes = applyPayrollCycleDeduction(nextCoins, nextDebt, payrollInfo.finalTotal);
        nextCoins = payRes.coins;
        nextDebt = payRes.unpaidSalaryDebt;
        if (payRes.addedDebt > 0) {
          showToast(`-${payRes.paidNow.toLocaleString('vi-VN')} Xu lương NV (thiếu ${payRes.addedDebt.toLocaleString('vi-VN')} Xu sẽ tự trừ bù)`);
        } else if (payRes.paidNow > 0) {
          showToast(`-${payRes.paidNow.toLocaleString('vi-VN')} Xu lương định kỳ nhân viên`);
        }
      }

      const hasGoldenFountain = syncedFurniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'golden_fountain_hour');
      let nextFountainSec = hasGoldenFountain ? s.goldenFountainElapsedSec + 1 : 0;
      let nextGoldenHourUntil = s.goldenHourUntil;
      if (hasGoldenFountain && nextFountainSec >= GOLDEN_FOUNTAIN_CYCLE_SEC) {
        nextFountainSec = 0;
        nextGoldenHourUntil = now + GOLDEN_FOUNTAIN_DURATION_SEC * 1000;
        soundEngine.playSfx('fanfare');
        showToast('🦁 Lễ Hội Hoàng Kim! 30s Giờ Vàng: x2 khách, +20% tốc NV, +20% Xu & +30% EXP!');
      }

      const hasSeoulNeon = syncedFurniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'seoul_neon_spotlight');
      let nextSpotSec = hasSeoulNeon ? s.seoulSpotlightElapsedSec + 1 : 0;
      let nextSpotUid = hasSeoulNeon && s.seoulSpotlightUntil > now ? s.seoulSpotlightCounterUid : null;
      let nextSpotUntil = hasSeoulNeon && s.seoulSpotlightUntil > now ? s.seoulSpotlightUntil : 0;
      if (hasSeoulNeon && nextSpotSec >= 45) {
        nextSpotSec = 0;
        const pickedSpot = pickSeoulNeonSpotlightCounter(syncedFurniture);
        if (pickedSpot) { nextSpotUid = pickedSpot; nextSpotUntil = now + 30_000; }
      }

      const autoRes = runAutoCookCycle({ ...s, furniture: syncedFurniture, staff: nextStaff, coins: nextCoins }, now);
      const finalFurniture = autoRes.changed ? autoRes.furniture : syncedFurniture;
      if (autoRes.changed) { nextCoins = autoRes.coins; soundEngine.playSfx('cook_start'); }

      const nextTrackers = tickHardAchievementTrackers(s.hardTrackers, finalFurniture, nextStaff, nextCoins, payrollFired, now);

      setState(
        {
          furniture: finalFurniture, staff: nextStaff, floatingTexts: aliveFloats, tutorialStep: nextTut,
          coins: nextCoins, unpaidSalaryDebt: nextDebt, payrollElapsedSec: nextPayrollSec,
          goldenFountainElapsedSec: nextFountainSec, goldenHourUntil: nextGoldenHourUntil,
          seoulSpotlightElapsedSec: nextSpotSec, seoulSpotlightCounterUid: nextSpotUid,
          seoulSpotlightUntil: nextSpotUntil, celestialCycleSec: nextCelestialSec, hardTrackers: nextTrackers,
        },
        !payrollFired && !autoRes.changed && nextTut === s.tutorialStep
      );
    },
  };
}
