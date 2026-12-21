import { getMaxStaffForGridSize } from '../constants/balance';
import { ACHIEVEMENT_EXCLUSIVE_STAFF_MAP } from '../data/achievementExclusives';
import {
  ACHIEVEMENTS,
  type AchievementMetricContext,
  getAchievementMetricValue,
} from '../data/achievements';
import { soundEngine } from '../engine/audio';
import { applyExpAndLevelUp } from '../engine/cookingEngine';
import type { AchievementDef, OrbitalAuraPresetId, StaffMember } from '../types/game';
import { applyCoinIncomeWithDebtRepayment } from './financeAndPayroll';
import { computeLuxuryScore } from './storeHelpers';
import type { GameStoreState } from './useGameStore';

// ============================================================================
// ACTIONS NHẬN THƯỞNG 70 THÀNH TỰU (60 THƯỜNG + 10 KHÓ KÈM 6 QUÀ BẠCH KIM)
// ============================================================================

type StateGetter = () => GameStoreState;
type StateSetter = (
  updater: Partial<GameStoreState> | ((prev: GameStoreState) => GameStoreState),
  skipSave?: boolean
) => void;

function buildAchContext(s: GameStoreState): AchievementMetricContext {
  return {
    level: s.level,
    gridSize: s.gridSize,
    popularity: s.popularity,
    luxuryScore: computeLuxuryScore(s),
    furniture: s.furniture,
    inventory: s.inventory,
    staff: s.staff,
    recipeMastery: s.recipeMastery,
    ownedGachaRecipes: s.ownedGachaRecipes,
    claimedAchievements: s.claimedAchievements,
    hardTrackers: s.hardTrackers,
    stats: s.stats,
  };
}

function applyExclusiveRewards(
  s: GameStoreState,
  defs: readonly AchievementDef[]
): {
  inventory: Record<string, number>;
  ownedAchievementRecipes: string[];
  unlockedAuraPresets: OrbitalAuraPresetId[];
  ownerAuraPreset: OrbitalAuraPresetId | null;
  staff: StaffMember[];
  notes: string[];
} {
  const inventory: Record<string, number> = { ...s.inventory };
  const ownedAchievementRecipes = [...s.ownedAchievementRecipes];
  const unlockedAuraPresets = [...s.unlockedAuraPresets];
  let ownerAuraPreset = s.ownerAuraPreset;
  let staff = [...s.staff];
  const notes: string[] = [];
  const maxStaff = getMaxStaffForGridSize(s.gridSize);

  for (const def of defs) {
    const ex = def.exclusiveReward;
    if (!ex) continue;

    if (ex.auraPresetId && !unlockedAuraPresets.includes(ex.auraPresetId)) {
      unlockedAuraPresets.push(ex.auraPresetId);
      if (!ownerAuraPreset) ownerAuraPreset = ex.auraPresetId;
    }

    if (ex.kind === 'furniture') {
      inventory[ex.targetId] = (inventory[ex.targetId] ?? 0) + 1;
      notes.push(`Đã cất ${ex.label} vào Kho đồ!`);
    } else if (ex.kind === 'recipe') {
      if (!ownedAchievementRecipes.includes(ex.targetId)) {
        ownedAchievementRecipes.push(ex.targetId);
      }
      notes.push(`Đã mở khóa vĩnh viễn ${ex.label}!`);
    } else if (ex.kind === 'staff') {
      const staffDef = ACHIEVEMENT_EXCLUSIVE_STAFF_MAP.get(ex.targetId);
      if (staffDef && !staff.some((m) => m.id === staffDef.id && m.hired)) {
        const activeCount = staff.filter((m) => m.hired && !m.isReserve).length;
        const sentToReserve = activeCount >= maxStaff;
        const member: StaffMember = {
          ...staffDef,
          hired: true,
          stamina: 100,
          isResting: false,
          isReserve: sentToReserve,
        };
        const idx = staff.findIndex((m) => m.id === staffDef.id);
        staff = idx >= 0 ? staff.map((m, i) => (i === idx ? member : m)) : [...staff, member];
        notes.push(
          sentToReserve
            ? `${staffDef.name} đã vào Danh sách dự bị (sàn đủ ${maxStaff}/${maxStaff})!`
            : `${staffDef.name} đã ra sàn chỉ huy Nhà bếp!`
        );
      }
    }
  }

  return { inventory, ownedAchievementRecipes, unlockedAuraPresets, ownerAuraPreset, staff, notes };
}

export function createVipAndAchievementActions(
  getState: StateGetter,
  setState: StateSetter,
  showToast: (msg: string) => void
) {
  return {
    claimAchievement(achId: string): void {
      const s = getState();
      if (s.claimedAchievements.includes(achId)) return;
      const def = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!def) return;

      const cur = getAchievementMetricValue(def.metric, buildAchContext(s));
      if (cur < def.target) return;

      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, def.rewardCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, def.rewardExp);
      const ex = applyExclusiveRewards(s, [def]);
      soundEngine.playSfx('fanfare');
      setState({
        coins: repaid.coins,
        unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        level: lvRes.level,
        exp: lvRes.exp,
        zingStars: s.zingStars + def.rewardStars,
        inventory: ex.inventory,
        ownedAchievementRecipes: ex.ownedAchievementRecipes,
        unlockedAuraPresets: ex.unlockedAuraPresets,
        ownerAuraPreset: ex.ownerAuraPreset,
        staff: ex.staff,
        claimedAchievements: [...s.claimedAchievements, achId],
        stats: { ...s.stats, totalCoinsEarned: s.stats.totalCoinsEarned + def.rewardCoins },
      });
      if (ex.notes.length > 0) {
        showToast(`❖ ${def.title}: +${def.rewardCoins.toLocaleString('vi-VN')} Xu & ${ex.notes[0]}`);
      } else if (repaid.repaidDebt > 0) {
        showToast(`Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu`);
      } else {
        showToast(
          `Nhận thành tựu "${def.title}": +${def.rewardCoins.toLocaleString('vi-VN')} Xu & +${def.rewardStars} Sao!`
        );
      }
    },

    claimAllAchievements(): void {
      const s = getState();
      const ctx = buildAchContext(s);
      const ready = ACHIEVEMENTS.filter(
        (def) => !s.claimedAchievements.includes(def.id) && getAchievementMetricValue(def.metric, ctx) >= def.target
      );
      if (ready.length === 0) return;

      let totalCoins = 0;
      let totalExp = 0;
      let totalStars = 0;
      const ids: string[] = [];
      for (const r of ready) {
        totalCoins += r.rewardCoins;
        totalExp += r.rewardExp;
        totalStars += r.rewardStars;
        ids.push(r.id);
      }

      const repaid = applyCoinIncomeWithDebtRepayment(s.coins, s.unpaidSalaryDebt, totalCoins);
      const lvRes = applyExpAndLevelUp(s.level, s.exp, totalExp);
      const ex = applyExclusiveRewards(s, ready);
      soundEngine.playSfx('fanfare');
      setState({
        coins: repaid.coins,
        unpaidSalaryDebt: repaid.unpaidSalaryDebt,
        level: lvRes.level,
        exp: lvRes.exp,
        zingStars: s.zingStars + totalStars,
        inventory: ex.inventory,
        ownedAchievementRecipes: ex.ownedAchievementRecipes,
        unlockedAuraPresets: ex.unlockedAuraPresets,
        ownerAuraPreset: ex.ownerAuraPreset,
        staff: ex.staff,
        claimedAchievements: [...s.claimedAchievements, ...ids],
        stats: { ...s.stats, totalCoinsEarned: s.stats.totalCoinsEarned + totalCoins },
      });
      const giftSuffix = ex.notes.length > 0 ? ` • Kèm ${ex.notes.length} Quà Bạch Kim!` : '';
      showToast(
        repaid.repaidDebt > 0
          ? `Đã tự động trả bù ${repaid.repaidDebt.toLocaleString('vi-VN')} Xu lương nhân viên còn thiếu${giftSuffix}`
          : `Đã nhận gộp ${ready.length} Thành tựu (+${totalCoins.toLocaleString('vi-VN')} Xu, +${totalStars} Sao)${giftSuffix}!`
      );
    },
  };
}
