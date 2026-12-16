import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import { getAwakeningTipBonusChance } from '../engine/dishAwakening';
import { getActiveRealSeason } from '../engine/seasonEngine';
import type {
  CuisineId,
  DishAwakeningBranch,
  OrderedDishItem,
  PlacedFurniture,
} from '../types/game';

// ============================================================================
// TÍNH HÓA ĐƠN, TIP, ĐỘ HÀI LÒNG & NỘI TẠI BÀN/MÓN V2.2.2 (TÁCH KHỎI ACTION)
// ============================================================================

const ASIAN_CUISINES: ReadonlySet<CuisineId> = new Set([
  'vietnamese',
  'chinese',
  'japanese',
  'korean',
]);

export function isAsianCuisineRecipe(recipeId: string): boolean {
  const rec = RECIPE_MAP.get(recipeId);
  return Boolean(rec && ASIAN_CUISINES.has(rec.cuisine));
}

export function hasPhoenixBuddhaStocked(furniture: readonly PlacedFurniture[]): boolean {
  return furniture.some(
    (f) =>
      CATALOG_MAP.get(f.itemId)?.category === 'counter' &&
      f.counterState?.recipeId === 'gacha_phoenix_dish' &&
      (f.counterState.servingsRemaining ?? 0) > 0
  );
}

export interface CustomerPaymentExtras {
  tableActiveDinersCount?: number;
  satisfactionPct?: number;
  tableTipBonusPct?: number;
}

export interface ComputedCustomerBill {
  totalCoins: number;
  baseExp: number;
  koiBonus: number;
  omakaseTipPct: number;
  tipAmount: number;
  hadTip: boolean;
  extraStars: number;
  wellingtonCount: number;
  distinctCount: number;
  seasonalPlatesCount: number;
  isOceanTable: boolean;
  autoCleaned: boolean;
  usedMaiBoost: boolean;
}

export function computeCustomerBillBreakdown(
  table: PlacedFurniture | undefined,
  dishes: readonly OrderedDishItem[],
  furniture: readonly PlacedFurniture[],
  awakenedDishes: Readonly<Record<string, DishAwakeningBranch>>,
  isGoldenHour: boolean,
  isNobleCustomer: boolean,
  otherEatingTablesCount: number,
  nextServedCount: number,
  extras: CustomerPaymentExtras = {}
): ComputedCustomerBill {
  const tableMeta = table ? CATALOG_MAP.get(table.itemId) : undefined;
  const activeRealSeason = getActiveRealSeason(new Date());

  let baseCoins = 0;
  let baseExp = 0;
  let hasLobsterFeast = false;
  let hasAbalone = false;
  let wellingtonCount = 0;
  let royalTowerPlates = 0;
  let seasonalPlatesCount = 0;
  let awakeningTipBonus = 0;
  const distinctOrderIds = new Set<string>();

  for (const d of dishes) {
    const stampMult = d.goldenStamped ? 1.35 : 1;
    baseCoins += Math.round(d.unitPrice * stampMult) + (d.lastPlateBonusCoins ?? 0);
    baseExp += Math.round(2 * stampMult);
    distinctOrderIds.add(d.recipeId);
    if (d.recipeId === 'gacha_r2_dish') hasLobsterFeast = true;
    if (d.recipeId === 'gacha_g1_dish') hasAbalone = true;
    if (d.recipeId === 'gacha_g2_dish') wellingtonCount += 1;
    if (d.recipeId === 'ach_royal_seafood_tower') royalTowerPlates += 1;

    const rec = RECIPE_MAP.get(d.recipeId);
    if (rec?.seasonId && rec.seasonId === activeRealSeason) {
      seasonalPlatesCount += 1;
    }
    awakeningTipBonus = Math.max(awakeningTipBonus, getAwakeningTipBonusChance(awakenedDishes[d.recipeId]));
  }
  if (baseCoins <= 0) baseCoins = 12;

  if (hasLobsterFeast) baseExp = Math.round(baseExp * 1.25);
  // Tháp Hải Sản Hoàng Gia (Quà Thành tựu Bạch Kim): +20% EXP mỗi đĩa bán ra
  if (royalTowerPlates > 0) {
    baseExp = Math.round(baseExp * (1 + 0.2 * royalTowerPlates));
  }

  // Bàn Trầm Hương Omakase: +8% Tip mỗi món khác nhau (tối đa +32%)
  let omakaseTipPct = 0;
  if (tableMeta?.passiveId === 'kyoto_omakase_tip' && distinctOrderIds.size > 0) {
    omakaseTipPct = Math.min(32, distinctOrderIds.size * 8);
  }

  // Bàn Mái Vòm Santorini: khi có >= 4 khách cùng ngồi ăn tại bàn -> +22% Xu
  if (tableMeta?.passiveId === 'santorini_4group_22' && (extras.tableActiveDinersCount ?? 1) >= 4) {
    baseCoins = Math.round(baseCoins * 1.22);
  }
  if (tableMeta?.passiveId === 'royal_table_payroll') {
    baseCoins = Math.round(baseCoins * 1.3);
  }
  if (isGoldenHour) {
    baseCoins = Math.round(baseCoins * 1.2);
    baseExp = Math.round(baseExp * 1.3);
  }
  if (isNobleCustomer) baseExp = Math.round(baseExp * 1.25);
  if (hasAbalone && otherEatingTablesCount > 0) {
    baseCoins += Math.round(baseCoins * 0.1 * otherEatingTablesCount);
  }

  // Bàn Khải Hoàn Cẩm Thạch: khách gọi đủ 4 món khác nhau -> +1 Zing Sao & +20% EXP
  let extraStars = 0;
  if (tableMeta?.passiveId === 'ach_triumph_table_4combo' && distinctOrderIds.size >= 4) {
    extraStars += 1;
    baseExp = Math.round(baseExp * 1.2);
  }

  // Chị Mai Chợ Đêm: bàn vừa lau sạch giúp khách kế tiếp +20% EXP
  const usedMaiBoost = Boolean(table?.maiExpBoostNext);
  if (usedMaiBoost) baseExp = Math.round(baseExp * 1.2);

  const isOceanTable = tableMeta?.passiveId === 'ocean_table_x2exp';
  if (isOceanTable) baseExp *= 2;

  // Tính Tip: Cúp Michelin (+10% cơ hội), Tinh Luyện Mỹ Vị (+20% cơ hội), Omakase & Elena (+15% bảo đảm)
  const hasMichelin = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'ach_michelin_trophy');
  const randomTipChance = 0.12 + (hasMichelin ? 0.1 : 0) + awakeningTipBonus;
  const elenaTipPct = extras.tableTipBonusPct ?? 0;
  let tipAmount = 0;
  if (omakaseTipPct > 0) tipAmount += Math.round(baseCoins * (omakaseTipPct / 100));
  if (elenaTipPct > 0) tipAmount += Math.round(baseCoins * (elenaTipPct / 100));
  if (tipAmount === 0 && Math.random() < randomTipChance) {
    tipAmount += Math.max(2, Math.round(baseCoins * 0.12));
  }

  const hasKoi = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'koi_tenth_bonus');
  const koiBonus = hasKoi && nextServedCount % 10 === 0 ? Math.round((baseCoins + tipAmount) * 1.5) : 0;

  return {
    totalCoins: baseCoins + tipAmount + koiBonus,
    baseExp,
    koiBonus,
    omakaseTipPct,
    tipAmount,
    hadTip: tipAmount > 0,
    extraStars,
    wellingtonCount,
    distinctCount: distinctOrderIds.size,
    seasonalPlatesCount,
    isOceanTable,
    autoCleaned: tableMeta?.passiveId === 'auto_clean_60' && Math.random() < 0.6,
    usedMaiBoost,
  };
}
