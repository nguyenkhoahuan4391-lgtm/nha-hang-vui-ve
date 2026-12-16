import { MAX_DEBT_COINS } from '../constants/balance';
import { CATALOG_MAP } from '../constants/starterData';
import { GACHA_EXCLUSIVE_STAFF_MAP } from '../data/gachaExclusives';
import { createInitialStaffRoster } from '../data/staffCandidates';
import { getCelestialOrbStatus } from '../engine/v225CelestialMechanics';
import type { PlacedFurniture, StaffMember } from '../types/game';

// ============================================================================
// HỆ THỐNG LƯƠNG 15 PHÚT, HẠN MỨC NỢ -500 XU & TỰ ĐỘNG TRỪ BÙ LƯƠNG CÒN THIẾU
// ============================================================================

export function computeRoyalTablePayrollDiscount(furniture: readonly PlacedFurniture[]): number {
  let royalTableCount = 0;
  for (const f of furniture) {
    if (CATALOG_MAP.get(f.itemId)?.passiveId === 'royal_table_payroll') {
      royalTableCount++;
    }
  }
  // Bàn Yến Tiệc Hoàng Gia 24K: mỗi bàn -15% tổng quỹ lương, cộng dồn tối đa -45%
  return Math.min(0.45, royalTableCount * 0.15);
}

export function computeTotalPayrollPerCycle(
  staff: readonly StaffMember[],
  furniture: readonly PlacedFurniture[],
  celestialCycleSec = 0
): {
  rawTotal: number;
  discountRatio: number;
  jupiterDiscountApplied: boolean;
  finalTotal: number;
  activeCount: number;
} {
  const active = staff.filter((m) => m.hired && !m.isReserve && !m.isResting);
  const rawTotal = active.reduce((sum, m) => sum + (m.salaryPerCycle ?? 15), 0);
  const discountRatio = computeRoyalTablePayrollDiscount(furniture);
  const orb = getCelestialOrbStatus(furniture, celestialCycleSec);
  const jupiterDiscountApplied = orb.active && orb.phase === 'jupiter';
  const afterRoyal = rawTotal * (1 - discountRatio);
  const finalTotal = Math.max(0, Math.round(jupiterDiscountApplied ? afterRoyal * 0.82 : afterRoyal));
  return { rawTotal, discountRatio, jupiterDiscountApplied, finalTotal, activeCount: active.length };
}

export function applyPayrollCycleDeduction(
  coins: number,
  unpaidSalaryDebt: number,
  totalPayroll: number
): { coins: number; unpaidSalaryDebt: number; paidNow: number; addedDebt: number } {
  if (totalPayroll <= 0) {
    return { coins, unpaidSalaryDebt, paidNow: 0, addedDebt: 0 };
  }
  const proposed = coins - totalPayroll;
  if (proposed >= MAX_DEBT_COINS) {
    return { coins: proposed, unpaidSalaryDebt, paidNow: totalPayroll, addedDebt: 0 };
  }
  const maxDeductible = Math.max(0, coins - MAX_DEBT_COINS);
  const shortfall = totalPayroll - maxDeductible;
  return {
    coins: Math.max(MAX_DEBT_COINS, coins - maxDeductible),
    unpaidSalaryDebt: unpaidSalaryDebt + shortfall,
    paidNow: maxDeductible,
    addedDebt: shortfall,
  };
}

// Tự động trừ bù unpaidSalaryDebt ngay khi quán thu nhập đủ khoản lương còn thiếu
export function applyCoinIncomeWithDebtRepayment(
  coins: number,
  unpaidSalaryDebt: number,
  incomeCoins: number
): { coins: number; unpaidSalaryDebt: number; repaidDebt: number } {
  const safeIncome = Math.max(0, Math.round(incomeCoins));
  const nextCoins = coins + safeIncome;
  if (unpaidSalaryDebt > 0 && nextCoins - unpaidSalaryDebt >= MAX_DEBT_COINS) {
    return {
      coins: nextCoins - unpaidSalaryDebt,
      unpaidSalaryDebt: 0,
      repaidDebt: unpaidSalaryDebt,
    };
  }
  return {
    coins: nextCoins,
    unpaidSalaryDebt,
    repaidDebt: 0,
  };
}

export function canAffordCookingIngredient(coins: number, ingredientCost: number): boolean {
  return coins - ingredientCost >= MAX_DEBT_COINS;
}

export function canAffordPositivePurchase(coins: number, cost: number): boolean {
  return coins >= cost && coins >= 0;
}

// Chuẩn hóa danh sách nhân viên từ Save cũ lên v2.1 (gắn đủ lương 15p & thông số hiệu quả)
export function migrateStaffRosterWithSalaries(savedStaff: readonly StaffMember[]): StaffMember[] {
  const defaults = new Map(createInitialStaffRoster().map((m) => [m.id, m]));
  return savedStaff.map((member) => {
    const base = defaults.get(member.id) ?? GACHA_EXCLUSIVE_STAFF_MAP.get(member.id);
    if (!base) {
      return {
        ...member,
        salaryPerCycle: member.salaryPerCycle ?? 20,
        speedMultiplier: member.speedMultiplier ?? 1,
        staminaDrainFactor: member.staminaDrainFactor ?? 1,
        workEfficiency: member.workEfficiency ?? 1,
      };
    }
    return {
      ...base,
      ...member,
      salaryPerCycle: base.salaryPerCycle,
      speedMultiplier: base.speedMultiplier,
      staminaDrainFactor: base.staminaDrainFactor,
      workEfficiency: base.workEfficiency,
      gachaRarity: base.gachaRarity,
      exclusiveSkillId: base.exclusiveSkillId,
      exclusiveSkillName: base.exclusiveSkillName,
      exclusiveSkillDesc: base.exclusiveSkillDesc,
    };
  });
}
