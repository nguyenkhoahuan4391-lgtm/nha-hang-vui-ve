# PROJECT STATE — Nhà Hàng Vui Vẻ HD v2.1.2 (`D:\Projects\NhaHangVuiVe`)

- **GitHub Repo:** https://github.com/nguyenkhoahuan4391-lgtm/nha-hang-vui-ve
- **Live GitHub Pages:** https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/

## Trạng thái Phiên bản v2.1.2 (HOÀN THÀNH 100%)

- **[HOÀN THÀNH] Hotfix & Deep Visual Upgrade v2.1.2 (4 Vòng Tuần Tự — Sửa Triệt Để Đầu Bếp `(!)`, Cấm Khách Gọi Trùng Món, Sửa Đè Nhãn & Nâng Cấp Đồ Họa Chuyên Sâu):**
  - **Vòng 1 — Sửa lỗi Đầu bếp `(!)`, Cấm gọi trùng món & Nhãn gọn sạch:**
    - `pathfinding.ts`, `simTaskRouter.ts`, `simStaffActions.ts`, `sceneSimulation.ts`, `cookingAndStaffActions.ts`, `GameCanvas.tsx`: Cho phép A* đi lách qua ô ghế (`code=2`, chi phí `+4`), bổ sung fallback ô chéo giải thoát bếp góc tường `(0, 0)`, quét toàn bộ bếp chín thay vì dừng ở bếp đầu tiên, triển khai bưng 2 chặng **Bếp ➔ Quầy** thực tế kèm kiểm tra `counterCapacity` an toàn và giải phóng trạng thái `blocked` ngay khi có quầy trống.
    - `diningBillingActions.ts`: Áp dụng rút mẫu không hoàn lại (`sampling without replacement`) giới hạn `Math.min(targetQty, distinctDishIds.length)` trên mọi nhánh (khách thường, Cổng Vòm combo, Khách Quý Tộc, món phụ Vịt Quay Bắc Kinh) — đảm bảo **100% không trùng `recipeId`** trong cùng 1 đơn.
    - `furnitureOverlays.ts` & `wallRenderer.ts`: Dời nhãn `×N` xuống chính giữa mặt đáy quầy (`wx, wy + 12`), nâng bảng hiệu `BẾP NHỎ PHỐ CỔ ★` (`wy - 58`), thu gọn pill `🔔 Chín!` & `Dọn ×N`.
  - **Vòng 2 — Không gian, Ánh sáng, Tường 2.5D & Không khí Noel:** `wallSeasonArt.ts`, `wallRenderer.ts`, `wallFixturesRenderer.ts`, `environmentRenderer.ts`, `streetRenderer.ts`, `seasonalAtmosphereRenderer.ts` — lam gỗ chân tường 2.5D + phào ngang, rèm cửa sổ, 2 đèn rọi đồng cho bảng hiệu, 4 biến thể gạch lát thủ công bake cache, bóng AO sâu + ánh nắng xiên, bãi tuyết radial mượt + mũ tuyết tán cây/đỉnh tường, dây lá thông & đèn tỏa sáng, vòng nguyệt quế cửa chính, cây thông Noel vỉa hè gắn châu màu, tuyết rơi 3 tầng chiều sâu và viền đá ngăn cách Ô 1–2 / Ô 3–4.
  - **Vòng 3 — Nội thất, Gian hàng Quay Hòm, Chibi & Modal:** `gachaBoothDecor.ts`, `gachaBoothRenderer.ts`, `furnitureScultaRenderer.ts`, `furnitureRenderer.ts`, `characterPropsAndBubbles.ts`, `characterRenderer.ts`, `LandscapeModal.tsx` — mái bạt sọc Đỏ–Kem có diềm lượn sóng + 2 đèn lồng phát sáng + 3 rương Tím/Đỏ/Vàng cho Gian hàng Quay Hòm, tăng tương phản 3 tầng & rim highlight cho sprite Sculta-3D, hơi nóng cho cả bếp `ready`, tay đỡ khay tự nhiên & vầng sáng tóc 2 lớp cho Chibi, hào quang Chủ quán và backdrop-blur + viền sáng nổi khối trên Modal.
  - **Vòng 4 — Tự soi cận cảnh 4 góc, sửa 5 lỗi thị giác & Nghiệm thu 4 thiết bị:** Khớp khít mái sọc & rương trên Gian hàng Quay Hòm, căn giữa `×N` tránh quầy kề che mép, làm mềm bãi tuyết bằng `radialGradient`, thu gọn `Dọn ×N` không che mặt khách, nâng dây lá thông không chạm kính cửa sổ; `109/109` file `< 350` dòng, `0 any`, `npm run validate` / `tsc` / `vite build` đạt `0 Error / 0 Warning`, 4 chuẩn màn hình đạt `0 Error Console` và `overflow: false`.

- **[HOÀN THÀNH] Update v2.1.1 — Nâng Cấp Bộ Lọc Chọn Nấu (`Chưa có trên bếp & quầy`, Chỉ Hiện Món Đã Unlock) & Đợt Polish Toàn Diện Đồ Họa 2.5D / High-DPI:**
  - **Bộ lọc chọn nấu chính xác (`src/data/recipes/index.ts`, `src/components/modals/CookbookModal.tsx`, `scripts/validateData.ts`):**
    - Đổi nhãn nút lọc thành **`Chưa có trên bếp & quầy`**; tập `activeDishIds` gộp đủ món đang nấu (`cooking`), đã chín (`ready`) trên mọi bếp và còn >= 1 đĩa (`servingsRemaining > 0`) trên mọi quầy line.
    - Bắt buộc đồng thời: đã mở khóa hợp lệ ngay lúc này (đủ cấp/sao, đã quay trúng Hòm hoặc đúng mùa thật — không tính Preview-only, **0 món khóa**) và vắng mặt trên mọi bếp + quầy line; bán hết về `0` đĩa món tự hiện lại ngay; có thông báo trạng thái rỗng rõ ràng & nhãn **`Đang trên quầy`** trên thẻ.
  - **Nâng cấp đồ họa toàn diện giữ mượt 60 FPS (cache sprite + DPR 3):**
    - **Sàn, Tường 2.5D & Vỉa hè 4 ô (`environmentRenderer.ts`, `wallRenderer.ts`, `wallFixturesRenderer.ts`, `streetRenderer.ts`):** Vân gạch chéo + viền vát sáng tối bake cache, bóng tiếp xúc AO 2 lớp + góc phòng, ánh nắng xiên dịu hắt từ cửa sổ xuống sàn, kính cửa sổ đa lớp glint, bảng hiệu 4 đinh tán đồng, đèn đường quầng sáng kép + ánh phản chiếu mặt gạch, cây công viên 4 lớp tán & bóng mềm, vỉa hè Ô 1–2 gạch viền chìm phân tách tinh tế với Ô 3–4, thảm chào thêu viền vàng đôi.
    - **Nội thất Isometric, Quầy kính & Gian hàng Quay hòm (`furnitureRenderer.ts`, `furnitureOverlays.ts`, `gachaBoothRenderer.ts`):** Bóng tiếp xúc radial mềm dưới mọi nội thất Sculta-3D, lớp phản chiếu kính trong suốt trên quầy line, lửa bếp có quầng sáng ấm + 4 lớp hơi nước cuộn mềm, bóng đĩa & hơi ấm cho cụm 1–4 món trên bàn, hiệu ứng chữ `+Xu/+EXP` bật nảy mượt, hào quang + hạt sáng/cá Koi/cánh hoa rơi cho đồ Hòm độc quyền, và Gian hàng Quay hòm bên trái với sân đá tròn viền vàng + ánh đèn mái bạt + hạt lấp lánh xoay.
    - **Chibi, Món ăn & UI (`characterRenderer.ts`, `characterPropsAndBubbles.ts`, `characterHeadgear.ts`, `dishArt/index.ts`, `TopHud.tsx`, `ActionDock.tsx`, `GachaRouletteStrip.tsx`):** Chuyển sắc da mặt tròn khối, 2 điểm sáng mắt long lanh, dáng bước đi nghiêng nhẹ, bóng chân mềm, vương miện/mũ có điểm sáng ngọc, hạt sáng xoay cho 5 nhân viên Hòm, cache món ăn nâng lên **`192×192`** sắc nét DPR 3 kèm hào quang Signature/Hòm, HUD & ActionDock viền sáng tactile, và băng chuyền CS2 có tối viền 2 bên + kim vàng kép phát sáng khi dừng.

- **[HOÀN THÀNH] Update v2.1 — 7 Mùa Lễ Hội Tự Động + Catalog & Preview-Only, Giảm 25% Giờ Nấu, Đầu Bếp Tự Bưng & Khóa Kín Quầy, Lương 15 Phút & Nợ `-500 Xu` Tự Trả Bù, Lọc Món Chưa Có Trên Bếp, Sức Chứa Bàn, Vỉa Hè 4 Ô Ngoài Trời & Khu Quay Hòm CS:GO/CS2 (5 Hòm):**
  - **7 Mùa Lễ Hội Tự Động + Catalog & Preview-Only (`src/data/seasonalEvents.ts`, `src/data/seasonalRecipes.ts`, `src/engine/seasonEngine.ts`, `src/engine/seasonalAtmosphereRenderer.ts`, `src/engine/audioThemes.ts`, `src/components/modals/SeasonCatalogModal.tsx`):**
    - Kích hoạt tự động theo `new Date()` kèm bảng tra cứu lịch Âm `2025–2035` cho Tết Nguyên Đán & Trung Thu (ưu tiên Tết Nguyên Đán khi trùng Valentine), đại lễ 30/4 tự động tính số năm từ 1975 (*Kỷ niệm 51 năm (1975 – 2026)*).
    - Đủ **7 mùa** (*Giáng Sinh, Tết Tây, Tết Nguyên Đán, Valentine, Đại lễ 30/4 – 1/5, Trung Thu, Halloween*), mỗi mùa có **3 món Signature vẽ tay** (`21 món`), **2 đồ trang trí theo mùa** (`14 món`, mua xong giữ vĩnh viễn), không khí vỉa hè/tường 2.5D/hạt rơi, nhạc nền Web Audio riêng, đồng phục nhân viên theo mùa tách biệt hoàn toàn với **trang phục Chủ quán cao cấp riêng biệt**.
    - Chế độ **Xem trước (`Preview-Only`)** trong `SeasonCatalogModal` mô phỏng trọn không khí kèm thanh *Thoát xem trước* và khóa cứng không mở nấu món hay mua đồ trái mùa.
  - **Giảm 25% Thời Gian Nấu (`src/data/recipes/*.ts`):** Giảm chính xác `25%` (`Math.max(1, Math.round(old * 0.75))`) cho toàn bộ **200 món cơ bản** (vd. `vn_01`: `180s -> 135s`).
  - **Đầu Bếp Tự Bưng & Khóa Kín Quầy (`src/engine/simTaskRouter.ts`, `src/engine/simStaffActions.ts`, `src/store/platingHelpers.ts`):** Khi có >= 1 Đầu bếp trên sàn, Đầu bếp tự đi bưng món chín từ bếp ra quầy khả dụng; khi mọi quầy đều kín/không khớp món, cả Đầu bếp AI lẫn thao tác bấm tay đều bị chặn kèm thông báo, món chín giữ nguyên vẹn trên bếp.
  - **Lương Nhân Viên 15 Phút & Nợ Có Kiểm Soát `-500 Xu` (`src/store/financeAndPayroll.ts`, `src/data/staffCandidates.ts`, `src/components/modals/StaffModal.tsx`):**
    - Trừ lương tự động mỗi `15 phút` thời gian mở game thực tế (tuyệt đối không trừ offline), 10 nhân viên Shop thường `15–65 Xu / 15p` tỷ lệ thuận tốc độ, thể lực & hiệu suất; 5 nhân viên Hòm báu `45 / 50 / 70 / 80 / 110 Xu / 15p`.
    - Cho phép âm tối đa `-500 Xu` chỉ với trả lương & mua nguyên liệu nấu; mọi giao dịch mua sắm/tuyển dụng/mở rộng/quay hòm bắt buộc Xu dương. Khoản lương thiếu dưới `-500 Xu` tích vào `unpaidSalaryDebt` và tự động trừ bù ngay khi doanh thu đủ chi trả kèm thông báo.
  - **Bộ Lọc `"Chưa có trên bếp"` (`src/components/modals/CookbookModal.tsx`):** Ẩn toàn bộ món đang có trên bất kỳ bếp nào (cả đang nấu lẫn chín chờ bưng).
  - **Sức Chứa Chỗ Ngồi Bàn (`maxSeats` = `2 / 4 / 6`):** Khai báo rõ cho toàn bộ **22 mẫu bàn** (18 bàn Shop + 4 bàn Hòm), hiển thị nhãn `Tối đa X khách` trong `ShopModal`, `InventoryModal`, `FloorInspectPopover` (kèm `Ghế đã kê: Y / X`) và chặn cứng số khách tối đa mỗi bàn tại `diningHelpers.ts`.
  - **Vỉa Hè 4 Ô & Ăn Uống Ngoài Trời (`src/engine/streetRenderer.ts`, `src/engine/pathfinding.ts`, `src/store/placementHelpers.ts`):** Mở rộng vỉa hè trước quán lên 4 hàng (`Ô 1–2` đặt bàn, ghế, trang trí trừ 2 ô trước cửa chính & cấm bếp/quầy/WC; `Ô 3–4` dành cho người đi bộ, đèn đường & trang trí lễ hội), A* cho khách & nhân viên đi xuyên cửa chính ra phục vụ ngoài trời.
  - **Khu Quay Hòm Kho Báu CS:GO/CS2 Bên Trái Sân Quán (`src/data/gachaBoxes.ts`, `src/data/gachaExclusives.ts`, `src/engine/gachaBoothRenderer.ts`, `src/components/modals/GachaModal.tsx`, `src/components/modals/GachaRouletteStrip.tsx`, `scripts/scultaGachaModels.mjs`):**
    - Dựng thêm **11 mẫu khối cứng Isometric bằng `sculta-3d@0.4.7`** (nâng tổng lên **29 mẫu × 4 góc = 116 file SVG watertight, `0` lint warning**), gồm Gian hàng Quay Hòm đặt cố định khu đất trái (bấm trực tiếp trên sàn, không thêm nút HUD/ActionDock).
    - Đủ **5 Hòm** (`1.500`, `2.000`, `4.500`, `6.000`, `12.000 Xu`, 0 pity, 100% RNG bằng Xu dương, băng chuyền CS2 có âm thanh ticks + nút Bỏ qua, hoàn 50% Xu trùng món/NV, +1 Kho trùng nội thất, nhân viên độc quyền tự vào làm hoặc sang `Dự bị` khi đủ 10/10) cùng **20 món độc quyền** thực thi đầy đủ kỹ năng & nội tại trong engine.

- **[HOÀN THÀNH] Nền tảng cốt lõi v2.0 – v2.0.2 (Giữ nguyên 100%):**
  - Màn hình Chào `StartScreen`, khởi đầu **Level 1 (`1.500 Xu`, `8×8`)**, **Tutorial 5 bước**, **Tường 2.5D**, **Fullscreen 4 nền tảng (Desktop + Tablet + Android + iOS PWA)**, **200 món gốc + 21 món mùa + 5 món Hòm = 226 món vẽ tay**, **10 mốc mặt bằng** (`8×8 -> 26×26`), khách ăn ngẫu nhiên đều **1–4 món**, không thiu/cháy, **3 Đơn Tiệc VIP/ngày**, **60 Thành tựu**, **Web Audio API**, Xuất/Nhập **Save `.json`**.
  - Kỷ luật mã nguồn: 107/107 file `< 350` dòng, `0 any`, `npm run validate` PASS 100%, `tsc --noEmit` & `vite build` đạt `0 Error, 0 Warning`, E2E 4 thiết bị đạt `0 Error / 0 Warning / 0 Issue` và `overflow: false`.

## Hướng Dẫn Chạy Cục Bộ (PC & Điện Thoại Cùng Wi-Fi)

```powershell
cd D:\Projects\NhaHangVuiVe
npm run validate
npm run dev -- --host
```
