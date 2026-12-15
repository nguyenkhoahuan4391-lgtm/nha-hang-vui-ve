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
  version: 'v2.1.3',
  date: '15/12/2026',
  changes: [
    'Cửa chính rộng 2 ô cân xứng tuyệt đối hai bên tường mặt tiền ở mọi kích thước quán.',
    'Sửa triệt để lỗi bàn ghế ngoài trời: thực khách ra ngồi ăn, nhân viên phục vụ & dọn đĩa bình thường.',
    'Phân vùng rõ 4 ô vỉa hè: Ô 1–2 sát quán đặt Bàn & Ghế; Ô 3–4 bên ngoài đặt Đồ trang trí.',
    'Nâng cấp lên 20 mốc mở rộng mặt bằng (8×8 ➔ 46×46, tăng +2×2 cách mỗi 5 Level).',
    'Vẽ lại sắc nét Người Tuyết & Cây Thông Noel khi zoom cận cảnh trên mọi màn hình.',
  ],
};
