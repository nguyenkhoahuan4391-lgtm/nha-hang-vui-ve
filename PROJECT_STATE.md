# PROJECT STATE — Nhà Hàng Vui Vẻ HD v2.0 (`D:\Projects\NhaHangVuiVe`)

- **GitHub Repo:** https://github.com/nguyenkhoahuan4391-lgtm/nha-hang-vui-ve
- **Live GitHub Pages:** https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/

## Trạng thái Phiên bản v2.0 (HOÀN THÀNH 100%)

- **[HOÀN THÀNH] Major Overhaul v2.0 — Màn Hình Chào, Khởi Đầu Từ Con Số 0 (Level 1), Tutorial 5 Bước & Đại Tu Mỹ Thuật 2.5D:**
  - **Màn Hình Chào (`StartScreen.tsx`) & Tạo Quán Mới (`CreateRestaurantModal.tsx`):**
    - Mở web bắt buộc hiển thị `StartScreen` trước tiên (chưa chạy simulation, chưa dựng `<canvas>` hay HUD).
    - Nâng `SAVE_SCHEMA_VERSION = 4` (`nha_hang_vui_ve_hd_save_v4`) kèm cờ `isPlayerInitialized: true`; tự động dọn sạch các bản lưu demo Lv.8 cũ (`v1/v2/v3`) để đưa người chơi về Màn hình Chào sạch sẽ.
    - Hỗ trợ đầy đủ 2 nhánh: **Chưa có Save** (*Bắt Đầu Mở Quán Mới* + *Nhập File Save `.json`*) và **Đã có Save** (Thẻ tóm tắt *Tên quán • Lv • Số Xu • Mặt bằng* + *Tiếp Tục Kinh Doanh* + *Mở Quán Mới Từ Đầu* xác nhận 2 bước + *Nhập Save `.json`*), kèm nút bật/tắt âm thanh mở khóa `AudioContext`.
    - `CreateRestaurantModal.tsx` cho phép đặt tên quán (có 4 gợi ý nhanh), tên chủ quán và tùy chỉnh Chibi Avatar (5 kiểu tóc, 6 màu áo, 4 màu tóc) trước khi bấm **Khai Trương Quán!**.
  - **Khởi Đầu Chuẩn Level 1 Từ Con Số 0 (`starterData.ts`, `staffCandidates.ts`, `sceneSimulation.ts`, `simTaskRouter.ts`):**
    - Khai trương mới ở đúng `Level 1`, `0 EXP`, Độ nổi tiếng `20/100`, Vốn `1.500 Xu`, `5 Zing Sao`, Mặt bằng `8×8`.
    - Nội thất khởi điểm tối giản đúng `6` món: `1` Bếp cơ bản (trống), `1` Quầy thức ăn mặt kính (trống), `2` Bàn ăn + `2` Ghế gỗ mộc; `0` rác/gián, `0` nhân viên thuê sẵn (chỉ có `1` Chủ quán trực tiếp bưng khay phục vụ khách khi Quầy có món).
    - Khóa chặn tuyệt đối không cho khách tràn vào quán hay sinh sự kiện rác/gián khi Quầy đang trống hoặc chưa tới bước Tutorial tương ứng.
  - **Hướng Dẫn Tân Thủ Tương Tác 5 Bước (`TutorialOverlay.tsx`):**
    - NPC Bếp Trưởng Chibi + vòng sáng Spotlight & mũi tên nhấp nháy chỉ đúng mục tiêu trên sàn Canvas hoặc nút Modal/Dock (kèm nút *Bỏ qua hướng dẫn*).
    - Đi trọn vòng lặp: (1) Nấu *Trứng Chiên Hành Lá* với **Tăng tốc hướng dẫn 5 giây** ➔ (2) Chạm chuông vàng bưng 10 đĩa ra Quầy ➔ (3) Đón vị khách đầu tiên, Chủ quán bưng món phục vụ, khách trả `+Xu`/`+EXP` và chạm dọn đĩa bẩn ➔ (4) Mở Cửa hàng mua & đặt thử nội thất mới lên sàn ➔ (5) Giới thiệu Hàng xóm AI / Tiệc VIP / Sao lưu `.json` và trao **Quà Khai Trương** (`+500 Xu`, `+3 Zing Sao`, `+1 Gia vị tăng tốc`).
  - **Đại Tu Mỹ Thuật Sàn Quán & Tín Hiệu Tương Tác (`wallAndStreetRenderer.ts`, `environmentRenderer.ts`, `furnitureCoreShapes.ts`, `characterRenderer.ts`, `characterPropsAndBubbles.ts`, `furnitureOverlays.ts`, `sceneRenderer.ts`):**
    - Thay hoàn toàn nền nâu tối cắt cụt bằng thảm cỏ công viên nắng ấm, cây xanh đơm hoa, đèn đường và dải vỉa hè lát gạch + đường nhựa 2 làn chạy liền mạch suốt khung hình.
    - Tự động co giãn chiều rộng biển hiệu gỗ theo tên quán của người chơi và căn giữa tường hậu, tuyệt đối không đè cửa sổ ở mọi kích thước `8×8 -> 26×26`.
    - Vẽ lại **Bếp nấu** có cửa lò lửa hồng, kiềng gang 4 chân, vòng lửa cam và chảo gang có cán; **Quầy thức ăn** dạng tủ lồng kính trưng bày trong suốt; **Ghế ngồi** tự động dịch sát vào mép bàn liền kề (`buildChairTableTuckMap`) đồng bộ với tọa độ khách ngồi và thứ tự chiều sâu Z-order.
    - Nâng cấp Chibi 5 kiểu tóc, mắt cười `^_^` khi ăn ngon, má hồng và trang phục phân biệt rõ 4 vai trò (Đầu bếp mũ Toque cao + khăn cổ đỏ; Phục vụ ghi-lê + nơ cổ; Lao công khăn bandana + chổi; Chủ quán mũ beret + huy hiệu sao vàng).
    - Bổ sung highlight viền sáng khi hover/chạm và bong bóng trạng thái trực quan (`+ Nấu` trên bếp trống, thanh tiến độ nấu, chuông vàng nhấp nháy khi chín, thanh độ tươi, `Dọn đĩa ×N`, `Quét rác` / `Đập gián`).

- **[HOÀN THÀNH] Toàn bộ Nội dung Cốt lõi GĐ1 + GĐ2 + GĐ3 (Giữ nguyên 100%):**
  - **200 Món ăn vẽ tay** thuộc 8 nền ẩm thực (`0` vòng lặp DAG), nấu theo `Date.now()` + bù doanh thu Offline.
  - **10 Mốc mặt bằng** (`8×8 -> 26×26`), A* Pathfinding + bóng thoại `!` khi tắc đường, **126 Nội thất (6 Chủ đề) + 4 Tiêu hao**, **10 Nhân viên** (3 vai trò + thể lực).
  - **10 Hàng xóm AI Zing Me**, **3 Đơn Tiệc VIP/ngày**, **60 Thành tựu**, nhạc nền Bossa-Nova + 8 SFX thuần **Web Audio API**, Xuất/Nhập **Save `.json`** có kiểm tra cấu trúc & checksum.
  - Kỷ luật mã nguồn: 100% file `< 350` dòng, `0 any`, `0 Error, 0 Warning, 0 Issue` trên cả Desktop `1280×720` và Mobile Landscape `844×390` (`DPR 3` = `2532×1170`).

## Hướng Dẫn Chạy Cục Bộ (PC & Điện Thoại Cùng Wi-Fi)

```powershell
cd D:\Projects\NhaHangVuiVe
npm run validate
npm run dev -- --host
```
