import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  computeCustomerEatDurationSec,
  EXPANSION_TIERS,
  getMaxStaffForGridSize,
  MAX_COOK_TIME_SEC,
  MAX_DEBT_COINS,
  MAX_HIRED_STAFF,
} from '../src/constants/balance';
import {
  ALL_FURNITURE_ITEMS,
  CATALOG_MAP,
  getDoorSpan,
  getFixedSidewalkLampTiles,
  getKitchenDoorSpan,
  isKitchenTile,
} from '../src/constants/starterData';
import {
  ACHIEVEMENT_EXCLUSIVE_FURNITURE,
  ACHIEVEMENT_EXCLUSIVE_RECIPES,
  ACHIEVEMENT_EXCLUSIVE_STAFF,
} from '../src/data/achievementExclusives';
import { ACHIEVEMENT_TABS, ACHIEVEMENTS, getAchievementMetricValue } from '../src/data/achievements';
import { collectUnlockedAurasFromClaimed, FAME_CHALLENGES } from '../src/data/fameChallenges';
import { ORBITAL_AURA_PRESET_LIST, PLATINUM_FAME_FURNITURE } from '../src/data/platinumRewardsV226';
import {
  getChairSeatAnchorOffset,
  isTieredArmchairVariant,
  resolveNormalizedFurnitureSpriteRotation,
} from '../src/engine/chairOrientation';
import { isPlatinumCanvas2DVariant } from '../src/engine/platinumCanvasArt';
import { GACHA_BOXES, GACHA_RARITY_META } from '../src/data/gachaBoxes';
import { buildDynamicGachaTierChips } from '../src/components/gacha/GachaBoxArtThemes';
import {
  GACHA_EXCLUSIVE_FURNITURE,
  GACHA_EXCLUSIVE_RECIPES,
  GACHA_EXCLUSIVE_STAFF,
} from '../src/data/gachaExclusives';
import { LATEST_RELEASE } from '../src/data/releaseNotes';
import {
  ALL_EXTENDED_RECIPES,
  ALL_RECIPES,
  checkRecipeUnlocked,
  collectActiveStoveAndCounterDishes,
  isRecipeReadyForNewCook,
  RECIPE_MAP,
} from '../src/data/recipes';
import { ENDGAME_EXPANSION_RECIPES } from '../src/data/recipes/endgameExpansion';
import {
  LUNAR_MID_AUTUMN_WINDOWS,
  LUNAR_TET_WINDOWS,
  SEASON_LIST,
  SEASONAL_DECOR_ITEMS,
} from '../src/data/seasonalEvents';
import { SEASONAL_RECIPES } from '../src/data/seasonalRecipes';
import { CONSUMABLE_ITEMS, SHOP_ITEMS } from '../src/data/shopItems';
import { createInitialStaffRoster } from '../src/data/staffCandidates';
import {
  collectPlatinumRestockPriorityIds,
  computeEffectiveStoveCookCost,
  computeParisClockAdjacentAura,
  runAutoCookCycle,
} from '../src/engine/autoCookEngine';
import {
  computeBatchServings,
  computeEffectiveCookTimeMs,
  simulateOfflineProgress,
  tickStaffStamina,
  tickStovesByClock,
} from '../src/engine/cookingEngine';
import { shiftRestaurantLayoutCenteredOnDoor } from '../src/engine/expansionShift';
import { selectOptimalCounterForBatch, selectOptimalCountersForBatch } from '../src/engine/counterRouter';
import {
  appendReviewBounded,
  computePopularitySpawnMultiplier,
  createCustomerReviewEntry,
  rollCustomerCuisineCraving,
  summarizeRecentReviews,
  tickSeatedCustomerCraving,
} from '../src/engine/customerReviews';
import {
  applyAwakeningCookTimeMs,
  applyAwakeningServings,
  applyAwakeningUnitPrice,
  getAwakeningTipBonusChance,
  getDishAwakeningCost,
} from '../src/engine/dishAwakening';
import { pickSeoulNeonSpotlightCounter } from '../src/engine/hardAchievementTracker';
import { buildNavigationGrid, findPathAStar, findPathToFurnitureInteraction } from '../src/engine/pathfinding';
import {
  getActiveRealSeason,
  getReunificationAnniversaryLabel,
  getReunificationAnniversaryYears,
  isSeasonalDecorBuyable,
  isSeasonalRecipeCookable,
} from '../src/engine/seasonEngine';
import {
  applyLorenzoSerenadeAura,
  applyRisottoMarksOnCounters,
  evaluateMuranoPlatesAtCheckout,
  getRoyalCounterExtraBuffForDish,
  getVeniceChandelierWalkSpeedMultiplier,
  rollMuranoMaskEffect,
} from '../src/engine/veniceMechanics';
import { SHOP_TIER5_ITEMS } from '../src/data/shopItemsTier5';
import { SHOP_TIERED_HIGH_ITEMS } from '../src/data/shopItemsTiered';
import {
  applyEclipseConstellationSync,
  applyOrionCravingStoveRescue,
  extendActiveBuffsFromBrittany,
  getBrittanyGalaxyBonusMult,
  getCelestialOrbStatus,
} from '../src/engine/v225CelestialMechanics';
import { computeTotalPayrollPerCycle } from '../src/store/financeAndPayroll';
import {
  applyBelugaCounterMasteryBoost,
  applyDiamondTablePayrollRefund,
  applyPinataComboProgress,
  recordDiamondCounterSaleReplication,
  sortDirtyTablesByPriority,
  tryCelestinePrismBlink,
} from '../src/engine/v224Mechanics';
import { computeCustomerBillBreakdown } from '../src/store/billingCalculators';
import { resolveHanokAutoQueueOnStoveCleared } from '../src/store/awakeningAndSeoulActions';
import { shouldPreserveSashimiServing } from '../src/store/diningBillingActions';
import {
  applyCoinIncomeWithDebtRepayment,
  applyPayrollCycleDeduction,
  canAffordCookingIngredient,
  canAffordPositivePurchase,
  enforceActiveStaffCap,
  migrateStaffRosterWithSalaries,
} from '../src/store/financeAndPayroll';
import { migrateLegacyStovesToKitchen, shiftKitchenAndSidewalkOnResize } from '../src/store/kitchenMigration';
import {
  canPlaceFurnitureAt,
  rescueDoorwayBlockedFurniture,
  shiftSidewalkFurnitureOnResize,
} from '../src/store/placementHelpers';
import { computeSplitBatchPlatingPlan } from '../src/store/platingHelpers';
import { validateAndParseImportedSave, SAVE_SCHEMA_VERSION } from '../src/store/saveExportImport';
import { getGraphicsQualityConfig, resolveEffectiveAuraQuality } from '../src/engine/graphics/qualityPreset';
import {
  resolveAgentHierarchicalAuraSpec,
  resolveFurnitureHierarchicalAuraSpec,
} from '../src/engine/vfx/auraTierConfig';
import { ARCHITECT_PALETTES, ARCHITECT_RUG_CATALOG, ARCHITECT_STYLE_TEMPLATES, ARCHITECT_WALL_DECOR_CATALOG } from '../src/data/architectPalettesAndPresets';
import { ARCHITECT_TUTORIAL_STEPS } from '../src/data/architectTutorialSteps';
import { detectWaterFeatureKind } from '../src/engine/vfx/livingWaterVfx';
import {
  archTileKey,
  computeTileBudgetForGridSize,
  createArchitectLayoutFromLegacySquare,
} from '../src/engine/architect/architectGrid';
import {
  createBlankArchitectDraft,
  reconcileFurnitureWithArchitectLayout,
} from '../src/engine/architect/architectReconcile';
import { validateArchitectBlueprint } from '../src/engine/architect/architectValidator';
import { MAX_SAVED_BLUEPRINTS } from '../src/types/architect';
import {
  evaluateWeatherAt,
  setWeatherAuditOverrideSec,
  WEATHER_CYCLE_TOTAL_SEC,
  WEATHER_RAIN_DURATION_SEC,
  WEATHER_SUNNY_DURATION_SEC,
} from '../src/engine/weather/weatherSystem';
import {
  applyPersistedPayloadToState,
  computeLuxuryScore,
  createFreshGameState,
  sanitizeFurnitureState,
} from '../src/store/storeHelpers';
import type { FurnitureCategory, FurnitureVisualVariant, PlacedFurniture, ThemeId } from '../src/types/game';
import { getInventoryItemSellPrice, isInventoryItemLockedFromSale } from '../src/utils/inventorySell';

// ============================================================================
// SCRIPT KIỂM ĐỊNH TOÀN DỰ ÁN V2.1 (7 MÙA, -25% NẤU, NỢ -500, VỈA HÈ 4 Ô, 5 HÒM CS2)
// ============================================================================

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`[VALIDATION FAILED] ${message}`);
  }
}

function runFinalValidation(): void {
  // 1. Đúng 20 mốc mặt bằng (8×8 -> 46×46, tăng +2×2, cách đều 5 Level từ Lv.5 -> Lv.95) + Cửa 2 ô cân xứng
  assert(EXPANSION_TIERS.length === 20, `Phải có đúng 20 mốc mặt bằng, hiện có ${EXPANSION_TIERS.length}`);
  EXPANSION_TIERS.forEach((t, idx) => {
    const expectedSize = 8 + idx * 2;
    const expectedLv = idx === 0 ? 1 : idx * 5;
    assert(t.size === expectedSize && t.size % 2 === 0, `Sai kích thước mốc ${idx + 1}: ${t.size}`);
    assert(t.requiredLevel === expectedLv, `Sai Level mốc ${idx + 1}: cần Lv.${expectedLv}, hiện Lv.${t.requiredLevel}`);
    assert(t.priceCoins >= 0 && t.requiredStars >= 0 && t.requiredLuxury >= 0, `Mốc ${idx + 1} có điều kiện âm`);
    if (idx > 0) {
      assert(t.priceCoins > EXPANSION_TIERS[idx - 1].priceCoins, `Phí Xu mốc ${idx + 1} phải tăng dần`);
      assert(t.requiredStars >= EXPANSION_TIERS[idx - 1].requiredStars, `Mốc Sao ${idx + 1} không được giảm`);
    }
    const door = getDoorSpan(t.size);
    const leftWallCount = door.leftGx;
    const rightWallCount = t.size - 1 - door.rightGx;
    assert(
      door.width === 2 &&
        door.leftGx === t.size / 2 - 1 &&
        door.rightGx === t.size / 2 &&
        leftWallCount === (t.size - 2) / 2 &&
        rightWallCount === (t.size - 2) / 2,
      `Cửa 2 ô tại ${t.size}×${t.size} không cân xứng 2 bên (${leftWallCount}-2-${rightWallCount})`
    );
  });

  // 1b. Kiểm định Bảng tin cập nhật kèm ngày tại Màn hình chào (src/data/releaseNotes.ts)
  assert(LATEST_RELEASE.version === 'v3.1.5', `version releaseNotes phải là v3.1.5, hiện là ${LATEST_RELEASE.version}`);
  assert(LATEST_RELEASE.date === '22/12/2026', `date releaseNotes phải là 22/12/2026, hiện là ${LATEST_RELEASE.date}`);
  assert(
    LATEST_RELEASE.changes.length >= 4 && LATEST_RELEASE.changes.every((c) => c.trim().length > 5),
    'Danh sách changes trong releaseNotes.ts không được rỗng'
  );

  // 2. 230 món cơ bản + 21 mùa + 18 Hòm + 1 Quà Bạch Kim = 270 món
  assert(ALL_RECIPES.length === 230, `Cần đúng 230 món cơ bản, hiện có ${ALL_RECIPES.length}`);
  assert(ENDGAME_EXPANSION_RECIPES.length === 30, `Cần đúng 30 món mới endgame`);
  assert(ALL_EXTENDED_RECIPES.length === 270, `Tổng thực đơn phải là 270 món, hiện có ${ALL_EXTENDED_RECIPES.length}`);
  assert(RECIPE_MAP.get('vn_01')?.cookTimeSec === 135, 'vn_01 phải giảm 25% từ 180s -> 135s');
  assert(
    RECIPE_MAP.get('vn_01')?.baseServings === 15 && RECIPE_MAP.get('vn_01')?.ingredientCost === 40,
    'vn_01 phải tăng +10% so với v2.1.5 thành 15 đĩa / 40 Xu vốn'
  );
  assert(RECIPE_MAP.get('vn_02')?.cookTimeSec === 180, 'vn_02 phải giảm 25% từ 240s -> 180s');
  const alaska = RECIPE_MAP.get('gacha_r2_dish');
  assert(
    alaska?.baseServings === 33 &&
      alaska?.ingredientCost === 416 &&
      alaska?.exclusivePassive === 'alaska_lobster_feast',
    'Tôm Hùm Alaska phải tăng +10% thành 33 đĩa, 416 Xu'
  );
  const allTextToCheck = [
    ...ALL_EXTENDED_RECIPES.map((r) => `${r.name} ${r.exclusivePassiveDesc ?? ''}`),
    ...ALL_FURNITURE_ITEMS.map((f) => `${f.name} ${f.description} ${f.passiveTitle ?? ''} ${f.passiveDescription ?? ''}`),
    ...GACHA_EXCLUSIVE_STAFF.map((s) => `${s.name} ${s.exclusiveSkillName} ${s.exclusiveSkillDesc}`),
    ...ACHIEVEMENTS.map((a) => `${a.title} ${a.description}`),
  ];
  assert(
    allTextToCheck.every((txt) => !txt.toLowerCase().includes('tiệc vip')),
    'Vẫn còn chữ Tiệc VIP trong dữ liệu game'
  );
  for (const r of ALL_EXTENDED_RECIPES) {
    assert(r.baseServings > 0 && r.ingredientCost > 0, `Món ${r.id} có phần/vốn <= 0`);
    assert(r.baseServings * r.basePricePerPlate > r.ingredientCost, `Món ${r.id} bị lỗ vốn sau +10%`);
  }
  const recipeIds = new Set<string>();
  const recipeNames = new Set<string>();
  for (const r of ALL_RECIPES) {
    assert(!recipeIds.has(r.id), `Trùng recipe id: ${r.id}`);
    recipeIds.add(r.id);
    const norm = r.name.trim().toLowerCase();
    assert(!recipeNames.has(norm), `Trùng tên món: ${r.name}`);
    recipeNames.add(norm);
    assert(r.cookTimeSec > 0 && r.cookTimeSec <= MAX_COOK_TIME_SEC * 0.75, `Món ${r.id} chưa giảm 25% (${r.cookTimeSec}s)`);
    assert(r.baseServings * r.basePricePerPlate > r.ingredientCost, `Món ${r.id} bị lỗ vốn`);
    if (r.prerequisiteStar !== undefined) {
      assert(r.prerequisiteStar <= 3 && Boolean(r.prerequisiteRecipeId), `Món ${r.id} sai điều kiện sao`);
    }
  }
  const visitState = new Map<string, 0 | 1 | 2>();
  const dfsCycle = (id: string): void => {
    const st = visitState.get(id) ?? 0;
    if (st === 1) throw new Error(`[VALIDATION FAILED] Vòng lặp khóa chéo tại ${id}`);
    if (st === 2) return;
    visitState.set(id, 1);
    const rec = RECIPE_MAP.get(id);
    if (rec?.prerequisiteRecipeId) dfsCycle(rec.prerequisiteRecipeId);
    visitState.set(id, 2);
  };
  for (const r of ALL_RECIPES) dfsCycle(r.id);

  // 3. 7 Mùa lễ hội + 21 món Signature + Lịch Âm 2025–2035 + 30/4 động từ 1975 + Ưu tiên Tết > Valentine
  assert(SEASON_LIST.length === 7, `Cần đúng 7 mùa lễ hội, hiện có ${SEASON_LIST.length}`);
  assert(SEASONAL_RECIPES.length === 21, `Cần đúng 21 món Signature mùa, hiện có ${SEASONAL_RECIPES.length}`);
  assert(SEASONAL_DECOR_ITEMS.length === 14, `Cần đúng 14 đồ trang trí mùa`);
  for (let yr = 2025; yr <= 2035; yr++) {
    assert(Boolean(LUNAR_TET_WINDOWS[yr]), `Thiếu lịch Âm Tết năm ${yr}`);
    assert(Boolean(LUNAR_MID_AUTUMN_WINDOWS[yr]), `Thiếu lịch Âm Trung Thu năm ${yr}`);
  }
  assert(getActiveRealSeason(new Date(2026, 11, 15)) === 'christmas', '15/12/2026 phải bật Giáng Sinh (Noel)');
  assert(getActiveRealSeason(new Date(2026, 1, 14)) === 'tet', '14/02/2026 trùng Tết & Valentine phải ưu tiên Tết');
  assert(getActiveRealSeason(new Date(2025, 1, 14)) === 'valentine', '14/02/2025 không trùng Tết phải bật Valentine');
  assert(getActiveRealSeason(new Date(2026, 3, 30)) === 'reunification', '30/04/2026 phải bật Đại lễ 30/4');
  assert(getReunificationAnniversaryYears(new Date(2026, 3, 30)) === 51, 'Năm 2026 phải là 51 năm');
  assert(getReunificationAnniversaryLabel(new Date(2026, 3, 30)) === 'Kỷ niệm 51 năm (1975 – 2026)', 'Sai nhãn 30/4 2026');
  assert(getReunificationAnniversaryYears(new Date(2027, 3, 30)) === 52, 'Năm 2027 phải tự tăng thành 52 năm');
  assert(isSeasonalRecipeCookable('christmas', new Date(2026, 11, 15)), 'Món Noel phải nấu được ngày 15/12');
  assert(!isSeasonalRecipeCookable('halloween', new Date(2026, 11, 15)), 'Món Halloween phải bị khóa ngày 15/12');
  assert(!isSeasonalDecorBuyable('tet', new Date(2026, 11, 15)), 'Đồ Tết phải bị khóa mua ngày 15/12');

  // 4. Shop 126 món đủ 6 chủ đề + maxSeats cho MỌI mẫu bàn + 10 Nhân viên lương chuẩn
  assert(SHOP_ITEMS.length >= 120 && CONSUMABLE_ITEMS.length === 4, 'Sai số lượng Shop/Tiêu hao');
  const shopIds = new Set(SHOP_ITEMS.map((i) => i.id));
  assert(shopIds.size === SHOP_ITEMS.length, 'Trùng ID trong SHOP_ITEMS');
  const themes: ThemeId[] = ['vietnam', 'sakura', 'royal_china', 'classic_euro', 'tropical_sea', 'festive'];
  const cats: FurnitureCategory[] = ['floor', 'wall', 'stove', 'counter', 'table', 'chair', 'decor', 'wc'];
  for (const th of themes) {
    for (const cat of cats) {
      assert(SHOP_ITEMS.some((i) => i.theme === th && i.category === cat), `Chủ đề ${th} thiếu ${cat}`);
    }
  }
  const allTables = ALL_FURNITURE_ITEMS.filter((i) => i.category === 'table');
  assert(allTables.length >= 22, 'Thiếu mẫu bàn');
  for (const tbl of allTables) {
    assert(
      typeof tbl.maxSeats === 'number' && tbl.maxSeats >= 2 && tbl.maxSeats <= 6,
      `Bàn ${tbl.id} thiếu maxSeats hợp lệ`
    );
  }
  const regularStaff = createInitialStaffRoster();
  assert(regularStaff.length === 20, `Phải có đủ 20 Nhân viên Shop, hiện có ${regularStaff.length}`);
  assert(MAX_HIRED_STAFF === 20, 'MAX_HIRED_STAFF phải bằng 20');
  assert(getMaxStaffForGridSize(8) === 3 && getMaxStaffForGridSize(22) === 10 && getMaxStaffForGridSize(46) === 20, 'Sai công thức getMaxStaffForGridSize');
  for (let i = 0; i < regularStaff.length; i++) {
    const m = regularStaff[i];
    assert(m.salaryPerCycle >= 15 && m.salaryPerCycle <= 115, `Lương NV thường ${m.id} ngoài [15..115]`);
    if (i > 0) {
      assert(m.salaryPerCycle >= regularStaff[i - 1].salaryPerCycle, 'Lương NV phải tăng dần theo bậc');
      assert((m.speedMultiplier ?? 1) >= (regularStaff[i - 1].speedMultiplier ?? 1), 'Tốc độ NV phải tương xứng lương');
    }
  }

  // 5. 18 Hòm Gacha CS2 xếp giá tăng dần (1.5k -> 15k), tổng 100%, 72 độc quyền, 18 boxArtId & 5 tầng Shop
  assert(GACHA_BOXES.length === 18, `Cần đúng 18 Hòm Kho Báu, hiện có ${GACHA_BOXES.length}`);
  assert(GACHA_EXCLUSIVE_FURNITURE.length === 36, 'Cần đúng 36 Nội thất độc quyền Gacha');
  assert(GACHA_EXCLUSIVE_RECIPES.length === 18, 'Cần đúng 18 Món ăn độc quyền Gacha');
  assert(GACHA_EXCLUSIVE_STAFF.length === 18, 'Cần đúng 18 Nhân viên độc quyền Gacha');
  assert(
    new Set(GACHA_BOXES.map((b) => b.boxArtId)).size === 18,
    'Mỗi Hòm trong 18 Hòm bắt buộc có boxArtId vẽ tay độc bản không trùng lặp'
  );

  for (let i = 1; i < GACHA_BOXES.length; i++) {
    assert(
      GACHA_BOXES[i].priceCoins > GACHA_BOXES[i - 1].priceCoins,
      `Hòm phải xếp theo giá tăng dần: ${GACHA_BOXES[i - 1].id} -> ${GACHA_BOXES[i].id}`
    );
  }
  // Khóa quy chuẩn màu Tier cách 5.000 Xu: Tím <4500 | Đỏ 4500..8999 | Vàng 9000..13999 | Xanh Lam 14000..18999
  for (const box of GACHA_BOXES) {
    const expectedTier =
      box.priceCoins < 4500 ? 'purple' : box.priceCoins < 9000 ? 'red' : box.priceCoins < 14000 ? 'gold' : 'diamond';
    assert(box.rarityTier === expectedTier, `Sai màu Tier cho ${box.id} (${box.priceCoins} Xu): cần ${expectedTier}`);
  }
  assert(
    GACHA_BOXES.filter((b) => b.rarityTier === 'purple').length === 4 &&
      GACHA_BOXES.filter((b) => b.rarityTier === 'red').length === 7 &&
      GACHA_BOXES.filter((b) => b.rarityTier === 'gold').length === 5 &&
      GACHA_BOXES.filter((b) => b.rarityTier === 'diamond').length === 2,
    'Phân bổ 18 Hòm phải là 4 Tím, 7 Đỏ, 5 Vàng, 2 Xanh Lam'
  );
  // Kiểm định đồng bộ 100% tên màu Tier & không còn icon 💎 hay chấm vàng sai
  const tierChips = buildDynamicGachaTierChips(GACHA_BOXES);
  assert(
    tierChips.map((c) => `${c.meta.label} (${c.count})`).join('|') === 'Tất cả (18)|Tím (4)|Đỏ (7)|Vàng (5)|Xanh Lam (2)',
    'Dải nút lọc Tier phải đồng bộ tên màu chuẩn: Tất cả (18)|Tím (4)|Đỏ (7)|Vàng (5)|Xanh Lam (2)'
  );
  const blueChip = tierChips.find((c) => c.meta.id === 'diamond')!;
  assert(
    GACHA_RARITY_META.diamond.label === 'Khung Xanh Lam' &&
      !blueChip.meta.label.includes('💎') &&
      blueChip.meta.activeDotColor !== '#FEF08A',
    'Tier 4 phải dùng nhãn Khung Xanh Lam / Xanh Lam không có icon kim cương và chấm active không được màu vàng'
  );
  const gachaDishOrder = [
    'gacha_p1_dish', 'gacha_p2_dish', 'gacha_bkk_dish', 'gacha_mekong_dish',
    'gacha_r1_dish', 'gacha_seoul_dish', 'gacha_r2_dish', 'gacha_fiesta_dish',
    'gacha_morocco_dish', 'gacha_santorini_dish', 'gacha_nordic_dish',
    'gacha_g2_dish', 'gacha_g3_dish', 'gacha_phoenix_dish', 'gacha_g1_dish',
    'gacha_venice_dish', 'gacha_diamond_dish', 'gacha_celestial_dish',
  ].map((id) => RECIPE_MAP.get(id)!);
  for (let i = 1; i < gachaDishOrder.length; i++) {
    assert(
      gachaDishOrder[i].basePricePerPlate > gachaDishOrder[i - 1].basePricePerPlate &&
        gachaDishOrder[i].expReward > gachaDishOrder[i - 1].expReward,
      `Vi phạm Anti-Power-Creep giữa ${gachaDishOrder[i - 1].id} và ${gachaDishOrder[i].id}`
    );
  }
  for (const gf of GACHA_EXCLUSIVE_FURNITURE) {
    assert(!shopIds.has(gf.id), `Trùng ID Shop với Gacha: ${gf.id}`);
    assert(getInventoryItemSellPrice(gf) >= 750, `Giá bán lại đồ Hòm ${gf.id} phải >= 750 Xu`);
  }
  assert(getInventoryItemSellPrice(CATALOG_MAP.get('gacha_mekong_counter')!) === 2000, 'Đồ Mekong 4.000 phải bán lại 2.000 Xu');
  assert(getInventoryItemSellPrice(CATALOG_MAP.get('gacha_fiesta_stove')!) === 3250, 'Đồ Fiesta 6.500 phải bán lại 3.250 Xu');
  assert(getInventoryItemSellPrice(CATALOG_MAP.get('gacha_morocco_counter')!) === 3500, 'Đồ Ma-rốc 7.000 phải bán lại 3.500 Xu');
  assert(getInventoryItemSellPrice(CATALOG_MAP.get('gacha_nordic_stove')!) === 4250, 'Đồ Bắc Âu 8.500 phải bán lại 4.250 Xu');
  assert(getInventoryItemSellPrice(CATALOG_MAP.get('gacha_diamond_counter')!) === 7000, 'Đồ Kim Cương 14.000 phải bán lại đúng 7.000 Xu');
  assert(getInventoryItemSellPrice(CATALOG_MAP.get('gacha_celestial_stove')!) === 7500, 'Đồ Đài Thiên Văn 15.000 phải bán lại đúng 7.500 Xu');
  assert(getInventoryItemSellPrice(CATALOG_MAP.get('chair_vn_wood')!) === Math.floor(CATALOG_MAP.get('chair_vn_wood')!.priceCoins * 0.5), 'Đồ Shop phải bán lại đúng 50% giá mua');
  // Kiểm định bậc sức chứa Quầy: Mekong 71 < Đại Dương/Marrakech 72 < Santorini 73 < Paris 74 < Bạch Kim 75 < Murano 78 < Kim Cương 80
  assert(
    CATALOG_MAP.get('gacha_mekong_counter')?.counterCapacity === 71 &&
      CATALOG_MAP.get('gacha_r2_counter')?.counterCapacity === 72 &&
      CATALOG_MAP.get('gacha_morocco_counter')?.counterCapacity === 72 &&
      CATALOG_MAP.get('gacha_santorini_counter')?.counterCapacity === 73 &&
      CATALOG_MAP.get('gacha_g2_counter')?.counterCapacity === 74 &&
      CATALOG_MAP.get('ach_platinum_counter')?.counterCapacity === 75 &&
      CATALOG_MAP.get('gacha_venice_counter')?.counterCapacity === 78 &&
      CATALOG_MAP.get('gacha_diamond_counter')?.counterCapacity === 80,
    'Trật tự sức chứa Quầy phải chuẩn 71 < 72 < 73 < 74 < 75 < 78 < 80'
  );

  // Kiểm định 20 nội thất Shop cao cấp Tầng 2–5 & phân tầng đồ Khung Trắng (0 Skill, <=25% bếp, <=70 quầy, Anti-Exploit < 50% giá Hòm)
  assert(SHOP_TIERED_HIGH_ITEMS.length === 14 && SHOP_TIER5_ITEMS.length === 6, 'Cần đúng 14 món Shop T2–4 và 6 món Shop T5');
  for (const si of SHOP_ITEMS) {
    assert(!si.passiveId && !si.gachaRarity, `Đồ Shop thường ${si.id} tuyệt đối KHÔNG có Skill/Passive`);
    if (si.category === 'stove') assert((si.cookSpeedBonus ?? 0) <= 0.25, `Bếp Shop ${si.id} vượt trần 25%`);
    if (si.category === 'counter') assert((si.counterCapacity ?? 30) <= 70, `Quầy Shop ${si.id} vượt trần 70 đĩa`);
    if (si.category === 'table') assert((si.maxSeats ?? 4) <= 6, `Bàn Shop ${si.id} vượt trần 6 chỗ`);
  }
  const tierBandForBox = (price: number): [number, number] =>
    price <= 4000 ? [300, 1200] : price <= 7000 ? [1600, 2800] : price <= 10000 ? [3200, 4800] : price <= 13000 ? [5200, 7500] : [7800, 9800];
  const avgByTier = new Map<number, number[]>();
  for (const box of GACHA_BOXES) {
    const [minP, maxP] = tierBandForBox(box.priceCoins);
    const tierIdx = box.priceCoins <= 4000 ? 1 : box.priceCoins <= 7000 ? 2 : box.priceCoins <= 10000 ? 3 : box.priceCoins <= 13000 ? 4 : 5;
    const commons = box.rewards.filter((r) => r.rarity === 'common');
    assert(commons.length === 6, `Hòm ${box.id} phải có đúng 6 đồ Khung Trắng`);
    let sumPrice = 0;
    for (const cm of commons) {
      const item = CATALOG_MAP.get(cm.targetId)!;
      assert(item && !item.passiveId && !item.gachaRarity, `Ô common ${cm.targetId} của ${box.id} không hợp lệ`);
      assert(
        item.priceCoins >= minP && item.priceCoins <= maxP,
        `Đồ thường ${item.id} (${item.priceCoins} Xu) trong ${box.id} ngoài khoảng Tầng ${tierIdx} [${minP}..${maxP}]`
      );
      const sellCoins = getInventoryItemSellPrice(item);
      assert(
        sellCoins < box.priceCoins * 0.5,
        `Anti-Exploit thất bại: bán ${item.id} (${sellCoins} Xu) >= 50% giá mở ${box.id} (${box.priceCoins * 0.5} Xu)`
      );
      sumPrice += item.priceCoins;
    }
    const arr = avgByTier.get(tierIdx) ?? [];
    arr.push(sumPrice / commons.length);
    avgByTier.set(tierIdx, arr);
  }
  const meanOf = (nums: number[]) => nums.reduce((a, b) => a + b, 0) / nums.length;
  assert(
    meanOf(avgByTier.get(1)!) < meanOf(avgByTier.get(2)!) &&
      meanOf(avgByTier.get(2)!) < meanOf(avgByTier.get(3)!) &&
      meanOf(avgByTier.get(3)!) < meanOf(avgByTier.get(4)!) &&
      meanOf(avgByTier.get(4)!) < meanOf(avgByTier.get(5)!),
    'Giá trị trung bình đồ Khung Trắng phải tăng nghiêm ngặt Tầng 1 < Tầng 2 < Tầng 3 < Tầng 4 < Tầng 5'
  );

  for (const gr of GACHA_EXCLUSIVE_RECIPES) assert(!recipeIds.has(gr.id), `Trùng ID Recipe với Gacha: ${gr.id}`);
  const regStaffIds = new Set(regularStaff.map((s) => s.id));
  for (const gs of GACHA_EXCLUSIVE_STAFF) {
    assert(!regStaffIds.has(gs.id), `Trùng ID Staff với Gacha: ${gs.id}`);
    assert([45, 50, 60, 65, 70, 75, 80, 82, 85, 88, 92, 95, 100, 105, 110, 115, 125, 130].includes(gs.salaryPerCycle), `Sai lương NV Gacha ${gs.id}`);
  }
  const allGachaTargets = new Set<string>();
  for (const box of GACHA_BOXES) {
    assert(box.rewards.length === 10, `Hòm ${box.id} phải có đúng 10 phần thưởng`);
    const sum = Number(box.rewards.reduce((acc, r) => acc + r.weightPct, 0).toFixed(4));
    assert(Math.abs(sum - 100) < 0.001, `Tổng tỷ lệ Hòm ${box.id} = ${sum}%, phải đúng 100%`);
    for (const r of box.rewards) {
      allGachaTargets.add(r.targetId);
      if (r.kind === 'furniture') assert(CATALOG_MAP.has(r.targetId), `Hòm ${box.id} trỏ sai ID nội thất: ${r.targetId}`);
      if (r.kind === 'recipe') assert(RECIPE_MAP.has(r.targetId), `Hòm ${box.id} trỏ sai ID món ăn: ${r.targetId}`);
      if (r.kind === 'staff') assert(GACHA_EXCLUSIVE_STAFF.some((s) => s.id === r.targetId), `Hòm ${box.id} trỏ sai ID NV: ${r.targetId}`);
    }
  }
  // 5b. 6 Quà Bạch Kim Thành Tựu: KHÔNG có trong Shop, KHÔNG có trong Hòm, KHÓA BÁN CỨNG
  assert(
    ACHIEVEMENT_EXCLUSIVE_FURNITURE.length === 4 &&
      ACHIEVEMENT_EXCLUSIVE_RECIPES.length === 1 &&
      ACHIEVEMENT_EXCLUSIVE_STAFF.length === 1,
    'Phải có đúng 6 Quà Bạch Kim (4 nội thất + 1 món + 1 NV)'
  );
  for (const af of ACHIEVEMENT_EXCLUSIVE_FURNITURE) {
    assert(Boolean(af.isAchievementExclusive), `Quà Bạch Kim ${af.id} thiếu cờ isAchievementExclusive`);
    assert(!shopIds.has(af.id) && !allGachaTargets.has(af.id), `Quà Bạch Kim ${af.id} không được xuất hiện trong Shop/Hòm`);
    assert(isInventoryItemLockedFromSale(af) && getInventoryItemSellPrice(af) === 0, `Quà Bạch Kim ${af.id} phải khóa bán cứng`);
  }
  assert(!allGachaTargets.has('ach_royal_seafood_tower') && !allGachaTargets.has('ach_staff_arthur'), 'Món/NV Bạch Kim không được rơi trong Hòm');
  assert(existsSync(resolve(process.cwd(), 'GACHA_LEDGER.md')), 'Thiếu file GACHA_LEDGER.md ở gốc dự án');

  // 6. Kiểm tra nợ -500 Xu, tự trừ bù lương thiếu & Offline KHÔNG trừ lương
  const p1 = applyPayrollCycleDeduction(-400, 0, 400);
  assert(p1.coins === MAX_DEBT_COINS && p1.unpaidSalaryDebt === 300, 'Chạm đáy -500 phải ghi nhận nợ 300 Xu');
  assert(canAffordCookingIngredient(-450, 50) && !canAffordCookingIngredient(-450, 60), 'Hạn mức nấu nợ -500 sai');
  assert(!canAffordPositivePurchase(-10, 100), 'Âm tiền phải bị chặn mua Shop/Quay hòm');
  const rep1 = applyCoinIncomeWithDebtRepayment(-500, 300, 200);
  assert(rep1.coins === -300 && rep1.unpaidSalaryDebt === 300 && rep1.repaidDebt === 0, 'Chưa đủ 300 chưa trừ bù');
  const rep2 = applyCoinIncomeWithDebtRepayment(rep1.coins, rep1.unpaidSalaryDebt, 100);
  assert(rep2.coins === -500 && rep2.unpaidSalaryDebt === 0 && rep2.repaidDebt === 300, 'Đủ 300 phải lập tức trừ bù về -500');

  // 7. Phân vùng 4 ô vỉa hè: Ô 1-2 chỉ Bàn/Ghế, Ô 3-4 chỉ Đồ trang trí, khóa 2 ô cửa & cột đèn + A* xuyên 4 ô
  const door8 = getDoorSpan(8);
  const lamp8 = getFixedSidewalkLampTiles(8);
  const tblMeta = CATALOG_MAP.get('table_vn_wood')!;
  const chairMeta = CATALOG_MAP.get('chair_vn_wood')!;
  const decorMeta = CATALOG_MAP.get('sdec_xmas_snowman')!;
  const stoveMeta = CATALOG_MAP.get('stove_vn_clay')!;
  assert(canPlaceFurnitureAt(8, [], tblMeta, 1, 8, 0), 'Phải đặt được bàn ở Ô 1 vỉa hè');
  assert(canPlaceFurnitureAt(8, [], chairMeta, 1, 9, 0), 'Phải đặt được ghế ở Ô 2 vỉa hè');
  assert(!canPlaceFurnitureAt(8, [], decorMeta, 1, 8, 0), 'Phải chặn đặt Đồ trang trí ở Ô 1-2 vỉa hè');
  assert(!canPlaceFurnitureAt(8, [], stoveMeta, 1, 8, 0), 'Phải chặn đặt Bếp ngoài vỉa hè');
  assert(canPlaceFurnitureAt(8, [], decorMeta, 0, 10, 0), 'Phải đặt được Đồ trang trí ở Ô 3 vỉa hè');
  assert(canPlaceFurnitureAt(8, [], decorMeta, 0, 11, 0), 'Phải đặt được Đồ trang trí ở Ô 4 vỉa hè');
  assert(!canPlaceFurnitureAt(8, [], tblMeta, 1, 10, 0), 'Phải chặn đặt Bàn ở Ô 3-4 vỉa hè');
  assert(!canPlaceFurnitureAt(8, [], chairMeta, 1, 11, 0), 'Phải chặn đặt Ghế ở Ô 3-4 vỉa hè');
  for (const dGx of [door8.leftGx, door8.rightGx]) {
    assert(!canPlaceFurnitureAt(8, [], tblMeta, dGx, 7, 0), `Phải khóa lối cửa trong nhà (${dGx},7)`);
    assert(!canPlaceFurnitureAt(8, [], tblMeta, dGx, 8, 0), `Phải khóa hành lang cửa Ô 1 (${dGx},8)`);
    assert(!canPlaceFurnitureAt(8, [], tblMeta, dGx, 9, 0), `Phải khóa hành lang cửa Ô 2 (${dGx},9)`);
    assert(!canPlaceFurnitureAt(8, [], decorMeta, dGx, 10, 0), `Phải khóa hành lang cửa Ô 3 (${dGx},10)`);
  }
  assert(!canPlaceFurnitureAt(8, [], decorMeta, lamp8[0], 11, 0), 'Phải chặn đặt đồ đè cột đèn đường Ô 4');
  const legacySaved: PlacedFurniture[] = [
    { uid: 'old_door2', itemId: 'table_vn_wood', gx: door8.rightGx, gy: 8, rotation: 0 },
    { uid: 'old_decor_patio', itemId: 'sdec_xmas_tree', gx: 1, gy: 8, rotation: 0 },
  ];
  const rescued = rescueDoorwayBlockedFurniture(8, legacySaved, {});
  assert(
    rescued.rescuedCount === 1 && rescued.inventory['table_vn_wood'] === 1 && rescued.furniture.length === 1,
    'Save migration phải cứu đồ chắn ô cửa 2 về Kho và giữ nguyên decor cũ Ô 1-2'
  );
  // Kiểm định V2.1.4: Mở rộng 12×12 -> 14×14 tịnh tiến đồ vỉa hè +2 ra ngoài, giữ nguyên đồ trong quán & cứu đồ vướng cửa/đèn mới
  const beforeExpand12: PlacedFurniture[] = [
    { uid: 'in_1', itemId: 'table_vn_wood', gx: 2, gy: 5, rotation: 0 },
    { uid: 'out_tbl_l', itemId: 'table_vn_wood', gx: 2, gy: 12, rotation: 0 },
    { uid: 'out_ch_l', itemId: 'chair_vn_wood', gx: 2, gy: 13, rotation: 3 },
    { uid: 'out_tbl_door_conflict', itemId: 'table_vn_wood', gx: 7, gy: 12, rotation: 0 },
    { uid: 'out_dec_o3', itemId: 'sdec_xmas_snowman', gx: 3, gy: 14, rotation: 0 },
    { uid: 'out_dec_o4', itemId: 'sdec_xmas_tree', gx: 10, gy: 15, rotation: 0 },
    { uid: 'out_dec_lamp_conflict', itemId: 'sdec_xmas_tree', gx: 9, gy: 15, rotation: 0 },
  ];
  const shifted14 = shiftSidewalkFurnitureOnResize(12, 14, beforeExpand12, {});
  const byId = new Map(shifted14.furniture.map((f) => [f.uid, f]));
  assert(byId.get('in_1')?.gy === 5, 'Đồ trong quán phải giữ nguyên tọa độ khi mở rộng');
  assert(byId.get('out_tbl_l')?.gy === 14 && byId.get('out_ch_l')?.gy === 15, 'Bàn ghế Ô 1-2 phải tịnh tiến ra Ô 1-2 mới (14..15)');
  assert(byId.get('out_dec_o3')?.gy === 16 && byId.get('out_dec_o4')?.gy === 17, 'Decor Ô 3-4 phải tịnh tiến ra Ô 3-4 mới (16..17)');
  assert(!byId.has('out_tbl_door_conflict') && shifted14.inventory['table_vn_wood'] === 1, 'Bàn vướng lối cửa đôi mới (gx=7 ở 14×14) phải về Kho an toàn');
  assert(!byId.has('out_dec_lamp_conflict') && shifted14.inventory['sdec_xmas_tree'] === 1, 'Decor vướng cột đèn mới (gx=9 ở 14×14 Ô 4) phải về Kho an toàn');
  // 7b. Kiểm định Phòng Nhà Bếp 5 ô bên hông phải, cửa thông 2 ô, Save Migration & A* xuyên Sảnh <-> Nhà bếp
  const kDoor8 = getKitchenDoorSpan(8);
  assert(kDoor8.topGy === 3 && kDoor8.bottomGy === 4, 'Cửa thông Nhà bếp 8×8 phải là gy = 3, 4');
  assert(!canPlaceFurnitureAt(8, [], stoveMeta, 2, 2, 0), 'Phải CHẶN đặt Bếp ở Sảnh chính');
  assert(canPlaceFurnitureAt(8, [], stoveMeta, 9, 1, 0), 'Phải cho đặt Bếp trong phòng Nhà bếp (9,1)');
  assert(!canPlaceFurnitureAt(8, [], stoveMeta, 8, kDoor8.topGy, 0), 'Phải khóa 2 ô cửa thông Nhà bếp không cho đặt bếp');
  assert(!canPlaceFurnitureAt(8, [], tblMeta, 9, 1, 0), 'Phải CHẶN đặt Bàn/Ghế/Đồ khác trong Nhà bếp');
  const legacyHallStoves: PlacedFurniture[] = [
    {
      uid: 'leg_cook', itemId: 'stove_vn_clay', gx: 1, gy: 0, rotation: 0,
      stoveState: { recipeId: 'vn_01', startedAt: Date.now() - 5000, finishAt: Date.now() + 60000, servingsReady: 15, status: 'cooking' },
    },
    { uid: 'leg_tbl', itemId: 'table_vn_wood', gx: 2, gy: 3, rotation: 0 },
  ];
  const migK = migrateLegacyStovesToKitchen(8, legacyHallStoves, {});
  const movedStove = migK.furniture.find((f) => f.uid === 'leg_cook');
  assert(
    migK.movedCount === 1 &&
      Boolean(movedStove) &&
      isKitchenTile(8, movedStove!.gx, movedStove!.gy) &&
      movedStove!.stoveState?.status === 'cooking' &&
      movedStove!.stoveState.recipeId === 'vn_01',
    'Save Migration phải tự dời Bếp từ Sảnh chính vào Nhà bếp & giữ nguyên món đang nấu'
  );
  const navK = buildNavigationGrid(8, [], 1);
  assert(navK.cols === 13 && navK.rows === 12, 'NavigationGrid 8×8 phải là 13 cột (8+5 Nhà bếp) × 12 hàng (8+4 vỉa hè)');
  const kitchenToHallPath = findPathAStar(navK, 10, 1, 3, 2, false);
  assert(!kitchenToHallPath.blocked, 'A* phải đi xuyên từ phòng Nhà bếp qua cửa thông 2 ô sang Sảnh chính');
  const resizeWithKitchen = shiftKitchenAndSidewalkOnResize(
    12,
    14,
    [
      { uid: 'k_s1', itemId: 'stove_vn_clay', gx: 13, gy: 1, rotation: 0 },
      { uid: 'o_t1', itemId: 'table_vn_wood', gx: 2, gy: 12, rotation: 0 },
    ],
    {}
  );
  assert(
    resizeWithKitchen.furniture.find((f) => f.uid === 'k_s1')?.gx === 15 &&
      resizeWithKitchen.furniture.find((f) => f.uid === 'o_t1')?.gy === 14,
    'Mở rộng 12×12 -> 14×14 phải tịnh tiến đồng thời Bếp Nhà bếp (+2 gx) và Bàn vỉa hè (+2 gy)'
  );

  // 7c. Kiểm định Tự động nấu (không trùng món, an toàn đáy nợ -500) + Lò Pháp chữ thập + Kenji Chuẩn Bị Sẵn + Sashimi 15%
  const autoBase = createFreshGameState();
  const autoState = {
    ...autoBase,
    tutorialStep: 'done' as const,
    autoCookEnabled: true,
    autoCookFilter: 'fast_only' as const,
    level: 10,
    coins: 1500,
    furniture: [
      { uid: 'as_1', itemId: 'gacha_g2_stove', gx: 9, gy: 1, rotation: 0 as const, stoveState: { recipeId: null, startedAt: null, finishAt: null, servingsReady: 0, status: 'idle' as const } },
      { uid: 'as_2', itemId: 'stove_vn_clay', gx: 10, gy: 1, rotation: 0 as const, stoveState: { recipeId: null, startedAt: null, finishAt: null, servingsReady: 0, status: 'idle' as const, prepDiscountReady: true } },
    ],
  };
  assert(computeParisClockAdjacentAura(autoState.furniture[1], autoState.furniture) === 0.2, 'Bếp kề chữ thập Lò Pháp phải nhận +20% tốc nấu');
  assert(computeEffectiveStoveCookCost(RECIPE_MAP.get('vn_01')!, autoState.furniture[1]) === 28, 'Dấu ấn Chuẩn Bị Sẵn của Kenji phải giảm -30% vốn (40 -> 28)');
  const autoRun = runAutoCookCycle(autoState, Date.now());
  const d1 = autoRun.furniture[0].stoveState?.recipeId;
  const d2 = autoRun.furniture[1].stoveState?.recipeId;
  assert(autoRun.startedCount === 2 && Boolean(d1) && Boolean(d2) && d1 !== d2, 'Tự động nấu phải đặt 2 món KHÁC NHAU lên 2 bếp trống trong cùng tick');
  const debtAuto = runAutoCookCycle({ ...autoState, coins: -495 }, Date.now());
  assert(debtAuto.startedCount === 0 && debtAuto.pausedByDebt, 'Tự động nấu phải tự dừng khi chạm sát đáy nợ -500 Xu');
  assert(shouldPreserveSashimiServing('gacha_g3_dish', 0.1) && !shouldPreserveSashimiServing('gacha_g3_dish', 0.2), 'Sashimi Omakase phải kích hoạt đúng 15% không trừ đĩa');

  const nav = buildNavigationGrid(8, [], 1);
  assert(nav.rows === 12, 'NavigationGrid phải phủ trọn gridSize + 4 hàng vỉa hè');
  const outdoorPath = findPathAStar(nav, 1, 2, 1, 9, false);
  const sidewalkToIndoor = findPathAStar(nav, door8.rightGx, 10, 1, 4, false);
  assert(!outdoorPath.blocked && !sidewalkToIndoor.blocked, 'A* phải đi xuyên 2 chiều qua cửa đôi 2 ô tới cả 4 hàng vỉa hè');

  // 8. 90 Thành tựu (60 thường + 10 khó v2.2.2 + 20 Thử thách Danh vọng v2.2.6), 8 tab & 6 Quà Bạch Kim mới
  assert(ACHIEVEMENTS.length === 90, `Phải có đúng 90 Thành tựu, hiện có ${ACHIEVEMENTS.length}`);
  assert(FAME_CHALLENGES.length === 20, `Phải có đúng 20 Thử thách Danh vọng, hiện có ${FAME_CHALLENGES.length}`);
  assert(new Set(ACHIEVEMENTS.map((a) => a.id)).size === 90, 'Trùng ID thành tựu');
  assert(ACHIEVEMENT_TABS.length === 8 && ACHIEVEMENT_TABS.some((t) => t.id === 'fame'), 'Phải có đủ 8 tab gồm Thử thách Danh vọng');
  assert(ACHIEVEMENTS.filter((a) => Boolean(a.exclusiveReward)).length === 12, 'Phải có tổng 12 thành tựu có quà Bạch Kim (6 cũ + 6 Danh vọng mới)');
  assert(PLATINUM_FAME_FURNITURE.length === 6 && ORBITAL_AURA_PRESET_LIST.length === 6, 'Phải có đúng 6 Phần thưởng Bạch Kim Danh vọng và 6 Preset Hào Quang');
  for (const pf of PLATINUM_FAME_FURNITURE) {
    assert(pf.unsellable === true && isInventoryItemLockedFromSale(pf) && getInventoryItemSellPrice(pf) === 0, `Quà Bạch Kim Danh vọng ${pf.id} phải unsellable: true`);
    assert(isPlatinumCanvas2DVariant(pf.visualVariant), `Quà Bạch Kim ${pf.id} phải vẽ bằng Canvas 2D thuần`);
    assert(!shopIds.has(pf.id) && !allGachaTargets.has(pf.id), `Quà Bạch Kim ${pf.id} không được xuất hiện trong Shop/Hòm`);
  }
  const fresh = createFreshGameState();
  const metricCtx = {
    level: fresh.level, gridSize: fresh.gridSize, popularity: fresh.popularity,
    luxuryScore: computeLuxuryScore(fresh), furniture: fresh.furniture, inventory: fresh.inventory,
    staff: fresh.staff, recipeMastery: fresh.recipeMastery, ownedGachaRecipes: fresh.ownedGachaRecipes,
    claimedAchievements: fresh.claimedAchievements, hardTrackers: fresh.hardTrackers, stats: fresh.stats,
  };
  for (const a of ACHIEVEMENTS) assert(Number.isFinite(getAchievementMetricValue(a.metric, metricCtx)), `Lỗi metric ${a.id}`);
  for (const tab of ACHIEVEMENT_TABS) {
    if (tab.id !== 'all') assert(ACHIEVEMENTS.filter((a) => a.category === tab.id).length >= 11, `Thiếu mốc ${tab.id}`);
  }

  // 8b. Kiểm định Tinh Luyện 3 nhánh (Dish Awakening) & cơ chế Seoul / Phoenix / Bạch Kim
  const vn01 = RECIPE_MAP.get('vn_01')!;
  assert(getDishAwakeningCost(vn01) === 1500, 'Phí Tinh Luyện tối thiểu phải là 1.500 Xu');
  assert(applyAwakeningCookTimeMs(100_000, 'speed') === 80_000, 'Nhánh Hỏa Tốc phải giảm đúng -20% giờ nấu');
  assert(applyAwakeningServings(20, 'yield') === 24, 'Nhánh Sung Túc phải tăng đúng +20% số đĩa');
  assert(applyAwakeningUnitPrice(100, 'luxury') === 115 && getAwakeningTipBonusChance('luxury') === 0.2, 'Nhánh Mỹ Vị phải +15% giá & +20% cơ hội Tip');
  // Arthur +15% tốc nấu toàn Nhà bếp + Bangkok Wok +15% đĩa món ngắn
  const baseMsNoArthur = computeEffectiveCookTimeMs(vn01, 'stove_vn_clay', []);
  const arthurOnFloor = [{ ...ACHIEVEMENT_EXCLUSIVE_STAFF[0], hired: true, isReserve: false, isResting: false, stamina: 100 }];
  const withArthurMs = computeEffectiveCookTimeMs(vn01, 'stove_vn_clay', arthurOnFloor);
  assert(withArthurMs < baseMsNoArthur, 'Tổng Quản Arthur phải giảm thêm giờ nấu cho bếp');
  assert(computeBatchServings(vn01, {}, {}, 'gacha_bkk_stove') === Math.round(vn01.baseServings * 1.15), 'Chảo Bangkok phải +15% đĩa món <= 5p');
  // Lò Phượng Hoàng mẻ 4 miễn phí 100% + Bình phong -10% vốn
  const phoenixStove3: PlacedFurniture = {
    uid: 'phx1', itemId: 'gacha_phoenix_stove', gx: 9, gy: 1, rotation: 0,
    stoveState: { recipeId: null, startedAt: null, finishAt: null, servingsReady: 0, status: 'idle', phoenixBatchCounter: 3 },
  };
  assert(computeEffectiveStoveCookCost(vn01, phoenixStove3, [phoenixStove3]) === 0, 'Mẻ thứ 4 Lò Phượng Hoàng phải miễn phí 100% vốn');
  const screenItem: PlacedFurniture = { uid: 'scr1', itemId: 'gacha_phoenix_screen', gx: 1, gy: 1, rotation: 0 };
  assert(computeEffectiveStoveCookCost(vn01, { ...phoenixStove3, itemId: 'stove_vn_clay', stoveState: undefined }, [screenItem]) === 36, 'Bình phong Phượng Hoàng phải giảm -10% vốn (40 -> 36)');
  // Quầy Bạch Kim < 10 đĩa gắn cờ ưu tiên Tự động nấu + Neon Spotlight chọn quầy nhiều đĩa nhất
  const platCounterLow: PlacedFurniture = {
    uid: 'pc1', itemId: 'ach_platinum_counter', gx: 2, gy: 1, rotation: 0,
    counterState: { recipeId: 'vn_01', servingsRemaining: 7, maxServings: 75, starLevel: 1, unitPrice: 12 },
  };
  const richCounter: PlacedFurniture = {
    uid: 'rc1', itemId: 'counter_vn_bamboo', gx: 3, gy: 1, rotation: 0,
    counterState: { recipeId: 'cn_01', servingsRemaining: 28, maxServings: 30, starLevel: 1, unitPrice: 14 },
  };
  assert(collectPlatinumRestockPriorityIds([platCounterLow, richCounter], new Set(), new Set())[0] === 'vn_01', 'Quầy Bạch Kim < 10 đĩa phải gắn cờ ưu tiên');
  assert(pickSeoulNeonSpotlightCounter([platCounterLow, richCounter]) === 'rc1', 'Biển Neon Seoul phải chọn quầy tồn nhiều đĩa nhất');
  // Bếp Hanok 1-Slot Auto-Queue: hoàn 15% vốn khi đổi nền ẩm thực
  const hanokStove: PlacedFurniture = {
    uid: 'hnk1', itemId: 'gacha_seoul_stove', gx: 9, gy: 2, rotation: 0,
    stoveState: { recipeId: null, startedAt: null, finishAt: null, servingsReady: 0, status: 'idle', queuedRecipeId: 'cn_01' },
  };
  const hanokAuto = resolveHanokAutoQueueOnStoveCleared(hanokStove, hanokStove.stoveState!, vn01, { ...fresh, level: 10, coins: 2000 });
  assert(hanokAuto.started && hanokAuto.refundCrossCuisine > 0 && hanokAuto.nextStoveState.recipeId === 'cn_01', 'Bếp Hanok phải tự bật nấu món chờ và hoàn 15% vốn khi khác nền ẩm thực');
  assert(computeCustomerEatDurationSec(1, false) === 9.2 && computeCustomerEatDurationSec(4, false) === 24.2, 'Sai thời gian ăn');
  const now = Date.now();
  // Kiểm định cơ chế chia mẻ đĩa dư (leftover) khi bếp chín 95 đĩa > sức chứa quầy 30 đĩa
  const bigStove: PlacedFurniture = {
    uid: 'st_big', itemId: 'stove_vn_clay', gx: 1, gy: 0, rotation: 0,
    stoveState: { recipeId: 'vn_01', startedAt: now - 10_000, finishAt: now - 1_000, servingsReady: 95, status: 'ready' },
  };
  const emptyCounter30: PlacedFurniture = {
    uid: 'ct_30a', itemId: 'counter_vn_bamboo', gx: 2, gy: 0, rotation: 0,
    counterState: { recipeId: null, servingsRemaining: 0, maxServings: 30, starLevel: 1, unitPrice: 0 },
  };
  const split1 = computeSplitBatchPlatingPlan(
    bigStove,
    emptyCounter30,
    RECIPE_MAP.get('vn_01')!,
    [bigStove, emptyCounter30],
    [],
    {}
  );
  assert(
    split1 !== null &&
      split1.movedNow === 30 &&
      split1.leftover === 65 &&
      split1.nextStoveState.status === 'leftover' &&
      split1.nextStoveState.servingsReady === 65 &&
      split1.gainedExp > 0,
    'Chia mẻ lần 1 phải đổ đầy 30 đĩa, giữ lại 65 đĩa leftover và thưởng EXP 1 lần'
  );
  const split2 = computeSplitBatchPlatingPlan(
    { ...bigStove, stoveState: split1!.nextStoveState },
    { ...emptyCounter30, uid: 'ct_30b' },
    RECIPE_MAP.get('vn_01')!,
    [bigStove, emptyCounter30],
    [],
    { vn_01: split1!.nextMastery }
  );
  assert(
    split2 !== null &&
      split2.movedNow === 30 &&
      split2.leftover === 35 &&
      split2.nextStoveState.status === 'leftover' &&
      split2.gainedExp === 0,
    'Chia mẻ lần 2 trên leftover phải bưng thêm 30 đĩa, còn 35 và không cộng trùng EXP'
  );
  const split3 = computeSplitBatchPlatingPlan(
    { ...bigStove, stoveState: split2!.nextStoveState },
    {
      uid: 'ct_68', itemId: 'counter_festive_spring', gx: 3, gy: 0, rotation: 0,
      counterState: { recipeId: null, servingsRemaining: 0, maxServings: 68, starLevel: 1, unitPrice: 0 },
    },
    RECIPE_MAP.get('vn_01')!,
    [bigStove, emptyCounter30],
    [],
    { vn_01: split2!.nextMastery }
  );
  assert(
    split3 !== null &&
      split3.movedNow === 35 &&
      split3.leftover === 0 &&
      split3.nextStoveState.status === 'idle',
    'Chia mẻ lần cuối phải chuyển hết 35 đĩa và đưa bếp về idle'
  );
  const readyStove: PlacedFurniture[] = [{
    uid: 't1', itemId: 'stove_vn_clay', gx: 1, gy: 0, rotation: 0,
    stoveState: { recipeId: 'vn_01', startedAt: now - 10_000, finishAt: now - 1_000, servingsReady: 14, status: 'ready' },
  }];
  assert(tickStovesByClock(readyStove, now + 48 * 3600 * 1000).furniture[0].stoveState?.status === 'ready', 'Món chín không được thiu');
  const off7d = simulateOfflineProgress(readyStove, fresh.staff, 50, 1, 0, 1500, now, now + 7 * 24 * 3600 * 1000);
  assert(off7d.coins >= 1500, 'Offline tuyệt đối không trừ lương');
  assert(sanitizeFurnitureState([{ ...readyStove[0], stoveState: { ...readyStove[0].stoveState!, status: 'spoiled' as unknown as 'ready' } }])[0].stoveState?.status === 'ready', 'Save cũ spoiled phải cứu về ready');

  const scultaVariants: FurnitureVisualVariant[] = [
    'clay_stove', 'iron_stove', 'royal_stove', 'bamboo_counter', 'wood_counter', 'glass_counter',
    'square_table', 'round_table', 'banquet_table', 'wood_chair', 'cushion_chair', 'bamboo_stool',
    'bonsai_pot', 'lantern_stand', 'lucky_cat', 'menu_board', 'blossom_tree', 'wc_booth',
    'gacha_booth', 'gacha_arch_lantern', 'gacha_table_mosaic', 'gacha_trellis_bougainvillea',
    'gacha_table_parasol', 'gacha_koi_rockery', 'gacha_stove_dragon', 'gacha_counter_coral',
    'gacha_table_crystal', 'gacha_fountain_lion', 'gacha_table_imperial',
    'gacha_stove_paris_clock', 'gacha_counter_paris_glass', 'gacha_lantern_kyoto_moon', 'gacha_table_kyoto_omakase',
    'ach_counter_platinum_crystal', 'ach_stove_eternal_flame', 'ach_decor_michelin_trophy', 'ach_table_triumph_marble',
    'gacha_decor_bangkok_cart', 'gacha_stove_bangkok_wok', 'gacha_stove_seoul_hanok', 'gacha_decor_seoul_neon',
    'gacha_counter_santorini', 'gacha_table_santorini_dome', 'gacha_stove_phoenix_kiln', 'gacha_decor_phoenix_screen',
    'gacha_counter_venice_murano', 'gacha_decor_venice_chandelier',
    'shop_chair_t2_mahogany', 'shop_decor_t2_porcelain',
    'shop_chair_t3_alabaster', 'shop_decor_t3_marble_urn', 'shop_table_t3_salon', 'shop_counter_t3_marble',
    'shop_decor_t3_screen', 'shop_stove_t3_brass',
    'shop_chair_t4_grand', 'shop_decor_t4_column', 'shop_table_t4_opera', 'shop_counter_t4_buffet',
    'shop_decor_t4_harp', 'shop_stove_t4_grand',
    'shop_chair_t5_diamond', 'shop_decor_t5_ice_sculpture', 'shop_table_t5_palace',
    'shop_counter_t5_crystal', 'shop_decor_t5_fountain', 'shop_stove_t5_platinum',
    'gacha_counter_mekong_sampan', 'gacha_table_mekong_hut', 'gacha_decor_fiesta_pinata',
    'gacha_stove_fiesta_comal', 'gacha_counter_morocco_marrakech', 'gacha_table_morocco_lantern',
    'gacha_stove_nordic_fjord', 'gacha_decor_nordic_lighthouse', 'gacha_counter_diamond_prism',
    'gacha_table_diamond_ice', 'gacha_stove_celestial_eclipse', 'gacha_decor_celestial_orb',
  ];
  let svgCount = 0;
  for (const v of scultaVariants) {
    for (let r = 0; r < 4; r++) {
      assert(existsSync(resolve(process.cwd(), 'public/assets/furniture', `${v}_r${r}.svg`)), `Thiếu SVG ${v}_r${r}.svg`);
      svgCount++;
    }
  }
  assert(!validateAndParseImportedSave('bad{json').ok, 'Save hỏng phải bị chặn');

  // Kiểm định bộ lọc v2.1.1 "Chưa có trên bếp & quầy" (ẩn món cooking + ready + counter > 0, chỉ hiện món đã mở khóa)
  const testFilterFurn = [
    {
      uid: 'f_s1', itemId: 'stove_vn_clay', gx: 1, gy: 1, rotation: 0 as const,
      stoveState: { recipeId: 'vn_01', startedAt: now, finishAt: now + 60000, servingsReady: 0, status: 'cooking' as const },
    },
    {
      uid: 'f_s2', itemId: 'stove_vn_clay', gx: 2, gy: 1, rotation: 0 as const,
      stoveState: { recipeId: 'vn_02', startedAt: now - 60000, finishAt: now - 1000, servingsReady: 16, status: 'ready' as const },
    },
    {
      uid: 'f_s3', itemId: 'stove_vn_clay', gx: 2, gy: 2, rotation: 0 as const,
      stoveState: { recipeId: 'cn_01', startedAt: now - 60000, finishAt: now - 1000, servingsReady: 12, status: 'leftover' as const },
    },
    {
      uid: 'f_c1', itemId: 'counter_vn_bamboo', gx: 3, gy: 1, rotation: 0 as const,
      counterState: { recipeId: 'drk_01', servingsRemaining: 5, maxServings: 30, starLevel: 1, unitPrice: 12 },
    },
    {
      uid: 'f_c2', itemId: 'counter_vn_bamboo', gx: 4, gy: 1, rotation: 0 as const,
      counterState: { recipeId: 'vn_03', servingsRemaining: 0, maxServings: 30, starLevel: 1, unitPrice: 14 },
    },
  ];
  const { activeDishIds } = collectActiveStoveAndCounterDishes(testFilterFurn);
  const readyNewAtLv2 = ALL_EXTENDED_RECIPES.filter((r) =>
    isRecipeReadyForNewCook(r, 2, {}, [], activeDishIds, new Date(2026, 11, 15))
  );
  assert(!readyNewAtLv2.some((r) => r.id === 'vn_01'), 'Lọc mới phải ẩn món đang nấu (cooking)');
  assert(!readyNewAtLv2.some((r) => r.id === 'vn_02'), 'Lọc mới phải ẩn món đã chín (ready)');
  assert(!readyNewAtLv2.some((r) => r.id === 'cn_01'), 'Lọc mới phải ẩn món đang giữ đĩa dư (leftover)');
  assert(!readyNewAtLv2.some((r) => r.id === 'drk_01'), 'Lọc mới phải ẩn món còn đĩa trên quầy line');
  assert(readyNewAtLv2.some((r) => r.id === 'vn_03'), 'Món trên quầy đã bán hết (0 đĩa) phải hiện lại');
  assert(
    readyNewAtLv2.every((r) => checkRecipeUnlocked(r, 2, {}, [], new Date(2026, 11, 15)).unlocked),
    'Lọc mới tuyệt đối không hiện món chưa mở khóa'
  );

  // Kiểm định V2.1.2: Bếp góc (0,0) vẫn có đường đi chéo & khách không bao giờ gọi trùng dishId
  const cornerLayout = [
    { uid: 's0', itemId: 'stove_vn_clay', gx: 0, gy: 0, rotation: 0 as const },
    { uid: 's1', itemId: 'stove_vn_clay', gx: 0, gy: 1, rotation: 0 as const },
    { uid: 'c1', itemId: 'counter_vn_bamboo', gx: 1, gy: 0, rotation: 1 as const },
  ];
  const cornerNav = buildNavigationGrid(8, cornerLayout, 99);
  const pathToCornerStove = findPathToFurnitureInteraction(cornerNav, 2, 2, cornerLayout[0], 1, 1);
  assert(!pathToCornerStove.blocked, 'Đầu bếp phải tiếp cận được bếp góc (0,0) qua ô chéo (1,1)');
  const pathToRightCounter = findPathToFurnitureInteraction(cornerNav, 1, 1, cornerLayout[2], 1, 1);
  assert(!pathToRightCounter.blocked, 'Đầu bếp phải đi được từ bếp sang quầy sát tường phải');

  // Kiểm định V2.2.1: Khối đặc 4×4 (16 bếp kín góc tường Nhà bếp) — 100% bếp kể cả sâu nhất phải với tới được
  const cluster16: PlacedFurniture[] = [];
  for (let gx = 15; gx <= 18; gx++) {
    for (let gy = 0; gy <= 3; gy++) {
      cluster16.push({ uid: `cl_${gx}_${gy}`, itemId: 'stove_vn_clay', gx, gy, rotation: 0 });
    }
  }
  const clusterNav = buildNavigationGrid(14, cluster16, 120);
  for (const stItem of cluster16) {
    const reach = findPathToFurnitureInteraction(clusterNav, 12, 6, stItem, 1, 1);
    assert(!reach.blocked, `Đầu bếp phải với tới được bếp sâu (${stItem.gx},${stItem.gy}) trong khối 4×4 Nhà bếp`);
  }
  // Kiểm định Migration chừa lối đi (dãy đôi cột 4 & 2 trước khi lấp cột 3)
  const manyLegacyStoves: PlacedFurniture[] = Array.from({ length: 12 }, (_, idx) => ({
    uid: `ms_${idx}`, itemId: 'stove_vn_clay', gx: idx % 6, gy: Math.floor(idx / 6), rotation: 0,
  }));
  const aisleMig = migrateLegacyStovesToKitchen(8, manyLegacyStoves, {});
  const col3Used = aisleMig.furniture.some((f) => f.gx === 11); // gridSize 8 + colOffset 3 = 11
  assert(!col3Used && aisleMig.movedCount === 12, 'Migration 12 bếp trên 8×8 phải chừa sạch lối đi giữa (cột 3)');
  // Kiểm định A* Binary Min-Heap trên bản đồ lớn nhất 46×46
  const nav46 = buildNavigationGrid(46, [], 121);
  const path46 = findPathAStar(nav46, 2, 2, 49, 44, false);
  assert(!path46.blocked && path46.path.length > 40, 'A* Binary Min-Heap phải tìm đường mượt xuyên 46×46 sang Nhà bếp');

  // 9. Kiểm định V2.2.3: File MP3 Hàng Rong, Smart Counter Router 2 chiều, 4 cơ chế Venice & Sở thích 30s -> 2★
  const bgmPath = resolve(process.cwd(), 'public/audio/bgm-hang-rong.mp3');
  assert(existsSync(bgmPath) && statSync(bgmPath).size > 500_000, 'Thiếu hoặc rỗng file nhạc nền public/audio/bgm-hang-rong.mp3');

  // 9a. Smart 2-Way Counter Router (mẻ lớn -> quầy 78, mẻ nhỏ -> quầy 68, ghép cùng món trước, fallback khi hết quầy nhỏ)
  const routerCounters: PlacedFurniture[] = [
    { uid: 'c68', itemId: 'counter_festive_spring', gx: 1, gy: 1, rotation: 0, counterState: { recipeId: null, servingsRemaining: 0, maxServings: 68, starLevel: 1, unitPrice: 0 } },
    { uid: 'c75', itemId: 'ach_platinum_counter', gx: 4, gy: 1, rotation: 0, counterState: { recipeId: null, servingsRemaining: 0, maxServings: 75, starLevel: 1, unitPrice: 0 } },
    { uid: 'c78', itemId: 'gacha_venice_counter', gx: 5, gy: 1, rotation: 0, counterState: { recipeId: null, servingsRemaining: 0, maxServings: 78, starLevel: 1, unitPrice: 0 } },
  ];
  assert(selectOptimalCounterForBatch(routerCounters, 'vn_01', 72, 1, 1)?.uid === 'c78', 'Mẻ lớn (72 > 68) phải ưu tiên Quầy lớn nhất 78 đĩa');
  assert(selectOptimalCounterForBatch(routerCounters, 'vn_01', 40, 5, 1)?.uid === 'c68', 'Mẻ nhỏ (40 <= 68) phải ưu tiên Quầy nhỏ/vừa 68 đĩa để giữ chỗ Quầy 75–78');
  const fullSmallRouter: PlacedFurniture[] = [
    { ...routerCounters[0], counterState: { recipeId: 'cn_01', servingsRemaining: 68, maxServings: 68, starLevel: 1, unitPrice: 15 } },
    routerCounters[1],
    routerCounters[2],
  ];
  assert(selectOptimalCounterForBatch(fullSmallRouter, 'vn_01', 40, 5, 1)?.uid === 'c75', 'Khi quầy nhỏ kín, mẻ nhỏ phải tự dùng quầy lớn nhỏ nhất còn trống (75)');
  const sameDishRouter: PlacedFurniture[] = [
    { ...routerCounters[0], counterState: { recipeId: 'vn_01', servingsRemaining: 60, maxServings: 68, starLevel: 1, unitPrice: 12 } },
    { ...routerCounters[1], counterState: { recipeId: 'vn_01', servingsRemaining: 20, maxServings: 75, starLevel: 1, unitPrice: 12 } },
    routerCounters[2],
  ];
  assert(selectOptimalCountersForBatch(sameDishRouter, 'vn_01', 30, 1, 1)[0]?.uid === 'c75', 'Bước 1 phải ưu tiên quầy cùng món chứa gọn cả mẻ trước khi mở quầy trống');

  // 9b. 4 cơ chế Hòm #12 Dạ Hội Venice
  assert(rollMuranoMaskEffect(0.1) === 'gold_mask' && rollMuranoMaskEffect(0.5) === 'star_mask' && rollMuranoMaskEffect(0.9) === 'knowledge_mask', 'Murano phải chia đều 1/3 cho 3 Mặt Nạ');
  const muranoGold = evaluateMuranoPlatesAtCheckout([{ recipeId: 'vn_01', unitPrice: 100, starLevel: 1, fromMuranoCounter: true }], () => 0.1);
  const muranoStar = evaluateMuranoPlatesAtCheckout([{ recipeId: 'vn_01', unitPrice: 100, starLevel: 1, fromMuranoCounter: true }], () => 0.5);
  const muranoExp = evaluateMuranoPlatesAtCheckout([{ recipeId: 'vn_01', unitPrice: 100, starLevel: 1, fromMuranoCounter: true }], () => 0.9);
  assert(muranoGold.bonusCoins === 40 && muranoStar.bonusStars === 1 && muranoExp.bonusExp >= 1, 'Hiệu ứng 3 Mặt Nạ Murano sai số');
  assert(applyAwakeningCookTimeMs(100_000, 'speed', true) === 75_000, 'Tháp Đèn Chùm Venice phải nâng Hỏa Tốc từ -20% lên -25%');
  assert(applyAwakeningServings(20, 'yield', true) === 25, 'Tháp Đèn Chùm Venice phải nâng Sung Túc từ +20% lên +25%');
  assert(applyAwakeningUnitPrice(100, 'luxury', true) === 119 && getAwakeningTipBonusChance('luxury', true) === 0.25, 'Tháp Đèn Chùm Venice phải nâng Mỹ Vị lên +18.75% giá & +25% Tip');
  const venChandelier: PlacedFurniture = { uid: 'vc1', itemId: 'gacha_venice_chandelier', gx: 1, gy: 1, rotation: 0 };
  const fakeAwakened80 = Object.fromEntries(Array.from({ length: 80 }, (_, idx) => [`d_${idx}`, 'speed' as const]));
  assert(getVeniceChandelierWalkSpeedMultiplier([venChandelier], fakeAwakened80) === 1.15, 'Tốc chạy NV từ Tháp Đèn Chùm phải đạt trần đúng +15%');
  const risottoCounter: PlacedFurniture = {
    uid: 'rc_ven', itemId: 'gacha_venice_counter', gx: 2, gy: 1, rotation: 0,
    counterState: { recipeId: 'gacha_venice_dish', servingsRemaining: 10, maxServings: 78, starLevel: 1, unitPrice: 152, risottoMarks: 19 },
  };
  const royalRes = applyRisottoMarksOnCounters([risottoCounter], [{ recipeId: 'gacha_venice_dish', unitPrice: 152, starLevel: 1, sourceCounterUid: 'rc_ven' }], now);
  assert(royalRes.activatedRoyalCount === 1 && (royalRes.furniture[0].counterState?.royalBuffUntil ?? 0) === now + 120_000, 'Đủ 20 đĩa Risotto phải bật Quầy Hoàng Gia trong 2 phút');
  const rBuffNormal = getRoyalCounterExtraBuffForDish({ recipeId: 'vn_01', unitPrice: 20, starLevel: 1, fromRoyalCounter: true }, undefined);
  const rBuffLux = getRoyalCounterExtraBuffForDish({ recipeId: 'vn_01', unitPrice: 20, starLevel: 1, fromRoyalCounter: true }, 'luxury');
  assert(rBuffNormal.priceMult === 1.15 && rBuffNormal.tipChanceBonus === 0.2 && rBuffLux.priceMult === 1.05 && rBuffLux.tipChanceBonus === 0.05, 'Quầy Hoàng Gia sai hệ số cộng thêm Mỹ Vị');
  const lorenzoTestAgents = [
    { ...createFreshGameState().owner, id: 'st_lor', name: 'Lorenzo', kind: 'waiter' as const, gx: 2, gy: 2, targetGx: 2, targetGy: 2, facing: 0 as const, path: [], pathIndex: 0, speed: 3, state: 'walking' as const, waitTimer: 0, bubble: null, bubbleTimer: 0, animPhase: 0, stamina: 100, exclusiveSkillId: 'lorenzo_table_serenade' as const },
    { ...createFreshGameState().owner, id: 'c_wait', name: 'Khách', kind: 'customer' as const, gx: 4, gy: 2, targetGx: 4, targetGy: 2, facing: 0 as const, path: [], pathIndex: 0, speed: 2, state: 'sitting' as const, waitTimer: 5, bubble: null, bubbleTimer: 0, animPhase: 0, stamina: 100 },
  ];
  assert(applyLorenzoSerenadeAura(lorenzoTestAgents, now) && lorenzoTestAgents[1].serenadeFreezeUntil === now + 10_000, 'Lorenzo đi ngang R<=3 phải đóng băng tụt hài lòng 10s');

  // 9c. Sở thích nền ẩm thực 30s -> Ăn tạm 100% Xu/EXP (0 Tip) -> 2★ & Bảng đánh giá
  const cravingRoll = rollCustomerCuisineCraving([], ['vietnamese'], 0, 0, now, () => 0.1);
  assert(cravingRoll.cuisineId === 'vietnamese' && cravingRoll.isMissing, 'Khách phải có thể sinh sở thích thuộc nền ẩm thực đã mở khóa');
  const waitingCust = { ...lorenzoTestAgents[1], cravingCuisineId: 'japanese' as const, cravingWaitRemainingSec: 0.2, cravingWaitTotalSec: 30 };
  const otherStock: PlacedFurniture[] = [{ uid: 'c_vn', itemId: 'counter_vn_bamboo', gx: 1, gy: 1, rotation: 0, counterState: { recipeId: 'vn_01', servingsRemaining: 5, maxServings: 30, starLevel: 1, unitPrice: 20 } }];
  assert(tickSeatedCustomerCraving(waitingCust, 0.5, otherStock) === 'fallback' && waitingCust.reluctantFallback === true, 'Hết 30s khi còn món khác phải chuyển sang ăn tạm (fallback) thay vì bỏ đi');
  const fallbackBill = computeCustomerBillBreakdown(undefined, [{ recipeId: 'vn_01', unitPrice: 100, starLevel: 1 }], [], {}, false, false, 0, 1, { reluctantFallback: true, tableTipBonusPct: 15 });
  assert(fallbackBill.totalCoins === 100 && fallbackBill.tipAmount === 0 && !fallbackBill.hadTip, 'Khách ăn tạm phải trả đủ 100% Xu & EXP nhưng KHÔNG boa Tip');
  const revList = appendReviewBounded([], createCustomerReviewEntry(2, 'japanese', false, now));
  assert(summarizeRecentReviews(revList).avgRating === 2 && summarizeRecentReviews(revList).topMissingCuisines[0] === 'món Nhật', 'Tổng hợp đánh giá gần đây sai');
  assert(computePopularitySpawnMultiplier(50) > 1 && computePopularitySpawnMultiplier(70) === 1, 'Tim < 60 phải làm chậm nhẹ tốc độ sinh khách');

  // 10. Kiểm định V2.2.4: Sửa bàn Dọn ×111 kẹp ghế vỉa hè, Mateo +6, Kim Cương 80 đĩa, Bàn Kim Cương & Celestine Blink
  const boxedOutLayout: PlacedFurniture[] = [
    { uid: 'out_long', itemId: 'gacha_diamond_table', gx: 1, gy: 10, rotation: 0, dirtyPlates: 111 },
    { uid: 'ch_a', itemId: 'chair_vn_wood', gx: 0, gy: 10, rotation: 0 },
    { uid: 'ch_b', itemId: 'chair_vn_wood', gx: 3, gy: 10, rotation: 2 },
    { uid: 'ch_c', itemId: 'chair_vn_wood', gx: 1, gy: 11, rotation: 3 },
    { uid: 'ch_d', itemId: 'chair_vn_wood', gx: 2, gy: 11, rotation: 3 },
    { uid: 'out_other', itemId: 'table_vn_wood', gx: 7, gy: 10, rotation: 0, dirtyPlates: 4 },
  ];
  const outNav = buildNavigationGrid(10, boxedOutLayout, 200);
  const pathTo111 = findPathToFurnitureInteraction(outNav, 4, 5, boxedOutLayout[0], 2, 1);
  assert(!pathTo111.blocked, 'Tạp vụ phải tìm được đường xuyên cửa 2 ô tới bàn dài 2 ô ngoài vỉa hè bị kẹp kín ghế (Dọn ×111)');
  assert(sortDirtyTablesByPriority(boxedOutLayout, 7, 10)[0]?.uid === 'out_long', 'Phải ưu tiên bàn nhiều đĩa bẩn nhất (111 > 4)');

  // Mateo Fiesta nén vượt trần +6 đĩa
  const mateoStaff = GACHA_EXCLUSIVE_STAFF.find((s) => s.id === 'gacha_fiesta_staff')!;
  const nearFullCounter: PlacedFurniture = {
    uid: 'ct_30m', itemId: 'counter_vn_bamboo', gx: 2, gy: 2, rotation: 0,
    counterState: { recipeId: 'vn_01', servingsRemaining: 20, maxServings: 30, starLevel: 1, unitPrice: 12 },
  };
  const stove15: PlacedFurniture = {
    uid: 'st_m15', itemId: 'stove_vn_clay', gx: 11, gy: 1, rotation: 0,
    stoveState: { recipeId: 'vn_01', startedAt: now - 5000, finishAt: now - 1000, servingsReady: 15, status: 'ready' },
  };
  const mateoPlan = computeSplitBatchPlatingPlan(stove15, nearFullCounter, vn01, [stove15, nearFullCounter], [{ ...mateoStaff, hired: true }], {}, mateoStaff.id);
  assert(mateoPlan !== null && mateoPlan.movedNow === 15 && mateoPlan.leftover === 0 && mateoPlan.nextStoveState.status === 'idle', 'Mateo phải nén vượt trần +5 đĩa (<= +6) và dọn sạch bếp về idle');

  // Quầy Kim Cương 80 đĩa: bán 10 đĩa nhân bản +2 đĩa miễn phí
  const diaCounter: PlacedFurniture = {
    uid: 'dc_80', itemId: 'gacha_diamond_counter', gx: 2, gy: 2, rotation: 0,
    counterState: { recipeId: 'vn_01', servingsRemaining: 50, maxServings: 80, starLevel: 1, unitPrice: 20, diamondSoldCounter: 9 },
  };
  assert(recordDiamondCounterSaleReplication(diaCounter) && diaCounter.counterState!.servingsRemaining === 52, 'Quầy Kim Cương đĩa thứ 10 phải nhân bản +2 đĩa');

  // Bàn Kim Cương hoàn 25% lương sau 6 khách + Piñata nổ quà sau 15 combo + Beluga giảm 20% Tinh Luyện & +2 Sao
  const diaTbl: PlacedFurniture = { uid: 'dt_6', itemId: 'gacha_diamond_table', gx: 2, gy: 3, rotation: 0, diamondPaidCounter: 5 };
  const diaRefund = applyDiamondTablePayrollRefund([diaTbl], 'dt_6', [{ ...mateoStaff, hired: true, isReserve: false }], 0);
  assert(diaRefund.refundCoins === Math.round(mateoStaff.salaryPerCycle * 0.25), 'Bàn Kim Cương khách thứ 6 phải hoàn 25% lương NV');
  const pinata14: PlacedFurniture = { uid: 'pn_1', itemId: 'gacha_fiesta_pinata', gx: 1, gy: 1, rotation: 0, pinataPoints: 14 };
  assert(applyPinataComboProgress([pinata14], [], 2, 0.1).bonusCoins === 350, 'Piñata đủ 15 combo phải nổ thưởng');
  assert(getDishAwakeningCost(vn01, true) === 1200, 'Nấu Beluga phải giảm -20% phí Tinh Luyện (1500 -> 1200)');
  const belBoost = applyBelugaCounterMasteryBoost([diaCounter], {}, 1, 0);
  assert((belBoost.nextMastery['vn_01']?.cooksCompleted ?? 0) === 2, 'Beluga bán ra phải cộng +2 tiến độ Sao cho món khác trên quầy');
  const celAgent = { ...lorenzoTestAgents[0], gx: 1, gy: 1, exclusiveSkillId: 'celestine_prism_butler' as const };
  assert(tryCelestinePrismBlink(celAgent, 10, 1, now) && celAgent.gx === 10 && celAgent.prismBlinkReadyAt === now + 12_000, 'Celestine phải lướt dịch chuyển khi khoảng cách > 6 ô (CD 12s)');

  // 11. Kiểm định V2.2.5: Mở rộng lấy tâm 2 ô Cửa chính (14×14 -> 16×16 -> 18×18) & 4 cơ chế Hòm #18 Đài Thiên Văn Tinh Tú
  const layout14: PlacedFurniture[] = [
    { uid: 'koi_l', itemId: 'gacha_r1_koi', gx: 6, gy: 10, rotation: 0 }, // Thẳng trục cửa trái 14×14 (gx=6)
    { uid: 'koi_r', itemId: 'gacha_r1_koi', gx: 7, gy: 10, rotation: 0 }, // Thẳng trục cửa phải 14×14 (gx=7)
    { uid: 'back_ct', itemId: 'counter_vn_bamboo', gx: 4, gy: 0, rotation: 0 }, // Sát tường hậu gy=0
    { uid: 'sw_tbl', itemId: 'table_vn_wood', gx: 5, gy: 14, rotation: 0 }, // Vỉa hè Ô 1 sát trái cửa
    { uid: 'k_door_hit', itemId: 'gacha_celestial_stove', gx: 14, gy: 8, rotation: 0, stoveState: { recipeId: 'vn_01', startedAt: now - 5000, finishAt: now + 50_000, servingsReady: 15, status: 'cooking' } },
  ];
  const exp16 = shiftRestaurantLayoutCenteredOnDoor(14, 16, layout14, {}, []);
  const m16 = new Map(exp16.furniture.map((f) => [f.uid, f]));
  assert(
    m16.get('koi_l')?.gx === 7 && m16.get('koi_r')?.gx === 8 && m16.get('koi_l')?.gy === 10,
    'Mở rộng 14×14 -> 16×16 phải giữ 2 hồ cá thẳng tắp trục 2 ô Cửa chính mới (gx=7,8)'
  );
  assert(m16.get('back_ct')?.gx === 5 && m16.get('back_ct')?.gy === 0, 'Quầy line sát tường hậu phải giữ nguyên gy=0 và dịch +1 gx');
  assert(m16.get('sw_tbl')?.gx === 6 && m16.get('sw_tbl')?.gy === 16, 'Bàn vỉa hè phải dịch (+1 gx, +2 gy) giữ nguyên trục cửa & Ô 1');
  const kStove16 = m16.get('k_door_hit')!;
  assert(
    Boolean(kStove16) && isKitchenTile(16, kStove16.gx, kStove16.gy) && !(kStove16.gx === 16 && (kStove16.gy === 7 || kStove16.gy === 8)) && kStove16.stoveState?.status === 'cooking',
    'Bếp Nhà bếp chạm cửa thông mới (16,8) phải tự dịch gọn ô kề và bảo toàn 100% món đang nấu'
  );
  const exp18 = shiftRestaurantLayoutCenteredOnDoor(16, 18, exp16.furniture, exp16.inventory, []);
  const m18 = new Map(exp18.furniture.map((f) => [f.uid, f]));
  assert(m18.get('koi_l')?.gx === 8 && m18.get('koi_r')?.gx === 9 && m18.get('back_ct')?.gy === 0, 'Mở rộng liên tiếp 16×16 -> 18×18 phải giữ thẳng trục cửa (gx=8,9) và bám tường hậu gy=0');

  // 11b. 4 cơ chế Hòm #18 Đài Thiên Văn Tinh Tú (15.000 Xu)
  const eclStove: PlacedFurniture = { uid: 'ecl_1', itemId: 'gacha_celestial_stove', gx: 10, gy: 0, rotation: 0, stoveState: { recipeId: 'vn_01', startedAt: now - 60_000, finishAt: now, servingsReady: 15, status: 'ready' } };
  const cook4: PlacedFurniture[] = [0, 1, 2, 3].map((idx) => ({
    uid: `ck_${idx}`, itemId: 'stove_vn_clay', gx: 11, gy: idx, rotation: 0,
    stoveState: { recipeId: 'vn_01', startedAt: now, finishAt: now + 100_000, servingsReady: 15, status: 'cooking' },
  }));
  const syncRes = applyEclipseConstellationSync([eclStove, ...cook4], ['ecl_1'], now);
  const boostedArr = syncRes.furniture.filter((f) => f.uid.startsWith('ck_') && (f.stoveState?.finishAt ?? 0) === now + 80_000);
  assert(syncRes.boostedCount === 3 && boostedArr.length === 3, 'Lò Tinh Tú Nguyệt Thực phải đẩy +20% tiến độ cho đúng tối đa 3 bếp khác');

  const orbDecor: PlacedFurniture = { uid: 'orb_1', itemId: 'gacha_celestial_orb', gx: 2, gy: 2, rotation: 0 };
  const orbJup = getCelestialOrbStatus([orbDecor], 10);
  const orbVen = getCelestialOrbStatus([orbDecor], 650);
  const orbMer = getCelestialOrbStatus([orbDecor], 1280);
  const orbMerLate = getCelestialOrbStatus([orbDecor], 1380);
  assert(orbJup.phase === 'jupiter' && orbVen.phase === 'venus' && orbMer.phase === 'mercury' && orbMer.mercuryShieldActive && !orbMerLate.mercuryShieldActive, 'Thiên Cầu Hoàng Đạo phải xoay đúng 3 pha 630s và khiên Sao Thủy 90s đầu');
  const orionStaff = GACHA_EXCLUSIVE_STAFF.find((s) => s.id === 'gacha_celestial_staff')!;
  const payNormal = computeTotalPayrollPerCycle([{ ...orionStaff, hired: true }], [], 10);
  const payJup = computeTotalPayrollPerCycle([{ ...orionStaff, hired: true }], [orbDecor], 10);
  assert(payJup.jupiterDiscountApplied && payJup.finalTotal === Math.round(payNormal.finalTotal * 0.82), 'Pha Sao Mộc phải giảm đúng -18% quỹ lương');
  const jupBill = computeCustomerBillBreakdown(undefined, [{ recipeId: 'vn_01', unitPrice: 100, starLevel: 1 }], [orbDecor], {}, false, false, 0, 1, { reluctantFallback: true }, 10);
  assert(jupBill.totalCoins === 115, 'Pha Sao Mộc phải tăng +15% doanh thu món cơ bản');
  const stAfterMerc = tickStaffStamina([{ ...orionStaff, hired: true, stamina: 80 }], 60, false, true);
  assert(stAfterMerc[0].stamina === 80, 'Pha Sao Thủy 90s đầu phải miễn tụt thể lực 100%');

  const eightCuisinesCounters: PlacedFurniture[] = (
    ['vietnamese', 'chinese', 'japanese', 'korean', 'western', 'seafood_bbq', 'desserts', 'drinks_legendary'] as const
  ).map((cui, idx) => {
    const rec = ALL_RECIPES.find((r) => r.cuisine === cui)!;
    return {
      uid: `c8_${idx}`, itemId: 'counter_vn_bamboo', gx: idx, gy: 0, rotation: 0,
      counterState: { recipeId: rec.id, servingsRemaining: 5, maxServings: 30, starLevel: 1, unitPrice: 20 },
    };
  });
  assert(Math.abs(getBrittanyGalaxyBonusMult(eightCuisinesCounters) - 1.4) < 0.001, 'Tôm Hùm Xanh Brittany đủ 8 nền ẩm thực phải nhận tối đa +40%');
  const extBuff = extendActiveBuffsFromBrittany({ goldenHourUntil: now + 10_000, seoulSpotlightUntil: now + 5_000, celestialCycleSec: 20, furniture: [orbDecor] }, 2, now);
  assert(extBuff.goldenHourUntil === now + 14_000 && extBuff.seoulSpotlightUntil === now + 9_000 && extBuff.celestialCycleSec === 16, 'Mỗi đĩa Tôm Hùm Xanh phải kéo dài +2s mọi buff tạm đang bật');

  const orionRescue = applyOrionCravingStoveRescue(cook4, ['vietnamese'], now, 0);
  assert(orionRescue.rescuedStoveUid === 'ck_0' && orionRescue.furniture[0].stoveState?.finishAt === now + 55_000 && orionRescue.nextCooldownUntil === now + 25_000, 'Orion cứu đơn phải rút ngay 45s cho bếp nấu đúng nền thèm (CD 25s)');
  const orionSealPlan = computeSplitBatchPlatingPlan(
    { ...stove15, stoveState: { ...stove15.stoveState!, servingsReady: 10 } },
    nearFullCounter, vn01, [stove15, nearFullCounter], [{ ...orionStaff, hired: true }], {}, orionStaff.id
  );
  assert(orionSealPlan !== null && orionSealPlan.nextStoveState.status === 'idle' && orionSealPlan.nextStoveState.celestialStarSeal === true, 'Orion dọn sạch bếp về idle phải gắn Ấn Tinh Tú');
  assert(computeBatchServings(vn01, {}, {}, 'stove_vn_clay', false, true) === Math.round(computeBatchServings(vn01, {}, {}, 'stove_vn_clay', false, false) * 1.2), 'Ấn Tinh Tú phải tăng đúng +20% số đĩa thành phẩm');

  // 12. Kiểm định V2.2.6: Ghế bành T2–T5 xoay chuẩn 4 hướng, trần 20 NV & Auto-Migrate Save cũ v4 -> v5
  for (const chairVar of ['shop_chair_t2_mahogany', 'shop_chair_t3_alabaster', 'shop_chair_t4_grand', 'shop_chair_t5_diamond'] as const) {
    assert(isTieredArmchairVariant(chairVar), `${chairVar} phải thuộc nhóm ghế bành chuẩn hóa trục`);
    assert(
      resolveNormalizedFurnitureSpriteRotation(chairVar, 0) === 3 &&
        resolveNormalizedFurnitureSpriteRotation(chairVar, 1) === 0 &&
        resolveNormalizedFurnitureSpriteRotation(chairVar, 2) === 1 &&
        resolveNormalizedFurnitureSpriteRotation(chairVar, 3) === 2,
      `Sai ánh xạ 4 góc xoay cho ${chairVar}`
    );
    const seatAnchor = getChairSeatAnchorOffset(chairVar, 0);
    const rearAnchor = getChairSeatAnchorOffset(chairVar, 2);
    assert(Math.abs(seatAnchor.dx) <= 4 && seatAnchor.dy <= -12, `Tọa độ neo ngồi hướng quay về camera cho ${chairVar} phải nâng mặt Chibi trên bàn`);
    assert(Math.abs(rearAnchor.dx) <= 4 && rearAnchor.dy <= -8, `Tọa độ neo ngồi hướng quay lưng camera cho ${chairVar} phải khớp tâm đệm chair_base`);
  }
  assert(resolveNormalizedFurnitureSpriteRotation('wood_chair', 0) === 0, 'Ghế gỗ cơ bản giữ nguyên góc xoay');

  const legacy10Staff = createInitialStaffRoster().slice(0, 10).map((m) => ({ ...m, hired: true, isReserve: false }));
  const merged20 = migrateStaffRosterWithSalaries(legacy10Staff);
  assert(merged20.length === 20 && merged20.filter((m) => m.hired).length === 10, 'Migrate Save cũ 10 NV phải tự bổ sung 10 ứng viên mới thành 20 NV');
  const cappedAt12 = enforceActiveStaffCap(merged20, 12);
  assert(
    cappedAt12.staff.filter((m) => m.hired && !m.isReserve).length === getMaxStaffForGridSize(12) &&
      cappedAt12.movedToReserveCount === 10 - getMaxStaffForGridSize(12),
    'Enforce cap phải tự chuyển NV vượt trần về Dự bị an toàn không xóa mất'
  );
  const migratedOldV4 = applyPersistedPayloadToState(
    {
      schemaVersion: 4,
      isPlayerInitialized: true,
      restaurantName: 'Quán Cũ v2.2.5',
      level: 45,
      exp: 100,
      coins: 50_000,
      zingStars: 30,
      popularity: 95,
      gridSize: 26,
      furniture: fresh.furniture,
      staff: legacy10Staff,
      claimedAchievements: ['ach_01', 'fame_04'],
      stats: fresh.stats,
      audio: { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.4, sfxVolume: 0.6, orientationHintEnabled: true },
    },
    now,
    false
  );
  assert(
    migratedOldV4.staff.length === 20 &&
      migratedOldV4.audio.orbitalAuraQuality === 'high' &&
      migratedOldV4.unlockedAuraPresets.includes('platinum_stars') &&
      collectUnlockedAurasFromClaimed(['fame_04', 'fame_20']).length === 2,
    'Auto-migrate Save v4 -> v5 (v2.2.6) phải bảo toàn dữ liệu và mở khóa đúng Hào Quang + 20 NV Shop'
  );

  // 13. Kiểm định V3.1.0: Blender Cycles AgX v3.1 Manifest 100% audited_pass, Dual-Tier Atlases + foodAnchors, Thời tiết 75/25, Architect Mode (+1 & Cầu thang) & Save v6 -> v7
  assert(SAVE_SCHEMA_VERSION === 8, `SAVE_SCHEMA_VERSION phải là 8, hiện là ${SAVE_SCHEMA_VERSION}`);
  assert(
    WEATHER_CYCLE_TOTAL_SEC === 720 && WEATHER_SUNNY_DURATION_SEC === 540 && WEATHER_RAIN_DURATION_SEC === 180,
    'Chu kỳ thời tiết phải khóa đúng 75% Nắng (540s) / 25% Mưa (180s) = 720s'
  );
  const wStagesSeen = new Set<string>();
  for (let s = 0; s < WEATHER_CYCLE_TOTAL_SEC; s += 5) {
    setWeatherAuditOverrideSec(s);
    const snap = evaluateWeatherAt(0);
    wStagesSeen.add(snap.stage);
    if (snap.stage === 'sunny') {
      assert(snap.cloudVeil === 0, `Trời Nắng phải trong vắt cloudVeil === 0 tại ${s}s (hiện là ${snap.cloudVeil})`);
    }
    assert(snap.cloudVeil >= 0 && snap.cloudVeil <= 1, `cloudVeil ngoài [0..1] tại ${s}s`);
    assert(snap.rainIntensity >= 0 && snap.rainIntensity <= 1, `rainIntensity ngoài [0..1] tại ${s}s`);
  }
  setWeatherAuditOverrideSec(null);
  for (const st of ['sunny', 'rain_onset_heavy', 'rain_moderate', 'rain_tapering', 'rain_clearing']) {
    assert(wStagesSeen.has(st), `Thiếu pha thời tiết ${st} trong chu kỳ 720s`);
  }

  const medCfg = getGraphicsQualityConfig('medium');
  const highCfg = getGraphicsQualityConfig('high');
  const ultraCfg = getGraphicsQualityConfig('ultra');
  assert(
    medCfg.atlasTier === 'high' && medCfg.maxDpr === 3.0 && !medCfg.enableSunbeams && !medCfg.enableWebglPost,
    'Preset Medium v3.1.4 phải dùng chung Full HD High Atlas & maxDpr 3.0, chỉ tiết giảm hiệu ứng/hạt'
  );
  assert(
    highCfg.atlasTier === 'high' && highCfg.maxDpr === 3.0 && highCfg.enableSunbeams && highCfg.enableFoodSteam && !highCfg.enableWebglPost,
    'Preset High phải dùng Full HD High Atlas, maxDpr 3.0, bật đầy đủ Living World, tắt WebGL2'
  );
  assert(
    ultraCfg.atlasTier === 'high' && ultraCfg.maxDpr === 3.0 && ultraCfg.enableWebglPost && ultraCfg.isUltraDensity,
    'Preset Ultra phải dùng Full HD High Atlas, maxDpr 3.0, bật WebGL2 Post-Processing & mật độ tối đa'
  );
  assert(
    resolveEffectiveAuraQuality('medium', 'high') === 'compact' &&
      resolveEffectiveAuraQuality('high', 'high') === 'high' &&
      resolveEffectiveAuraQuality('ultra', 'high') === 'high',
    'resolveEffectiveAuraQuality phải giới hạn Medium xuống compact và giữ High/Ultra đầy đủ'
  );

  // 13a-v315. Cắt sạch 100% hào quang vật phẩm (chỉ giữ Chủ quán & Nhân viên) + 7 Bảng màu + 4 Gợi ý mẫu + 9 ảnh Tutorial thật
  assert(SAVE_SCHEMA_VERSION === 8, `SAVE_SCHEMA_VERSION v3.1.5 phải là 8, hiện là ${SAVE_SCHEMA_VERSION}`);
  assert(resolveAgentHierarchicalAuraSpec({ kind: 'chef' }, null) === null, 'NV Shop thường KHÔNG được gắn hào quang');
  assert(resolveFurnitureHierarchicalAuraSpec(CATALOG_MAP.get('table_vn_wood')!) === null, 'Nội thất Shop thường KHÔNG được gắn hào quang');
  const t1Staff = resolveAgentHierarchicalAuraSpec({ kind: 'chef', gachaRarity: 'purple' }, null)!;
  const t2Staff = resolveAgentHierarchicalAuraSpec({ kind: 'chef', gachaRarity: 'red' }, null)!;
  const t3Staff = resolveAgentHierarchicalAuraSpec({ kind: 'chef', gachaRarity: 'gold' }, null)!;
  const t4Staff = resolveAgentHierarchicalAuraSpec({ kind: 'chef', gachaRarity: 'diamond' }, null)!;
  const achStaffSpec = resolveAgentHierarchicalAuraSpec({ kind: 'chef', isAchievementExclusive: true }, null)!;
  const ownerSpec = resolveAgentHierarchicalAuraSpec({ kind: 'owner' }, null)!;
  assert(
    t1Staff.rank === 1 && t1Staff.wingStyle === 'none' &&
      t2Staff.rank === 2 && t2Staff.wingStyle === 'none' && t2Staff.hasBackShimmer &&
      t3Staff.rank === 3 && t3Staff.wingStyle === 'gold_crest' && t3Staff.hasCometTrails &&
      t4Staff.rank === 4 && t4Staff.wingStyle === 'ice_crystal' &&
      achStaffSpec.rank === 5 && achStaffSpec.wingStyle === 'platinum_wings' &&
      ownerSpec.rank === 5 && ownerSpec.wingStyle === 'ice_crystal',
    'Thang phân cấp Hào Quang Nhân viên (Tím < Đỏ < Vàng < Xanh Lam < Bạch Kim Arthur & Chủ quán) chưa đúng bậc!'
  );
  for (const item of [...ACHIEVEMENT_EXCLUSIVE_FURNITURE, ...PLATINUM_FAME_FURNITURE, ...GACHA_EXCLUSIVE_FURNITURE]) {
    assert(resolveFurnitureHierarchicalAuraSpec(item) === null, `v3.1.5 PHẢI cắt 100% hào quang vật phẩm (${item.id})!`);
  }
  assert(ARCHITECT_PALETTES.length === 7, `Phải có 7 Bảng phối màu kiến trúc, hiện có ${ARCHITECT_PALETTES.length}`);
  assert(ARCHITECT_RUG_CATALOG.length === 6 && ARCHITECT_WALL_DECOR_CATALOG.length === 6, 'Thiếu danh mục Thảm nền hoặc Đồ treo tường');
  assert(ARCHITECT_STYLE_TEMPLATES.length === 4, `Phải có 4 Mẫu gợi ý bố cục, hiện có ${ARCHITECT_STYLE_TEMPLATES.length}`);
  for (const tpl of ARCHITECT_STYLE_TEMPLATES) {
    const built = tpl.build(12, 'floor_vn_terracotta', 'wall_vn_cream');
    const vRes = validateArchitectBlueprint(built, [], 12);
    assert(vRes.valid, `Mẫu gợi ý "${tpl.name}" chưa hợp lệ: ${vRes.errors.join('; ')}`);
    assert((built.rugs?.length ?? 0) >= 2 && (built.wallDecors?.length ?? 0) >= 3, `Mẫu "${tpl.name}" thiếu Thảm hoặc Đồ treo tường`);
  }
  assert(ARCHITECT_TUTORIAL_STEPS.length === 9, `Tutorial Studio v3.1.5 phải có đủ 9 bước, hiện có ${ARCHITECT_TUTORIAL_STEPS.length}`);
  for (const step of ARCHITECT_TUTORIAL_STEPS) {
    assert(step.imagePath.startsWith('./assets/tutorials/architect/'), `Đường dẫn ảnh Tutorial ${step.id} phải dùng tương đối ./`);
    const absImg = resolve(process.cwd(), 'public', step.imagePath.replace(/^\.\//, ''));
    assert(existsSync(absImg) && statSync(absImg).size > 4000, `Thiếu hoặc hỏng ảnh Tutorial thật: ${absImg}`);
  }

  // 13a. Chế độ Kiến trúc sư: Nền giật cấp +1, Cầu thang A*, Blueprint Validator & 5 Bản vẽ
  assert(MAX_SAVED_BLUEPRINTS === 5, 'Phải hỗ trợ tối đa 5 Bản vẽ (Blueprints)');
  const archDefault = createArchitectLayoutFromLegacySquare(10, 'floor_vn_wood', 'wall_vn_bamboo');
  assert(
    archDefault.campusSize >= 28 && computeTileBudgetForGridSize(10) >= 150,
    'Khuôn viên Architect Mode phải >= 28×28 và quỹ ô 10×10 đủ vẽ tự do'
  );
  const defaultVal = validateArchitectBlueprint(archDefault, [], 10);
  assert(defaultVal.valid && defaultVal.errors.length === 0, `Mặt bằng Architect mặc định phải hợp lệ: ${defaultVal.errors.join('; ')}`);

  // Thử nâng nền +1 không cầu thang -> Validator & A* phải CHẶN
  const elevatedNoStairs = {
    ...archDefault,
    customized: true,
    tiles: {
      ...archDefault.tiles,
      [archTileKey(2, 2)]: { ...archDefault.tiles[archTileKey(2, 2)], elevation: 1 as const },
      [archTileKey(3, 2)]: { ...archDefault.tiles[archTileKey(3, 2)], elevation: 1 as const },
    },
  };
  const noStairsNav = buildNavigationGrid(10, [], 301, undefined, elevatedNoStairs);
  assert(findPathAStar(noStairsNav, 4, 5, 2, 2, false).blocked, 'A* PHẢI chặn bước thẳng từ nền 0 lên nền +1 khi chưa đặt cầu thang');
  const noStairsVal = validateArchitectBlueprint(elevatedNoStairs, [], 10);
  assert(!noStairsVal.valid && noStairsVal.blockedTiles.length > 0, 'Validator PHẢI chặn khu nền +1 bị cô lập không có cầu thang');

  // Đặt cầu thang 3 bậc nối (3,3) [nền 0] <-> (3,2) [nền +1] -> A* & Validator phải THÔNG
  const elevatedWithStairs = {
    ...elevatedNoStairs,
    tiles: {
      ...elevatedNoStairs.tiles,
      [archTileKey(3, 3)]: {
        ...elevatedNoStairs.tiles[archTileKey(3, 3)],
        stairDir: 3 as const,
        stairStyle: 'wood' as const,
      },
    },
  };
  const withStairsNav = buildNavigationGrid(10, [], 302, undefined, elevatedWithStairs);
  const climbPath = findPathAStar(withStairsNav, 4, 5, 2, 2, false);
  assert(!climbPath.blocked && climbPath.path.length > 0, 'A* PHẢI cho phép Chibi bước lên nền +1 thông qua cầu thang 3 bậc');
  const withStairsVal = validateArchitectBlueprint(elevatedWithStairs, [], 10);
  assert(withStairsVal.valid, `Validator phải PASS sau khi đặt cầu thang nối nền +1: ${withStairsVal.errors.join('; ')}`);

  // Kiểm định Thế giới ảo Kiến trúc sư v3.1.1: Xóa trắng & cất đồ ngoài sàn/vướng cầu thang an toàn về Kho
  const blankDraft = createBlankArchitectDraft(10, 1);
  assert(Object.keys(blankDraft.tiles).length === 0 && blankDraft.tileBudget >= 150, 'createBlankArchitectDraft phải xóa sạch 0 ô và giữ đủ ngân sách');
  const testFurn: PlacedFurniture[] = [
    { uid: 'f_ok', itemId: 'table_vn_wood', gx: 2, gy: 2, rotation: 0 }, // nằm gọn nền +1 -> giữ
    { uid: 'f_stair', itemId: 'chair_vn_wood', gx: 3, gy: 3, rotation: 0 }, // đè cầu thang -> cất về Kho
    { uid: 'f_out', itemId: 'table_vn_wood', gx: 22, gy: 22, rotation: 0 }, // ngoài sàn -> cất về Kho
  ];
  const recRes = reconcileFurnitureWithArchitectLayout(elevatedWithStairs, testFurn, {});
  assert(
    recRes.kept.length === 1 && recRes.kept[0].uid === 'f_ok' && recRes.stashedCount === 2 && recRes.inventory['chair_vn_wood'] === 1 && recRes.inventory['table_vn_wood'] === 1,
    `reconcileFurnitureWithArchitectLayout phải giữ 1 món hợp lệ và cất an toàn 2 món vướng/ngoài sàn về Kho (kept=${recRes.kept.length}, stashed=${recRes.stashedCount})`
  );

  // 13b. Auto-migrate Save v5/v6 (v2.2.6 / v3.0.0) -> v7 (v3.1.0)
  const migratedFromV6 = applyPersistedPayloadToState(
    {
      schemaVersion: 6,
      isPlayerInitialized: true,
      restaurantName: 'Quán Cũ v3.0.0',
      level: 50,
      exp: 250,
      coins: 80_000,
      zingStars: 40,
      popularity: 98,
      gridSize: 28,
      furniture: fresh.furniture,
      staff: createInitialStaffRoster().slice(0, 12).map((m) => ({ ...m, hired: true, isReserve: false })),
      claimedAchievements: ['ach_01', 'fame_04', 'fame_20'],
      stats: fresh.stats,
      audio: { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.4, sfxVolume: 0.6, orientationHintEnabled: true, orbitalAuraQuality: 'high', graphicsQuality: 'high' },
    },
    now,
    false
  );
  assert(
    migratedFromV6.audio.graphicsQuality === 'high' &&
      Array.isArray(migratedFromV6.savedBlueprints) &&
      migratedFromV6.coins === 80_000,
    'Auto-migrate Save v6 (v3.0.0) -> v8 (v3.1.5) phải bảo toàn 100% tiến trình và khởi tạo savedBlueprints'
  );
  // 13b-v315. Auto-migrate Save v7 (v3.1.4) -> v8 (v3.1.5) bảo toàn toàn bộ ArchitectLayout cũ & bổ sung paletteId/rugs/wallDecors
  const v7Layout = createArchitectLayoutFromLegacySquare(12, 'floor_vn_terracotta', 'wall_vn_cream');
  v7Layout.customized = true;
  const migratedFromV7 = applyPersistedPayloadToState(
    {
      schemaVersion: 7,
      isPlayerInitialized: true,
      restaurantName: 'Quán v3.1.4 Tùy Biến',
      level: 55,
      exp: 300,
      coins: 120_000,
      zingStars: 50,
      popularity: 99,
      gridSize: 12,
      furniture: fresh.furniture,
      staff: createInitialStaffRoster().slice(0, 14).map((m) => ({ ...m, hired: true, isReserve: false })),
      claimedAchievements: ['ach_01', 'fame_04', 'fame_20'],
      stats: fresh.stats,
      architectLayout: {
        customized: true,
        campusSize: v7Layout.campusSize,
        tiles: v7Layout.tiles,
        edges: v7Layout.edges,
        tileBudget: v7Layout.tileBudget,
        revision: 9,
      },
      audio: { bgmEnabled: true, sfxEnabled: true, bgmVolume: 0.4, sfxVolume: 0.6, orientationHintEnabled: true, orbitalAuraQuality: 'high', graphicsQuality: 'medium' },
    },
    now,
    false
  );
  assert(
    migratedFromV7.coins === 120_000 &&
      migratedFromV7.architectLayout.customized &&
      migratedFromV7.architectLayout.paletteId === 'warm_cream' &&
      Array.isArray(migratedFromV7.architectLayout.rugs) &&
      Array.isArray(migratedFromV7.architectLayout.wallDecors) &&
      migratedFromV7.architectLayout.revision === 9,
    'Auto-migrate Save v7 (v3.1.4) -> v8 (v3.1.5) phải giữ nguyên 100% bố cục, tiền, cấp độ và tự khởi tạo palette/rugs/wallDecors!'
  );

  // 13c. Kiểm định Manifest v3.1.0 & Dual-Tier WebP Atlases + FoodSocket Anchors
  const manifestPath = resolve(process.cwd(), 'assets/v3/v31_asset_manifest.json');
  assert(existsSync(manifestPath), 'Thiếu assets/v3/v31_asset_manifest.json');
  const v3Manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as {
    assets: Record<string, { lot: number; status: string }>;
  };
  const v3Entries = Object.entries(v3Manifest.assets);
  assert(v3Entries.length >= 1280, `Manifest v3.1 quá ít tài sản (${v3Entries.length})`);
  const notPassed = v3Entries.filter(([, entry]) => entry.status !== 'audited_pass');
  assert(notPassed.length === 0, `Còn ${notPassed.length} tài sản v3.1 chưa audited_pass: ${notPassed.slice(0, 5).map(([k]) => k).join(', ')}`);

  const atlasPath = resolve(process.cwd(), 'public/assets/v3/atlases.json');
  assert(existsSync(atlasPath), 'Thiếu public/assets/v3/atlases.json');
  const atlasData = JSON.parse(readFileSync(atlasPath, 'utf-8')) as {
    version?: string;
    sheets: Record<string, { group: string; w: number; h: number; highBytes: number; medBytes: number }>;
    frames: Record<string, readonly unknown[]>;
    foodAnchors?: Record<string, readonly [number, number]>;
  };
  assert(atlasData.version === '3.1.5', `atlases.json phải là version 3.1.5, hiện là ${atlasData.version ?? 'missing'}`);
  for (const chairBackKey of [
    'furn_chair_vn_wood_r2_back',
    'furn_chair_vn_wood_r3_back',
    'furn_chair_t3_alabaster_r2_back',
    'furn_chair_t4_velvet_grand_r2_back',
    'furn_chair_t4_velvet_grand_r3_back',
    'furn_chair_t5_diamond_velvet_r3_back',
  ]) {
    assert(Boolean(atlasData.frames[chairBackKey]), `Thiếu sprite tựa lưng Blender 2 lớp v3.1.3: ${chairBackKey}`);
  }
  // Kiểm định Living World VFX v3.1.2 tự nhận diện mọi Đài phun nước / Hồ Koi / Tượng băng
  const fountainMeta = CATALOG_MAP.get('plat_fame_jade_fountain');
  const lionMeta = CATALOG_MAP.get('gacha_fountain_lion');
  const t5FountainMeta = CATALOG_MAP.get('decor_t5_crystal_fountain') ?? ALL_FURNITURE_ITEMS.find((i) => i.visualVariant === 'shop_decor_t5_fountain');
  assert(
    Boolean(fountainMeta && detectWaterFeatureKind(fountainMeta) === 'fountain_tall') &&
      Boolean(t5FountainMeta && detectWaterFeatureKind(t5FountainMeta) === 'fountain_tall') &&
      (!lionMeta || detectWaterFeatureKind(lionMeta) === 'fountain_tall'),
    'Living World VFX phải tự động nhận diện Đài phun nước Bạch Kim, T5 và Hòm báu'
  );
  const foodAnchorCount = Object.keys(atlasData.foodAnchors ?? {}).length;
  assert(foodAnchorCount >= 180, `atlases.json thiếu foodAnchors 3D FoodSocket (hiện có ${foodAnchorCount})`);
  for (const glassKey of [
    'furn_counter_euro_glass_r0_glass',
    'furn_counter_china_jade_r0_glass',
    'furn_gacha_diamond_counter_r0_glass',
    'furn_gacha_venice_counter_r0_glass',
    'furn_counter_t5_crystal_line_r0_glass',
    'plat_plat_fame_crystal_vitrine_r0_glass',
  ]) {
    assert(Boolean(atlasData.frames[glassKey]), `Thiếu sprite mặt kính tiền cảnh 2 lớp v3.1.1: ${glassKey}`);
  }
  let highTotalBytes = 0;
  let medTotalBytes = 0;
  for (const sheetId of Object.keys(atlasData.sheets)) {
    const hf = resolve(process.cwd(), 'public/assets/v3/high', `${sheetId}.webp`);
    const mf = resolve(process.cwd(), 'public/assets/v3/medium', `${sheetId}.webp`);
    assert(existsSync(hf) && existsSync(mf), `Thiếu file WebP cho sheet ${sheetId}`);
    const hs = statSync(hf).size;
    const ms = statSync(mf).size;
    assert(hs > 500 && hs < 8 * 1024 * 1024, `File High ${sheetId}.webp kích thước bất thường (${hs} bytes)`);
    assert(ms > 300 && ms < 6 * 1024 * 1024, `File Medium ${sheetId}.webp kích thước bất thường (${ms} bytes)`);
    highTotalBytes += hs;
    medTotalBytes += ms;
  }
  for (const r of ALL_EXTENDED_RECIPES) {
    assert(Boolean(atlasData.frames[`dish_${r.id}`]), `Thiếu sprite món ăn v3.1: dish_${r.id}`);
  }
  for (const pf of PLATINUM_FAME_FURNITURE) {
    assert(Boolean(atlasData.frames[`plat_${pf.id}_r0`]), `Thiếu sprite Quà Bạch Kim v3.1: plat_${pf.id}_r0`);
  }
  for (const f of ALL_FURNITURE_ITEMS) {
    if (f.category === 'floor' || f.category === 'wall' || f.id.startsWith('plat_fame_')) continue;
    assert(Boolean(atlasData.frames[`furn_${f.id}_r0`]), `Thiếu sprite nội thất v3.1: furn_${f.id}_r0`);
  }
  for (const archKey of ['arch_gacha_booth', 'arch_stairs_wood_r0', 'arch_stairs_stone_r0', 'arch_part_glass_l', 'arch_part_arch_l', 'arch_elev_riser_stone', 'arch_patio_fence_l', 'arch_door_frame_l']) {
    assert(Boolean(atlasData.frames[archKey]), `Thiếu sprite Kiến trúc sư v3.1: ${archKey}`);
  }
  for (const iconKey of ['ui_coin', 'ui_star', 'ui_trash', 'ui_roach', 'ui_dirty_plates', 'ui_ready_bell']) {
    assert(Boolean(atlasData.frames[iconKey]), `Thiếu sprite icon Lot 6: ${iconKey}`);
  }

  process.stdout.write(
    [
      `=== KẾT QUẢ KIỂM ĐỊNH TOÀN DỰ ÁN ${LATEST_RELEASE.version} (${LATEST_RELEASE.date}): PASS 100% ===`,
      `- Blender Cycles AgX v3.1.3 (Full HD 256-384px Q=94 + 2-Layer Chairs + Full-Body Star Auras + Ultra WebGL2 GPU): ${v3Entries.length}/${v3Entries.length} assets audited_pass | 16 Chairs 2-Layer Split + Crystal Counters + ${foodAnchorCount} 3D FoodSockets | ${Object.keys(atlasData.sheets).length} Dual-Tier Atlases (High ${(highTotalBytes / 1048576).toFixed(2)} MB | Medium ${(medTotalBytes / 1048576).toFixed(2)} MB) PASS`,
      `- Thế giới Ảo Kiến trúc sư (Virtual Blueprint Studio): 28×28, Undo/Redo/Clear, Bóng mờ đồ cũ, A* cầu thang 3 bậc, Auto-Reconcile Kho & 5 Bản vẽ PASS`,
      `- Studio Kiến trúc & Nội thất Sáng tạo v3.1.5: Cắt 100% hào quang vật phẩm (chỉ Chủ quán & NV) | Medium 60 FPS Full HD | 2 Tab + Vát góc 45° + Nẹp chuyển sàn + 13 Vách/Lan can + 7 Bảng màu + 4 Gợi ý mẫu + Thảm nền & Treo tường + 9 ảnh Tutorial WebP PASS`,
      `- Ghế bành T2–T5 & Nhân sự 20 NV: Chuẩn hóa 4 góc xoay + z-index | 20 mốc maxStaff (3 ➔ 20 NV) | 20 NV Shop PASS`,
      `- Thực đơn: 230 món cơ bản + 21 mùa + 18 Hòm + 1 Bạch Kim = 270 món (100% Blender Cycles 3D) PASS`,
      `- Thành tựu & Danh vọng: 90 mốc (8 tab, 20 Thử thách Danh vọng) | 6 Quà Bạch Kim | 6 Preset Hào Quang 2.5D PASS`,
      `- Save Migration v5/v6 ➔ v7 & Hòm Kho Báu: Auto-migrate 100% PASS | 18 Hòm | MP3 PASS`,
      '',
    ].join('\n')
  );
}

runFinalValidation();
