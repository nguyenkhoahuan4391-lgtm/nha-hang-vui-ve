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
  version: 'v3.1.4',
  date: '22/12/2026',
  changes: [
    'Đồng bộ 100% độ sắc nét Full HD & tông sáng trong trên cả 3 mức Medium / High / Ultra: cả 3 mức cùng dùng chung bộ Atlas độ nét cao (DPR tới 3.0, 0 hạ 1x mờ), chỉ khác nhau ở mật độ tiểu tiết Living World, số hạt phụ và hậu kỳ GPU WebGL2 (Ultra).',
    'Ra mắt hệ thống Hào Quang Phân Cấp có quy củ cho toàn bộ Nhân viên & Vật phẩm (đồng bộ 4 bậc Hòm quay Tím → Đỏ → Vàng → Xanh Lam + 100% Thành tựu cao cấp gồm Tổng Quản Arthur, 4 Quà Khó & 6 Quà Bạch Kim + Chủ quán ★ Khoa Huan): tách riêng dáng quỹ đạo cánh năng lượng cho Nhân viên và vòng bệ đỡ + tia tinh thể đứng + vương miện sao cho Vật phẩm; bậc Thường giữ sạch bóng chân không gây rối mắt.',
    'Bổ sung Hướng dẫn Chế độ Kiến trúc sư (7 bước trực quan kèm 100% ảnh chụp thật trong game, nút "? Hướng dẫn" trên thanh công cụ, tự mở 1 lần đầu kèm tùy chọn "Không tự mở lại lần sau" & bấm vào ảnh để phóng to xem chi tiết).',
    'Cập nhật kịch bản tự động chụp 7 ảnh minh họa WebP thật (scripts/capture-architect-tutorial.ts) đóng gói chuẩn đường dẫn tương đối cho GitHub Pages (0 lỗi 404).',
  ],
};
