# 🍜 Nhà Hàng Vui Vẻ HD (Zing Me 2009 Remake)

> **🎮 Chơi trực tiếp (PC, Tablet & Mobile màn hình ngang):** [https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/](https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/)

Bản làm lại thuần Client-side (Vite + React + TypeScript + HTML5 Canvas 2D Isometric High-DPI + Sculta-3D Isometric SVG + Web Audio API) tái hiện trọn vẹn tinh thần webgame **Nhà Hàng Vui Vẻ** trên Zing Me 2009 với đồ họa vẽ tay 2.5D ấm áp, sắc nét và cân bằng nhịp cày cuốc dài hạn cho người chơi solo.

## ✨ Điểm nổi bật (v2.0.2)

- **200 món ăn vẽ tay 2.5D** thuộc 8 nền ẩm thực (Việt, Hoa, Nhật, Hàn, Âu, Hải sản & Nướng, Tráng miệng, Đồ uống & 12 Đại Tiệc Bí Truyền), nấu thời gian thực theo `Date.now()` kèm tính bù doanh thu ngoại tuyến và **không bao giờ bị thiu/cháy** khi để lâu.
- **Nội thất khối cứng chuẩn Isometric dựng bằng Sculta-3D (72 SVG 4 hướng)** kết hợp tường kiến trúc 2.5D, **126 vật phẩm theo 6 chủ đề** + 4 vật phẩm hỗ trợ (*Gia Vị Tăng Tốc, Vé Gọi Khách Đông x2, Nước Tăng Lực, Suất Ăn Đại Bổ*).
- **Trải nghiệm quán sống động:** Khách gọi ngẫu nhiên đều **1–4 món** từ toàn bộ các quầy đang bày, bày đủ 1–4 đĩa trên bàn, bấm trực tiếp vào **Bàn ăn** hoặc **Quầy thức ăn** để xem hóa đơn & món bày; nút **Sắp xếp quán** gọn sạch, thanh đặt đồ ghim cạnh dưới không che vật thể.
- **10 mốc mặt bằng mở rộng** (`8×8` đến `26×26`), **10 nhân viên** linh hoạt 3 vai trò (Đầu bếp / Phục vụ / Lao công), **3 Đơn Đặt Tiệc VIP/ngày** & **60 Thành tựu dài hạn** cùng nhạc nền Bossa-Nova tự tổng hợp 100% bằng Web Audio API.

## 📱 Hướng dẫn chơi mượt trên Điện thoại & Tablet (Mobile Landscape)

1. Mở link game trên trình duyệt (Chrome / Safari) và **xoay ngang màn hình**.
2. Bấm nút **Toàn màn hình (Fullscreen)** ở góc trên bên phải thanh HUD để chơi tràn viền High-DPI (trên iPhone Safari có hướng dẫn thêm ra Màn hình chính để mở chế độ PWA tràn viền 100%).
3. Khi đặt đồ từ **Cửa hàng / Kho đồ**, chạm vào ô đích để canh vị trí rồi bấm cụm nút gọn ở cạnh dưới (**↻ Xoay / ✓ Đặt / ✕ Hủy**).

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
