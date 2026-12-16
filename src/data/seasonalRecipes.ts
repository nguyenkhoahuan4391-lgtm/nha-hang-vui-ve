import type { RecipeDef } from '../types/game';

// ============================================================================
// 21 MÓN ĂN SIGNATURE ĐỘC QUYỀN THEO 7 MÙA LỄ HỘI (3 MÓN / MÙA)
// Mở nấu khi đúng mùa diễn ra; hết mùa tự khóa (vẫn lưu lịch sử & cấp sao)
// ============================================================================

export const SEASONAL_RECIPES: readonly RecipeDef[] = [
  // -------------------- 1. GIÁNG SINH (NOEL) --------------------
  {
    id: 'sea_xmas_01', name: 'Gà Tây Quay Giáng Sinh', cuisine: 'western', unlockLevel: 1, seasonId: 'christmas',
    cookTimeSec: 540, ingredientCost: 216, basePricePerPlate: 32, baseServings: 24, expReward: 62,
    description: 'Gà tây nguyên con nướng mật ong thảo mộc thơm lừng đêm Noel.',
    visual: { vessel: 'golden_banquet', baseColor: '#B45309', secondaryColor: '#F59E0B', sauceColor: '#DC2626', mainStyle: 'whole_poultry', garnishes: ['herbs_lime', 'chili_slices'], steamLevel: 2 },
  },
  {
    id: 'sea_xmas_02', name: 'Bánh Khúc Cây Socola Noel', cuisine: 'desserts', unlockLevel: 1, seasonId: 'christmas',
    cookTimeSec: 360, ingredientCost: 141, basePricePerPlate: 24, baseServings: 21, expReward: 46,
    description: 'Bánh Bûche de Noël phủ kem socola vân gỗ điểm dâu đỏ tuyết trắng.',
    visual: { vessel: 'cake_stand', baseColor: '#5C3A21', secondaryColor: '#92400E', sauceColor: '#FFFBEB', mainStyle: 'layered_cake', garnishes: ['cream_swirl', 'mint_berry'], steamLevel: 0 },
  },
  {
    id: 'sea_xmas_03', name: 'Socola Nóng Marshmallow', cuisine: 'drinks_legendary', unlockLevel: 1, seasonId: 'christmas',
    cookTimeSec: 210, ingredientCost: 89, basePricePerPlate: 16, baseServings: 21, expReward: 30,
    description: 'Ca cao nguyên chất nóng hổi phủ kẹo bông mềm tan ngày đông.',
    visual: { vessel: 'tall_glass', baseColor: '#6D3B1E', secondaryColor: '#9A5229', sauceColor: '#FFFBEB', mainStyle: 'boba_tea', garnishes: ['cream_swirl', 'mint_berry'], steamLevel: 2 },
  },

  // -------------------- 2. TẾT TÂY (NĂM MỚI) --------------------
  {
    id: 'sea_ny_01', name: 'Bò Bít Tết Sốt Vang Đỏ', cuisine: 'western', unlockLevel: 1, seasonId: 'new_year',
    cookTimeSec: 510, ingredientCost: 208, basePricePerPlate: 31, baseServings: 24, expReward: 60,
    description: 'Thăn bò áp chảo mềm mọng rưới sốt vang đỏ mừng đêm Giao thừa.',
    visual: { vessel: 'cast_skillet', baseColor: '#7F1D1D', secondaryColor: '#991B1B', sauceColor: '#DC2626', mainStyle: 'grilled_meat', garnishes: ['herbs_lime', 'gold_leaf'], steamLevel: 2 },
  },
  {
    id: 'sea_ny_02', name: 'Bánh Kem Đồng Hồ Đếm Ngược', cuisine: 'desserts', unlockLevel: 1, seasonId: 'new_year',
    cookTimeSec: 390, ingredientCost: 156, basePricePerPlate: 26, baseServings: 22, expReward: 50,
    description: 'Bánh kem vani ánh vàng tạo hình mặt đồng hồ chạm mốc 0 giờ.',
    visual: { vessel: 'cake_stand', baseColor: '#FEF3C7', secondaryColor: '#FACC15', sauceColor: '#1D4ED8', mainStyle: 'layered_cake', garnishes: ['gold_leaf', 'cream_swirl'], steamLevel: 0 },
  },
  {
    id: 'sea_ny_03', name: 'Cocktail Trái Cây Năm Mới', cuisine: 'drinks_legendary', unlockLevel: 1, seasonId: 'new_year',
    cookTimeSec: 210, ingredientCost: 92, basePricePerPlate: 17, baseServings: 21, expReward: 32,
    description: 'Ly cocktail cam đào lấp lánh sủi bọt nâng ly chúc mừng năm mới.',
    visual: { vessel: 'tall_glass', baseColor: '#F59E0B', secondaryColor: '#FB7185', sauceColor: '#FEF08A', mainStyle: 'cocktail_drink', garnishes: ['lemon_straw', 'mint_berry'], steamLevel: 0 },
  },

  // -------------------- 3. TẾT NGUYÊN ĐÁN --------------------
  {
    id: 'sea_tet_01', name: 'Bánh Chưng Xanh Truyền Thống', cuisine: 'vietnamese', unlockLevel: 1, seasonId: 'tet',
    cookTimeSec: 600, ingredientCost: 223, basePricePerPlate: 34, baseServings: 24, expReward: 68,
    description: 'Bánh chưng nếp cái hoa vàng gói lá dong, nhân đậu xanh thịt mỡ thơm dẻo.',
    visual: { vessel: 'wooden_tray', baseColor: '#15803D', secondaryColor: '#22C55E', sauceColor: '#FDE047', mainStyle: 'rice_platter', garnishes: ['herbs_lime', 'sesame'], steamLevel: 2 },
  },
  {
    id: 'sea_tet_02', name: 'Thịt Kho Tàu Trứng Vịt', cuisine: 'vietnamese', unlockLevel: 1, seasonId: 'tet',
    cookTimeSec: 450, ingredientCost: 178, basePricePerPlate: 27, baseServings: 22, expReward: 54,
    description: 'Thịt ba chỉ kho nước dừa màu cánh gián óng ả ăn cùng trứng vịt béo bùi.',
    visual: { vessel: 'clay_pot', baseColor: '#9A3412', secondaryColor: '#D97706', sauceColor: '#78350F', mainStyle: 'curry_stew', garnishes: ['scallions', 'chili_slices'], steamLevel: 2 },
  },
  {
    id: 'sea_tet_03', name: 'Khay Mứt Tết Ngũ Sắc', cuisine: 'desserts', unlockLevel: 1, seasonId: 'tet',
    cookTimeSec: 240, ingredientCost: 105, basePricePerPlate: 18, baseServings: 21, expReward: 34,
    description: 'Khay sơn mài đỏ đầy mứt dừa, hạt sen, mứt gừng ngọt ngào tiếp khách xuân.',
    visual: { vessel: 'wooden_tray', baseColor: '#DC2626', secondaryColor: '#FACC15', sauceColor: '#FB7185', mainStyle: 'dimsum_dumpling', garnishes: ['sesame', 'gold_leaf'], steamLevel: 0 },
  },

  // -------------------- 4. VALENTINE --------------------
  {
    id: 'sea_val_01', name: 'Socola Trái Tim Tình Yêu', cuisine: 'desserts', unlockLevel: 1, seasonId: 'valentine',
    cookTimeSec: 330, ingredientCost: 134, basePricePerPlate: 24, baseServings: 21, expReward: 44,
    description: 'Hộp socola Bỉ hình trái tim nhân truffle ngọt ngào tan chảy.',
    visual: { vessel: 'porcelain_plate', baseColor: '#5C3A21', secondaryColor: '#EC4899', sauceColor: '#F43F5E', mainStyle: 'layered_cake', garnishes: ['mint_berry', 'gold_leaf'], steamLevel: 0 },
  },
  {
    id: 'sea_val_02', name: 'Dâu Tây Phủ Kem Tươi', cuisine: 'desserts', unlockLevel: 1, seasonId: 'valentine',
    cookTimeSec: 240, ingredientCost: 101, basePricePerPlate: 19, baseServings: 21, expReward: 36,
    description: 'Dâu tây chín mọng nhúng kem vani hồng và socola trắng tinh tế.',
    visual: { vessel: 'cake_stand', baseColor: '#E11D48', secondaryColor: '#FBCFE8', sauceColor: '#FFFDF9', mainStyle: 'ice_dessert', garnishes: ['cream_swirl', 'mint_berry'], steamLevel: 0 },
  },
  {
    id: 'sea_val_03', name: 'Trà Hoa Hồng Mật Ong', cuisine: 'drinks_legendary', unlockLevel: 1, seasonId: 'valentine',
    cookTimeSec: 180, ingredientCost: 81, basePricePerPlate: 16, baseServings: 21, expReward: 28,
    description: 'Trà cánh hoa hồng thơm dịu pha mật ong rừng ấm áp nồng nàn.',
    visual: { vessel: 'tall_glass', baseColor: '#FB7185', secondaryColor: '#F472B6', sauceColor: '#FDE047', mainStyle: 'cocktail_drink', garnishes: ['mint_berry', 'lemon_straw'], steamLevel: 1 },
  },

  // -------------------- 5. ĐẠI LỄ 30/4 – 1/5 --------------------
  {
    id: 'sea_304_01', name: 'Cơm Niêu Đặc Sản Ba Miền', cuisine: 'vietnamese', unlockLevel: 1, seasonId: 'reunification',
    cookTimeSec: 450, ingredientCost: 175, basePricePerPlate: 28, baseServings: 22, expReward: 55,
    description: 'Cơm niêu cháy giòn ăn kèm cá kho tộ và rau luộc kho quẹt đậm đà hồn Việt.',
    visual: { vessel: 'clay_pot', baseColor: '#FFFBEB', secondaryColor: '#B45309', sauceColor: '#9A3412', mainStyle: 'rice_platter', garnishes: ['scallions', 'chili_slices'], steamLevel: 2 },
  },
  {
    id: 'sea_304_02', name: 'Bánh Xèo Đại Tiệc Vàng Giòn', cuisine: 'vietnamese', unlockLevel: 1, seasonId: 'reunification',
    cookTimeSec: 360, ingredientCost: 145, basePricePerPlate: 24, baseServings: 22, expReward: 46,
    description: 'Bánh xèo vỏ nghệ giòn tan nhân tôm thịt giá đỗ ăn cùng rau rừng nước mắm chua ngọt.',
    visual: { vessel: 'porcelain_plate', baseColor: '#FACC15', secondaryColor: '#EA580C', sauceColor: '#DC2626', mainStyle: 'burger_pizza', garnishes: ['herbs_lime', 'chili_slices'], steamLevel: 1 },
  },
  {
    id: 'sea_304_03', name: 'Trà Sen Vàng Đại Lễ', cuisine: 'drinks_legendary', unlockLevel: 1, seasonId: 'reunification',
    cookTimeSec: 210, ingredientCost: 89, basePricePerPlate: 17, baseServings: 21, expReward: 32,
    description: 'Trà ô long ướp hương sen vàng phủ kem phô mai mặn và hạt sen bùi bở.',
    visual: { vessel: 'tall_glass', baseColor: '#D97706', secondaryColor: '#FEF08A', sauceColor: '#FFFBEB', mainStyle: 'boba_tea', garnishes: ['cream_swirl', 'lemon_straw'], steamLevel: 0 },
  },

  // -------------------- 6. TRUNG THU --------------------
  {
    id: 'sea_ma_01', name: 'Bánh Trung Thu Thập Cẩm', cuisine: 'desserts', unlockLevel: 1, seasonId: 'mid_autumn',
    cookTimeSec: 420, ingredientCost: 166, basePricePerPlate: 27, baseServings: 22, expReward: 52,
    description: 'Bánh nướng vàng óng in hoa văn cổ truyền, nhân thập cẩm lạp xưởng trứng muối.',
    visual: { vessel: 'wooden_tray', baseColor: '#C26A3D', secondaryColor: '#F59E0B', sauceColor: '#FACC15', mainStyle: 'dimsum_dumpling', garnishes: ['sesame', 'gold_leaf'], steamLevel: 0 },
  },
  {
    id: 'sea_ma_02', name: 'Bánh Dẻo Trứng Muối Trăng Rằm', cuisine: 'desserts', unlockLevel: 1, seasonId: 'mid_autumn',
    cookTimeSec: 300, ingredientCost: 124, basePricePerPlate: 22, baseServings: 21, expReward: 42,
    description: 'Vỏ bánh dẻo trắng tinh thơm mùi hoa bưởi bọc nhân đậu xanh trứng muối béo ngậy.',
    visual: { vessel: 'porcelain_plate', baseColor: '#FFFBEB', secondaryColor: '#FDE68A', sauceColor: '#F59E0B', mainStyle: 'dimsum_dumpling', garnishes: ['sesame', 'mint_berry'], steamLevel: 0 },
  },
  {
    id: 'sea_ma_03', name: 'Trà Ướp Sen Đêm Rằm', cuisine: 'drinks_legendary', unlockLevel: 1, seasonId: 'mid_autumn',
    cookTimeSec: 180, ingredientCost: 80, basePricePerPlate: 16, baseServings: 21, expReward: 28,
    description: 'Ấm trà thái nguyên ướp nhụy sen Tây Hồ thanh tao thưởng bánh ngắm trăng.',
    visual: { vessel: 'ceramic_bowl', baseColor: '#84CC16', secondaryColor: '#FEF08A', sauceColor: '#65A30D', mainStyle: 'cocktail_drink', garnishes: ['herbs_lime', 'gold_leaf'], steamLevel: 2 },
  },

  // -------------------- 7. HALLOWEEN --------------------
  {
    id: 'sea_hal_01', name: 'Súp Bí Đỏ Kem Tươi Halloween', cuisine: 'western', unlockLevel: 1, seasonId: 'halloween',
    cookTimeSec: 360, ingredientCost: 143, basePricePerPlate: 24, baseServings: 22, expReward: 46,
    description: 'Súp bí đỏ nghiền mịn vẽ lưới mạng nhện kem tươi độc đáo ấm bụng.',
    visual: { vessel: 'ceramic_bowl', baseColor: '#EA580C', secondaryColor: '#FB923C', sauceColor: '#FFFBEB', mainStyle: 'curry_stew', garnishes: ['cream_swirl', 'herbs_lime'], steamLevel: 2 },
  },
  {
    id: 'sea_hal_02', name: 'Bánh Quy Ma Quái', cuisine: 'desserts', unlockLevel: 1, seasonId: 'halloween',
    cookTimeSec: 270, ingredientCost: 111, basePricePerPlate: 20, baseServings: 21, expReward: 38,
    description: 'Bánh quy bơ giòn tạo hình bí ngô, hồn ma và dơi nhỏ vui nhộn.',
    visual: { vessel: 'porcelain_plate', baseColor: '#7C3AED', secondaryColor: '#EA580C', sauceColor: '#1E1B4B', mainStyle: 'layered_cake', garnishes: ['cream_swirl', 'sesame'], steamLevel: 0 },
  },
  {
    id: 'sea_hal_03', name: 'Nước Ép Dâu Máu Dơi', cuisine: 'drinks_legendary', unlockLevel: 1, seasonId: 'halloween',
    cookTimeSec: 180, ingredientCost: 86, basePricePerPlate: 17, baseServings: 21, expReward: 30,
    description: 'Nước ép dâu rừng đỏ thẫm pha việt quất chua ngọt mát lạnh đậm chất Halloween.',
    visual: { vessel: 'tall_glass', baseColor: '#991B1B', secondaryColor: '#6D28D9', sauceColor: '#E11D48', mainStyle: 'cocktail_drink', garnishes: ['lemon_straw', 'mint_berry'], steamLevel: 0 },
  },
];
