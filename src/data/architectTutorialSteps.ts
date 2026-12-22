// ============================================================================
// DỮ LIỆU HƯỚNG DẪN STUDIO KIẾN TRÚC & NỘI THẤT SÁNG TẠO V3.1.5 (9 BƯỚC + ẢNH THẬT)
// ============================================================================

export const ARCHITECT_TUTORIAL_SEEN_KEY = 'nha_hang_vui_ve_architect_tutorial_seen_v2';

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
    shortTitle: 'Studio 2 Tab',
    title: '1. Studio Kiến trúc & Nội thất 2 Tab — Thiết kế không gián đoạn',
    imagePath: './assets/tutorials/architect/step_01_overview.webp',
    imageAlt: 'Toàn cảnh Studio Kiến trúc và Nội thất với 2 tab chuyển nhanh và thanh công cụ',
    summary:
      'Studio tạm dừng an toàn nhà hàng thật và ẩn khách/nhân viên/nhãn bếp để bạn tự do sáng tạo mặt bằng 28×28 rồi chuyển thẳng sang bố trí nội thất ngay trong cùng không gian tĩnh.',
    highlights: [
      'Chuyển nhanh giữa 2 Tab trên thanh đầu: "Kiến trúc" (sàn, vát góc, bục +1, tường, sân vườn) và "Nội thất & Decor" (bàn ghế, thảm nền, treo tường).',
      'Nút "Bảng màu" đổi tông toàn quán theo 7 bộ màu hài hòa và nút "Gợi ý mẫu" nạp nhanh 4 phong cách mở đầu.',
      'Bật "Bóng đồ cũ" khi ở Tab Kiến trúc để căn tường sát bàn ghế hiện có cực chuẩn.',
    ],
    proTip: 'Muốn thoát giữ nguyên quán cũ bất cứ lúc nào: bấm "Hủy" hoặc nhấn phím Esc.',
  },
  {
    id: 'chamfer_floor',
    stepNumber: 2,
    shortTitle: 'Vát góc 45° & Sàn',
    title: '2. Phá khung vuông: Vát góc 45°, Nẹp chuyển sàn & Quỹ ô miễn phí',
    imagePath: './assets/tutorials/architect/step_02_floor_budget.webp',
    imageAlt: 'Mặt bằng với góc vát chéo 45 độ, nẹp chuyển vật liệu sàn và phân khu Trong nhà Sân vườn Nhà bếp',
    summary:
      'Tạm biệt cảm giác khối hộp Minecraft! Công cụ Vát góc 45° biến mọi góc sàn hoặc bục +1 thành đường chéo bát giác mềm mại kèm nẹp chuyển vật liệu tự động.',
    highlights: [
      '"Vát góc 45°": Bấm vào bất kỳ ô góc ngoài nào để vát chéo tự động (bấm tiếp để xoay 4 góc vát hoặc trở về vuông).',
      'Nẹp chuyển sàn tự động (Smart Floor Trim): Khi phối 2 loại gạch khác nhau bằng "Cọ gạch" hoặc "Đổ vùng", chỉ nẹp đồng/gỗ tự xuất hiện mượt mà tại ranh giới.',
      '"Xóa ô (0đ)": Xóa hoàn toàn miễn phí và hoàn 100% số ô về Quỹ ô sàn ngay lập tức.',
    ],
    proTip: 'Kết hợp vát góc ở 4 góc sảnh hoặc 2 góc trước của bục sân khấu VIP +1 để mặt bằng mềm mại ngay lập tức.',
  },
  {
    id: 'elevation_railings',
    stepNumber: 3,
    shortTitle: 'Bục +1, Lan can & Thang',
    title: '3. Bục +1 giật cấp, 4 kiểu Lan can & 4 kiểu Cầu thang VIP',
    imagePath: './assets/tutorials/architect/step_03_elevation_stairs.webp',
    imageAlt: 'Bục nâng nền +1 gắn lan can kính sắt bồn hoa và cầu thang thảm đỏ VIP',
    summary:
      'Tạo sân khấu VIP hoặc khu bàn trên cao với nhóm "Bục +1 & Lan can": gắn lan can trang trí dọc mép bục và chọn cầu thang phù hợp phong cách quán.',
    highlights: [
      '4 kiểu Lan can bục +1: "Lan can kính", "Sắt mỹ thuật", "Lan can gỗ" và "Bồn hoa xanh" tràn đầy sức sống.',
      '4 kiểu Cầu thang (bấm nút "Thang:" trên thanh đầu để đổi, phím R xoay 4 hướng): Gỗ tự nhiên, Đá cẩm thạch, Thảm đỏ VIP và Rộng 2 ô.',
      'Đế bục +1 cũng hỗ trợ Vát góc 45° khớp khít mặt sàn phía trên.',
    ],
    proTip: 'Mọi cụm ô nền +1 phải có ít nhất 1 Cầu thang nối xuống nền 0 để khách và nhân viên đi lên được.',
  },
  {
    id: 'walls_segments',
    stepNumber: 4,
    shortTitle: 'Tường theo đoạn & Vòm',
    title: '4. Phối tường từng đoạn: Gạch thô, Lam gỗ, Kính đen, Bình phong & Cửa vòm',
    imagePath: './assets/tutorials/architect/step_04_paint_materials.webp',
    imageAlt: 'Phối từng đoạn tường gạch thô, lam gỗ dọc Nhật, vách kính khung đen, bình phong và cửa vòm cong',
    summary:
      'Thay vì 1 kiểu tường đơn điệu, nhóm "Tường & Vách" cho phép phối tự do từng đoạn tường để tạo bản sắc riêng cho từng góc nhà hàng.',
    highlights: [
      'Đa dạng chất liệu: Tường sơn, Gạch thô Industrial, Lam gỗ dọc Nhật, Vách kính khung đen, Bình phong Shoji bán trong suốt, Cửa vòm cong, Vách lửng & Cửa sổ.',
      'Nhấn phím R hoặc nút "Cạnh: Bắc (↗) / Tây (↖)" để đổi hướng cạnh đặt tường/lan can cực nhanh.',
      'Luôn giữ ít nhất 1 "Cửa chính" hướng ra Mặt tiền đường cái để đón khách vào quán.',
    ],
    proTip: 'Dùng "Cửa vòm" thông giữa các phòng ăn hoặc Sảnh ↔ Nhà bếp giúp vừa phân khu đẹp vừa cho nhân viên đi xuyên mượt.',
  },
  {
    id: 'garden_nature',
    stepNumber: 5,
    shortTitle: 'Sân vườn tự nhiên',
    title: '5. Sân vườn sống động: Đá bước dạo, Giàn hoa leo, Mái hiên & Hồ nước',
    imagePath: './assets/tutorials/architect/step_05_walls_doors.webp',
    imageAlt: 'Khu sân vườn với đá bước dạo, hồ nước bo mềm, giàn hoa leo pergola và mái hiên sọc',
    summary:
      'Mở nhóm "Sân vườn" để biến khoảng sân ngoài trời thành góc check-in tự nhiên có bóng mát giàn hoa, đá bước dạo và hồ nước bo mềm.',
    highlights: [
      '"Đá bước dạo": Lát những phiến đá tự nhiên bo tròn dọc lối đi sân vườn.',
      '"Giàn hoa leo" (Pergola) & "Mái hiên sọc": Phủ mái bóng mát phía trên khu bàn sân vườn, tự đồng bộ màu theo Bảng màu quán.',
      '"Hồ nước bo mềm": Tiểu cảnh hồ sen viền đá cuội tạo điểm nhấn dịu mát giữa sân.',
    ],
    proTip: 'Khách và bàn ghế có thể đặt gọn bên dưới Giàn hoa leo hoặc Mái hiên sọc ở đúng thứ tự chiều sâu!',
  },
  {
    id: 'palettes_templates',
    stepNumber: 6,
    shortTitle: 'Bảng màu & Gợi ý mẫu',
    title: '6. Bảng phối 7 Tông màu hài hòa & 4 Mẫu gợi ý bố cục khởi đầu',
    imagePath: './assets/tutorials/architect/step_06_undo_blueprints.webp',
    imageAlt: 'Bảng phối 7 tông màu kiến trúc và 4 mẫu gợi ý bố cục phong cách',
    summary:
      'Đổi hoàn toàn không khí nhà hàng trong 1 cú bấm với 7 bộ màu thiết kế chuẩn thẩm mỹ và 4 bố cục mẫu chống đụng hàng.',
    highlights: [
      '"Bảng màu": 7 bộ màu (Kem Ấm, Xanh Sage Indochine, Gỗ Óc Chó, Hồng Pastel Bistro, Than Chì Industrial, Xanh Địa Trung Hải, Trà Xanh Kyoto) tự đồng bộ tường, khung cửa, mái hiên và nẹp sàn.',
      '"Gợi ý mẫu": Nạp nhanh Sân Vườn Chữ U, VIP Sân Khấu Vát Góc, Bistro Vách Kính hoặc Trà Thất Kyoto rồi tự chỉnh sửa tiếp.',
      'Hỗ trợ 40 bước Hoàn tác (Ctrl+Z) / Làm lại (Ctrl+Y) và Kho 5 Bản vẽ (Blueprints) để lưu nhiều thiết kế yêu thích.',
    ],
    proTip: 'Hãy lưu mặt bằng hiện tại vào Kho Bản vẽ #1 trước khi thử các mẫu Gợi ý bố cục!',
  },
  {
    id: 'decor_tab_furniture',
    stepNumber: 7,
    shortTitle: 'Tab Nội thất & Dịch ô',
    title: '7. Tab "Nội thất & Decor": Bố trí đồ tĩnh & Dịch nhẹ vị trí (Sub-tile Nudge)',
    imagePath: './assets/tutorials/architect/step_07_decor_furniture.webp',
    imageAlt: 'Tab Nội thất và Decor cho phép đặt, xoay, di chuyển và dịch nhẹ vị trí vật phẩm ngay trong Studio tĩnh',
    summary:
      'Chuyển sang Tab "Nội thất & Decor" để trực tiếp sắp xếp bàn ghế, quầy line, bếp và cây cảnh trong không gian hoàn toàn tĩnh lặng, không bị khách hay nhãn bếp làm rối.',
    highlights: [
      'Thanh lọc nhanh 5 nhóm công năng: Bàn ghế / Quầy & Bếp / Thảm & Sàn / Treo tường / Cây & Tiểu cảnh.',
      'Chạm bất kỳ món đồ nào trên sàn để hiện thanh nhanh: Xoay 4 hướng (phím R), Di chuyển, Cất kho.',
      '"Dịch vị trí" (Sub-tile Nudge): Tinh chỉnh lệch Trái / Phải / Sát tường ngay trong ô để cây cảnh, đèn, bàn trông tự nhiên như quán thật.',
    ],
    proTip: 'Mọi thay đổi nội thất trong Studio đều là bản nháp — chỉ áp dụng thật khi bạn bấm "Lưu & Áp dụng".',
  },
  {
    id: 'rugs_wall_decor',
    stepNumber: 8,
    shortTitle: 'Thảm nền & Treo tường',
    title: '8. Lớp Đa tầng: Thảm nền nằm dưới bàn ghế & Đồ treo tường 0 chiếm sàn',
    imagePath: './assets/tutorials/architect/step_08_rugs_walldecor.webp',
    imageAlt: 'Lớp thảm trang trí 2x2 và 3x3 nằm gọn dưới bàn ghế cùng tranh, kệ rượu, đèn tường gắn trên mặt tường',
    summary:
      'Trang trí chuyên sâu không lo xung đột ô nhờ hệ thống 2 lớp độc lập: Thảm nằm dưới chân bàn ghế và Đồ treo tường gắn thẳng lên mặt tường trong.',
    highlights: [
      'Mục "Thảm & Sàn": Chọn 6 mẫu thảm (2×2, 2×3, 3×3, thảm tròn Bistro, chiếu Tatami) đặt thẳng dưới khu bàn ăn mà KHÔNG cản đặt bàn ghế.',
      'Mục "Treo tường": Gắn Tranh nghệ thuật, Kệ rượu, Đèn tường ấm, Đồng hồ cổ, Bảng menu phấn, Dây cây leo lên tường Bắc/Tây (phím R đổi mặt tường) — KHÔNG chiếm ô đi lại!',
      'Dùng nút "Gỡ thảm" hoặc "Gỡ đồ tường" khi muốn dọn nhanh từng lớp.',
    ],
    proTip: 'Đặt 1 tấm Thảm Tròn Bistro 2×2 dưới cụm bàn đôi và gắn thêm Đèn tường + Bảng Menu Phấn phía sau để góc quán có chiều sâu tức thì.',
  },
  {
    id: 'validate_save',
    stepNumber: 9,
    shortTitle: 'Kiểm tra & Lưu',
    title: '9. Kiểm tra hợp lệ A*, Lưu & Áp dụng an toàn vào quán thật',
    imagePath: './assets/tutorials/architect/step_09_validate_save.webp',
    imageAlt: 'Trình kiểm tra lối đi A* tô đỏ khu vực bị cô lập và nút Lưu Áp dụng an toàn',
    summary:
      'Trước khi quay về kinh doanh, bộ kiểm định A* tự động đảm bảo mọi lối đi, cầu thang +1 và cửa chính đều thông suốt cho khách và 20 nhân viên.',
    highlights: [
      '"Kiểm tra": Tô đỏ ngay các ô bị cô lập, thiếu cầu thang lên bục +1 hoặc vượt quỹ ô kèm hướng dẫn sửa tiếng Việt.',
      '"Lưu & Áp dụng": Áp dụng đồng bộ cả mặt bằng kiến trúc, bảng màu, thảm, đồ treo tường và vị trí nội thất mới ra quán thật.',
      'Bảo vệ đồ tuyệt đối: Bất kỳ món đồ nào vướng tường mới hay nằm ngoài sàn sẽ tự động cất an toàn về Kho đồ, không bao giờ mất.',
    ],
    proTip: 'Sau khi bấm Lưu, toàn bộ kiến trúc vát góc, lan can, thảm và treo tường đều được bake vào cache 60 FPS siêu mượt!',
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
