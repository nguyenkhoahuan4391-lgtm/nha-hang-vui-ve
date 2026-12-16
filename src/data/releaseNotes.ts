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
  version: 'v2.2.4',
  date: '16/12/2026',
  changes: [
    'Sửa triệt để lỗi bàn tồn chồng đĩa bẩn (Dọn ×111): cho phép Tạp vụ & Quản gia dọn sạch 100% chồng đĩa trong 1 lượt ngay cả khi bàn vẫn có khách ngồi ăn, tự động ưu tiên bàn nhiều đĩa nhất và tiếp cận trọn chu vi bàn đa ô ngoài vỉa hè.',
    'Thêm hệ thống Vòng hào quang xoay Luxury kiểu Hàng Rong phân màu chuẩn theo 5 bậc hiếm (Tím / Đỏ / Vàng / Kim Cương Lam Băng / Bạch Kim) cho toàn bộ Nhân viên Độc quyền, Nội thất Độc quyền & Món ăn Độc quyền, cache OffscreenCanvas giữ mượt 60 FPS.',
    'Mở khóa Tier 4 Kim Cương Lam Băng tại mốc 14.000 Xu cùng Tầng 5 nội thất thường Shop (6 mẫu 7.800 – 9.800 Xu, 0 Skill, khóa trần chống lạm phát).',
    'Ra mắt 5 Hòm Quay Kho Báu mới với 5 chiếc rương vẽ tay độc bản & 20 cơ chế mới (Mekong 4.000, Fiesta Mexico 6.500, Chợ Gia Vị Ma-rốc 7.000, Bến Cảng Bắc Âu 8.500 và Cung Điện Kim Cương 14.000 Xu) nâng tổng lên 17 Hòm cùng đủ 5 nút lọc màu Tier.',
  ],
};
