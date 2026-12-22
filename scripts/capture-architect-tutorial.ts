import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

// ============================================================================
// PLAYWRIGHT AUTO-CAPTURE BỘ 7 ẢNH HƯỚNG DẪN CHẾ ĐỘ KIẾN TRÚC SƯ (V3.1.4)
// Chạy trình duyệt thật vào bản build/preview của game, thực hiện từng thao tác
// thật (vẽ sàn, nâng nền +1, đặt cầu thang, phối vật liệu, dựng tường, 5 Bản vẽ,
// kiểm tra lỗi đỏ) và xuất trực tiếp 7 file WebP sắc nét vào public/assets/tutorials/architect/
// ============================================================================

const require = createRequire(import.meta.url);
const PW_MODULE = 'D:\\.npm-global\\node_modules\\playwright';
const { chromium } = require(PW_MODULE) as {
  chromium: {
    launch: (opts: { headless: boolean }) => Promise<PwBrowser>;
  };
};

interface PwBrowser {
  newContext: (opts: { viewport: { width: number; height: number }; deviceScaleFactor: number }) => Promise<PwContext>;
  close: () => Promise<void>;
}
interface PwContext {
  newPage: () => Promise<PwPage>;
}
interface PwPage {
  goto: (url: string, opts?: { waitUntil?: string }) => Promise<void>;
  reload: (opts?: { waitUntil?: string }) => Promise<void>;
  waitForTimeout: (ms: number) => Promise<void>;
  click: (selector: string) => Promise<void>;
  fill: (selector: string, value: string) => Promise<void>;
  mouse: { click: (x: number, y: number) => Promise<void> };
  keyboard: { press: (key: string) => Promise<void> };
  evaluate: <T, A = undefined>(fn: (arg: A) => T | Promise<T>, arg?: A) => Promise<T>;
  screenshot: (opts?: { type?: 'png' | 'jpeg' }) => Promise<Buffer>;
}

const TARGET_URL = process.env.TUTORIAL_CAPTURE_URL || 'http://127.0.0.1:4173/';
const OUT_DIR = resolve(process.cwd(), 'public/assets/tutorials/architect');
const VIEW_W = 1280;
const VIEW_H = 720;

// Công thức Camera trùng khớp 100% createCameraForGrid(12, false) trong src/engine/camera.ts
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
  return {
    sx: Math.round((wx - CAM_X) * CAM_ZOOM + VIEW_W * 0.5),
    sy: Math.round((wy - CAM_Y) * CAM_ZOOM + VIEW_H * 0.5),
  };
}

async function clickTile(page: PwPage, gx: number, gy: number): Promise<void> {
  const { sx, sy } = tileToScreen(gx, gy);
  await page.mouse.click(sx, sy);
  await page.waitForTimeout(35);
}

interface CalloutHighlight {
  selector: string;
  label: string;
  place?: 'top' | 'bottom';
  alignRight?: boolean;
}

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
      const hPos = item.alignRight ? `right:${Math.max(12, Math.round(window.innerWidth - r.right))}px` : `left:${Math.max(10, Math.min(window.innerWidth - 340, Math.round(r.left)))}px`;
      tag.textContent = item.label;
      tag.style.cssText = `position:fixed;${hPos};top:${Math.max(8, Math.round(topPos))}px;background:#7C2D12;color:#FEF08A;border:2px solid #FACC15;border-radius:8px;padding:3px 9px;font:800 12px/1.3 "Segoe UI",sans-serif;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.35);`;
      layer.appendChild(tag);
    }
    document.body.appendChild(layer);
  }, items);
}

async function captureWebpStep(
  page: PwPage,
  fileName: string,
  callouts: readonly CalloutHighlight[]
): Promise<void> {
  await setCalloutOverlay(page, callouts);
  await page.waitForTimeout(260);
  const pngBuf = await page.screenshot({ type: 'png' });
  await setCalloutOverlay(page, []);

  // Chuyển PNG -> WebP Q=0.90 sắc nét ngay trên Chromium (không cần thêm thư viện ngoài)
  const b64Png = pngBuf.toString('base64');
  const b64Webp = await page.evaluate(async (pngData: string) => {
    const img = new Image();
    img.src = `data:image/png;base64,${pngData}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.90).replace(/^data:image\/webp;base64,/, '');
  }, b64Png);

  const outPath = resolve(OUT_DIR, fileName);
  const webpBuf = Buffer.from(b64Webp, 'base64');
  writeFileSync(outPath, webpBuf);
  process.stdout.write(`[TUTORIAL CAPTURE] Saved ${fileName} (${(webpBuf.length / 1024).toFixed(1)} KB)\n`);
}

async function main(): Promise<void> {
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const ctx = await browser.newContext({
      viewport: { width: VIEW_W, height: VIEW_H },
      deviceScaleFactor: 1.5,
    });
    const page = await ctx.newPage();
    await page.goto(TARGET_URL, { waitUntil: 'networkidle' });

    // Nạp save mẫu 12x12 với 5 mẫu sàn khác nhau & nội thất mẫu để chụp đủ mọi công cụ thật
    await page.evaluate(() => {
      const now = Date.now();
      const payload = {
        schemaVersion: 7,
        isPlayerInitialized: true,
        tutorialStep: 'done',
        restaurantName: 'Studio Kiến Trúc Vui Vẻ',
        level: 45,
        exp: 200,
        coins: 250000,
        zingStars: 40,
        popularity: 95,
        gridSize: 12,
        floorId: 'floor_vn_terracotta',
        wallId: 'wall_vn_cream',
        furniture: [
          { uid: 'f1', itemId: 'table_vn_wood', gx: 3, gy: 4, rotation: 0 },
          { uid: 'f2', itemId: 'chair_vn_wood', gx: 2, gy: 4, rotation: 0 },
          { uid: 'f3', itemId: 'chair_vn_wood', gx: 4, gy: 4, rotation: 2 },
          { uid: 'f4', itemId: 'table_vn_wood', gx: 7, gy: 5, rotation: 0 },
          { uid: 'f5', itemId: 'counter_euro_glass', gx: 10, gy: 3, rotation: 1 },
          { uid: 'f6', itemId: 'stove_vn_clay', gx: 13, gy: 2, rotation: 0 },
          { uid: 'f7', itemId: 'stove_vn_clay', gx: 13, gy: 4, rotation: 0 },
        ],
        inventory: {},
        consumables: { spice_speed: 2, rush_ticket: 2, energy_drink: 2, feast_meal: 2 },
        ownedSurfaces: [
          'floor_vn_terracotta',
          'floor_vn_ironwood',
          'floor_euro_checker',
          'floor_china_emerald',
          'floor_sakura_tatami',
          'wall_vn_cream',
        ],
        ownedGachaRecipes: [],
        ownedAchievementRecipes: [],
        awakenedDishes: {},
        recipeMastery: {},
        owner: {
          name: 'Khoa Huan',
          appearance: { skinColor: '#FDE2C4', hairStyle: 'short', hairColor: '#4A2E1B', outfitColor: '#DC2626', accentColor: '#FDE047' },
        },
        staff: [],
        floorHazards: [],
        claimedAchievements: [],
        unlockedAuraPresets: [],
        ownerAuraPreset: null,
        staffAuraPresets: {},
        recentReviews: [],
        stats: { totalBatchesCooked: 50, totalPlatesSold: 400, totalCoinsEarned: 150000, totalTablesCleaned: 80 },
        audio: {
          bgmEnabled: false, sfxEnabled: false, bgmVolume: 0.4, sfxVolume: 0.6,
          orientationHintEnabled: false, orbitalAuraQuality: 'high', graphicsQuality: 'high',
        },
        lastSavedAt: now,
      };
      localStorage.setItem('nha_hang_vui_ve_architect_tutorial_seen_v1', '1');
      localStorage.setItem('nha_hang_vui_ve_v3_graphics_quality', 'high');
      localStorage.setItem('nha_hang_vui_ve_hd_save_v4', JSON.stringify(payload));
    });

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(900);

    // Bấm "Tiếp Tục Kinh Doanh" rồi vào Chế độ Kiến trúc sư
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Tiếp Tục Kinh Doanh'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(2600);
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Kiến trúc sư'));
      if (btn) btn.click();
    });
    await page.waitForTimeout(1000);

    // ---- BƯỚC 1: Tổng quan Studio ảo + công tắc "Bóng mờ đồ cũ" ----
    await page.click('[data-testid="architect-ghost-toggle"]');
    await page.waitForTimeout(350);
    await captureWebpStep(page, 'step_01_overview.webp', [
      { selector: '[data-testid="architect-ghost-toggle"]', label: 'Bật/tắt Bóng mờ đồ cũ để dễ căn tường', place: 'bottom' },
      { selector: '[data-testid="architect-toolbar"]', label: 'Thanh 16 công cụ vẽ sàn, nâng nền & dựng tường', place: 'top' },
    ]);
    await page.click('[data-testid="architect-ghost-toggle"]');

    // ---- BƯỚC 2: Quỹ ô sàn, Xóa ô (0đ) & Phân khu Trong nhà / Sân vườn / Nhà bếp ----
    await page.click('[data-arch-tool="erase_tile"]');
    for (let gx = 0; gx <= 2; gx++) {
      for (let gy = 0; gy <= 2; gy++) await clickTile(page, gx, gy);
    }
    await page.click('[data-arch-tool="paint_patio"]');
    for (let gx = 1; gx <= 4; gx++) {
      for (let gy = 12; gy <= 14; gy++) await clickTile(page, gx, gy);
    }
    await page.click('[data-arch-tool="paint_kitchen"]');
    await clickTile(page, 12, 10);
    await clickTile(page, 13, 10);
    await captureWebpStep(page, 'step_02_floor_budget.webp', [
      { selector: '[data-testid="architect-header-bar"] span:nth-child(2)', label: 'Quỹ ô sàn (Xóa hoàn 100% miễn phí)', place: 'bottom' },
      { selector: '[data-arch-tool="paint_patio"]', label: 'Trong nhà / Sân vườn / Nhà bếp / Xóa ô (0đ)', place: 'top' },
    ]);

    // ---- BƯỚC 3: Nâng nền giật cấp +1 bậc & Cầu thang tam cấp ----
    await page.click('[data-arch-tool="raise_elev"]');
    for (let gx = 4; gx <= 7; gx++) {
      for (let gy = 1; gy <= 3; gy++) await clickTile(page, gx, gy);
    }
    await page.click('[data-arch-tool="place_stair"]');
    // Xoay hướng thang sang Bắc (3 = leo lên gy-1) đặt tại (5,4) và (6,4) nối xuống nền 0
    await page.keyboard.press('r');
    await page.keyboard.press('r');
    await page.keyboard.press('r');
    await clickTile(page, 5, 4);
    await clickTile(page, 6, 4);
    await captureWebpStep(page, 'step_03_elevation_stairs.webp', [
      { selector: '[data-arch-tool="raise_elev"]', label: 'Nâng nền +1 / Hạ nền 0 / Cầu thang (phím R xoay)', place: 'top' },
    ]);

    // ---- BƯỚC 4: Cọ gạch & Đổ vùng phối nhiều loại vật liệu sàn ----
    await page.click('[data-arch-tool="floor_brush"]');
    // Chọn Sàn Gỗ Lim cho khu VIP +1
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('[data-testid="architect-toolbar"] button')).find((b) =>
        (b.textContent || '').toLowerCase().includes('gỗ lim')
      );
      if (btn) btn.click();
    });
    for (let gx = 4; gx <= 7; gx++) {
      for (let gy = 1; gy <= 3; gy++) await clickTile(page, gx, gy);
    }
    // Chọn Đá Bích Ngọc viền hành lang bằng Cọ gạch
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('[data-testid="architect-toolbar"] button')).find((b) =>
        (b.textContent || '').toLowerCase().includes('bích ngọc')
      );
      if (btn) btn.click();
    });
    for (let gx = 4; gx <= 7; gx++) await clickTile(page, gx, 5);
    // Chọn Sàn Cẩm Thạch đổ vùng sảnh chính
    await page.click('[data-arch-tool="floor_bucket"]');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('[data-testid="architect-toolbar"] button')).find((b) =>
        (b.textContent || '').toLowerCase().includes('cẩm thạch')
      );
      if (btn) btn.click();
    });
    await clickTile(page, 5, 7);
    await captureWebpStep(page, 'step_04_paint_materials.webp', [
      { selector: '[data-arch-tool="floor_bucket"]', label: 'Chọn Gạch lát -> Cọ gạch từng ô hoặc Đổ vùng 1 chạm', place: 'top' },
    ]);

    // ---- BƯỚC 5: Tường ngăn, Vách kính, Cửa vòm, Cửa sổ & Cửa chính ----
    await page.click('[data-arch-tool="edge_glass"]');
    await clickTile(page, 8, 2);
    await clickTile(page, 8, 3);
    await page.click('[data-arch-tool="edge_arch"]');
    await clickTile(page, 8, 4);
    await page.click('[data-arch-tool="edge_half"]');
    await clickTile(page, 3, 6);
    await clickTile(page, 4, 6);
    await page.click('[data-arch-tool="edge_window"]');
    await clickTile(page, 4, 1);
    await captureWebpStep(page, 'step_05_walls_doors.webp', [
      { selector: '[data-arch-tool="edge_glass"]', label: 'Tường, Vách lửng, Kính, Cửa vòm, Cửa sổ & Cửa chính (phím R đổi cạnh)', place: 'top', alignRight: true },
    ]);

    // ---- BƯỚC 6: Hoàn tác, Làm lại, Xóa trắng & Kho 5 Bản vẽ (Blueprints) ----
    await page.click('[data-testid="architect-blueprints-btn"]');
    await page.waitForTimeout(300);
    await page.fill('[data-testid="architect-blueprint-drawer"] input[type="text"]', 'Quán Chữ L VIP +1');
    await page.click('[data-testid="architect-blueprint-drawer"] button[type="submit"]');
    await page.waitForTimeout(250);
    await page.fill('[data-testid="architect-blueprint-drawer"] input[type="text"]', 'Sân Vườn Cẩm Thạch');
    await page.click('[data-testid="architect-blueprint-drawer"] button[type="submit"]');
    await page.waitForTimeout(300);
    await captureWebpStep(page, 'step_06_undo_blueprints.webp', [
      { selector: '[data-testid="architect-undo-btn"]', label: 'Hoàn tác (Ctrl+Z) / Làm lại / Xóa trắng', place: 'bottom' },
    ]);
    // Đóng ngăn Bản vẽ
    await page.click('[data-testid="architect-blueprint-drawer"] button[aria-label="Đóng kho bản vẽ"]');
    await page.waitForTimeout(250);

    // ---- BƯỚC 7: Kiểm tra hợp lệ (Validator báo đỏ khu bị cô lập) & Lưu áp dụng ----
    await page.click('[data-arch-tool="raise_elev"]');
    await clickTile(page, 1, 8);
    await clickTile(page, 2, 8);
    await page.click('[data-testid="architect-check-btn"]');
    await page.waitForTimeout(450);
    await captureWebpStep(page, 'step_07_validate_save.webp', [
      { selector: '[data-testid="architect-check-btn"]', label: '', place: 'bottom' },
      { selector: '[data-testid="architect-save-btn"]', label: 'Kiểm tra lối đi ➔ Lưu an toàn (đồ dư tự cất về Kho)', place: 'bottom', alignRight: true },
    ]);

    process.stdout.write('[TUTORIAL CAPTURE] ALL 7 REAL IN-GAME ARCHITECT SCREENSHOTS COMPLETED!\n');
  } finally {
    await browser.close();
  }
}

void main().catch((err) => {
  process.stderr.write(`[TUTORIAL CAPTURE FAILED] ${String(err)}\n`);
  process.exit(1);
});
