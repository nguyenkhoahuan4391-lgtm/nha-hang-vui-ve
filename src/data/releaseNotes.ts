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
  version: 'v3.1.0',
  date: '22/12/2026',
  changes: [
    'Đại tu chất lượng Blender Cycles chuẩn AgX Medium High Contrast + Compositor khử nhiễu 3 kênh (Image + Albedo + Normal) & siêu lấy mẫu 512–768px (Lanczos + Unsharp Mask): vân gỗ, gân đá hoa cương, nẹp kim loại, kính tủ trong suốt và viền mực #2E1C14 trong sắc nét, hết sạch mờ sương.',
    'Khắc phục triệt để 3 lỗi hiển thị v3.0.0: gỡ hoàn toàn màn sương trắng lúc trời nắng, căn đĩa thức ăn khớp tuyệt đối vào tâm FoodSocket 3D có bóng tiếp xúc (bỏ lớp kính 2D cũ & badge không đè món), và gộp Gian hàng Quay Hòm thành 1 lớp sprite 3D duy nhất.',
    'Tối ưu hiệu năng Canvas 2D mượt 60 FPS vượt trội hơn cả v2.2.6 nhờ gom toàn bộ lớp sàn/tường/phố tĩnh vào 1 OffscreenCanvas duy nhất (1 lệnh drawImage/frame), giải mã ImageBitmap sẵn lên GPU và cắt tỉa chặt ngoài màn hình.',
    'Ra mắt Chế độ Kiến trúc sư (Architect Mode): khuôn viên tự do 28×28, xóa ô sàn miễn phí 100%, cọ & thùng đổ vùng phối nhiều loại sàn, vách ngăn/vách kính/cửa vòm có Smart Cutaway, nâng nền giật cấp +1 có cầu thang 3 bậc 4 hướng (Chibi leo mượt), trình kiểm định lối đi và lưu tối đa 5 Bản vẽ.',
  ],
};
