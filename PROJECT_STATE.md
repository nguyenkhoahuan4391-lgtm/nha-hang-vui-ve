# PROJECT STATE — Nhà Hàng Vui Vẻ HD v2.0.2 (`D:\Projects\NhaHangVuiVe`)

- **GitHub Repo:** https://github.com/nguyenkhoahuan4391-lgtm/nha-hang-vui-ve
- **Live GitHub Pages:** https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/

## Trạng thái Phiên bản v2.0.2 (HOÀN THÀNH 100%)

- **[HOÀN THÀNH] Update v2.0.2 — Sculta-3D Isometric SVG Furniture, Gỡ Bạn Bè (Solo Edition), Đổi Tên "Sắp Xếp Quán" & Tối Giản UX Đặt Đồ, Nhãn Tên Chủ Quán, Sửa Mặt Khách Ngồi Ăn, Khách Ăn Random 1–4 Món, Inspect Bàn/Quầy & Bỏ Thiu/Cháy:**
  - **Nội thất khối cứng dựng bằng `sculta-3d@0.4.7` (`scripts/scultaModels.mjs`, `scripts/buildScultaFurniture.mjs`, `public/assets/furniture/`, `src/engine/furnitureScultaRenderer.ts`, `src/components/FurnitureArtwork.tsx`):**
    - Dựng 18 mẫu nội thất cứng bằng `Sculta-Pipe` (Bếp đất nung/gang/ngự trù, Quầy tre/gỗ/tủ kính shell rỗng, Bàn vuông/tròn/đại tiệc, Ghế gỗ/nhung/đôn, Bonsai, Đèn lồng, Mèo thần tài, Bảng menu, Cây hoa, Buồng WC), kiểm tra `strict` watertight & `0` lint warning, xuất đủ **72 file Isometric SVG (`18 mẫu × 4 hướng xoay 0°/90°/180°/270°`)**.
    - Tự động áp bảng màu theo chất liệu 126 món + viền `#4A2E1B` ấm áp, cache bitmap 2× (`392×392`) mượt 60 FPS với cơ chế fallback Canvas 2D an toàn; đồng bộ 1:1 giữa sàn quán, `ShopModal` và `InventoryModal`.
  - **Gỡ hoàn toàn tính năng Bạn bè (Hàng xóm AI) & Nhật ký (`ActionDock.tsx`, `StartScreen.tsx`, `TutorialOverlay.tsx`, `achievements.ts`):**
    - Xóa toàn bộ `NeighborBar`, `VisitNeighborBanner`, `JournalModal`, `neighbors.ts`, `neighborActions.ts` và nút `Bạn bè` / `Nhật ký`.
    - Thay 10 thành tựu hàng xóm bằng 10 thành tựu vận hành quán thực tế (*Không Gian & Vệ Sinh*), giữ nguyên chính xác **60 thành tựu** hợp lệ.
  - **Đổi tên `"Sắp xếp quán"` & Tối giản UX Đặt đồ (`ActionDock.tsx`, `PlacementToolbar.tsx`, `buildAndSimActions.ts`):**
    - Đổi toàn bộ nhãn `Xếp quán` -> **`Sắp xếp quán`**, gỡ bỏ khung chọn đồ mini `BuildDrawer` gây rối mắt.
    - Cụm nút đặt đồ ghim cố định gọn ở cạnh dưới màn hình (**`↻ Xoay`**, **`✓ Đặt`**, **`✕ Hủy`** — bỏ lặp icon, không che món đồ) và tự động thoát ngay khi bấm `✓ Đặt`.
  - **Nhãn tên Chủ quán & Sửa mặt khách ngồi ăn (`characterRenderer.ts`, `sceneSimulation.ts`, `diningHelpers.ts`):**
    - Hiển thị nhãn tên **`★ <Tên Chủ Quán>`** sắc nét trên sàn quán.
    - Tính đúng góc nhìn (`facing`) từ ghế hướng về bàn khi ngồi ăn; khuôn mặt Chibi ngồi ăn luôn rõ nét (mắt, miệng cười, má hồng, mái tóc có sáng tối — không còn lỗi đầu đen).
  - **Khách ăn Random đều 1–4 món, thời gian ăn theo số món & Inspect Bàn/Quầy (`simTickActions.ts`, `diningHelpers.ts`, `furnitureOverlays.ts`, `FloorInspectPopover.tsx`):**
    - Khách tự động gọi ngẫu nhiên đều **1–4 món** phủ đều trên mọi quầy đang bày (ưu tiên đa dạng loại món, Tutorial Bước 3 giữ 1 món), bưng gọn 1 khay, cộng đủ `+Xu`, `+EXP` và hiển thị đủ **1–4 đĩa vẽ tay** trên mặt bàn Isometric.
    - Thời gian ăn tăng theo số món từ mốc cũ `4.2s` (`v2.0.1`): **`1 món = 9.2s`**, **`2 món = 14.2s`**, **`3 món = 19.2s`**, **`4 món = 24.2s`** (Tutorial Bước 3: `7.4s`).
    - Nhấn vào **Bàn ăn** hoặc **Quầy thức ăn** mở `FloorInspectPopover` xem chi tiết từng món (`DishArtwork`, `★`, `+Xu`, tổng hóa đơn, đếm ngược ăn, sức chứa quầy, nút dọn đĩa nhanh & dọn bỏ món xác nhận 2 bước).
  - **Bỏ hoàn toàn cơ chế đồ ăn thiu/cháy (`cookingEngine.ts`, `balance.ts`, `shopItems.ts`, `storeHelpers.ts`):**
    - Món chín giữ trạng thái **`ready` vĩnh viễn** dù offline `+48h` hay `+7 ngày`; save cũ có bếp `spoiled`/`burnt` tự động phục hồi về `ready`.
    - Thay thẻ chống thiu thành **`Vé Gọi Khách Đông x2`** (`rush_ticket` — x2 tốc độ khách vào trong 3 phút, tự động quy đổi số lượng `anti_spoil` cũ).

- **[HOÀN THÀNH] Nền tảng cốt lõi v2.0 – v2.0.1 (Giữ nguyên 100%):**
  - Màn hình Chào `StartScreen`, khởi đầu **Level 1 (`1.500 Xu`, `8×8`)**, **Tutorial tương tác 5 bước**, **Tường 2.5D có độ dày khối**, **Fullscreen đa nền tảng (Desktop + Tablet + Android + iOS PWA)**, **200 Món ăn vẽ tay** (8 nền ẩm thực), **10 Mốc mặt bằng** (`8×8 -> 26×26`), **126 Nội thất + 4 Tiêu hao**, **10 Nhân viên**, **3 Đơn Tiệc VIP/ngày**, **60 Thành tựu**, âm thanh **Web Audio API**, Xuất/Nhập **Save `.json`**.
  - Kỷ luật mã nguồn: 100% file `< 350` dòng, `0 any`, `0 Error / 0 Warning / 0 Issue` trên cả 4 chuẩn màn hình.

## Hướng Dẫn Chạy Cục Bộ (PC & Điện Thoại Cùng Wi-Fi)

```powershell
cd D:\Projects\NhaHangVuiVe
npm run validate
npm run dev -- --host
```
