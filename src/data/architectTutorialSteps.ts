// ============================================================================
// DỮ LIỆU HƯỚNG DẪN CHẾ ĐỘ KIẾN TRÚC SƯ V3.1.4 (7 BƯỚC + ẢNH CHỤP THẬT 100%)
// Khớp chính xác 100% tên nút tiếng Việt & phím tắt trên ArchitectToolbar
// ============================================================================

export const ARCHITECT_TUTORIAL_SEEN_KEY = 'nha_hang_vui_ve_architect_tutorial_seen_v1';

export interface ArchitectTutorialStep {
  id: string;
  stepNumber: number;
  shortTitle: string;
  title: string;
  imagePath: string;
  imageAlt: string;
  summary: string;
  highlights: readonly string[];
  proTip: string;
}

export const ARCHITECT_TUTORIAL_STEPS: readonly ArchitectTutorialStep[] = [
  {
    id: 'overview',
    stepNumber: 1,
    shortTitle: 'Tổng quan Studio ảo',
    title: '1. Thế giới ảo Kiến trúc sư — Thiết kế an toàn tuyệt đối',
    imagePath: './assets/tutorials/architect/step_01_overview.webp',
    imageAlt: 'Toàn cảnh Thế giới ảo Kiến trúc sư với lưới 28x28 và thanh công cụ',
    summary:
      'Khi vào Kiến trúc sư, nhà hàng thật sẽ tạm dừng an toàn ở chế độ riêng biệt: không mất doanh thu, không cháy món, toàn bộ khách/nhân viên được tạm ẩn để bạn tập trung thiết kế trên khuôn viên 28×28.',
    highlights: [
      'Thanh trên cùng chứa bộ điều khiển nhanh: Ô sàn, Hoàn tác, Làm lại, Xóa trắng, Bóng mờ đồ cũ, Bản vẽ, Kiểm tra, Lưu & Áp dụng, Hủy & Quay lại.',
      'Thanh dưới cùng chứa đầy đủ 16 công cụ vẽ sàn, nâng nền, đặt cầu thang, phối gạch và dựng tường/cửa.',
      'Bật công tắc "Bóng mờ đồ cũ" để thấy dấu vị trí bàn ghế/bếp hiện tại giúp căn tường cực chuẩn.',
    ],
    proTip: 'Muốn thoát nhanh mà giữ nguyên quán cũ bất kỳ lúc nào: bấm "Hủy & Quay lại" hoặc nhấn phím Esc.',
  },
  {
    id: 'floor_budget',
    stepNumber: 2,
    shortTitle: 'Quỹ ô & 3 Phân khu',
    title: '2. Quỹ ô sàn (Tile Budget), Xóa miễn phí & Phân khu Nhà / Sân / Bếp',
    imagePath: './assets/tutorials/architect/step_02_floor_budget.webp',
    imageAlt: 'Minh họa quỹ ô sàn và 3 phân khu Trong nhà, Sân vườn, Nhà bếp',
    summary:
      'Mỗi mốc mở rộng mặt bằng cấp cho bạn một tổng Quỹ ô sàn ("Ô sàn: Đang dùng / Tối đa"). Bạn có thể tự do tạo dáng chữ L, chữ U, tách khu VIP hay mở rộng sân vườn tùy thích.',
    highlights: [
      '"Trong nhà": Sảnh chính đặt bàn ăn, quầy line, đồ trang trí (có tường/mái che nắng mưa).',
      '"Sân vườn": Khu patio ngoài trời tự sinh hàng rào trang trí — khi trời mưa (25%), khách ưu tiên ngồi bàn trong nhà.',
      '"Nhà bếp": Khu vực riêng dành cho toàn bộ Bếp nấu để đầu bếp thao tác gọn gàng.',
      '"Xóa ô (0đ)": Xóa hoàn toàn miễn phí và lập tức hoàn lại 100% số ô vào Quỹ ô sàn!',
    ],
    proTip: 'Quỹ ô sàn tăng theo từng mốc Mở rộng mặt bằng — cứ thoải mái xóa và vẽ lại, không bao giờ tốn Xu.',
  },
  {
    id: 'elevation_stairs',
    stepNumber: 3,
    shortTitle: 'Nền +1 & Cầu thang',
    title: '3. Nâng nền giật cấp +1 bậc & Cầu thang tam cấp 4 hướng',
    imagePath: './assets/tutorials/architect/step_03_elevation_stairs.webp',
    imageAlt: 'Khu vực VIP nâng nền +1 bậc kèm cầu thang 3 bậc nối xuống nền 0',
    summary:
      'Tạo chiều sâu sang trọng cho khu VIP hoặc sân khấu bằng tính năng nâng nền giật cấp +1 bậc, kết nối xuống nền 0 bằng cầu thang tam cấp 3 bậc.',
    highlights: [
      'Chọn "Nâng nền +1" để nâng ô sàn cao thêm 1 bậc (tùy chọn "Bậc đế: Đá chẻ" hoặc "Gỗ trầm" ngay thanh trên). Dùng "Hạ nền 0" để hạ về mặt bằng chuẩn.',
      'Chọn "Cầu thang" rồi bấm vào ô nền 0 sát mép khu nền +1 để đặt thang nối.',
      'Đổi hướng thang 4 chiều bằng nút xoay trên thanh trên hoặc nhấn phím R; đổi kiểu "Thang: Gỗ / Đá" tùy phong cách quán.',
    ],
    proTip: 'Quy tắc bắt buộc: Mọi cụm ô nền +1 PHẢI có ít nhất 1 cầu thang nối xuống nền 0 thì khách và nhân viên mới đi lên được!',
  },
  {
    id: 'paint_materials',
    stepNumber: 4,
    shortTitle: 'Cọ gạch & Đổ vùng',
    title: '4. Phối nhiều loại vật liệu sàn với Cọ gạch & Đổ vùng',
    imagePath: './assets/tutorials/architect/step_04_paint_materials.webp',
    imageAlt: 'Mặt bằng phối nhiều loại sàn khác nhau bằng Cọ gạch và Đổ vùng',
    summary:
      'Dễ dàng phối nhiều mẫu sàn bạn đã mua trong Cửa hàng trên cùng một nhà hàng (ví dụ: sàn gỗ khu VIP, đá cẩm thạch sảnh chính, gạch sạch khu bếp, gạch sân vườn).',
    highlights: [
      'Khi chọn "Trong nhà", "Cọ gạch" hoặc "Đổ vùng", dải "Gạch lát:" sẽ hiện ra ngay phía trên thanh công cụ đáy.',
      '"Cọ gạch": Tô đổi vật liệu từng ô một để vẽ đường viền, thảm lối đi hoặc ô bàn cờ nghệ thuật.',
      '"Đổ vùng": Tô nhanh toàn bộ mảng ô liền kề cùng loại sàn chỉ bằng 1 cú bấm.',
    ],
    proTip: 'Mua thêm mẫu sàn mới trong Cửa hàng để mở khóa thêm màu gạch trong thanh "Gạch lát:" của Kiến trúc sư.',
  },
  {
    id: 'walls_doors',
    stepNumber: 5,
    shortTitle: 'Tường, Vách & Cửa',
    title: '5. Tường ngăn, Vách kính, Cửa vòm, Cửa sổ, Cửa chính & Smart Cutaway',
    imagePath: './assets/tutorials/architect/step_05_walls_doors.webp',
    imageAlt: 'Thiết kế phòng ngăn bằng tường, vách kính, cửa vòm, cửa sổ và cửa chính',
    summary:
      'Chia không gian nhà hàng thành các phòng riêng ấm cúng với 6 loại vách/cửa chuyên dụng và cơ chế tự hạ tường thông minh khi chơi thật.',
    highlights: [
      '6 kiểu cạnh: "Tường" (kín), "Vách lửng" (ngăn nhẹ), "Vách kính" (sang trọng), "Cửa vòm" (thông phòng đi xuyên), "Cửa sổ" (đón nắng) và "Cửa chính" (lối khách vào từ đường cái).',
      'Bấm nút "Cạnh: Bắc (↗) / Tây (↖)" hoặc nhấn phím R để đổi nhanh cạnh đặt tường trên ô đang chọn; dùng "Xóa vách" để gỡ cạnh nhầm.',
      'Smart Cutaway: Khi quay về chơi thật, các tường mặt trước sẽ tự động hạ thấp mượt mà để không bao giờ che khuất khách ngồi ăn.',
    ],
    proTip: 'Luôn nhớ đặt ít nhất 1 "Cửa chính" ở cạnh hướng ra Mặt tiền đường cái để khách có lối bước vào quán.',
  },
  {
    id: 'undo_blueprints',
    stepNumber: 6,
    shortTitle: 'Undo & 5 Bản vẽ',
    title: '6. Hoàn tác, Làm lại, Xóa trắng & Kho 5 Bản vẽ (Blueprints)',
    imagePath: './assets/tutorials/architect/step_06_undo_blueprints.webp',
    imageAlt: 'Ngăn quản lý Kho 5 Bản vẽ Blueprint cùng nút Hoàn tác, Làm lại và Xóa trắng',
    summary:
      'Thỏa sức thử nghiệm nhiều phong cách kiến trúc khác nhau mà không lo mất bố cục yêu thích nhờ lịch sử 40 bước và 5 ô lưu Bản vẽ riêng biệt.',
    highlights: [
      '"Hoàn tác" (phím Ctrl+Z) & "Làm lại" (phím Ctrl+Y): Hỗ trợ lùi/tiến tới 40 thao tác liên tiếp.',
      '"Xóa trắng": Bấm 2 lần để xóa sạch toàn bộ ô vẽ lại từ đầu (vẫn có thể bấm "Hoàn tác" ngay nếu đổi ý!).',
      '"Bản vẽ (X/5)": Mở Kho Bản Vẽ để Lưu thiết kế hiện tại, Đổi tên, Xóa hoặc Nạp nhanh lại tối đa 5 mẫu thiết kế khác nhau.',
    ],
    proTip: 'Hãy lưu mẫu quán hiện tại vào Slot #1 trước khi "Xóa trắng" để luôn có thể quay lại trong 1 cú bấm.',
  },
  {
    id: 'validate_save',
    stepNumber: 7,
    shortTitle: 'Kiểm tra & Lưu',
    title: '7. Kiểm tra hợp lệ (Validator), Lưu áp dụng & Bảo vệ đồ vào Kho',
    imagePath: './assets/tutorials/architect/step_07_validate_save.webp',
    imageAlt: 'Cảnh báo đỏ của Blueprint Validator khi khu nền +1 chưa có cầu thang và nút Lưu Áp dụng',
    summary:
      'Trước khi áp dụng vào nhà hàng thật, hệ thống tự động chạy bộ kiểm tra đường đi A* để bảo đảm khách và nhân viên không bao giờ bị kẹt.',
    highlights: [
      '"Kiểm tra": Quét toàn bộ bản vẽ, tô đỏ ngay các ô bị cô lập/bít lối hoặc vượt Quỹ ô sàn kèm thông báo lỗi tiếng Việt rõ ràng.',
      '"Lưu & Áp dụng": Chính thức áp dụng kiến trúc mới vào nhà hàng khi bản vẽ hợp lệ 100%.',
      'Bảo vệ nội thất an toàn: Mọi món đồ nằm đúng trên sàn mới sẽ tự động nâng/hạ theo cao độ 0/+1; bất kỳ món nào nằm ngoài sàn mới hoặc chạm cầu thang đều được cất gọn về "Kho đồ" — TUYỆT ĐỐI không bị xóa mất!',
    ],
    proTip: 'Nếu thấy ô báo đỏ sau khi bấm "Kiểm tra", chỉ cần đặt thêm "Cầu thang" hoặc "Cửa vòm" nối thông là lưu được ngay.',
  },
];

export function hasSeenArchitectTutorial(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(ARCHITECT_TUTORIAL_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function setArchitectTutorialSeen(seen: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (seen) window.localStorage.setItem(ARCHITECT_TUTORIAL_SEEN_KEY, '1');
    else window.localStorage.removeItem(ARCHITECT_TUTORIAL_SEEN_KEY);
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}
