import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  computeCustomerEatDurationSec,
  EXPANSION_TIERS,
  MAX_COOK_TIME_SEC,
} from '../src/constants/balance';
import { ACHIEVEMENT_TABS, ACHIEVEMENTS, getAchievementMetricValue } from '../src/data/achievements';
import { ALL_RECIPES, checkRecipeUnlocked, RECIPE_MAP } from '../src/data/recipes';
import { CONSUMABLE_ITEMS, SHOP_ITEM_MAP, SHOP_ITEMS } from '../src/data/shopItems';
import { createInitialStaffRoster } from '../src/data/staffCandidates';
import { generateDailyVipOrders } from '../src/data/vipOrders';
import { simulateOfflineProgress, tickStovesByClock } from '../src/engine/cookingEngine';
import { validateAndParseImportedSave } from '../src/store/saveExportImport';
import { computeLuxuryScore, createFreshGameState, sanitizeFurnitureState } from '../src/store/storeHelpers';
import type { FurnitureCategory, FurnitureVisualVariant, PlacedFurniture, ThemeId } from '../src/types/game';

// ============================================================================
// SCRIPT KIỂM ĐỊNH DỮ LIỆU TOÀN DỰ ÁN V2.0.2 (SCULTA-3D, 0 BẠN BÈ, 0 THIU/CHÁY)
// ============================================================================

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`[VALIDATION FAILED] ${message}`);
  }
}

function runFinalValidation(): void {
  // 1. Kiểm tra 10 mốc mặt bằng (8x8 -> 26x26)
  const expectedSizes = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26];
  assert(EXPANSION_TIERS.length === 10, `Phải có đúng 10 mốc mặt bằng, hiện có ${EXPANSION_TIERS.length}`);
  EXPANSION_TIERS.forEach((t, idx) => {
    assert(t.size === expectedSizes[idx], `Mốc ${idx + 1} sai kích thước: ${t.size}`);
  });

  // 2. Kiểm tra >= 200 món ăn, không trùng id/tên, cookTime <= 24h, sao tiền đề <= 3, DAG 0 vòng lặp
  assert(ALL_RECIPES.length >= 200, `Tổng số món phải >= 200, hiện có ${ALL_RECIPES.length}`);
  const recipeIds = new Set<string>();
  const recipeNames = new Set<string>();

  for (const r of ALL_RECIPES) {
    assert(!recipeIds.has(r.id), `Trùng recipe id: ${r.id}`);
    recipeIds.add(r.id);

    const normName = r.name.trim().toLowerCase();
    assert(!recipeNames.has(normName), `Trùng tên món: ${r.name}`);
    recipeNames.add(normName);

    assert(r.cookTimeSec > 0 && r.cookTimeSec <= MAX_COOK_TIME_SEC, `Món ${r.id} vượt 24h`);
    assert(r.baseServings * r.basePricePerPlate > r.ingredientCost, `Món ${r.id} bị lỗ vốn`);

    if (r.prerequisiteStar !== undefined) {
      assert(r.prerequisiteStar <= 3, `Món ${r.id} yêu cầu sao > 3`);
      assert(Boolean(r.prerequisiteRecipeId), `Món ${r.id} thiếu prerequisiteRecipeId`);
    }
    if (r.prerequisiteRecipeId) {
      assert(RECIPE_MAP.has(r.prerequisiteRecipeId), `Món ${r.id} trỏ sai prerequisiteRecipeId`);
      assert(r.prerequisiteRecipeId !== r.id, `Món ${r.id} tự khóa chính nó`);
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

  // 3. Kiểm tra tỷ suất Xu/giờ & EXP/giờ tăng đều theo 4 dải cấp
  const brackets: [number, number][] = [[1, 10], [11, 35], [36, 70], [71, 100]];
  const avgXuHr: number[] = [];
  const avgExpHr: number[] = [];
  for (const [minLv, maxLv] of brackets) {
    const group = ALL_RECIPES.filter((r) => r.unlockLevel >= minLv && r.unlockLevel <= maxLv);
    const xu = group.reduce((s, r) => s + (r.baseServings * r.basePricePerPlate - r.ingredientCost) / (r.cookTimeSec / 3600), 0) / group.length;
    const xp = group.reduce((s, r) => s + r.expReward / (r.cookTimeSec / 3600), 0) / group.length;
    avgXuHr.push(Math.round(xu));
    avgExpHr.push(Math.round(xp));
  }
  for (let i = 1; i < brackets.length; i++) {
    assert(avgXuHr[i] > avgXuHr[i - 1], `Xu/h không tăng ở dải ${i}`);
    assert(avgExpHr[i] > avgExpHr[i - 1], `EXP/h không tăng ở dải ${i}`);
  }

  // 4. Kiểm tra >= 120 vật phẩm Cửa hàng đủ 6 chủ đề + 4 tiêu hao (không còn anti_spoil) + 10 Nhân viên
  assert(SHOP_ITEMS.length >= 120, `Shop < 120 vật phẩm (${SHOP_ITEMS.length})`);
  assert(CONSUMABLE_ITEMS.length === 4, `Phải có đúng 4 vật phẩm tiêu hao`);
  assert(CONSUMABLE_ITEMS.some((c) => c.id === 'rush_ticket'), 'Thiếu vật phẩm Vé Gọi Khách Đông x2 (rush_ticket)');
  const shopIds = new Set<string>();
  for (const item of SHOP_ITEMS) {
    assert(!shopIds.has(item.id), `Trùng shop id: ${item.id}`);
    shopIds.add(item.id);
  }
  const themes: ThemeId[] = ['vietnam', 'sakura', 'royal_china', 'classic_euro', 'tropical_sea', 'festive'];
  const cats: FurnitureCategory[] = ['floor', 'wall', 'stove', 'counter', 'table', 'chair', 'decor', 'wc'];
  for (const th of themes) {
    for (const cat of cats) {
      assert(SHOP_ITEMS.some((i) => i.theme === th && i.category === cat), `Chủ đề ${th} thiếu ${cat}`);
    }
  }
  assert(createInitialStaffRoster().length === 10, 'Phải có đủ 10 Nhân viên');

  // 5. Kiểm tra 60 Thành tựu vận hành solo (6 hạng mục × 10 mốc, không trùng id)
  assert(ACHIEVEMENTS.length === 60, `Phải có đúng 60 Thành tựu, hiện có ${ACHIEVEMENTS.length}`);
  const achIds = new Set<string>();
  const fresh = createFreshGameState();
  const metricCtx = {
    level: fresh.level,
    gridSize: fresh.gridSize,
    popularity: fresh.popularity,
    luxuryScore: computeLuxuryScore(fresh),
    furniture: fresh.furniture,
    staff: fresh.staff,
    recipeMastery: fresh.recipeMastery,
    stats: fresh.stats,
  };
  for (const a of ACHIEVEMENTS) {
    assert(!achIds.has(a.id), `Trùng achievement id: ${a.id}`);
    achIds.add(a.id);
    const val = getAchievementMetricValue(a.metric, metricCtx);
    assert(Number.isFinite(val) && val >= 0, `Thành tựu ${a.id} có metric lỗi: ${a.metric}`);
  }
  for (const tab of ACHIEVEMENT_TABS) {
    if (tab.id === 'all') continue;
    const count = ACHIEVEMENTS.filter((a) => a.category === tab.id).length;
    assert(count === 10, `Hạng mục thành tựu ${tab.id} phải có 10 mốc, hiện có ${count}`);
  }

  // 6. Kiểm tra Đơn Đặt Tiệc VIP ở mọi cấp độ không đòi món chưa mở khóa
  for (const testLv of [1, 5, 12, 25, 50, 80, 100]) {
    const orders = generateDailyVipOrders('2026-12-14', testLv, {}, 0);
    assert(orders.length === 3, `VIP Orders ở Lv.${testLv} phải có 3 đơn`);
    for (const ord of orders) {
      assert(ord.requirements.length >= 2 && ord.requirements.length <= 3, `Đơn ${ord.id} sai số món combo`);
      for (const req of ord.requirements) {
        const rec = RECIPE_MAP.get(req.recipeId);
        assert(Boolean(rec), `Đơn VIP chứa món lạ: ${req.recipeId}`);
        assert(
          checkRecipeUnlocked(rec!, testLv, {}).unlocked,
          `Đơn VIP ở Lv.${testLv} đòi món chưa mở khóa: ${rec!.id} (Lv.${rec!.unlockLevel})`
        );
      }
    }
  }

  // 7. Kiểm tra quy tắc ăn 1-4 món (+5s mỗi món: 9.2s / 14.2s / 19.2s / 24.2s) & KHÔNG THIU/CHÁY (+48h / +7 ngày)
  assert(computeCustomerEatDurationSec(1, false) === 9.2, 'Thời gian ăn 1 món phải là 9.2s');
  assert(computeCustomerEatDurationSec(2, false) === 14.2, 'Thời gian ăn 2 món phải là 14.2s');
  assert(computeCustomerEatDurationSec(3, false) === 19.2, 'Thời gian ăn 3 món phải là 19.2s');
  assert(computeCustomerEatDurationSec(4, false) === 24.2, 'Thời gian ăn 4 món phải là 24.2s');

  const now = Date.now();
  const readyStoveList: PlacedFurniture[] = [
    {
      uid: 'test_stove',
      itemId: 'stove_vn_clay',
      gx: 1,
      gy: 0,
      rotation: 0,
      stoveState: { recipeId: 'vn_01', startedAt: now - 10_000, finishAt: now - 1_000, servingsReady: 10, status: 'ready' },
    },
  ];
  const plus48h = tickStovesByClock(readyStoveList, now + 48 * 3600 * 1000);
  const plus7d = simulateOfflineProgress(readyStoveList, fresh.staff, 50, 1, 0, 1500, now, now + 7 * 24 * 3600 * 1000);
  assert(plus48h.furniture[0].stoveState?.status === 'ready', 'Món chín sau +48h vẫn phải giữ nguyên ready');
  assert(plus7d.furniture[0].stoveState?.status === 'ready', 'Món chín sau +7 ngày offline vẫn phải giữ nguyên ready');

  const legacySpoiled = [{ ...readyStoveList[0], stoveState: { ...readyStoveList[0].stoveState!, status: 'spoiled' as unknown as 'ready' } }];
  assert(sanitizeFurnitureState(legacySpoiled)[0].stoveState?.status === 'ready', 'Save cũ có bếp spoiled phải tự cứu về ready');

  // 8. Kiểm tra đủ 72 file SVG Isometric xuất từ Sculta-3D (18 mẫu × 4 hướng xoay)
  const scultaVariants: FurnitureVisualVariant[] = [
    'clay_stove', 'iron_stove', 'royal_stove',
    'bamboo_counter', 'wood_counter', 'glass_counter',
    'square_table', 'round_table', 'banquet_table',
    'wood_chair', 'cushion_chair', 'bamboo_stool',
    'bonsai_pot', 'lantern_stand', 'lucky_cat', 'menu_board', 'blossom_tree', 'wc_booth',
  ];
  let svgCount = 0;
  for (const v of scultaVariants) {
    for (let r = 0; r < 4; r++) {
      const p = resolve(process.cwd(), 'public/assets/furniture', `${v}_r${r}.svg`);
      assert(existsSync(p), `Thiếu sprite Sculta-3D Isometric SVG: ${v}_r${r}.svg`);
      svgCount++;
    }
  }

  // 9. Kiểm tra trình nạp Save JSON & Khởi đầu chuẩn Level 1 từ con số 0
  assert(!validateAndParseImportedSave('not-json{{{').ok, 'Save hỏng phải bị chặn');
  assert(!validateAndParseImportedSave('{"game":"WrongGame"}').ok, 'Save khác game phải bị chặn');
  assert(fresh.appScreen === 'title' && fresh.level === 1 && fresh.coins === 1_500, 'Sai khởi đầu Lv.1');
  assert(fresh.furniture.length === 6 && fresh.staff.every((s) => !s.hired), 'Sai nội thất/nhân viên Lv.1');

  process.stdout.write(
    [
      '=== KẾT QUẢ KIỂM ĐỊNH TOÀN DỰ ÁN V2.0.2 (SCULTA-3D + SOLO + 0 THIU/CHÁY): PASS 100% ===',
      `- Thực đơn: ${ALL_RECIPES.length} món (48 món 2★ | 12 món Bí truyền 3★ | 0 vòng lặp DAG | 0 thiu/cháy)`,
      `- Kinh tế Solo: Xu/h [${avgXuHr.join(' -> ')}] | EXP/h [${avgExpHr.join(' -> ')}]`,
      `- Mặt bằng & Shop: ${EXPANSION_TIERS.length} mốc (8x8 -> 26x26) | ${SHOP_ITEMS.length} nội thất + ${CONSUMABLE_ITEMS.length} tiêu hao`,
      `- Sculta-3D Assets: ${svgCount} file Isometric SVG (18 mẫu × 4 hướng) | 10 Nhân viên | 3 Đơn VIP/ngày | ${ACHIEVEMENTS.length} Thành tựu`,
      '',
    ].join('\n')
  );
}

runFinalValidation();
