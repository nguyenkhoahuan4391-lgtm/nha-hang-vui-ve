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
  version: 'v2.2.6',
  date: '21/12/2026',
  changes: [
    'Sửa triệt để lỗi định hướng 4 góc xoay, tọa độ neo đệm và thứ tự đè tựa lưng (z-index) cho ghế bành Tầng 2–5: khách ngồi hướng chuẩn vào bàn và không bị quay lưng hay lệch đệm.',
    'Nâng trần nhân sự từ 10 lên tối đa 20 nhân viên (mở khóa dần theo 20 mốc mặt bằng 8×8 ➔ 46×46), bổ sung 20 ứng viên Shop và tối ưu lịch A* giữ vững 60 FPS khi đủ 20 nhân viên hoạt động.',
    'Nâng cấp Quản lý Nhân viên: thêm thanh lọc 4 vai trò kèm bộ đếm (Tất cả / Đầu bếp / Phục vụ / Dọn dẹp), tính năng Sa thải giải phóng sạch đơn/bàn không kẹt, và Menu Hoán đổi có mục tiêu so sánh trực quan 2 nhân viên.',
    'Ra mắt tab "Thử thách Danh vọng" với 20 Thành tựu cấp cao, 6 Phần thưởng Bạch Kim vẽ Canvas 2D khóa bán cứng (unsellable) và 6 Preset Hào Quang bay 2.5D "Hàng Rong HD" tách lớp trước–sau sắc nét kèm tùy chọn Cao / Tinh gọn / Tắt.',
  ],
};
