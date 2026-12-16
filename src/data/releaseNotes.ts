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
  version: 'v2.2.3',
  date: '16/12/2026',
  changes: [
    'Trí thông minh chọn Quầy line 2 chiều: món nhiều phần tự ưu tiên Quầy sức chứa cao (78 -> 75 -> 74...), món ít phần ưu tiên Quầy nhỏ/vừa đủ chứa để giữ chỗ cho món lớn.',
    'Ra mắt Hòm #12 Dạ Hội Venice (13.000 Xu — Khung Vàng): Quầy Thủy Tinh Murano 78 đĩa (lật 1/3 Mặt Nạ Vàng/Sao/Tri Thức), Tháp Đèn Chùm Pha Lê (+25% Tinh Luyện & tốc NV), Risotto Truffle & Tôm Scampi (20 đĩa mở Quầy Hoàng Gia 2p) và Nhạc Công Lorenzo (bưng trọn bàn 6 chỗ & giữ hài lòng 10s).',
    'Khóa chuẩn màu Tier cách 5.000 Xu, phân tầng đồ Shop thường 4 cấp tương xứng giá Hòm (+14 nội thất Shop cao cấp mới), thêm bộ lọc màu Tier động và 12 hình Rương kho báu vẽ tay độc bản.',
    'Nhạc nền MP3 Hàng Rong tuổi thơ trọn bài êm ái tự lặp mượt mà (giữ nguyên toàn bộ SFX), tự tạm dừng khi ẩn tab.',
    'Sở thích nền ẩm thực (chờ 30s rồi ăn tạm trả đủ 100% Xu/EXP không Tip, đánh giá 2★, -2 Tim sàn 20) kèm bảng ⭐ Đánh giá gần đây ngay trên chỉ số Tim.',
    'Nâng cấp biểu cảm khuôn mặt, emote pop-up nhẹ, nhận diện nhân viên 3 lớp tinh tế và hoàn thiện kiến trúc tường 2.5D (tuyết & dây đèn nối liền sang Nhà bếp, thiết kế lại bảng NHÀ BẾP nâng cao và khớp góc chữ T/L mượt liền).',
  ],
};
