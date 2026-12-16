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
  version: 'v2.2.1',
  date: '16/12/2026',
  changes: [
    'Sửa triệt để lỗi Đầu bếp không lấy được món ở các bếp xếp phía trong phòng Nhà bếp: hỗ trợ với tới cụm bếp sâu 4–5 ô, ưu tiên bưng FIFO theo thời gian chín và tự chừa lối đi thoáng khi di chuyển bếp từ Save cũ.',
    'Tối ưu toàn diện hiệu năng 60 FPS mà vẫn giữ nguyên 100% độ sắc nét đồ họa 2.5D: bake nền tĩnh bằng OffscreenCanvas, cache sprite bóng đổ & nhãn sàn (0 gradient/frame), nâng cấp A* Binary Min-Heap không cấp phát rác, và cắt giảm triệt để React re-render thừa.',
  ],
};
