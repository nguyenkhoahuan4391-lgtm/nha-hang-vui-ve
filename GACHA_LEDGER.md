# GACHA LEDGER — Sổ Cái Cân Bằng Hòm Kho Báu & Luật Chống Trượt Sức Mạnh (`Nhà Hàng Vui Vẻ`)

> **Tài liệu chuẩn gốc cho lộ trình mở rộng từ 7 Hòm lên 100 Hòm Kho Báu.**
> Mọi Hòm mới phát hành trong tương lai **BẮT BUỘC** đối chiếu và ghi bổ sung vào bảng dưới đây trước khi đưa vào `src/data/gachaBoxes.ts`.

---

## 1. Quy Chuẩn Chống Trượt Sức Mạnh (Anti-Power-Creep Rules)

1. **Tỷ lệ sức mạnh theo Mốc Giá — TUYỆT ĐỐI không theo thứ tự ra mắt:**
   - Hòm mới ra mắt sau nhưng giá thấp hơn **KHÔNG ĐƯỢC** vượt trần chỉ số lõi của hòm có giá cao hơn.
   - Thang giá hiển thị trong `GachaModal.tsx` luôn sắp xếp **tăng dần từ thấp đến cao** (`1.500 ➔ 2.000 ➔ 4.500 ➔ 6.000 ➔ 9.000 ➔ 9.500 ➔ 12.000 ...`).
2. **Trần chỉ số lõi theo bậc giá (Core Stat Ceilings):**
   - **Tốc độ Bếp:** Shop tối đa `+25%`; Hòm Đỏ `4.500` tối đa `+40%`; Hòm Vàng `9.000` tự thân `+35%` (đổi lấy cơ chế chiến thuật chữ thập `+20%` cho 4 bếp kề trong Nhà bếp).
   - **Sức chứa Quầy trưng bày:** Shop tối đa `68 đĩa`; Hòm Đỏ `6.000` = `72 đĩa`; Hòm Vàng `9.000` = `74 đĩa` (chừa trần `>= 76–80 đĩa` cho các hòm `>= 12.000 Xu`).
   - **Giá bán & EXP Món ăn độc quyền:** Bắt buộc tăng đơn điệu theo bậc giá:
     `1.500 (38 Xu / 78 EXP) <= 2.000 (42 / 84) < 4.500 (64 / 135) < 6.000 (78 / 165) < 9.000 (102 / 215) < 9.500 (110 / 230) < 12.000 (138 / 290)`.
   - **Lương Nhân viên độc quyền (mỗi 15 phút):** Tỷ lệ thuận sức mạnh & độ hiếm: `45 -> 50 -> 70 -> 80 -> 95 -> 100 -> 110 Xu`.
3. **Đa dạng cơ chế (Horizontal Design, NOT Vertical Bloat):**
   - Mỗi Hòm mới bắt buộc sở hữu chủ đề thẩm mỹ riêng và **cơ chế Skill / Nội tại độc lập** (vị trí chữ thập, đa nhiệm hồi thể lực, gom 2 bếp + dấu ấn Chuẩn Bị Sẵn, 15% không trừ đĩa, tip theo độ đa dạng món...), cấm lặp lại kiểu chỉ nâng `%` của skill cũ.
4. **Quy tắc hoàn tiền & bán lại thống nhất (`50%`):**
   - Quay trùng Món ăn / Nhân viên độc quyền: hoàn **`50%` giá mở Hòm** (`Math.floor(boxPrice * 0.5)`).
   - Quay trùng Nội thất: cộng **`+1`** vào Kho đồ.
   - Bán Nội thất Độc quyền trong Kho đồ: hoàn chính xác **`50%` giá Hòm mở ra món đó** (bắt buộc qua hộp thoại xác nhận).

---

## 2. Bảng Đối Chiếu Toàn Bộ 7 Hòm Hiện Hành (`v2.2.0`)

| # | ID Hòm | Tên Hòm | Giá Mở | Khung | Tỷ lệ VIP / Shop | Giá Bán Lại Đồ VIP (50%) | 4 Vật Phẩm Độc Quyền (Chỉ Số & Skill / Nội Tại) |
|---|---|---|---|---|---|---|---|
| 1 | `box_pho_quen` | **Hòm Phố Quen** | `1.500 Xu` | Tím | `25%` / `75%` | `750 Xu` | • **Cổng Vòm Đèn Lồng Phố Cổ** (`8,5%`, Decor `+28`): +25% khách gọi combo 3–4 món.<br>• **Bàn Gạch Bông Khảm Xà Cừ** (`7,0%`, Bàn 4 chỗ `+24`): -25% thời gian khách ăn.<br>• **Phở Bò Tái Lăn Đá Nóng** (`5,5%`, `38 Xu`, `78 EXP`, `33 đĩa`): +40% số đĩa/mẻ, lên Sao x1,5.<br>• **Anh Tư Phố Cổ** (`4,0%`, Phục vụ, Lương `45`): Bưng đơn 2 bàn/lượt & giữ khách vui. |
| 2 | `box_vuon_xanh` | **Hòm Vườn Xanh** | `2.000 Xu` | Tím | `25%` / `75%` | `1.000 Xu` | • **Giàn Hoa Giấy Tím Vỉa Hè** (`8,5%`, Decor `+30`): +50% thời gian làm việc liên tục (giảm hao thể lực).<br>• **Bàn Mây Đan Dù Vải Sân Vườn** (`7,0%`, Bàn 4 chỗ `+26`): 60% khách ăn xong tự dọn sạch đĩa.<br>• **Lẩu Gà Lá É Nồi Đất Cổ** (`5,5%`, `42 Xu`, `84 EXP`, `30 đĩa`): Tiết kiệm 50% tiền vốn đặt nấu.<br>• **Cô Ba Vườn Xanh** (`4,0%`, Lao công, Lương `50`): Dọn 1 bàn quét sạch bán kính 4 ô +15% Tip. |
| 3 | `box_a_dong` | **Hòm Á Đông** | `4.500 Xu` | Đỏ | `20%` / `80%` | `2.250 Xu` | • **Hòn Non Bộ Cá Koi Mini** (`6,5%`, Decor `+42`): Mỗi 10 khách rời quán nổ Lì Xì +150% hóa đơn.<br>• **Bếp Lò Rồng Đỏ Thượng Hạng** (`5,5%`, Bếp `+44`): -40% giờ nấu + hoàn ngay 25% vốn nấu.<br>• **Vịt Quay Bắc Kinh Da Giòn Ngũ Vị** (`4,5%`, `64 Xu`, `135 EXP`, `33 đĩa`): Khách gọi món tự gọi thêm +1 món phụ khác.<br>• **Sư Phụ Hỏa Long** (`3,5%`, Đầu bếp, Lương `70`): 25% nhân đôi đĩa + Truyền Lửa -20% giờ nấu bếp gần nhất. |
| 4 | `box_dai_duong` | **Hòm Đại Dương** | `6.000 Xu` | Đỏ | `20%` / `80%` | `3.000 Xu` | • **Quầy Hải Sản Kính San Hô** (`6,5%`, Quầy `72 đĩa`, `+46`): +20% giá bán mọi món đặt trên quầy.<br>• **Bàn Pha Lê Vỏ Sò Đại Dương** (`5,5%`, Bàn 6 chỗ `+45`): x2 EXP lên cấp & tiến độ Sao món ăn.<br>• **Tôm Hùm Alaska Đút Lò Phô Mai** (`4,5%`, `78 Xu`, `165 EXP`, `33 đĩa`): Thưởng +25% EXP khi khách dùng món.<br>• **Hải Vương Thủy Thủ** (`3,5%`, Phục vụ, Lương `80`): Lướt sóng siêu tốc + triệu hồi Khách Quý Tộc Đại Dương. |
| 5 | `box_da_tiec_paris` | **Hòm Dạ Tiệc Paris** | `9.000 Xu` | Vàng | `18%` / `82%` | `4.500 Xu` | • **Lò Nướng Đồng Hồ Pháp** (`5,5%`, Bếp `+54`): Bản thân +35% tốc nấu; **Nhiệt Đồng Bộ** tỏa +20% tốc nấu cho tối đa 4 bếp đặt sát cạnh hình chữ thập trong Nhà bếp.<br>• **Tủ Kính Pha Lê Champs-Élysées** (`5,0%`, Quầy `74 đĩa`, `+56`): **Hương Thơm Lôi Cuốn** mỗi 20s tự kéo 1 khách bộ hành vào quán & giữ khách chờ không tụt hài lòng.<br>• **Bò Wellington Nấm Truffle Đen** (`4,5%`, `102 Xu`, `215 EXP`, `34 đĩa`): **Tinh Hoa Ẩm Thực** cứ mỗi 5 đĩa bán ra thưởng +1 Zing Sao & +1 Danh tiếng.<br>• **Quản Gia Henri Paris** (`3,0%`, Đa nhiệm, Lương `95`): Tự làm cả 3 việc (*Dọn bàn ➔ Phục vụ ➔ Bưng bếp*); xong mỗi lượt việc hồi +15% thể lực cho 1 NV mệt nhất. |
| 6 | `box_dem_kyoto` | **Hòm Đêm Kyoto** | `9.500 Xu` | Vàng | `17%` / `83%` | `4.750 Xu` | • **Đèn Đá Vườn Trăng Kyoto** (`5,2%`, Decor `+58`): **Ánh Trăng Giữ Chân** giảm -40% tốc tụt hài lòng khách chờ & giảm -30% thời gian chờ khách mới lấp bàn trống.<br>• **Bàn Trầm Hương Omakase** (`4,8%`, Bàn 6 chỗ `+58`): **Thưởng Thức Tinh Tế** ưu tiên gọi >= 2 món khác nhau + thưởng +8% Tip mỗi món khác nhau trong đơn (tối đa +32%).<br>• **Sashimi Cá Ngừ Vây Xanh Omakase** (`4,2%`, `110 Xu`, `230 EXP`, `35 đĩa`): **Tươi Lạnh Vĩnh Cửu** có 15% tỷ lệ không bị trừ đĩa trên quầy khi phục vụ khách.<br>• **Nghệ Nhân Kenji Kyoto** (`2,8%`, Đầu bếp, Lương `100`): **Song Khay Đao Pháp** gom & bưng tối đa 2 bếp/chuyến; dọn bếp về trống cấp dấu ấn **Chuẩn Bị Sẵn** (-30% giờ nấu & -30% vốn mẻ kế tiếp). |
| 7 | `box_hoang_kim` | **Hòm Hoàng Kim** | `12.000 Xu` | Vàng | `15%` / `85%` | `6.000 Xu` | • **Đài Phun Nước Sư Tử Vàng** (`4,5%`, Decor `+68`): Mỗi 3 phút bật 30s Giờ Vàng (x2 khách, +20% tốc NV, +20% Xu, +30% EXP).<br>• **Bàn Yến Tiệc Hoàng Gia 24K** (`4,2%`, Bàn 6 chỗ `+64`): Giảm -15% quỹ lương/bàn (tối đa -45%) + khách thưởng +30% Xu.<br>• **Bào Ngư Vi Cá Dát Vàng Cung Đình** (`3,8%`, `138 Xu`, `290 EXP`, `35 đĩa`): Đỉnh giá & EXP; mọi bàn quanh đó thưởng +10% Tip.<br>• **Vua Bếp Hoàng Kim** (`2,5%`, Đầu bếp, Lương `110`): 50% nhân đôi đĩa + Ấn Dát Vàng (+35% Xu & +35% EXP). |
