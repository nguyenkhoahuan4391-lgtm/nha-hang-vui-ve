import type { PlacedFurniture, StaffMember } from '../types/game';

// ============================================================================
// HỖ TRỢ SKILL BƯNG MÓN CỦA ĐẦU BẾP ĐỘC QUYỀN (SƯ PHỤ HỎA LONG & VUA BẾP)
// ============================================================================

export interface ChefPlatingEffectResult {
  platedServings: number;
  doubledByChef: boolean;
  goldenStamped: boolean;
  fireBoostedStoveUid: string | null;
}

export function resolveChefPlatingSkillEffects(
  baseServings: number,
  sourceStove: PlacedFurniture,
  furniture: readonly PlacedFurniture[],
  staff: readonly StaffMember[],
  byStaffId?: string
): ChefPlatingEffectResult {
  const chefMember = byStaffId ? staff.find((m) => m.id === byStaffId) : undefined;
  const skillId = chefMember?.exclusiveSkillId;

  let platedServings = baseServings;
  let doubledByChef = false;
  let goldenStamped = false;
  let fireBoostedStoveUid: string | null = null;

  if (skillId === 'double_plate_fire') {
    if (Math.random() < 0.25) {
      platedServings *= 2;
      doubledByChef = true;
    }
    const cookingOthers = furniture
      .filter(
        (f) =>
          f.uid !== sourceStove.uid &&
          f.stoveState?.status === 'cooking' &&
          f.stoveState.finishAt !== null
      )
      .sort(
        (a, b) =>
          Math.hypot(a.gx - sourceStove.gx, a.gy - sourceStove.gy) -
          Math.hypot(b.gx - sourceStove.gx, b.gy - sourceStove.gy)
      );
    if (cookingOthers.length > 0) fireBoostedStoveUid = cookingOthers[0].uid;
  } else if (skillId === 'imperial_gold_plate') {
    if (Math.random() < 0.5) {
      platedServings *= 2;
      doubledByChef = true;
    }
    goldenStamped = true;
  }

  return { platedServings, doubledByChef, goldenStamped, fireBoostedStoveUid };
}
