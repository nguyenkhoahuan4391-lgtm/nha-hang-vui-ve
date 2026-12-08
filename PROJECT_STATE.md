# PROJECT STATE — Nhà Hàng Vui Vẻ HD (`D:\Projects\NhaHangVuiVe`)

## Trạng thái Lộ trình 3 Giai Đoạn (HOÀN THÀNH 100%)

- **[HOÀN THÀNH] Giai đoạn 1 — Core Isometric 2.5D Engine:**
  - Khởi tạo dự án Vite + React 19 + TypeScript (Strict, `0 any`) + Tailwind CSS v4 hoàn toàn trên ổ `D:` (`cacheDir: D:/Projects/NhaHangVuiVe/.vite-cache`, `npm_config_cache: D:\.npm-cache`).
  - Hệ tọa độ Isometric 2.5D chuẩn 2:1 (`88×44px`), Painter's Algorithm Depth Sorting và Viewport Culling giữ cứng 60 FPS trên bản đồ lớn `26×26`.
  - Hỗ trợ đủ **10 mốc mặt bằng mở rộng** (`8×8 -> 10×10 -> 12×12 -> 14×14 -> 16×16 -> 18×18 -> 20×20 -> 22×22 -> 24×24 -> 26×26`).
  - Camera High-DPI: Cuộn chuột Zoom neo theo con trỏ, chụm 2 ngón cảm ứng (Pinch-to-Zoom), kéo Pan mượt.
  - Chế độ Xếp quán (`Build Mode`): Đặt mới, Di chuyển, Xoay 4 hướng (`R`), Cất kho, Bán hoàn `50%` Xu, đổi Gạch sàn & Giấy dán tường.
  - Pathfinding A* thời gian thực có LRU Cache theo `layoutVersion`; tự động bật bóng thoại chấm than đỏ (`!`) khi lối đi bị đồ nội thất chặn kín.

- **[HOÀN THÀNH] Giai đoạn 2 — 200 Món Ăn Vẽ Tay, Chu Trình Nấu `Date.now()`, Shop 126+ Món, 10 Nhân Viên & Landscape Mobile `844×390`:**
  - **Mobile Màn Hình Ngang (`844×390` CSS + High-DPI `devicePixelRatio` tối đa `3`, sắc nét Full HD+ `2532×1170`):**
    - `OrientationOverlay.tsx` nhắc xoay ngang khi cầm dọc (`height > width` & `< 900px`, có nút *Vẫn tiếp tục*), `100dvh`, `touch-action: none`, `overscroll-behavior: none`, `env(safe-area-inset-*)`, nút **Toàn màn hình (Fullscreen)** trên `TopHud.tsx`.
    - `TopHud.tsx` thu mảnh gọn trên Mobile Landscape dành `> 85%` diện tích cho sàn quán; `ActionDock.tsx` góc dưới-phải có nút thu gọn/mở rộng (`40–44px` touch target).
    - Đặt đồ cảm ứng chống lệch tay: chạm ô đích neo bóng mờ + hiện cụm nút nổi (`Xoay ↻` / `Đặt ✓` / `Hủy ✕`).
    - Toàn bộ Modal đồng bộ khung 2 cột ngang `LandscapeModal.tsx` (`max-height: 90dvh`).
  - **Kho dữ liệu 200 Món Ăn (`src/data/recipes/`) & `src/engine/dishArt/`:**
    - Đủ `200` món không trùng ID/tên: `vietnamese.ts` (34), `chinese.ts` (26), `japanese.ts` (24), `korean.ts` (22), `western.ts` (26), `seafood_bbq.ts` (24), `desserts.ts` (22), `drinks_legendary.ts` (22 = 10 Đồ uống + 12 Đại Tiệc Bí Truyền).
    - Cây mở khóa chuẩn DAG (`0` vòng lặp khóa chéo): `48` món trung–cao cấp yêu cầu tiền đề `2★`, `12` món Bí Truyền yêu cầu `3★`, thời gian nấu `3 phút – 24 giờ`, tỷ suất `Xu/giờ` (`1,811 -> 15,602`) và `EXP/giờ` (`302 -> 2,107`) tăng đều theo cấp.
    - Bộ vẽ tay `src/engine/dishArt/` viền nâu ấm `#4A2E1B` (không dùng `#000000`), đổ bóng 3 lớp + highlight bóng loáng, trạng thái cháy/thiu xám tro khói xanh, cache `OffscreenCanvas` `128×128px`.
  - **Chu trình Nấu Thời Gian Thực & Offline Catch-up (`Date.now()`):**
    - Bếp ➔ `CookbookModal` (8 tab, tìm kiếm, 4 bộ lọc nhanh) ➔ tiến trình nấu + hơi nước ➔ chuông chín + thanh đếm ngược tươi (`< 25%` cảnh báo vàng, quá hạn cháy/hỏng) ➔ Bưng ra Quầy ➔ Phục vụ bưng bàn ➔ Khách ăn `+Xu`/`+EXP` bay lên + đĩa bẩn + Độ nổi tiếng (`0–100`).
    - Nâng sao `1★ -> 5★ + Vương Miện`, **First-Cook Bonus** (`x2 EXP + 1 Zing Sao`), Auto-Save `localStorage` mỗi `5s` + `OfflineSummaryModal`.
  - **Đại Siêu Thị `126` Nội Thất (6 Chủ Đề) + `4` Vật Phẩm Tiêu Hao & `10` Nhân Viên:**
    - `shopItems.ts` (`130` mục tổng cộng: 6 bộ chủ đề hoàn chỉnh × 21 món + Gia vị tăng tốc, Thẻ chống thiu, Nước tăng lực, Suất ăn đại bổ).
    - Chủ quán tùy chỉnh tên/ngoại hình Chibi + tuyển tối đa `10` Nhân viên, đổi linh hoạt 3 vai trò (**Đầu bếp / Phục vụ / Lao công**), thể lực `0–100%` (tụt `-20%`, nghỉ hồi `1.5x`, `0%` ngủ gục `💤`).

- **[HOÀN THÀNH] Giai đoạn 3 — 10 Hàng Xóm AI Zing Me, Rác/Gián & Nhật Ký, Đơn Tiệc VIP, 60 Thành Tựu, Web Audio API & Xuất/Nhập Save `.json`:**
  - **10 Hàng xóm AI Zing Me (`src/data/neighbors.ts`, `NeighborBar.tsx`, `VisitNeighborBanner.tsx`, `JournalModal.tsx`):**
    - 10 nhà hàng bạn bè từ `Lv.5` đến `Lv.95` với chủ đề sàn/tường và bố cục nội thất hợp lệ 100%, hiển thị trực tiếp trên Canvas khi sang thăm.
    - `NeighborBar.tsx` mặc định thu gọn thành nút `Bạn bè (10)` ở góc dưới-trái trên Mobile Landscape (`844×390`) để không che sàn quán.
    - Đủ bộ tương tác chuẩn Zing Me có giới hạn lượt làm mới theo ngày (`Date.now()`): **Quét rác**, **Đập gián**, **Ăn chực** (`+Xu`, `+EXP`, `+Điểm Thân Thiện`) và **Rải rác**, **Thả gián** trêu bạn.
    - `hazardRenderer.ts` vẽ tay Rác vương sàn và Gián bò động trên gạch Isometric; chạm trực tiếp hoặc để nhân viên **Lao công** tự cầm chổi đến quét sạch.
    - Hàng xóm AI định kỳ ghé thăm quán người chơi (tặng quà, dọn phụ hoặc thả rác/gián trêu đùa) lưu vào `JournalModal.tsx` kèm chấm đỏ thông báo.
  - **Đơn Đặt Tiệc VIP (`src/data/vipOrders.ts`, `VipPartyModal.tsx`) & 60 Thành Tựu (`src/data/achievements.ts`, `AchievementsModal.tsx`):**
    - 3 Đơn Đặt Tiệc VIP mỗi ngày (chỉ rút từ danh sách món người chơi đã mở khóa, kèm 1 lượt *Đổi đơn miễn phí/ngày*), giao đĩa từ Quầy nhận Rương thưởng lớn (`Xu + EXP + Zing Sao + Vật phẩm tiêu hao`).
    - Chính xác `60` Thành tựu chia đều 6 hạng mục (10 mốc/hạng mục), có thanh tiến độ, chấm đỏ thông báo và nút **Nhận tất cả**.
  - **Âm thanh Web Audio API (`src/engine/audio.ts`) & Sao lưu Save An toàn (`src/store/saveExportImport.ts`, `SettingsModal.tsx`):**
    - Nhạc nền Bossa-Nova Acoustic ấm áp + 8 hiệu ứng SFX tổng hợp 100% bằng Web Audio API (không dùng file âm thanh ngoài), tự mở khóa ở thao tác chạm đầu tiên, có nút tắt nhanh trên `TopHud.tsx` và thanh trượt BGM/SFX riêng trong `SettingsModal.tsx`.
    - Xuất file `NhaHangVuiVe_Save_YYYYMMDD.json` (`schemaVersion: 3` + checksum) và Nhập Save có kiểm duyệt cấu trúc chống sập khi chọn nhầm file hỏng, kèm đổi tên quán và Reset 2 bước an toàn.
  - **Nghiệm thu QA Cuối:**
    - `100%` file mã nguồn trong `src/` và `scripts/` `< 350` dòng (`GameCanvas.tsx` cao nhất `330` dòng), `0 any`, `0 #000000`.
    - `npm run validate` PASS 100%, `npm run build` (`tsc --noEmit && vite build`) `0 Error, 0 Warning`.
    - E2E Chrome DevTools trên cả Desktop `1280×720`, Mobile Landscape `844×390` (`DPR 3` -> `2532×1170`) và Mobile Portrait `390×844` đạt **`0 Error, 0 Warning, 0 Issue`**.

## Hướng Dẫn Chạy Game Trên Máy Tính & Điện Thoại Cùng Wi-Fi

1. **Chạy trên Máy tính (Desktop):**
   ```powershell
   cd D:\Projects\NhaHangVuiVe
   npm run dev
   ```
   Mở trình duyệt tại `http://localhost:5173`.

2. **Chạy để chơi trên Điện thoại cảm ứng cùng mạng Wi-Fi (Màn hình ngang Full HD+):**
   ```powershell
   cd D:\Projects\NhaHangVuiVe
   npm run dev -- --host
   ```
   Xem dòng `Network: http://<IP-LAN-của-PC>:5173/` trên cửa sổ terminal, mở địa chỉ đó bằng trình duyệt trên điện thoại, xoay ngang màn hình và bấm nút **Toàn màn hình** ở góc trên bên phải HUD để trải nghiệm trọn vẹn.
