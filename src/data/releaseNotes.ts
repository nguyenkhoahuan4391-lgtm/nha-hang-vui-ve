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
  version: 'v3.1.3',
  date: '22/12/2026',
  changes: [
    'Sửa dứt điểm tư thế ngồi Chibi ở đủ cả 4 hướng ghế: xóa sạch 100% khung tựa lưng 2D giả, tách 2 lớp Blender 3D khớp từng pixel (chair_base & chair_back_front) cho cả 16 mẫu ghế ở hướng quay lưng về camera và nâng cao SeatSocket hướng quay về camera để khuôn mặt Chibi hiển thị trọn vẹn phía trên mặt bàn.',
    'Nâng cấp toàn diện hiệu ứng Hào Quang Ngôi Sao Bay Đứng Cao Toàn Thân (85%–105% chiều cao nhân vật & Quà Bạch Kim): ngôi sao phát sáng 64×64 lớn sắc nét (0 shadowBlur), vệt đuôi sao chổi lướt mượt, dải ánh sáng dọc phía sau, tự tách khỏi vùng mắt & áp dụng đồng bộ cho toàn bộ 6 Phần thưởng Bạch Kim Danh vọng.',
    'Ra mắt mức đồ họa đột phá Ultra (WebGL2 GPU Post-Processing) mở rộng Cài đặt thành 3 mức Medium / High / Ultra: chạy GPU Multi-Pass Bloom chọn lọc, Contrast-Adaptive Sharpening (CAS), tia nắng Volumetric Sunbeams (75% Nắng), phản xạ ướt bóng mặt sân khi Mưa (25%) & tăng mật độ Thế Giới Sống Động mà vẫn giữ nguyên độ nét 100% cho chữ HUD.',
    'Tích hợp cơ chế tự động nhận diện GPU (tự bật Ultra trên card rời GTX/RTX/Mobile Flagship) và tự hạ an toàn xuống High nếu mất ngữ cảnh WebGL2 (không bao giờ trắng màn hình hay crash).',
  ],
};
