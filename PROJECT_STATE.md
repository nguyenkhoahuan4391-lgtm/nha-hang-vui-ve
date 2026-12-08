# PROJECT STATE — Nhà Hàng Vui Vẻ HD v2.0.1 (`D:\Projects\NhaHangVuiVe`)

- **GitHub Repo:** https://github.com/nguyenkhoahuan4391-lgtm/nha-hang-vui-ve
- **Live GitHub Pages:** https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/

## Trạng thái Phiên bản v2.0.1 (HOÀN THÀNH 100%)

- **[HOÀN THÀNH] Update v2.0.1 — Tường 2.5D Có Độ Dày Khối, Sửa 3 Lỗi Thị Giác, Fullscreen Đa Nền Tảng (iOS + Android + Tablet + PC), Đồng Bộ 4 Giao Diện, Sắp Xếp & Bộ Lọc:**
  - **Tường 2.5D Có Độ Dày Khối & Sửa 3 Lỗi Thị Giác (`wallRenderer.ts`, `wallFixturesRenderer.ts`, `streetRenderer.ts`, `environmentRenderer.ts`, `furnitureCoreShapes.ts`, `furnitureIconRenderer.ts`, `FurnitureArtwork.tsx`):**
    - Nâng cấp toàn bộ tường hậu và tường bao mặt tiền sang kiến trúc 2.5D có **mặt đỉnh tường (top wall cap ~14px)**, **3 cột trụ góc vuông Isometric**, **len chân tường nổi 3D (baseboard)** và **bóng đổ tiếp xúc AO** xuống nền gạch; đổi bất kỳ loại tường nào trong Cửa hàng đều cập nhật đồng bộ toàn khối.
    - Cửa sổ có hốc tường thụt sâu 3D, bệ cửa sổ nhô khối + bóng đổ, mặt kính xanh da trời phản chiếu ánh sáng chéo; biển hiệu gỗ nhô khối 3D + bóng đổ lên tường.
    - Xử lý dứt điểm 3 lỗi thị giác: (1) Khoét sạch lối cửa ra vào ở bờ tường thấp và bệ móng, nối bậc thềm gỗ từ thảm đỏ giữa 2 trụ cổng xuống vỉa hè; (2) Căn tâm kiềng bếp hình thoi, vòng lửa và chảo gang nằm gọn chính giữa mặt đỉnh bếp; (3) Thêm bó vỉa đá 3D (`curb`) dọc vỉa hè và đế trụ gang tròn 2 tầng + bóng đổ chân cột đèn đường.
    - Thay toàn bộ icon ô vuông phẳng trong Cửa hàng, Kho đồ và Thanh xếp quán bằng tranh vẽ tay 2.5D thật (`96×96` cache) cho đủ 126 nội thất, gạch sàn và mẫu tường.
  - **Fullscreen Thông Minh Đa Nền Tảng & PWA (`fullscreen.ts`, `IosFullscreenModal.tsx`, `public/manifest.webmanifest`, `public/icon.svg`, `index.html`, `index.css`):**
    - Cấu hình PWA chuẩn (`display: "fullscreen"`, `orientation: "landscape"`, `viewport-fit=cover`, `apple-mobile-web-app-capable`) và đồng bộ `window.visualViewport` vào `--app-height` + `env(safe-area-inset-*)` tránh tai thỏ/Dynamic Island và thanh Home Indicator.
    - Nút Fullscreen trên `TopHud.tsx` & `StartScreen.tsx` xử lý 3 tầng: (1) Nhận diện PWA Standalone; (2) Gọi Fullscreen API chuẩn + khóa xoay ngang `screen.orientation.lock('landscape')` trên PC/Android/iPad; (3) Fallback thông minh cho iPhone iOS Safari: cuộn thu gọn thanh địa chỉ, bật `.ios-compact-hud` và mở hướng dẫn 2 cách (`IosFullscreenModal.tsx`: *Chia sẻ ➔ Thêm vào MH chính* hoặc *aA / ☰ ➔ Ẩn thanh công cụ*).
  - **Đồng Bộ 4 Chuẩn Màn Hình, Sắp Xếp Từ Trên Xuống & Bộ Lọc Trạng Thái (`ActionDock.tsx`, `LandscapeModal.tsx`, `ShopModal.tsx`, `CookbookModal.tsx`, `AchievementsModal.tsx`, `TutorialOverlay.tsx`, `App.tsx`):**
    - Tự động ẩn nút mũi tên cam `>` thu gọn trên `ActionDock.tsx` khi màn hình đủ rộng chứa trọn 9 nút (Desktop `1280×720` / `1920×1080` & iPad Air `1180×820`).
    - Chuẩn hóa sắp xếp từ trên xuống (**Đã mở khóa** luôn nằm trên theo `unlockLevel` tăng dần, **Chưa mở khóa** nằm dưới) và thanh **Bộ lọc trạng thái (Filter Pills)** trên `ShopModal.tsx` (`Tất cả | Đã mở khóa | Chưa mở khóa | Đã có | Chưa có` kèm huy hiệu **`Đang có: xN`**) và `CookbookModal.tsx` (`Tất cả | Đã mở khóa | Chưa mở khóa | Đã nấu (Có sao) | Chưa nấu (0★)`).
    - Dời Toast thông báo sang góc dưới-phải phía trên `ActionDock` để không bao giờ đè lên hộp thoại `TutorialOverlay`.

- **[HOÀN THÀNH] Major Overhaul v2.0 & Nội Dung Cốt Lõi GĐ1–GĐ3 (Giữ nguyên 100%):**
  - Màn hình Chào `StartScreen.tsx`, tạo quán mới từ **Level 1 (`1.500 Xu`, mặt bằng `8×8`, 6 nội thất cơ bản)**, **Tutorial tương tác 5 bước** có Tăng tốc 5 giây & Quà Khai Trương.
  - **200 Món ăn vẽ tay** (8 nền ẩm thực), **10 Mốc mặt bằng** (`8×8 -> 26×26`), **126 Nội thất + 4 Tiêu hao**, **10 Nhân viên**, **10 Hàng xóm AI**, **3 Đơn Tiệc VIP/ngày**, **60 Thành tựu**, âm thanh **Web Audio API**, Xuất/Nhập **Save `.json`**.
  - Kỷ luật mã nguồn: 100% file `< 350` dòng, `0 any`, `0 Error, 0 Warning, 0 Issue` trên cả 4 chuẩn màn hình (Desktop, Tablet, Android Landscape, iOS Landscape).

## Hướng Dẫn Chạy Cục Bộ (PC & Điện Thoại Cùng Wi-Fi)

```powershell
cd D:\Projects\NhaHangVuiVe
npm run validate
npm run dev -- --host
```
