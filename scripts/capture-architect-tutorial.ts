import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

// ============================================================================
// PLAYWRIGHT AUTO-CAPTURE BỘ 9 ẢNH HƯỚNG DẪN STUDIO KIẾN TRÚC & NỘI THẤT (V3.1.5)
// Chụp ảnh thật 100% từng tính năng mới (2 Tab, Vát góc 45°, Lan can & Thang VIP,
// 13 Vách ngăn, Sân vườn, Bảng màu/Gợi ý mẫu, Nội thất & Dịch ô, Thảm & Treo tường)
// ============================================================================

const require = createRequire(import.meta.url);
const PW_MODULE = 'D:\\.npm-global\\node_modules\\playwright';
const { chromium } = require(PW_MODULE) as {
  chromium: { launch: (opts: { headless: boolean }) => Promise<PwBrowser> };
};

interface PwBrowser {
  newContext: (opts: { viewport: { width: number; height: number }; deviceScaleFactor: number }) => Promise<PwContext>;
  close: () => Promise<void>;
}
interface PwContext { newPage: () => Promise<PwPage>; }
interface PwPage {
  goto: (url: string, opts?: { waitUntil?: string }) => Promise<void>;
  reload: (opts?: { waitUntil?: string }) => Promise<void>;
  waitForTimeout: (ms: number) => Promise<void>;
  click: (selector: string) => Promise<void>;
  mouse: { click: (x: number, y: number) => Promise<void> };
  keyboard: { press: (key: string) => Promise<void> };
  evaluate: <T, A = undefined>(fn: (arg: A) => T | Promise<T>, arg?: A) => Promise<T>;
  screenshot: (opts?: { type?: 'png' | 'jpeg' }) => Promise<Buffer>;
}

const TARGET_URL = process.env.TUTORIAL_CAPTURE_URL || 'http://127.0.0.1:4173/';
const OUT_DIR = resolve(process.cwd(), 'public/assets/tutorials/architect');
const VIEW_W = 1280;
const VIEW_H = 720;

const GRID_SIZE = 12;
const KITCHEN_DEPTH = 5;
const HALF_W = 44;
const HALF_H = 22;
const CAM_CENTER_GX = GRID_SIZE * 0.5 + KITCHEN_DEPTH * 0.34;
const CAM_CENTER_GY = GRID_SIZE * 0.5;
const CAM_X = (CAM_CENTER_GX - CAM_CENTER_GY) * HALF_W;
const CAM_Y = (CAM_CENTER_GX + CAM_CENTER_GY + 1) * HALF_H - 10;
const CAM_ZOOM = 1.06 * Math.min(1.12, Math.max(0.17, 10.2 / (GRID_SIZE + 3.2)));

function tileToScreen(gx: number, gy: number): { sx: number; sy: number } {
  const wx = (gx - gy) * HALF_W;
  const wy = (gx + gy + 1) * HALF_H;
  return { sx: Math.round((wx - CAM_X) * CAM_ZOOM + VIEW_W * 0.5), sy: Math.round((wy - CAM_Y) * CAM_ZOOM + VIEW_H * 0.5) };
}

async function clickTile(page: PwPage, gx: number, gy: number): Promise<void> {
  const { sx, sy } = tileToScreen(gx, gy);
  await page.mouse.click(sx, sy);
  await page.waitForTimeout(35);
}

interface CalloutHighlight { selector: string; label: string; place?: 'top' | 'bottom'; alignRight?: boolean; }

async function setCalloutOverlay(page: PwPage, items: readonly CalloutHighlight[]): Promise<void> {
  await page.evaluate((list: readonly CalloutHighlight[]) => {
    const old = document.getElementById('qa-tut-callout-layer');
    if (old) old.remove();
    if (!list.length) return;
    const layer = document.createElement('div');
    layer.id = 'qa-tut-callout-layer';
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;';
    for (const item of list) {
      const el = document.querySelector(item.selector);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const box = document.createElement('div');
      box.style.cssText = `position:fixed;left:${r.left - 4}px;top:${r.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px;border:3px solid #FACC15;border-radius:12px;box-shadow:0 0 0 2px #7C2D12,0 0 18px rgba(250,204,21,0.85);`;
      layer.appendChild(box);
      if (!item.label) continue;
      const tag = document.createElement('div');
      const topPos = item.place === 'top' ? r.top - 32 : r.bottom + 8;
      const hPos = item.alignRight ? `right:${Math.max(12, Math.round(window.innerWidth - r.right))}px` : `left:${Math.max(10, Math.min(window.innerWidth - 360, Math.round(r.left)))}px`;
      tag.textContent = item.label;
      tag.style.cssText = `position:fixed;${hPos};top:${Math.max(8, Math.round(topPos))}px;background:#7C2D12;color:#FEF08A;border:2px solid #FACC15;border-radius:8px;padding:3px 9px;font:800 12px/1.3 "Segoe UI",sans-serif;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.35);`;
      layer.appendChild(tag);
    }
    document.body.appendChild(layer);
  }, items);
}

async function captureWebpStep(page: PwPage, fileName: string, callouts: readonly CalloutHighlight[]): Promise<void> {
  await setCalloutOverlay(page, callouts);
  await page.waitForTimeout(240);
  const pngBuf = await page.screenshot({ type: 'png' });
  await setCalloutOverlay(page, []);
  const b64Webp = await page.evaluate(async (pngData: string) => {
    const img = new Image();
    img.src = `data:image/png;base64,${pngData}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.90).replace(/^data:image\/webp;base64,/, '');
  }, pngBuf.toString('base64'));
  const webpBuf = Buffer.from(b64Webp, 'base64');
  writeFileSync(resolve(OUT_DIR, fileName), webpBuf);
  process.stdout.write(`[TUTORIAL CAPTURE] Saved ${fileName} (${(webpBuf.length / 1024).toFixed(1)} KB)\n`);
}

async function main(): Promise<void> {
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: VIEW_W, height: VIEW_H }, deviceScaleFactor: 1.5 });
    const page = await ctx.newPage();
    await page.goto(TARGET_URL, { waitUntil: 'networkidle' });

    await page.evaluate(() => {
      const payload = {
        schemaVersion: 8, isPlayerInitialized: true, tutorialStep: 'done',
        restaurantName: 'Studio Kiến Trúc Vui Vẻ', level: 45, exp: 200, coins: 250000, zingStars: 40, popularity: 95,
        gridSize: 12, floorId: 'floor_vn_terracotta', wallId: 'wall_vn_cream',
        furniture: [
          { uid: 'f1', itemId: 'table_vn_wood', gx: 3, gy: 6, rotation: 0 },
          { uid: 'f2', itemId: 'chair_vn_wood', gx: 2, gy: 6, rotation: 0 },
          { uid: 'f3', itemId: 'chair_vn_wood', gx: 4, gy: 6, rotation: 2 },
          { uid: 'f4', itemId: 'table_vn_wood', gx: 7, gy: 6, rotation: 0 },
          { uid: 'f5', itemId: 'chair_vn_wood', gx: 6, gy: 6, rotation: 0 },
          { uid: 'f6', itemId: 'counter_euro_glass', gx: 9, gy: 3, rotation: 1 },
          { uid: 'f7', itemId: 'stove_vn_clay', gx: 11, gy: 2, rotation: 0 },
          { uid: 'f8', itemId: 'stove_vn_clay', gx: 11, gy: 4, rotation: 0 },
          { uid: 'f9', itemId: 'decor_vn_bonsai', gx: 2, gy: 2, rotation: 0 },
        ],
        inventory: { table_vn_wood: 2, chair_vn_wood: 4, decor_vn_bonsai: 3, counter_euro_glass: 1 },
        consumables: { spice_speed: 2, rush_ticket: 2, energy_drink: 2, feast_meal: 2 },
        ownedSurfaces: ['floor_vn_terracotta', 'floor_vn_ironwood', 'floor_euro_checker', 'floor_china_emerald', 'wall_vn_cream'],
        ownedGachaRecipes: [], ownedAchievementRecipes: [], awakenedDishes: {}, recipeMastery: {},
        owner: { name: 'Khoa Huan', appearance: { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#4A2E1B', outfitColor: '#DC2626', accentColor: '#FDE047' } },
        staff: [], floorHazards: [], claimedAchievements: [], unlockedAuraPresets: [], ownerAuraPreset: null, staffAuraPresets: {}, recentReviews: [],
        stats: { totalBatchesCooked: 50, totalPlatesSold: 400, totalCoinsEarned: 150000, totalTablesCleaned: 80 },
        audio: { bgmEnabled: false, sfxEnabled: false, bgmVolume: 0.4, sfxVolume: 0.6, orientationHintEnabled: false, orbitalAuraQuality: 'high', graphicsQuality: 'high' },
        lastSavedAt: Date.now(),
      };
      localStorage.setItem('nha_hang_vui_ve_architect_tutorial_seen_v2', '1');
      localStorage.setItem('nha_hang_vui_ve_v3_graphics_quality', 'high');
      localStorage.setItem('nha_hang_vui_ve_hd_save_v4', JSON.stringify(payload));
    });

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Tiếp Tục Kinh Doanh'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(2200);
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Kiến trúc sư'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(900);

    // 1. Tổng quan Studio 2 Tab + Bảng màu + Gợi ý mẫu
    await captureWebpStep(page, 'step_01_overview.webp', [
      { selector: '[data-testid="architect-tab-decor"]', label: 'Chuyển nhanh 2 Tab: Kiến trúc & Nội thất', place: 'bottom' },
      { selector: '[data-testid="architect-toolbar"]', label: '4 nhóm công cụ thoát khung vuông gọn gàng', place: 'top' },
    ]);

    // 2. Vát góc 45° + Nẹp chuyển sàn tự động
    await page.click('[data-arch-tool="chamfer_corner"]');
    await clickTile(page, 0, 0);
    await clickTile(page, 0, 11);
    await clickTile(page, 11, 11);
    await page.click('[data-arch-tool="floor_brush"]');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('[data-testid="architect-toolbar"] button')).find((b) => (b.textContent || '').toLowerCase().includes('gỗ lim'));
      if (btn) btn.click();
    });
    for (let gx = 3; gx <= 7; gx++) for (let gy = 2; gy <= 4; gy++) await clickTile(page, gx, gy);
    await captureWebpStep(page, 'step_02_floor_budget.webp', [
      { selector: '[data-arch-tool="chamfer_corner"]', label: 'Vát góc 45° phá khung vuông & tự kẻ nẹp chuyển sàn', place: 'top' },
    ]);

    // 3. Bục +1 giật cấp + 4 kiểu Lan can + Cầu thang Thảm đỏ VIP
    await page.click('[data-arch-group="elev"]');
    await page.click('[data-arch-tool="raise_elev"]');
    for (let gx = 3; gx <= 7; gx++) for (let gy = 1; gy <= 3; gy++) await clickTile(page, gx, gy);
    await page.click('[data-arch-tool="place_stair"]');
    await page.keyboard.press('r'); await page.keyboard.press('r'); await page.keyboard.press('r');
    await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('[data-testid="architect-header-bar"] button')).find((x) => (x.textContent || '').includes('Thang:'));
      if (b) { b.click(); b.click(); } // vip_carpet
    });
    await clickTile(page, 5, 4);
    await clickTile(page, 6, 4);
    await page.click('[data-arch-tool="edge_rail_glass"]');
    await clickTile(page, 3, 4); await clickTile(page, 4, 4);
    await page.click('[data-arch-tool="edge_rail_planter"]');
    await clickTile(page, 7, 4);
    await captureWebpStep(page, 'step_03_elevation_stairs.webp', [
      { selector: '[data-arch-tool="edge_rail_glass"]', label: '4 kiểu Lan can bục +1 & Cầu thang Thảm đỏ VIP / 2 ô', place: 'top' },
    ]);

    // 4. Tường & Vách theo từng đoạn (Gạch thô, Lam gỗ, Kính đen, Bình phong, Cửa vòm)
    await page.click('[data-arch-group="walls"]');
    await page.click('[data-arch-tool="edge_brick"]');
    await clickTile(page, 3, 1); await clickTile(page, 4, 1);
    await page.click('[data-arch-tool="edge_wood_slat"]');
    await clickTile(page, 5, 1); await clickTile(page, 6, 1);
    await page.click('[data-arch-tool="edge_glass"]');
    await clickTile(page, 8, 2); await clickTile(page, 8, 3);
    await page.click('[data-arch-tool="edge_arch"]');
    await clickTile(page, 8, 5);
    await captureWebpStep(page, 'step_04_paint_materials.webp', [
      { selector: '[data-arch-tool="edge_brick"]', label: 'Phối tự do 9 loại tường, kính đen, lam gỗ, bình phong & cửa vòm', place: 'top' },
    ]);

    // 5. Sân vườn tự nhiên (Đá bước dạo, Giàn hoa leo, Mái hiên sọc, Hồ nước bo mềm)
    await page.click('[data-arch-group="garden"]');
    await page.click('[data-arch-tool="paint_patio"]');
    for (let gx = 1; gx <= 4; gx++) for (let gy = 9; gy <= 11; gy++) await clickTile(page, gx, gy);
    await page.click('[data-arch-tool="garden_stepping"]');
    await clickTile(page, 2, 10); await clickTile(page, 3, 10);
    await page.click('[data-arch-tool="garden_pond"]');
    await clickTile(page, 1, 10);
    await page.click('[data-arch-tool="garden_pergola"]');
    await clickTile(page, 2, 9); await clickTile(page, 3, 9);
    await page.click('[data-arch-tool="garden_awning"]');
    await clickTile(page, 4, 9);
    await captureWebpStep(page, 'step_05_walls_doors.webp', [
      { selector: '[data-arch-tool="garden_pergola"]', label: 'Đá bước dạo, Giàn hoa leo, Mái hiên sọc & Hồ nước bo mềm', place: 'top' },
    ]);

    // 6. Bảng màu & Gợi ý mẫu (áp dụng mẫu VIP Sân khấu vát góc + mở Popover Bảng màu)
    await page.click('[data-testid="architect-templates-btn"]');
    await page.waitForTimeout(250);
    await page.click('[data-template-id="vip_chamfer_stage"]');
    await page.waitForTimeout(300);
    await page.click('[data-testid="architect-palette-btn"]');
    await page.waitForTimeout(300);
    await captureWebpStep(page, 'step_06_undo_blueprints.webp', [
      { selector: '[data-testid="architect-palette-btn"]', label: '7 Bảng phối màu hài hòa & 4 Gợi ý bố cục mẫu', place: 'bottom' },
    ]);
    await page.click('[data-testid="architect-palette-btn"]');

    // 7. Tab Nội thất & Decor + Thanh chọn vật phẩm & Dịch nhẹ vị trí (Sub-tile Nudge)
    await page.click('[data-testid="architect-tab-decor"]');
    await page.waitForTimeout(350);
    await clickTile(page, 3, 6);
    await page.waitForTimeout(250);
    await captureWebpStep(page, 'step_07_decor_furniture.webp', [
      { selector: '[data-testid="studio-nudge-btn"]', label: 'Xoay, Di chuyển, Cất kho & Dịch nhẹ vị trí (Sub-tile Nudge)', place: 'top' },
    ]);

    // 8. Lớp Thảm nền (nằm dưới bàn ghế) & Lớp Treo tường (0 chiếm sàn)
    await page.click('[data-decor-filter="rugs"]');
    await page.waitForTimeout(250);
    await captureWebpStep(page, 'step_08_rugs_walldecor.webp', [
      { selector: '[data-decor-filter="rugs"]', label: 'Lớp Thảm nằm dưới bàn ghế & Lớp Treo tường 0 chiếm lối đi', place: 'top' },
    ]);

    // 9. Kiểm tra lối đi A* & Lưu áp dụng
    await page.click('[data-testid="architect-tab-arch"]');
    await page.click('[data-arch-group="elev"]');
    await page.click('[data-arch-tool="raise_elev"]');
    await clickTile(page, 1, 7); await clickTile(page, 2, 7);
    await page.click('[data-testid="architect-check-btn"]');
    await page.waitForTimeout(400);
    await captureWebpStep(page, 'step_09_validate_save.webp', [
      { selector: '[data-testid="architect-save-btn"]', label: 'Kiểm tra A* thông suốt ➔ Lưu & Áp dụng an toàn', place: 'bottom', alignRight: true },
    ]);

    process.stdout.write('[TUTORIAL CAPTURE] ALL 9 REAL V3.1.5 STUDIO SCREENSHOTS COMPLETED!\n');
  } finally {
    await browser.close();
  }
}

void main().catch((err) => {
  process.stderr.write(`[TUTORIAL CAPTURE FAILED] ${String(err)}\n`);
  process.exit(1);
});
