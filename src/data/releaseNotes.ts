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
  version: 'v2.2.2',
  date: '16/12/2026',
  changes: [
    'Bổ sung 10 Thành tựu Khó ngay trong bảng Thành tựu hiện có (70 mốc) kèm 6 Quà Độc Quyền Bạch Kim/Ngọc Bích khóa bán cứng (Quầy Pha Lê 75 đĩa, Bếp Lửa Vĩnh Cửu, Cúp Michelin, Bàn Khải Hoàn 6 chỗ, Tháp Hải Sản & Tổng Quản Arthur).',
    'Ra mắt Hệ thống Tinh Luyện Món Ăn 3 Nhánh khi đạt 5★: chọn vĩnh viễn ⚡ Hỏa Tốc (-20% giờ nấu), 🍲 Sung Túc (+20% đĩa không tăng vốn) hoặc 👑 Mỹ Vị (+15% giá & +20% tỷ lệ Tip), kèm bộ lọc Tinh Luyện trong Sổ Thực Đơn.',
    'Thêm 4 Hòm Kho Báu mới nâng tổng lên 11 Hòm (1.500 -> 12.000 Xu): Đêm Bangkok, Hẻm Nướng Seoul (bếp Hanok xếp hàng 1 ô, biển Neon Spotlight ×2.5, sườn Galbi chia sẻ bàn, Bếp Trưởng Min-Jae bưng thẳng bàn kể cả khi 100% quầy đầy), Hoàng Hôn Santorini & Đế Chế Phượng Hoàng.',
  ],
};
