# SỔ CÁI CÂN BẰNG HÒM KHO BÁU — `GACHA_LEDGER.md` (v2.2.4)

> **Quy tắc bất biến (Anti-Power-Creep, 0 Pity & Quy Chuẩn Màu Tier Cách 5.000 Xu):**
> 1. Mỗi Hòm có tổng trọng số chính xác `100.0%` (thuần nhân phẩm 0 Pity, chỉ quay bằng Xu dương).
> 2. **Quy chuẩn màu Tier vĩnh viễn cách nhau 5.000 Xu (Lộ trình mở rộng tới 100 Hòm):**
>    - **Tier 1 — Tím:** `< 4.500 Xu` (`1.500`, `2.000`, `3.500`, `4.000`) — màu hào quang `#9333EA` / `#C084FC`
>    - **Tier 2 — Đỏ:** `4.500 – 8.999 Xu` (`4.500`, `5.500`, `6.000`, `6.500`, `7.000`, `8.000`, `8.500`) — màu hào quang `#DC2626` / `#FB7185`
>    - **Tier 3 — Vàng:** `9.000 – 13.999 Xu` (`9.000`, `9.500`, `10.000`, `12.000`, `13.000`) — màu hào quang `#EAB308` / `#FDE047`
>    - **Tier 4 — Kim Cương Lam Băng (ĐÃ MỞ KHÓA v2.2.4):** `14.000 – 18.999 Xu` (`14.000`) — màu hào quang kép `#0284C7` / `#38BDF8` / `#E0F2FE`
>    - **Tier 5 — Lục Bảo Hoàng Gia (dự kiến tương lai):** `19.000 – 23.999 Xu`
>    - **Tier 6 — Hắc Kim Thần Thoại (dự kiến tương lai):** `24.000 – 28.999 Xu` *(và cứ mỗi +5.000 Xu sang 1 bậc màu mới)*.
>    - **Thành Tựu Bạch Kim (ngoài Sổ Gacha, khóa bán vĩnh viễn):** màu hào quang `#10B981` / `#E2E8F0`
> 3. **Quy tắc sức mạnh đơn điệu nội Tier & liên Tier:** Giá món độc quyền (`38 ➔ 172 Xu`), EXP (`78 ➔ 375`), Lương NV/15p (`45 ➔ 125 Xu`) và trần sức chứa Quầy (`71 Mekong -> 72 San Hô/Marrakech -> 73 Santorini -> 74 Paris -> 75 Bạch Kim -> 78 Venice -> 80 Kim Cương`) tăng đơn điệu chặt chẽ theo giá Hòm (`1.500 ➔ 14.000 Xu`).
> 4. **Quy tắc đồ thường (Khung Trắng) 5 Tầng & Anti-Exploit:** Toàn bộ đồ thường KHÔNG có Skill/Passive, trần tuyệt đối: Bếp `<= +25%`, Quầy `<= 70 đĩa`, Bàn `<= 6 chỗ`, luôn yếu hơn đồ Độc quyền Tím rẻ nhất (`1.500 Xu`). Giá bán lại `50%` của mọi đồ thường bắt buộc `< 50%` giá mở Hòm chứa nó (Tầng 5 max `9.800 Xu` ➔ bán lại `4.900 Xu < 7.000 Xu` của Hòm `14.000 Xu`).
> 5. **Quy tắc bắt buộc Hình Rương Độc Bản:** Mọi Hòm mới BẮT BUỘC phải có `boxArtId` riêng kèm SVG rương 2.5D vẽ tay đặc trưng theo màu Tier & văn hóa chủ đề (`17/17` rương độc bản, cấm dùng emoji `🎁`).

## 1. Bảng Phân Tầng 5 Cấp Đồ Thường (Khung Trắng — 0 Skill/Passive)

| Tầng Shop | Hòm áp dụng | Khoảng Giá Shop | Hoàn/Bán 50% | Giới hạn thông số trần |
|:-:|:---|---:|---:|:---|
| **Tầng 1** | Phố Quen (`1.5k`), Vườn Xanh (`2k`), Bangkok (`3.5k`), Mekong (`4k`) | `300 – 1.200 Xu` | `150 – 600 Xu` | Bếp `<= +10%`, Quầy `<= 36 đĩa`, Bàn `<= 4 chỗ` |
| **Tầng 2** | Á Đông (`4.5k`), Seoul (`5.5k`), Đại Dương (`6k`), Fiesta (`6.5k`), Ma-rốc (`7k`) | `1.600 – 2.800 Xu` | `800 – 1.400 Xu` | Bếp `<= +16%`, Quầy `<= 60 đĩa`, Bàn `<= 6 chỗ` |
| **Tầng 3** | Santorini (`8k`), Bắc Âu (`8.5k`), Paris (`9k`), Kyoto (`9.5k`), Phượng Hoàng (`10k`) | `3.200 – 4.800 Xu` | `1.600 – 2.400 Xu` | Bếp `<= +25%`, Quầy `<= 69 đĩa`, Bàn `<= 6 chỗ` |
| **Tầng 4** | Hoàng Kim (`12k`), Dạ Hội Venice (`13k`) | `5.200 – 7.500 Xu` | `2.600 – 3.750 Xu` | Bếp `<= +25%`, Quầy `<= 70 đĩa`, Bàn `<= 6 chỗ` |
| **Tầng 5** | Cung Điện Kim Cương (`14k`) — *6 mẫu mới v2.2.4* | `7.800 – 9.800 Xu` | `3.900 – 4.900 Xu` | Bếp `<= +25%`, Quầy `<= 70 đĩa`, Bàn `<= 6 chỗ` |

## 2. Bảng Sổ Cái Toàn Bộ 17 Hòm Kho Báu (`68` Độc Quyền = `34` Nội Thất + `17` Món + `17` NV)

| # | Tên Hòm (`boxArtId`) | Giá (Xu) | Tier | Tỷ lệ VIP / Shop | 50% Hoàn | Món Độc Quyền (Giá / EXP / Đĩa) | Nhân Viên Độc Quyền (Vai trò • Lương) | Nội thất 1 & Nội thất 2 |
|:-:|:---|---:|:---:|:---:|---:|:---|:---|:---|
| 1 | **Phố Quen** (`chest_pho_quen`) | `1.500` | Tím | `25% / 75%` (T1) | `750` | Phở Bò Tái Lăn Đá Nóng (`38`/`78`/`33`) | Anh Tư Phố Cổ (PV • `45`) | Cổng Đèn Lồng (`+25% combo`) • Bàn Gạch Bông (`-25% ăn`) |
| 2 | **Vườn Xanh** (`chest_vuon_xanh`) | `2.000` | Tím | `25% / 75%` (T1) | `1.000` | Lẩu Gà Lá É (`42`/`84`/`30`) | Cô Ba Vườn Xanh (LC • `50`) | Giàn Hoa Giấy (`+50% bền sức`) • Bàn Mây Dù (`60% tự dọn`) |
| 3 | **Đêm Bangkok** (`chest_bangkok`) | `3.500` | Tím | `22% / 78%` (T1) | `1.750` | Pad Thai Tôm Càng (`54`/`112`/`32`) | Chị Mai Chợ Đêm (LC • `60`) | Xe Đẩy Thái (`+20% vỉa hè`) • Chảo Gang (`+28%`, ≤5p `+15% đĩa`) |
| 4 | **Chợ Nổi Mekong** (`chest_mekong`) | `4.000` | Tím | `21% / 79%` (T1) | `2.000` | Cá Lóc Nướng Trui Mỡ Hành (`59`/`124`/`32`) | Út Hậu Ghe Bầu (LC • `65`) | Quầy Xuồng Ba Lá (`71 đĩa`, `+20s` chờ) • Bàn Chòi Tranh (`4 chỗ`, `25%` gọi khách quen) |
| 5 | **Á Đông** (`chest_a_dong`) | `4.500` | Đỏ | `20% / 80%` (T2) | `2.250` | Vịt Quay Bắc Kinh (`64`/`135`/`33`) | Sư Phụ Hỏa Long (ĐB • `70`) | Hòn Non Bộ Koi (`khách 10 +150%`) • Bếp Rồng (`+40%`, hoàn `25%`) |
| 6 | **Hẻm Nướng Seoul** (`chest_seoul`) | `5.500` | Đỏ | `20% / 80%` (T2) | `2.750` | Sườn Bò Galbi (`72`/`150`/`33`) | Bếp Trưởng Min-Jae (ĐB • `75`) | Bếp Hanok (`+25%` Auto-Queue) • Biển Neon (Spotlight ×2.5) |
| 7 | **Đại Dương** (`chest_dai_duong`) | `6.000` | Đỏ | `20% / 80%` (T2) | `3.000` | Tôm Hùm Alaska (`78`/`165`/`33`) | Hải Vương Thủy Thủ (PV • `80`) | Quầy San Hô (`72 đĩa`, `+20% giá`) • Bàn Pha Lê (`6 chỗ`, ×2 EXP) |
| 8 | **Lễ Hội Fiesta Mexico** (`chest_fiesta`) | `6.500` | Đỏ | `19.5% / 80.5%` (T2) | `3.250` | Tacos Tôm Hùm Sốt Bơ Cay (`82`/`174`/`33`) | Đầu Bếp Mateo Fiesta (ĐB • `82`) | Trụ Đèn Piñata (`15` điểm nổ quà) • Lò Comal (`+31%` + `5×4%` streak) |
| 9 | **Chợ Gia Vị Ma-rốc** (`chest_morocco`) | `7.000` | Đỏ | `19.2% / 80.8%` (T2) | `3.500` | Cừu Hầm Tagine Nghệ Tây (`87`/`183`/`34`) | Yasmin Marrakech (PV • `85`) | Quầy Đồng Marrakech (`72 đĩa`, `60s` thỏa món thèm) • Bàn Đèn Lồng (`6 chỗ`, `40%` gọi thêm) |
| 10 | **Hoàng Hôn Santorini** (`chest_santorini`) | `8.000` | Đỏ | `19% / 81%` (T3) | `4.000` | Sườn Cừu Thảo Mộc (`92`/`192`/`34`) | Quý Cô Elena (PV • `88`) | Quầy Lam Ngọc (`73 đĩa`, đĩa cuối `+100%`) • Bàn Mái Vòm (`6 chỗ`, ≥4 `+22%`) |
| 11 | **Bến Cảng Bắc Âu** (`chest_nordic`) | `8.500` | Đỏ | `18.5% / 81.5%` (T3) | `4.250` | Cá Hồi Na Uy Xông Khói (`97`/`204`/`34`) | Bếp Trưởng Bjorn (ĐB • `92`) | Bếp Fjord (`+33%`, ủ giá `+3%/30s` max `+9%`) • Hải Đăng (`>50%` bàn trống kéo 3 khách) |
| 12 | **Dạ Tiệc Paris** (`chest_paris`) | `9.000` | Vàng | `18% / 82%` (T3) | `4.500` | Bò Wellington Truffle (`102`/`215`/`34`) | Quản Gia Henri (ĐN • `95`) | Lò Đồng Hồ (`+35%`, chữ thập `+20%`) • Tủ Pha Lê (`74 đĩa`, hút khách 20s) |
| 13 | **Đêm Kyoto** (`chest_kyoto`) | `9.500` | Vàng | `17% / 83%` (T3) | `4.750` | Sashimi Omakase (`110`/`230`/`35`) | Nghệ Nhân Kenji (ĐB • `100`) | Đèn Đá Trăng (`-40% tụt kiên nhẫn`) • Bàn Omakase (`6 chỗ`, `+8% Tip/món`) |
| 14 | **Đế Chế Phượng Hoàng** (`chest_phoenix`) | `10.000` | Vàng | `16% / 84%` (T3) | `5.000` | Phật Nhảy Tường (`120`/`252`/`35`) | Tổng Quản Minh Châu (LC • `105`) | Lò Phượng Hoàng (`+45%`, mẻ 4 miễn vốn) • Bình Phong (`-10%` vốn toàn bếp) |
| 15 | **Hoàng Kim** (`chest_hoang_kim`) | `12.000` | Vàng | `15% / 85%` (T4) | `6.000` | Bào Ngư Vi Cá 24K (`138`/`290`/`35`) | Vua Bếp Hoàng Kim (ĐB • `110`) | Đài Sư Tử (`30s Giờ Vàng/3p`) • Bàn 24K (`-15% lương`, `+30% Xu`) |
| 16 | **Dạ Hội Venice** (`chest_venice`) | `13.000` | Vàng | `14% / 86%` (T4) | `6.500` | Risotto Truffle & Scampi (`152`/`325`/`36`) | Nhạc Công Lorenzo (PV • `115`) | Quầy Murano (`78 đĩa`, 1/3 Mặt Nạ) • Tháp Đèn Chùm (`+25%` Tinh Luyện & `+1%` tốc/5 món) |
| 17 | **Cung Điện Kim Cương** (`chest_diamond`) | `14.000` | 💎 Kim Cương | `13% / 87%` (T5) | `7.000` | Trứng Cá Beluga & Wagyu (`172`/`375`/`38`) | Nữ Công Tước Celestine (ĐN • `125`) | Quầy Kim Cương (`80 đĩa`, 10 đĩa nhân bản `+2`) • Bàn Kim Cương (`6 chỗ`, miễn `2★` & hoàn `25%` lương) |

## 3. Cơ Chế 5 Hòm Mới Ra Mắt Trong v2.2.4 (`20` Cơ Chế Khác Biệt 100%)

- **#13 Hòm Chợ Nổi Mekong (`4.000 Xu` — Tím):** Quầy Xuồng Ba Lá (`71` đĩa, bày món VN/Hải sản cộng `+20s` chờ món thèm); Bàn Chòi Tranh (`4` chỗ, khách `5★` có `25%` gọi ngay 1 khách quen không kén món tới bàn); Cá Lóc Nướng Trui (mỗi `8` đĩa bán hồi `+1` Tim); Út Hậu Ghe Bầu (`65 Xu/15p`, dọn nối chuyến bàn bẩn thứ 2 bán kính `5` ô + thưởng `+5 Xu` tái chế khi dọn `>= 3` đĩa).
- **#14 Hòm Lễ Hội Fiesta Mexico (`6.500 Xu` — Đỏ):** Trụ Đèn Piñata (tối đa 1, mỗi đơn combo `>= 2` món cộng `1` điểm, đủ `15` điểm nổ quà `+350 Xu` / `+120 EXP` / `+30%` thể lực 2 NV); Lò Đất Sét Comal (`+31%` + tối đa `5` tầng `×+4%` khi nấu liên tiếp `<= 15s`); Tacos Tôm Hùm Sốt Bơ Cay (`35%` tự kéo thêm `+1` món Tráng miệng/Đồ uống khi đơn `< 4`); Đầu Bếp Mateo Fiesta (`82 Xu/15p`, nén gọn tối đa `+6` đĩa vượt trần tạm thời để dọn sạch bếp về trống ngay).
- **#15 Hòm Chợ Gia Vị Ma-rốc (`7.000 Xu` — Đỏ):** Quầy Đồng Khảm Kính Marrakech (`72` đĩa, hồi `60s` tối đa 1 lượt tự thỏa mãn bất kỳ sở thích nền ẩm thực nào thành `5★`); Bàn Thảm Đèn Lồng (`6` chỗ, `40%` giữa bữa gọi bổ sung `+1` món khác khi đơn `< 4`); Cừu Hầm Tagine Nghệ Tây (`+12%` lợi nhuận ròng/đĩa khi nấu ở chế độ món lâu `> 5p`); Yasmin Marrakech (`85 Xu/15p`, nhảy cóc chạy nhanh `+35%` cứu khách chờ món thèm/`> 15s` và hồi kiên nhẫn).
- **#16 Hòm Bến Cảng Bắc Âu (`8.500 Xu` — Đỏ):** Bếp Củi Gỗ Thông Fjord (`+33%`, miễn phạt lỗi ứ bếp thành tựu & tăng `+3%` giá bán mỗi `30s` ủ trên bếp tối đa `+9%`); Hải Đăng Cảng Bắc Âu (tối đa 1, khi bàn trống `> 50%` kéo tốp `3` khách cùng lúc, CD `40s`); Cá Hồi Na Uy Xông Khói (quầy còn `<= 5` đĩa tự ưu tiên Tự động nấu & giảm `-15%` giờ nấu); Bếp Trưởng Bjorn Bắc Âu (`92 Xu/15p`, đổ nối chuyến phần đĩa dư thẳng từ quầy đầy sang quầy trống/cùng món kế cận trong 1 lượt).
- **#17 Hòm Cung Điện Kim Cương (`14.000 Xu` — 💎 Tier 4 Kim Cương Lam Băng):** Quầy Kim Cương Lăng Kính (`80` đĩa đỉnh mới, cứ mỗi `10` đĩa bán tự nhân bản `+2` đĩa miễn phí trần `80`); Bàn Tiệc Kim Cương Băng Giá (`6` chỗ, miễn nhiễm `100%` đánh giá xấu `2★`/tụt Tim & cứ `6` khách thanh toán hoàn `25%` lương gần nhất của 1 NV); Trứng Cá Beluga & Wagyu Băng Tuyết (`172`/`375`/`38`, nấu `>= 1` mẻ trong phiên giảm `-20%` chi phí Xu Tinh Luyện cho mọi món khác & mỗi đĩa bán cộng `+2` tiến độ Sao cho 1 món khác trên quầy); Nữ Công Tước Celestine (`125 Xu/15p`, đa nhiệm 3 vai trò + `Prism Blink` dịch chuyển tức thời khi mục tiêu `> 6` ô [CD `12s`] + aura `+25%` tốc độ đồng đội Độc quyền trong bán kính `3` ô).

## 4. Quà Thành Tựu Bạch Kim (Ngoài Sổ Gacha — Khóa Cứng Không Bán)

- `Quầy Pha Lê Bạch Kim` (`75 đĩa`, tự gắn cờ ưu tiên Tự động nấu khi `< 10 đĩa`)
- `Bếp Lửa Vĩnh Cửu Huyền Thoại` (`+40%` tốc nấu, `+1` tiến độ Sao/mẻ)
- `Cúp Sao Michelin Bạch Kim` (`+15%` hài lòng khởi điểm, `+10%` tỷ lệ Tip toàn quán)
- `Bàn Khải Hoàn Cẩm Thạch` (`6 chỗ`, full 4 món khác nhau -> `+1 Sao` & `+20% EXP`)
- `Tháp Hải Sản & Gan Ngỗng Hoàng Gia` (`130 Xu / 270 EXP / 38 đĩa`, `+20% EXP` quán mỗi đĩa bán)
- `Tổng Quản Bạch Kim Arthur` (`90 Xu/15p`, bưng món siêu tốc + hào quang `+15%` tốc độ nấu toàn Nhà bếp)
