# 🍜 Nhà Hàng Vui Vẻ HD (Zing Me 2009 Remake)

> **🎮 Chơi trực tiếp (PC & Mobile màn hình ngang):** [https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/](https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/)

Bản làm lại thuần Client-side (Vite + React + TypeScript + HTML5 Canvas 2D Isometric High-DPI + Web Audio API) tái hiện trọn vẹn tinh thần webgame **Nhà Hàng Vui Vẻ** trên Zing Me 2009 với đồ họa vẽ tay 2.5D ấm áp, sắc nét và cân bằng nhịp cày cuốc dài hạn cho người chơi solo.

## ✨ Điểm nổi bật

- **200 món ăn vẽ tay 2.5D** thuộc 8 nền ẩm thực (Việt, Hoa, Nhật, Hàn, Âu, Hải sản & Nướng, Tráng miệng, Đồ uống & 12 Đại Tiệc Bí Truyền), nấu thời gian thực theo `Date.now()` kèm tính bù doanh thu ngoại tuyến.
- **10 mốc mặt bằng mở rộng** (`8×8` đến `26×26`), chế độ xếp quán tự do (xoay 4 hướng, cất kho, bán hoàn 50%), thuật toán tìm đường A* và cảnh báo tắc lối đi.
- **Đại Siêu Thị 126+ nội thất** theo 6 chủ đề, **10 nhân viên** linh hoạt 3 vai trò (Đầu bếp / Phục vụ / Lao công) và thể lực thực tế.
- **10 Hàng xóm AI Zing Me** (`Lv.5` – `Lv.95`) có thể sang thăm trực tiếp: *Quét rác, Đập gián, Ăn chực, Rải rác, Thả gián*, kèm **Nhật ký nhà hàng**.
- **Đơn Đặt Tiệc VIP hằng ngày** (3 đơn combo/ngày) & **60 Thành tựu dài hạn** cùng nhạc nền Bossa-Nova và 8 hiệu ứng âm thanh tự tổng hợp 100% bằng Web Audio API.

## 📱 Hướng dẫn chơi mượt trên Điện thoại (Mobile Landscape)

1. Mở link game trên trình duyệt điện thoại (Chrome / Safari) và **xoay ngang màn hình**.
2. Bấm nút **Toàn màn hình (Fullscreen)** ở góc trên bên phải thanh HUD để ẩn thanh địa chỉ trình duyệt và chơi sắc nét ở độ phân giải High-DPI.
3. Khi xếp đồ bằng cảm ứng, chạm vào ô đích để neo bóng mờ xem trước rồi bấm **Xoay ↻ / Đặt ✓ / Hủy**.

## 💾 Lưu ý Sao lưu Dữ liệu (Save `.json`)

- Game chạy **100% offline trên trình duyệt** (không cần đăng nhập, không cần server) và tự động lưu vào `localStorage` mỗi `5 giây`.
- Khi muốn **đổi thiết bị**, đổi trình duyệt hoặc trước khi xóa bộ nhớ trình duyệt, hãy mở **Cài đặt ⚙️ ➔ Sao lưu Save (.json) ➔ Xuất Save (.json)** để tải bản lưu về máy, sau đó dùng **Chọn File Save (.json) Để Nạp** ở thiết bị mới.

## 🛠️ Chạy cục bộ (Local Development)

```bash
npm install
npm run validate
npm run dev
```

Để chơi thử từ điện thoại cùng mạng Wi-Fi:

```bash
npm run dev -- --host
```
