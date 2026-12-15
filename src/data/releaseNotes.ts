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
  version: 'v2.1.4',
  date: '15/12/2026',
  changes: [
    'Sửa lỗi bàn ghế & đồ trang trí ngoài vỉa hè bị nhảy vào trong quán khi mở rộng mặt bằng.',
    'Tự động tịnh tiến trọn bộ đồ Ô 1–2 (bàn ghế ngoài trời) và Ô 3–4 (đồ trang trí) ra ngoài theo tường mới.',
    'Tự động thu hồi an toàn về Kho đồ mọi vật phẩm vỉa hè bị trùng vào hành lang cửa đôi 2 ô hoặc cột đèn mới.',
    'Đồng bộ vị trí khách đang ngồi ăn ngoài trời và đường đi của nhân viên ngay lập tức sau khi mở rộng quán.',
  ],
};
