import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  computeCustomerEatDurationSec,
  EXPANSION_TIERS,
  MAX_COOK_TIME_SEC,
  MAX_DEBT_COINS,
} from '../src/constants/balance';
import {
  ALL_FURNITURE_ITEMS,
  CATALOG_MAP,
  getDoorSpan,
  getFixedSidewalkLampTiles,
} from '../src/constants/starterData';
import { LATEST_RELEASE } from '../src/data/releaseNotes';
import { ACHIEVEMENT_TABS, ACHIEVEMENTS, getAchievementMetricValue } from '../src/data/achievements';
import { GACHA_BOXES } from '../src/data/gachaBoxes';
import {
  GACHA_EXCLUSIVE_FURNITURE,
  GACHA_EXCLUSIVE_RECIPES,
  GACHA_EXCLUSIVE_STAFF,
} from '../src/data/gachaExclusives';
import {
  ALL_EXTENDED_RECIPES,
  ALL_RECIPES,
  checkRecipeUnlocked,
  collectActiveStoveAndCounterDishes,
  isRecipeReadyForNewCook,
  RECIPE_MAP,
} from '../src/data/recipes';
import {
  LUNAR_MID_AUTUMN_WINDOWS,
  LUNAR_TET_WINDOWS,
  SEASON_LIST,
  SEASONAL_DECOR_ITEMS,
} from '../src/data/seasonalEvents';
import { SEASONAL_RECIPES } from '../src/data/seasonalRecipes';
import { CONSUMABLE_ITEMS, SHOP_ITEMS } from '../src/data/shopItems';
import { createInitialStaffRoster } from '../src/data/staffCandidates';
import { simulateOfflineProgress, tickStovesByClock } from '../src/engine/cookingEngine';
import { buildNavigationGrid, findPathAStar, findPathToFurnitureInteraction } from '../src/engine/pathfinding';
import {
  getActiveRealSeason,
  getReunificationAnniversaryLabel,
  getReunificationAnniversaryYears,
  isSeasonalDecorBuyable,
  isSeasonalRecipeCookable,
} from '../src/engine/seasonEngine';
import {
  applyCoinIncomeWithDebtRepayment,
  applyPayrollCycleDeduction,
  canAffordCookingIngredient,
  canAffordPositivePurchase,
} from '../src/store/financeAndPayroll';
import {
  canPlaceFurnitureAt,
  rescueDoorwayBlockedFurniture,
  shiftSidewalkFurnitureOnResize,
} from '../src/store/placementHelpers';
import { computeSplitBatchPlatingPlan } from '../src/store/platingHelpers';
import { validateAndParseImportedSave } from '../src/store/saveExportImport';
import { computeLuxuryScore, createFreshGameState, sanitizeFurnitureState } from '../src/store/storeHelpers';
import type { FurnitureCategory, FurnitureVisualVariant, PlacedFurniture, ThemeId } from '../src/types/game';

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
  assert(LATEST_RELEASE.version === 'v2.1.5', `version releaseNotes phải là v2.1.5, hiện là ${LATEST_RELEASE.version}`);
  assert(/^\d{2}\/\d{2}\/\d{4}$/.test(LATEST_RELEASE.date), `date releaseNotes sai DD/MM/YYYY: ${LATEST_RELEASE.date}`);
  assert(
    LATEST_RELEASE.changes.length >= 4 && LATEST_RELEASE.changes.every((c) => c.trim().length > 5),
    'Danh sách changes trong releaseNotes.ts không được rỗng'
  );

  // 2. 200 món cơ bản (-25% thời gian nấu, +35% phần & vốn nấu), 0 trùng id/tên, DAG 0 vòng lặp
  assert(ALL_RECIPES.length === 200, `Cần đúng 200 món cơ bản, hiện có ${ALL_RECIPES.length}`);
  assert(RECIPE_MAP.get('vn_01')?.cookTimeSec === 135, 'vn_01 phải giảm 25% từ 180s -> 135s');
  assert(
    RECIPE_MAP.get('vn_01')?.baseServings === 14 && RECIPE_MAP.get('vn_01')?.ingredientCost === 36,
    'vn_01 phải tăng +35% thành 14 đĩa / 36 Xu vốn'
  );
  assert(RECIPE_MAP.get('vn_02')?.cookTimeSec === 180, 'vn_02 phải giảm 25% từ 240s -> 180s');
  const alaska = RECIPE_MAP.get('gacha_r2_dish');
  assert(
    alaska?.baseServings === 30 &&
      alaska?.ingredientCost === 378 &&
      alaska?.exclusivePassive === 'alaska_lobster_feast',
    'Tôm Hùm Alaska phải chuyển thành món thường (+35%: 30 đĩa, 378 Xu, alaska_lobster_feast)'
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
    assert(r.baseServings * r.basePricePerPlate > r.ingredientCost, `Món ${r.id} bị lỗ vốn sau +35%`);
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
  assert(regularStaff.length === 10, 'Phải có đủ 10 Nhân viên Shop');
  for (let i = 0; i < regularStaff.length; i++) {
    const m = regularStaff[i];
    assert(m.salaryPerCycle >= 15 && m.salaryPerCycle <= 65, `Lương NV thường ${m.id} ngoài [15..65]`);
    if (i > 0) {
      assert(m.salaryPerCycle >= regularStaff[i - 1].salaryPerCycle, 'Lương NV phải tăng dần theo bậc');
      assert((m.speedMultiplier ?? 1) >= (regularStaff[i - 1].speedMultiplier ?? 1), 'Tốc độ NV phải tương xứng lương');
    }
  }

  // 5. 5 Hòm Gacha CS2 (tổng tỷ lệ = 100%, 20 vật phẩm độc quyền không trùng Shop/Recipe/Staff thường)
  assert(GACHA_BOXES.length === 5, `Cần đúng 5 Hòm khởi điểm, hiện có ${GACHA_BOXES.length}`);
  assert(GACHA_EXCLUSIVE_FURNITURE.length === 10, 'Cần đúng 10 Nội thất độc quyền Gacha');
  assert(GACHA_EXCLUSIVE_RECIPES.length === 5, 'Cần đúng 5 Món ăn độc quyền Gacha');
  assert(GACHA_EXCLUSIVE_STAFF.length === 5, 'Cần đúng 5 Nhân viên độc quyền Gacha');

  for (const gf of GACHA_EXCLUSIVE_FURNITURE) assert(!shopIds.has(gf.id), `Trùng ID Shop với Gacha: ${gf.id}`);
  for (const gr of GACHA_EXCLUSIVE_RECIPES) assert(!recipeIds.has(gr.id), `Trùng ID Recipe với Gacha: ${gr.id}`);
  const regStaffIds = new Set(regularStaff.map((s) => s.id));
  for (const gs of GACHA_EXCLUSIVE_STAFF) {
    assert(!regStaffIds.has(gs.id), `Trùng ID Staff với Gacha: ${gs.id}`);
    assert([45, 50, 70, 80, 110].includes(gs.salaryPerCycle), `Sai lương NV Gacha ${gs.id}`);
  }
  for (const box of GACHA_BOXES) {
    assert(box.rewards.length === 10, `Hòm ${box.id} phải có đúng 10 phần thưởng`);
    const sum = Number(box.rewards.reduce((acc, r) => acc + r.weightPct, 0).toFixed(4));
    assert(Math.abs(sum - 100) < 0.001, `Tổng tỷ lệ Hòm ${box.id} = ${sum}%, phải đúng 100%`);
  }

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
  const nav = buildNavigationGrid(8, [], 1);
  assert(nav.rows === 12, 'NavigationGrid phải phủ trọn gridSize + 4 hàng vỉa hè');
  const outdoorPath = findPathAStar(nav, 1, 2, 1, 9, false);
  const sidewalkToIndoor = findPathAStar(nav, door8.rightGx, 10, 1, 4, false);
  assert(!outdoorPath.blocked && !sidewalkToIndoor.blocked, 'A* phải đi xuyên 2 chiều qua cửa đôi 2 ô tới cả 4 hàng vỉa hè');

  // 8. 60 Thành tựu (không còn VIP), Ăn 1-4 món, Chia mẻ đĩa dư leftover, 0 Thiu/Cháy & 116 SVG
  assert(ACHIEVEMENTS.length === 60, 'Phải có đúng 60 Thành tựu');
  const fresh = createFreshGameState();
  const metricCtx = {
    level: fresh.level, gridSize: fresh.gridSize, popularity: fresh.popularity,
    luxuryScore: computeLuxuryScore(fresh), furniture: fresh.furniture,
    staff: fresh.staff, recipeMastery: fresh.recipeMastery, stats: fresh.stats,
  };
  for (const a of ACHIEVEMENTS) assert(Number.isFinite(getAchievementMetricValue(a.metric, metricCtx)), `Lỗi metric ${a.id}`);
  for (const tab of ACHIEVEMENT_TABS) {
    if (tab.id !== 'all') assert(ACHIEVEMENTS.filter((a) => a.category === tab.id).length === 10, `Thiếu mốc ${tab.id}`);
  }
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

  process.stdout.write(
    [
      `=== KẾT QUẢ KIỂM ĐỊNH TOÀN DỰ ÁN ${LATEST_RELEASE.version} (${LATEST_RELEASE.date}): PASS 100% ===`,
      `- Mở rộng & Cửa 2 ô: 20 mốc (8×8 ➔ 46×46, Lv.1..95 cách 5 Lv) | Cửa đôi 2 ô cân xứng 100%`,
      `- Vỉa hè 4 ô & A*: Ô 1-2 Bàn/Ghế | Ô 3-4 Trang trí | Khóa 2 ô cửa + cột đèn | Save rescue PASS`,
      `- 7 Mùa Lễ Hội: 21 món Signature + 14 đồ trang trí (Noel 2× sắc nét) + Âm lịch 2025–2035`,
      `- Thực đơn: 200 món cơ bản (-25% giờ nấu: vn_01=135s) + 21 mùa + 5 Hòm = 226 món`,
      `- Lương 15p & Nợ -500: 10 NV thường + 5 NV Hòm | 5 Hòm CS2 (5×100%) | ${svgCount} SVG (29×4)`,
      '',
    ].join('\n')
  );
}

runFinalValidation();
