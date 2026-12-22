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
  version: 'v3.1.1',
  date: '22/12/2026',
  changes: [
    'Tách 2 lớp kính Quầy line chuẩn 3D (counter_back + counter_glass_front trong suốt có vệt lóa sáng chéo): đĩa thức ăn nằm gọn bên trong lồng kính, nhìn xuyên kính thấy rõ món ăn không còn bị cắt đè viền; badge số lượng đặt gọn mép chân quầy.',
    'Khử hạt mịn bảo toàn cạnh (gỡ bỏ Unsharp Mask) & nâng toàn bộ bảng màu Bright Cozy Daylight sáng trong rực rỡ (nền kem sạch, gỗ mật ong ấm, cây xanh tươi, kéo sáng vùng bóng tối) cùng trời Nắng trong vắt 100%.',
    'Bổ sung Mipmap 1x/0.5x tự động cho cả Canvas lớp tĩnh lẫn 21 WebP Atlas: zoom xa toàn cảnh 16×16 đến 46×46 vẫn mượt mịn không gợn hạt moiré mà giữ vững 60 FPS.',
    'Chế độ Kiến trúc sư chuyển sang Thế giới Ảo (Virtual Blueprint Studio) tách biệt hoàn toàn khỏi quán đang chạy: ẩn 100% khách, nhân viên, đồ nội thất, thời tiết để tập trung vẽ mặt bằng 28×28, nền +1 và cầu thang; bổ sung Hoàn tác (Ctrl+Z), Làm lại (Ctrl+Y), Xóa trắng vẽ lại, công tắc tùy chọn Bóng mờ nội thất cũ (mặc định tắt) và tự động cất an toàn đồ ngoài sàn về Kho khi Lưu & Áp dụng.',
  ],
};
