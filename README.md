# 🍜 Nhà Hàng Vui Vẻ HD (Zing Me 2009 Remake)

> **🎮 Chơi trực tiếp (PC, Tablet & Mobile màn hình ngang):** [https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/](https://nguyenkhoahuan4391-lgtm.github.io/nha-hang-vui-ve/)

Bản làm lại thuần Client-side (Vite + React + TypeScript + HTML5 Canvas 2D Isometric High-DPI + Sculta-3D Isometric SVG + Web Audio API) tái hiện trọn vẹn tinh thần webgame **Nhà Hàng Vui Vẻ** trên Zing Me 2009 với đồ họa vẽ tay 2.5D ấm áp, sắc nét và cân bằng nhịp cày cuốc dài hạn cho người chơi solo.

## ✨ Điểm nổi bật (v2.1)

- **7 Mùa Lễ Hội Tự Động & Catalog Xem Trước (`Preview-Only`):** Tự động kích hoạt theo ngày giờ & lịch Âm 2025–2035 (*Giáng Sinh, Tết Tây, Tết Nguyên Đán, Valentine, Đại lễ 30/4 – 1/5 tự tính số năm kỷ niệm từ 1975, Trung Thu, Halloween*) kèm 21 món Signature, 14 đồ trang trí giữ vĩnh viễn, nhạc nền Web Audio & trang phục lễ hội (Chủ quán luôn có tạo hình riêng biệt).
- **226 món ăn vẽ tay 2.5D** (200 món cơ bản đã **giảm 25% thời gian nấu** + 21 món mùa + 5 món độc quyền Hòm báu), bộ lọc **`Chưa có trên bếp`**, Đầu bếp tự bưng món chín & khóa an toàn khi kín quầy, không bao giờ bị thiu/cháy.
- **Khu Quay Hòm Kho Báu CS:GO/CS2 ngoài trời (góc trái sân quán):** 5 Hòm (`1.500 – 12.000 Xu`, 0 pity, thuần nhân phẩm) cùng **20 vật phẩm/món ăn/nhân viên độc quyền** có kỹ năng thực chiến, băng chuyền mở hòm mượt có nút Bỏ qua & dựng hình Isometric từ **116 file SVG Sculta-3D**.
- **Vỉa hè 4 ô ăn uống ngoài trời & Sức chứa bàn (`2 / 4 / 6` khách):** Tự do bài trí bàn ghế & cây cảnh ở 2 hàng vỉa hè sát quán (giữ lối cửa chính thông thoáng), khách & nhân viên tự di chuyển phục vụ ngoài trời; khách gọi đều **1–4 món**, bấm bàn/quầy để xem chi tiết.
- **Kinh tế & Nhân sự thực tế:** Chu kỳ **lương 15 phút thời gian mở game** (tuyệt đối không trừ offline), cơ chế nợ có kiểm soát tối đa **`-500 Xu`** cho lương & nguyên liệu nấu kèm tự động trả bù khi có doanh thu; danh sách **`Dự bị`** quản lý vượt quá 10 nhân viên.
- **10 mốc mặt bằng mở rộng** (`8×8` đến `26×26`), **3 Đơn Đặt Tiệc VIP/ngày**, **60 Thành tựu dài hạn** và âm thanh tổng hợp 100% bằng Web Audio API.

## 📱 Hướng dẫn chơi mượt trên Điện thoại & Tablet (Mobile Landscape)

1. Mở link game trên trình duyệt (Chrome / Safari) và **xoay ngang màn hình**.
2. Bấm nút **Toàn màn hình (Fullscreen)** ở góc trên bên phải thanh HUD để chơi tràn viền High-DPI (trên iPhone Safari có hướng dẫn thêm ra Màn hình chính để mở chế độ PWA tràn viền 100%).
3. Khi đặt đồ từ **Cửa hàng / Kho đồ**, chạm vào ô đích (trong quán hoặc 2 hàng vỉa hè ngoài trời) rồi bấm cụm nút gọn ở cạnh dưới (**↻ Xoay / ✓ Đặt / ✕ Hủy**).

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
