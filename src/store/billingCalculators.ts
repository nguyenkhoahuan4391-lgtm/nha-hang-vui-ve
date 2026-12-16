import { CATALOG_MAP } from '../constants/starterData';
import { RECIPE_MAP } from '../data/recipes';
import { getAwakeningTipBonusChance } from '../engine/dishAwakening';
import { getActiveRealSeason } from '../engine/seasonEngine';
import { recordDiamondCounterSaleReplication } from '../engine/v224Mechanics';
import {
  getBrittanyGalaxyBonusMult,
  getCelestialOrbStatus,
  isBasicMenuRecipe,
} from '../engine/v225CelestialMechanics';
import {
  evaluateMuranoPlatesAtCheckout,
  getRoyalCounterExtraBuffForDish,
  hasVeniceChandelier,
  type MuranoMaskKind,
} from '../engine/veniceMechanics';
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

export function shouldPreserveSashimiServing(recipeId: string, roll = Math.random()): boolean {
  return recipeId === 'gacha_g3_dish' && roll < 0.15;
}

export function pickWeightedRecipeId(
  pool: readonly string[],
  spotlightRecipeId: string | null
): string {
  if (!spotlightRecipeId || !pool.includes(spotlightRecipeId)) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  let totalW = 0;
  for (const id of pool) totalW += id === spotlightRecipeId ? 2.5 : 1;
  let roll = Math.random() * totalW;
  for (const id of pool) {
    roll -= id === spotlightRecipeId ? 2.5 : 1;
    if (roll <= 0) return id;
  }
  return pool[pool.length - 1];
}

export function pullSinglePlateFromCounter(
  counter: PlacedFurniture,
  hasPhoenixAura: boolean,
  nowMs: number
): OrderedDishItem | null {
  const cs = counter.counterState;
  if (!cs || !cs.recipeId || cs.servingsRemaining <= 0) return null;
  const meta = CATALOG_MAP.get(counter.itemId);
  const asianBoost =
    hasPhoenixAura && cs.recipeId !== 'gacha_phoenix_dish' && isAsianCuisineRecipe(cs.recipeId);
  const unitPrice = asianBoost ? Math.round(cs.unitPrice * 1.12) : cs.unitPrice;
  const isSantoriniLast =
    meta?.passiveId === 'santorini_last_plate_100' && cs.servingsRemaining === 1;

  const item: OrderedDishItem = {
    recipeId: cs.recipeId,
    unitPrice,
    starLevel: cs.starLevel,
    goldenStamped: Boolean(cs.goldenStamped),
    lastPlateBonusCoins: isSantoriniLast ? unitPrice : 0,
    sourceCounterUid: counter.uid,
    fromMuranoCounter: meta?.passiveId === 'venice_murano_mask',
    fromRoyalCounter: Boolean(cs.royalBuffUntil && cs.royalBuffUntil > nowMs),
    tagineSlowBonus: cs.tagineSlowBonus ?? 0,
  };

  if (!shouldPreserveSashimiServing(cs.recipeId)) {
    cs.servingsRemaining -= 1;
    recordDiamondCounterSaleReplication(counter);
    if (cs.servingsRemaining <= 0) {
      cs.recipeId = null;
      cs.goldenStamped = false;
    }
  }
  return item;
}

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
  reluctantFallback?: boolean;
}

export interface ComputedCustomerBill {
  totalCoins: number;
  baseExp: number;
  koiBonus: number;
  omakaseTipPct: number;
  tipAmount: number;
  hadTip: boolean;
  extraStars: number;
  muranoMask: MuranoMaskKind | null;
  wellingtonCount: number;
  snakeheadCount: number;
  belugaCount: number;
  brittanyCount: number;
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
  extras: CustomerPaymentExtras = {},
  celestialCycleSec = 0
): ComputedCustomerBill {
  const tableMeta = table ? CATALOG_MAP.get(table.itemId) : undefined;
  const activeRealSeason = getActiveRealSeason(new Date());
  const veniceAmp = hasVeniceChandelier(furniture);
  const celestialOrb = getCelestialOrbStatus(furniture, celestialCycleSec);
  const isJupiterPhase = celestialOrb.active && celestialOrb.phase === 'jupiter';
  const brittanyMult = getBrittanyGalaxyBonusMult(furniture);

  let baseCoins = 0;
  let baseExp = 0;
  let hasLobsterFeast = false;
  let hasAbalone = false;
  let wellingtonCount = 0;
  let snakeheadCount = 0;
  let belugaCount = 0;
  let brittanyCount = 0;
  let royalTowerPlates = 0;
  let seasonalPlatesCount = 0;
  let awakeningTipBonus = 0;
  const distinctOrderIds = new Set<string>();

  for (const d of dishes) {
    const rec = RECIPE_MAP.get(d.recipeId);
    const stampMult = d.goldenStamped ? 1.35 : 1;
    const royalBuff = getRoyalCounterExtraBuffForDish(d, awakenedDishes[d.recipeId]);
    const isBrittany = d.recipeId === 'gacha_celestial_dish';
    const dishPriceBoost = isBrittany ? brittanyMult : isJupiterPhase && isBasicMenuRecipe(rec) ? 1.15 : 1;
    const dishExpBoost = isBrittany ? brittanyMult : 1;
    const effectivePrice =
      Math.round(d.unitPrice * stampMult * royalBuff.priceMult * dishPriceBoost) + (d.tagineSlowBonus ?? 0);
    baseCoins += effectivePrice + (d.lastPlateBonusCoins ?? 0);
    baseExp += Math.round(2 * stampMult * dishExpBoost);
    distinctOrderIds.add(d.recipeId);
    if (d.recipeId === 'gacha_r2_dish') hasLobsterFeast = true;
    if (d.recipeId === 'gacha_g1_dish') hasAbalone = true;
    if (d.recipeId === 'gacha_g2_dish') wellingtonCount += 1;
    if (d.recipeId === 'gacha_mekong_dish') snakeheadCount += 1;
    if (d.recipeId === 'gacha_diamond_dish') belugaCount += 1;
    if (isBrittany) brittanyCount += 1;
    if (d.recipeId === 'ach_royal_seafood_tower') royalTowerPlates += 1;

    if (rec?.seasonId && rec.seasonId === activeRealSeason) {
      seasonalPlatesCount += 1;
    }
    const plateTipChance =
      getAwakeningTipBonusChance(awakenedDishes[d.recipeId], veniceAmp) + royalBuff.tipChanceBonus;
    awakeningTipBonus = Math.max(awakeningTipBonus, plateTipChance);
  }
  if (baseCoins <= 0) baseCoins = 12;

  const murano = evaluateMuranoPlatesAtCheckout(dishes);
  baseCoins += murano.bonusCoins;
  baseExp += murano.bonusExp;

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

  // Bàn Khải Hoàn Cẩm Thạch + Mặt Nạ Sao Murano
  let extraStars = murano.bonusStars;
  if (tableMeta?.passiveId === 'ach_triumph_table_4combo' && distinctOrderIds.size >= 4) {
    extraStars += 1;
    baseExp = Math.round(baseExp * 1.2);
  }

  // Chị Mai Chợ Đêm: bàn vừa lau sạch giúp khách kế tiếp +20% EXP
  const usedMaiBoost = Boolean(table?.maiExpBoostNext);
  if (usedMaiBoost) baseExp = Math.round(baseExp * 1.2);

  const isOceanTable = tableMeta?.passiveId === 'ocean_table_x2exp';
  if (isOceanTable) baseExp *= 2;

  // Tính Tip: khách ăn tạm do chờ quá 30s (reluctantFallback) trả 100% Xu & EXP nhưng KHÔNG boa Tip
  const hasMichelin = furniture.some((f) => CATALOG_MAP.get(f.itemId)?.passiveId === 'ach_michelin_trophy');
  const randomTipChance = 0.12 + (hasMichelin ? 0.1 : 0) + awakeningTipBonus;
  const elenaTipPct = extras.tableTipBonusPct ?? 0;
  let tipAmount = 0;
  if (!extras.reluctantFallback) {
    if (omakaseTipPct > 0) tipAmount += Math.round(baseCoins * (omakaseTipPct / 100));
    if (elenaTipPct > 0) tipAmount += Math.round(baseCoins * (elenaTipPct / 100));
    if (tipAmount === 0 && Math.random() < randomTipChance) {
      tipAmount += Math.max(2, Math.round(baseCoins * 0.12));
    }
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
    muranoMask: murano.triggeredMask,
    wellingtonCount,
    snakeheadCount,
    belugaCount,
    brittanyCount,
    distinctCount: distinctOrderIds.size,
    seasonalPlatesCount,
    isOceanTable,
    autoCleaned: tableMeta?.passiveId === 'auto_clean_60' && Math.random() < 0.6,
    usedMaiBoost,
  };
}
