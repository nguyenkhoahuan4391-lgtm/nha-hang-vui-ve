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
  version: 'v2.2.5',
  date: '17/12/2026',
  changes: [
    'Nâng cấp Vòng hào quang xoay Luxury 2 lớp kèm 6–8 hạt sao bay quanh Nhân viên Độc quyền và tăng +35% tương phản viền xoay cho Nội thất Độc quyền, nhận diện VIP rõ nét ở góc toàn quán mà vẫn mượt 60 FPS (OffscreenCanvas).',
    'Đồng bộ 100% tên phân hạng Tier theo tên màu (Tím / Đỏ / Vàng / Xanh Lam), gỡ icon kim cương thừa và sửa chuẩn chấm màu đồng bộ trên dải nút lọc Hòm Kho Báu.',
    'Sửa triệt để cơ chế mở rộng mặt bằng lấy cột 2 ô Cửa chính làm tâm trục ngang (nở đều +1 trái / +1 phải) và giữ bám khít tường hậu, tự động dịch đồng bộ Sảnh chính, Vỉa hè 4 ô, Nhà bếp và NPC chống lệch trục bố cục.',
    'Ra mắt Hòm #18 Đài Thiên Văn Tinh Tú (15.000 Xu — Khung Xanh Lam) nâng tổng lên 18 Hòm & 270 món ăn với 4 cơ chế tinh tú: Lò Tinh Tú Nguyệt Thực (+48% & đẩy +20% 3 bếp khác), Thiên Cầu 3 pha 630s, Tôm Hùm Xanh Brittany (+5%/nền ẩm thực & +2s buff) và Bếp Trưởng Orion (cứu đơn -45s & Ấn Tinh Tú +20% đĩa).',
  ],
};
