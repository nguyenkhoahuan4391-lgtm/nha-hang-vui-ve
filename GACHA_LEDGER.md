# SỔ CÁI CÂN BẰNG HÒM KHO BÁU — `GACHA_LEDGER.md` (v2.2.3)

> **Quy tắc bất biến (Anti-Power-Creep, 0 Pity & Quy Chuẩn Màu Tier Cách 5.000 Xu):**
> 1. Mỗi Hòm có tổng trọng số chính xác `100.0%` (thuần nhân phẩm 0 Pity, chỉ quay bằng Xu dương).
> 2. **Quy chuẩn màu Tier vĩnh viễn cách nhau 5.000 Xu (Lộ trình mở rộng tới 100 Hòm):**
>    - **Tier 1 — Tím:** `< 4.500 Xu` (`1.500`, `2.000`, `3.500`)
>    - **Tier 2 — Đỏ:** `4.500 – 8.999 Xu` (`4.500`, `5.500`, `6.000`, `8.000`)
>    - **Tier 3 — Vàng:** `9.000 – 13.999 Xu` (`9.000`, `9.500`, `10.000`, `12.000`, `13.000`)
>    - **Tier 4 — Kim Cương Lam Băng (dự kiến tương lai):** `14.000 – 18.999 Xu`
>    - **Tier 5 — Lục Bảo Hoàng Gia (dự kiến tương lai):** `19.000 – 23.999 Xu`
>    - **Tier 6 — Hắc Kim Thần Thoại (dự kiến tương lai):** `24.000 – 28.999 Xu` *(và cứ mỗi +5.000 Xu sang 1 bậc màu mới)*.
> 3. **Quy tắc sức mạnh đơn điệu nội Tier & liên Tier:** Giá món độc quyền, EXP, Lương NV/15p và trần sức chứa Quầy (`72 -> 73 -> 74 -> 75 Bạch Kim -> 78 Venice`) tăng đơn điệu chặt chẽ theo giá Hòm (`1.500 -> 13.000 Xu`).
> 4. **Quy tắc đồ thường (Khung Trắng) 4 Tầng & Anti-Exploit:** Toàn bộ đồ thường KHÔNG có Skill/Passive, trần tuyệt đối: Bếp `<= +25%`, Quầy `<= 70 đĩa`, Bàn `<= 6 chỗ`, luôn yếu hơn đồ Độc quyền Tím rẻ nhất (`1.500 Xu`). Giá bán lại `50%` của mọi đồ thường bắt buộc `< 50%` giá mở Hòm chứa nó.
> 5. **Quy tắc bắt buộc Hình Rương Độc Bản:** Mọi Hòm mới phát hành từ `v2.2.3` trở đi BẮT BUỘC phải có `boxArtId` riêng kèm SVG rương 2.5D vẽ tay đặc trưng theo màu Tier & văn hóa chủ đề (cấm dùng icon chung `🎁`).

## 1. Bảng Phân Tầng 4 Cấp Đồ Thường (Khung Trắng — 0 Skill/Passive)

| Tầng Shop | Hòm áp dụng | Khoảng Giá Shop | Hoàn/Bán 50% | Giới hạn thông số trần |
|:-:|:---|---:|---:|:---|
| **Tầng 1** | Phố Quen (`1.5k`), Vườn Xanh (`2k`), Đêm Bangkok (`3.5k`) | `300 – 1.200 Xu` | `150 – 600 Xu` | Bếp `<= +10%`, Quầy `<= 36 đĩa`, Bàn `<= 4 chỗ` |
| **Tầng 2** | Á Đông (`4.5k`), Hẻm Nướng Seoul (`5.5k`), Đại Dương (`6k`) | `1.600 – 2.800 Xu` | `800 – 1.400 Xu` | Bếp `<= +16%`, Quầy `<= 60 đĩa`, Bàn `<= 6 chỗ` |
| **Tầng 3** | Santorini (`8k`), Paris (`9k`), Kyoto (`9.5k`), Phượng Hoàng (`10k`) | `3.200 – 4.800 Xu` | `1.600 – 2.400 Xu` | Bếp `<= +25%`, Quầy `<= 69 đĩa`, Bàn `<= 6 chỗ` |
| **Tầng 4** | Hoàng Kim (`12k`), Dạ Hội Venice (`13k`) | `5.200 – 7.500 Xu` | `2.600 – 3.750 Xu` | Bếp `<= +25%`, Quầy `<= 70 đĩa`, Bàn `<= 6 chỗ` |

## 2. Bảng Sổ Cái Toàn Bộ 12 Hòm Kho Báu (`48` Độc Quyền = `24` Nội Thất + `12` Món + `12` NV)

| # | Tên Hòm (`boxArtId`) | Giá (Xu) | Tier | Tỷ lệ VIP / Shop | 50% Hoàn | Món Độc Quyền (Giá / EXP / Đĩa) | Nhân Viên Độc Quyền (Vai trò • Lương) | Nội thất 1 & Nội thất 2 |
|:-:|:---|---:|:---:|:---:|---:|:---|:---|:---|
| 1 | **Phố Quen** (`chest_pho_quen`) | `1.500` | Tím | `25% / 75%` (T1) | `750` | Phở Bò Tái Lăn Đá Nóng (`38`/`78`/`33`) | Anh Tư Phố Cổ (PV • `45`) | Cổng Đèn Lồng (`+25% combo`) • Bàn Gạch Bông (`-25% ăn`) |
| 2 | **Vườn Xanh** (`chest_vuon_xanh`) | `2.000` | Tím | `25% / 75%` (T1) | `1.000` | Lẩu Gà Lá É (`42`/`84`/`30`) | Cô Ba Vườn Xanh (LC • `50`) | Giàn Hoa Giấy (`+50% bền sức`) • Bàn Mây Dù (`60% tự dọn`) |
| 3 | **Đêm Bangkok** (`chest_bangkok`) | `3.500` | Tím | `22% / 78%` (T1) | `1.750` | Pad Thai Tôm Càng (`54`/`112`/`32`) | Chị Mai Chợ Đêm (LC • `60`) | Xe Đẩy Thái (`+20% vỉa hè`) • Chảo Gang (`+28%`, ≤5p `+15% đĩa`) |
| 4 | **Á Đông** (`chest_a_dong`) | `4.500` | Đỏ | `20% / 80%` (T2) | `2.250` | Vịt Quay Bắc Kinh (`64`/`135`/`33`) | Sư Phụ Hỏa Long (ĐB • `70`) | Hòn Non Bộ Koi (`khách 10 +150%`) • Bếp Rồng (`+40%`, hoàn `25%`) |
| 5 | **Hẻm Nướng Seoul** (`chest_seoul`) | `5.500` | Đỏ | `20% / 80%` (T2) | `2.750` | Sườn Bò Galbi (`72`/`150`/`33`) | Bếp Trưởng Min-Jae (ĐB • `75`) | Bếp Hanok (`+25%` Auto-Queue) • Biển Neon (Spotlight ×2.5) |
| 6 | **Đại Dương** (`chest_dai_duong`) | `6.000` | Đỏ | `20% / 80%` (T2) | `3.000` | Tôm Hùm Alaska (`78`/`165`/`33`) | Hải Vương Thủy Thủ (PV • `80`) | Quầy San Hô (`72 đĩa`, `+20% giá`) • Bàn Pha Lê (`6 chỗ`, ×2 EXP) |
| 7 | **Hoàng Hôn Santorini** (`chest_santorini`) | `8.000` | Đỏ | `19% / 81%` (T3) | `4.000` | Sườn Cừu Thảo Mộc (`92`/`192`/`34`) | Quý Cô Elena (PV • `88`) | Quầy Lam Ngọc (`73 đĩa`, đĩa cuối `+100%`) • Bàn Mái Vòm (`6 chỗ`, ≥4 `+22%`) |
| 8 | **Dạ Tiệc Paris** (`chest_paris`) | `9.000` | Vàng | `18% / 82%` (T3) | `4.500` | Bò Wellington Truffle (`102`/`215`/`34`) | Quản Gia Henri (ĐN • `95`) | Lò Đồng Hồ (`+35%`, chữ thập `+20%`) • Tủ Pha Lê (`74 đĩa`, hút khách 20s) |
| 9 | **Đêm Kyoto** (`chest_kyoto`) | `9.500` | Vàng | `17% / 83%` (T3) | `4.750` | Sashimi Omakase (`110`/`230`/`35`) | Nghệ Nhân Kenji (ĐB • `100`) | Đèn Đá Trăng (`-40% tụt kiên nhẫn`) • Bàn Omakase (`6 chỗ`, `+8% Tip/món`) |
| 10 | **Đế Chế Phượng Hoàng** (`chest_phoenix`) | `10.000` | Vàng | `16% / 84%` (T3) | `5.000` | Phật Nhảy Tường (`120`/`252`/`35`) | Tổng Quản Minh Châu (LC • `105`) | Lò Phượng Hoàng (`+45%`, mẻ 4 miễn vốn) • Bình Phong (`-10%` vốn toàn bếp) |
| 11 | **Hoàng Kim** (`chest_hoang_kim`) | `12.000` | Vàng | `15% / 85%` (T4) | `6.000` | Bào Ngư Vi Cá 24K (`138`/`290`/`35`) | Vua Bếp Hoàng Kim (ĐB • `110`) | Đài Sư Tử (`30s Giờ Vàng/3p`) • Bàn 24K (`-15% lương`, `+30% Xu`) |
| 12 | **Dạ Hội Venice** (`chest_venice`) | `13.000` | Vàng | `14% / 86%` (T4) | `6.500` | Risotto Truffle & Scampi (`152`/`325`/`36`) | Nhạc Công Lorenzo (PV • `115`) | Quầy Murano (`78 đĩa`, 1/3 Mặt Nạ) • Tháp Đèn Chùm (`+25%` Tinh Luyện & `+1%` tốc/5 món) |

## 3. Cơ Chế Độc Bản Hòm #12 — Dạ Hội Venice (`13.000 Xu`)

1. **Quầy Thủy Tinh Murano Venice (`78 đĩa` — Mặt Nạ Vận Mệnh):** Đỉnh sức chứa mới. Mỗi đĩa bán ra từ quầy tự lật 1 trong 3 mặt nạ (`1/3` đều nhau): **Mặt Nạ Vàng** (`+40% Xu` đĩa đó), **Mặt Nạ Sao** (`+1` Zing Sao), hoặc **Mặt Nạ Tri Thức** (`+60% EXP` đĩa đó).
2. **Tháp Đèn Chùm Pha Lê Venice (Ánh Sáng Phục Hưng — tối đa 1 kích hoạt):** Khuếch đại `+25%` toàn bộ hiệu ứng Món Tinh Luyện (Hỏa Tốc `-20% -> -25%`, Sung Túc `+20% -> +25%`, Mỹ Vị `+15% -> +18,75%` giá & `+20% -> +25%` Tip) và tăng `+1%` tốc độ di chuyển toàn nhân viên mỗi `5` món đã Tinh Luyện (tối đa `+15%` ở 75 món).
3. **Risotto Truffle Trắng & Tôm Scampi (Dấu Ấn Đại Tiệc):** Mỗi đĩa bán ra tích `+1` dấu ấn lên Quầy xuất đĩa; đủ `20` đĩa biến Quầy thành **Quầy Hoàng Gia** trong `2 phút` — mọi món lấy từ quầy được hưởng Mỹ Vị (`+15%` giá & `+20%` Tip; nếu đã Tinh Luyện Mỹ Vị cộng thêm `+5%` giá & `+5%` Tip).
4. **Nhạc Công Phục Vụ Lorenzo Venice (Khúc Nhạc Toàn Bàn & Tiếng Đàn Giữ Chân):** Gom và bưng đơn cho toàn bộ khách chờ trong cùng `1` bàn (tối đa `6` chỗ) chỉ trong `1` chuyến; đồng thời khi đi ngang bán kính `3` ô, tiếng đàn đóng băng tụt hài lòng của khách chờ trong `10 giây`.

## 4. Quà Thành Tựu Bạch Kim (Ngoài Sổ Gacha — Khóa Cứng Không Bán)

- `Quầy Pha Lê Bạch Kim` (`75 đĩa`, tự gắn cờ ưu tiên Tự động nấu khi `< 10 đĩa`)
- `Bếp Lửa Vĩnh Cửu Huyền Thoại` (`+40%` tốc nấu, `+1` tiến độ Sao/mẻ)
- `Cúp Sao Michelin Bạch Kim` (`+15%` hài lòng khởi điểm, `+10%` tỷ lệ Tip toàn quán)
- `Bàn Khải Hoàn Cẩm Thạch` (`6 chỗ`, full 4 món khác nhau -> `+1 Sao` & `+20% EXP`)
- `Tháp Hải Sản & Gan Ngỗng Hoàng Gia` (`130 Xu / 270 EXP / 38 đĩa`, `+20% EXP` quán mỗi đĩa bán)
- `Tổng Quản Bạch Kim Arthur` (`90 Xu/15p`, bưng món siêu tốc + hào quang `+15%` tốc độ nấu toàn Nhà bếp)
