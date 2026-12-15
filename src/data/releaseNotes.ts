// ============================================================================
// BẢNG TIN BẢN CẬP NHẬT MỚI NHẤT HIỂN THỊ TẠI MÀN HÌNH CHÀO
// QUY TẮC CỐ ĐỊNH: MỌI BẢN CẬP NHẬT VỀ SAU PHẢI ĐỔI ĐỦ version, date, changes
// ============================================================================

export interface ReleaseNoteEntry {
  readonly version: string;
  readonly date: string; // Định dạng DD/MM/YYYY
  readonly changes: readonly string[];
}

export const LATEST_RELEASE: ReleaseNoteEntry = {
  version: 'v2.1.5',
  date: '15/12/2026',
  changes: [
    'Nâng tầm họa tiết luxury tinh tế (đường viền ánh kim, ngọc trai, đá cẩm thạch, thêu nổi) cho toàn bộ 20 vật phẩm độc quyền Hòm báu.',
    'Bấm vào mọi vật phẩm trên sàn (Bếp, Quầy, Bàn, Ghế, Đồ trang trí, WC) và xem trong Kho đồ đều hiện đầy đủ thông số, vùng đặt và Skill/Nội tại.',
    'Tăng +35% số đĩa nấu ra & vốn nấu cho toàn bộ 226 công thức; bổ sung cơ chế chia mẻ bưng đĩa dư (Chờ bưng ×N, bếp tự tắt lửa không mất đĩa).',
    'Gỡ bỏ hoàn toàn tính năng Tiệc VIP, chuyển Tôm Hùm Alaska thành món Đỏ độc quyền thông thường (+25% EXP) và làm mới 10 mốc Thành tựu.',
    'Bỏ hoàn toàn lớp phủ màn hình/sàn vàng chói của Giờ Vàng, giữ trọn bộ buff và tinh giản hiệu ứng gọn nhẹ quanh Đài Sư Tử & HUD.',
  ],
};
