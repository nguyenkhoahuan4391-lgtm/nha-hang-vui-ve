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
  version: 'v3.1.2',
  date: '22/12/2026',
  changes: [
    'Nâng cấp kính pha lê Quầy line trong vắt (alpha tâm kính <= 0.055) giữ 100% độ đậm đà hấp dẫn của đĩa thức ăn (phóng 1.11×) kèm viền sáng vát và vệt lóa chéo tinh tế; tách toàn bộ nhãn số lượng (×56, ×41...) sang lớp World UI Overlay vẽ sau cùng ở góc kính -> tuyệt đối không bị quầy cạnh bên che cắt.',
    'Khôi phục độ sắc nét chuẩn Full HD 1080p+ & xóa triệt để lỗi mờ khi zoom cận: gỡ bỏ bộ lọc làm mờ bilateral mạnh trên Atlas High (nâng mật độ ô lên 256px–384px, WebP Q=94), khóa Mipmap 0.5× chỉ bật khi thu nhỏ < 0.7× và nâng cấp staticLayerCache vẽ trực tiếp từ Atlas gốc khi zoom > 1.25× (debounce 120ms).',
    'Ra mắt hệ thống Thế Giới Sống Động (Living World VFX — Object Pooling 60 FPS): tia nước parabol, bọt trắng, gợn sóng đồng tâm & sương lấp lánh cho mọi đài phun nước/hồ Koi; cây xanh & chậu hoa đung đưa nhẹ neo gốc; lá/hoa bay gió & bướm lượn trời nắng.',
    'Bổ sung không khí ấm cúng từng góc quán: làn khói uốn lượn mềm trên bếp & món nóng, tia lửa lách tách, trái tim/nốt nhạc khi khách ăn ngon, ánh sáng thở ấm quanh đèn đường/bảng hiệu (kèm vệt ánh kim quét ngang bảng hiệu & Quà Bạch Kim), đèn lồng Quầy Quay Hòm đung đưa và nhịp thở nhẹ cho Chibi đứng chờ.',
  ],
};
