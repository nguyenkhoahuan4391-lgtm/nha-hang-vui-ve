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
  version: 'v2.2.0',
  date: '16/12/2026',
  changes: [
    'Mở rộng phòng Nhà bếp riêng gắn liền bên hông phải quán (sâu 5 ô, tự giãn 8–46 ô, cửa thông 2 ô) & tự động dời bếp Save cũ bảo toàn 100% món đang nấu/chín.',
    'Bổ sung công tắc Tự động nấu thông minh 4 bộ lọc (Ngẫu nhiên, Ưu tiên lãi cao, Nấu nhanh ≤ 5p, Nấu lâu > 5p) chống trùng món và an toàn đáy nợ -500 Xu.',
    'Thêm nút Bán vật phẩm trong Kho đồ (chọn số lượng, hoàn 50% giá mua hoặc 50% giá Hòm mở ra món độc quyền, kèm xác nhận chống bấm nhầm).',
    'Bổ sung 30 món ăn mới vẽ tay độc lập (nâng thực đơn cơ bản 200 ➔ 230 món, nối dài tới Lv.95) & tăng thêm +10% số lượng thành phẩm lẫn tiền vốn nấu.',
    'Ra mắt 2 Hòm Kho Báu mới theo chuẩn chống trượt sức mạnh: Hòm Dạ Tiệc Paris (9.000 Xu) & Hòm Đêm Kyoto (9.500 Xu) cùng 8 vật phẩm/nhân viên độc quyền mới.',
  ],
};
