// ============================================================================
// BẢNG TIN CẬP NHẬT MỚI NHẤT TẠI MÀN HÌNH CHÀO
// Quy tắc bắt buộc: Mọi bản cập nhật về sau PHẢI cập nhật đủ version, date và changes.
// ============================================================================

export interface ReleaseNoteInfo {
  version: string;
  date: string;
  changes: readonly string[];
}

export const LATEST_RELEASE: ReleaseNoteInfo = {
  version: 'v3.1.5',
  date: '22/12/2026',
  changes: [
    'Cắt sạch 100% hào quang trên mọi vật phẩm/nội thất (kể cả đồ Hòm quay, Thành tựu & 6 Quà Bạch Kim) trên cả 3 mức Medium / High / Ultra — chỉ giữ duy nhất Hào Quang Phân Cấp cho Chủ quán ★ Khoa Huan và Nhân viên.',
    'Đại tu hiệu năng mức Medium (55–60 FPS ổn định với đủ 20 nhân viên & khách đông, giữ nguyên độ sắc nét Full HD & tông sáng trong): tắt đung đưa cây cối/lá bay/bướm, nới ngưỡng cache lớp tĩnh & tối ưu zero-allocation trong vòng lặp mô phỏng.',
    'Nâng cấp Studio Kiến trúc & Nội thất sáng tạo 2 Tab ("Kiến trúc" & "Nội thất & Decor"): phá khung vuông Minecraft với vát góc 45°, nẹp chuyển tiếp vật liệu sàn tự động, 4 kiểu lan can bục +1, 4 kiểu cầu thang (Gỗ / Đá / Thảm đỏ VIP / Rộng 2 ô) và sân vườn tự nhiên (đá bước dạo, giàn hoa leo, mái hiên sọc, hồ nước bo mềm).',
    'Cá nhân hóa nhà hàng độc nhất không đụng hàng: 13 loại tường/vách theo từng đoạn (gạch thô, lam gỗ Nhật, kính khung đen, bình phong Shoji, cửa vòm...), 7 Bảng phối tông màu, 4 Mẫu gợi ý bố cục, Lớp Thảm nền nằm dưới bàn ghế, Lớp Treo tường không chiếm sàn & Dịch vị trí nhẹ (Sub-tile Nudge) kèm tự động migrate Save v3.1.4 → v3.1.5.',
  ],
};
