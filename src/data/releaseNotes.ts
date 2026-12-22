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
  version: 'v3.0.0',
  date: '22/12/2026',
  changes: [
    'Đại tu 100% đồ họa toàn game sang Pre-rendered 2.5D vẽ tay bằng Blender Cycles (phong cách Cozy Toy Diorama + cọ gouache ấm + viền nâu mảnh #3D281E) cho toàn bộ sàn tường, nhân vật Chibi đầu to siêu dễ thương, 164 nội thất 4 góc xoay, 270 món ăn, 6 phần thưởng Bạch Kim & icon bản đồ.',
    'Ra mắt hệ thống Thời tiết tự động 75% Nắng / 25% Mưa chuyển pha mượt (chuyển mây & mưa lớn ➔ mưa vừa ➔ mưa nhỏ dần ➔ tạnh & hửng nắng) kèm gợn nước văng rìa quán và tiếng mưa tự nhiên bằng Web Audio.',
    'Bổ sung tùy chọn Chất lượng đồ họa Medium (WebP 1x, tối ưu 60 FPS máy tầm trung) & High (WebP Retina 2x Ultra-HD, tia nắng ấm, hạt bụi sáng, khói món ăn nóng, mưa đa lớp & Hào Quang đầy đủ), chuyển đổi tức thì không gián đoạn.',
    'Tự động nâng cấp mượt file Save từ v2.2.6 trở xuống lên v3.0.0, giữ nguyên 100% logic 20 mốc mặt bằng, 20 nhân viên, ghế bành Tầng 2–5, 90 thành tựu & Hào Quang Hàng Rong HD.',
  ],
};
