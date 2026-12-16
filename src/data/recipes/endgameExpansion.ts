import type { RecipeDef } from '../../types/game';

// ============================================================================
// 30 MÓN ĂN CƠ BẢN MỚI V2.2.0 (NÂNG THỰC ĐƠN CƠ BẢN 200 -> 230 MÓN, LV.63–95)
// Đã tính chuẩn -25% thời gian nấu và tăng +10% thành phẩm lẫn tiền vốn nấu
// ============================================================================

export const ENDGAME_EXPANSION_RECIPES: readonly RecipeDef[] = [
  // ---- VIỆT NAM (+4 món -> 38 món) ----
  {
    id: 'exp_01', name: 'Cá Chìa Vôi Nướng Muối Ớt', cuisine: 'vietnamese', unlockLevel: 63,
    cookTimeSec: 18900, ingredientCost: 56430, basePricePerPlate: 1620, baseServings: 112, expReward: 12400,
    description: 'Đặc sản cá chìa vôi Bình Dương nướng muối ớt xanh da giòn thịt trắng thơm lừng.',
    visual: { vessel: 'wooden_tray', baseColor: '#DC2626', secondaryColor: '#F59E0B', sauceColor: '#16A34A', mainStyle: 'grilled_meat', garnishes: ['herbs_lime', 'chili_slices'], steamLevel: 2 },
  },
  {
    id: 'exp_02', name: 'Vịt Nấu Chao Cần Thơ Thượng Hạng', cuisine: 'vietnamese', unlockLevel: 71,
    cookTimeSec: 27000, ingredientCost: 83600, basePricePerPlate: 1960, baseServings: 136, expReward: 18200,
    description: 'Vịt xiêm hầm khoai môn cao và chao đỏ béo ngậy đậm vị miền Tây sông nước.',
    visual: { vessel: 'clay_pot', baseColor: '#EA580C', secondaryColor: '#FEF3C7', sauceColor: '#B45309', mainStyle: 'curry_stew', garnishes: ['scallions', 'chili_slices'], steamLevel: 3 },
  },
  {
    id: 'exp_03', name: 'Sườn Non Nướng Mật Ong Rừng', cuisine: 'vietnamese', unlockLevel: 79,
    cookTimeSec: 36000, ingredientCost: 118800, basePricePerPlate: 2380, baseServings: 160, expReward: 25600,
    description: 'Dẻ sườn non phết mật ong hoa rừng U Minh nướng than hồng óng ả mềm rục.',
    visual: { vessel: 'cast_skillet', baseColor: '#B45309', secondaryColor: '#F59E0B', sauceColor: '#7C2D12', mainStyle: 'grilled_meat', garnishes: ['sesame', 'scallions'], steamLevel: 2 },
  },
  {
    id: 'exp_04', name: 'Cơm Hấp Lá Sen Ngự Thiện', cuisine: 'vietnamese', unlockLevel: 86,
    cookTimeSec: 46800, ingredientCost: 162800, basePricePerPlate: 2820, baseServings: 185, expReward: 34200,
    description: 'Cơm tám thơm gói kín trong lá sen tươi cùng hạt sen, tôm sú và lạp xưởng tiến vua.',
    visual: { vessel: 'bamboo_steamer', baseColor: '#15803D', secondaryColor: '#FEF08A', sauceColor: '#EA580C', mainStyle: 'rice_platter', garnishes: ['herbs_lime', 'gold_leaf'], steamLevel: 3 },
  },

  // ---- TRUNG HOA (+4 món -> 30 món) ----
  {
    id: 'exp_05', name: 'Bồ Câu Quay Da Giòn Thượng Hải', cuisine: 'chinese', unlockLevel: 65,
    cookTimeSec: 21600, ingredientCost: 64900, basePricePerPlate: 1740, baseServings: 120, expReward: 14100,
    description: 'Bồ câu tẩm ngũ vị hương hong gió rồi dội dầu nóng cho lớp da mỏng giòn tan.',
    visual: { vessel: 'porcelain_plate', baseColor: '#991B1B', secondaryColor: '#EA580C', sauceColor: '#78350F', mainStyle: 'whole_poultry', garnishes: ['scallions', 'sesame'], steamLevel: 2 },
  },
  {
    id: 'exp_06', name: 'Đậu Hũ Tứ Xuyên Hạt Sen', cuisine: 'chinese', unlockLevel: 73,
    cookTimeSec: 29700, ingredientCost: 92400, basePricePerPlate: 2080, baseServings: 142, expReward: 19800,
    description: 'Đậu hũ non mềm mịn om sốt tê cay hoa tiêu cùng thịt bằm và hạt sen tươi.',
    visual: { vessel: 'clay_pot', baseColor: '#DC2626', secondaryColor: '#FEF9C3', sauceColor: '#991B1B', mainStyle: 'curry_stew', garnishes: ['scallions', 'chili_slices'], steamLevel: 3 },
  },
  {
    id: 'exp_07', name: 'Bào Ngư Hầm Nấm Đông Cô', cuisine: 'chinese', unlockLevel: 82,
    cookTimeSec: 41400, ingredientCost: 141900, basePricePerPlate: 2620, baseServings: 172, expReward: 29800,
    description: 'Bào ngư nguyên con om sốt dầu hào thượng hạng cùng nấm đông cô dày thịt.',
    visual: { vessel: 'porcelain_plate', baseColor: '#78350F', secondaryColor: '#F59E0B', sauceColor: '#451A03', mainStyle: 'curry_stew', garnishes: ['scallions', 'gold_leaf'], steamLevel: 2 },
  },
  {
    id: 'exp_08', name: 'Vây Cá Tiềm Đu Đủ Vàng', cuisine: 'chinese', unlockLevel: 91,
    cookTimeSec: 52200, ingredientCost: 191400, basePricePerPlate: 3180, baseServings: 198, expReward: 40500,
    description: 'Súp tiềm nước dùng gà già trong veo hấp trong trái đu đủ chín vàng ngọt thanh.',
    visual: { vessel: 'clay_pot', baseColor: '#F59E0B', secondaryColor: '#FEF08A', sauceColor: '#D97706', mainStyle: 'noodle_soup', garnishes: ['gold_leaf', 'herbs_lime'], steamLevel: 3 },
  },

  // ---- NHẬT BẢN (+4 món -> 28 món) ----
  {
    id: 'exp_09', name: 'Cá Tuyết Sốt Miso', cuisine: 'japanese', unlockLevel: 66,
    cookTimeSec: 22500, ingredientCost: 67100, basePricePerPlate: 1780, baseServings: 122, expReward: 14800,
    description: 'Phi lê cá tuyết đen ướp tương Miso Saikyo 48 giờ nướng vàng thơm tan trong miệng.',
    visual: { vessel: 'wooden_tray', baseColor: '#F59E0B', secondaryColor: '#FFFBEB', sauceColor: '#92400E', mainStyle: 'grilled_meat', garnishes: ['sesame', 'scallions'], steamLevel: 2 },
  },
  {
    id: 'exp_10', name: 'Mì Sò Điệp Hokkaido', cuisine: 'japanese', unlockLevel: 74,
    cookTimeSec: 30600, ingredientCost: 96800, basePricePerPlate: 2140, baseServings: 145, expReward: 20900,
    description: 'Ramen nước dùng bơ ngô ngọt thanh phủ cồi sò điệp Hokkaido áp chảo béo ngậy.',
    visual: { vessel: 'ceramic_bowl', baseColor: '#FDE68A', secondaryColor: '#FFF7ED', sauceColor: '#D97706', mainStyle: 'noodle_soup', garnishes: ['scallions', 'fried_egg'], steamLevel: 3 },
  },
  {
    id: 'exp_11', name: 'Lươn Nhật Nướng Sốt Kabayaki', cuisine: 'japanese', unlockLevel: 83,
    cookTimeSec: 43200, ingredientCost: 148500, basePricePerPlate: 2680, baseServings: 176, expReward: 31400,
    description: 'Lươn biển Unagi phết nước tương ngọt nướng than Binchotan đặt trên cơm dẻo Koshihikari.',
    visual: { vessel: 'wooden_tray', baseColor: '#7C2D12', secondaryColor: '#F59E0B', sauceColor: '#451A03', mainStyle: 'rice_platter', garnishes: ['sesame', 'scallions'], steamLevel: 2 },
  },
  {
    id: 'exp_12', name: 'Bò Kobe Nướng Đá', cuisine: 'japanese', unlockLevel: 93,
    cookTimeSec: 54000, ingredientCost: 204600, basePricePerPlate: 3320, baseServings: 204, expReward: 43200,
    description: 'Thăn bò Kobe vân cẩm thạch nướng trực tiếp trên phiến đá núi lửa nóng rực.',
    visual: { vessel: 'cast_skillet', baseColor: '#991B1B', secondaryColor: '#FCA5A5', sauceColor: '#1E293B', mainStyle: 'grilled_meat', garnishes: ['herbs_lime', 'gold_leaf'], steamLevel: 3 },
  },

  // ---- HÀN QUỐC (+3 món -> 25 món) ----
  {
    id: 'exp_13', name: 'Bánh Gạo Cay Hải Sản Hoàng Gia', cuisine: 'korean', unlockLevel: 68,
    cookTimeSec: 24300, ingredientCost: 73700, basePricePerPlate: 1860, baseServings: 128, expReward: 16200,
    description: 'Tteokbokki sốt Gochujang sánh mịn xào cùng mực vòng, vẹm xanh và phô mai kéo sợi.',
    visual: { vessel: 'cast_skillet', baseColor: '#DC2626', secondaryColor: '#FEF08A', sauceColor: '#B91C1C', mainStyle: 'curry_stew', garnishes: ['sesame', 'scallions'], steamLevel: 3 },
  },
  {
    id: 'exp_14', name: 'Bò Bulgogi Nướng Đá Cuội', cuisine: 'korean', unlockLevel: 78,
    cookTimeSec: 35100, ingredientCost: 114400, basePricePerPlate: 2340, baseServings: 158, expReward: 24800,
    description: 'Thịt bò Hanwoo ướp lê Hàn Quốc nướng trên đá cuội đen tỏa hương thơm lừng.',
    visual: { vessel: 'cast_skillet', baseColor: '#7C2D12', secondaryColor: '#F59E0B', sauceColor: '#451A03', mainStyle: 'grilled_meat', garnishes: ['sesame', 'scallions'], steamLevel: 2 },
  },
  {
    id: 'exp_15', name: 'Gà Hầm Sâm Hoàng Đế', cuisine: 'korean', unlockLevel: 90,
    cookTimeSec: 50400, ingredientCost: 182600, basePricePerPlate: 3080, baseServings: 194, expReward: 38600,
    description: 'Gà tơ nhồi nếp nương hầm nguyên củ nhân sâm 6 năm tuổi, táo đỏ và hạt dẻ bổ dưỡng.',
    visual: { vessel: 'clay_pot', baseColor: '#FEF3C7', secondaryColor: '#F59E0B', sauceColor: '#D97706', mainStyle: 'whole_poultry', garnishes: ['scallions', 'gold_leaf'], steamLevel: 3 },
  },

  // ---- ÂU – MỸ (+4 món -> 30 món) ----
  {
    id: 'exp_16', name: 'Súp Tôm Hùm Bisque Paris', cuisine: 'western', unlockLevel: 64,
    cookTimeSec: 20700, ingredientCost: 61600, basePricePerPlate: 1700, baseServings: 118, expReward: 13400,
    description: 'Súp kem tôm hùm nấu rượu Cognac sánh mượt vẽ vòng kem tươi béo ngậy.',
    visual: { vessel: 'ceramic_bowl', baseColor: '#EA580C', secondaryColor: '#FFF7ED', sauceColor: '#FB923C', mainStyle: 'noodle_soup', garnishes: ['cream_swirl', 'herbs_lime'], steamLevel: 2 },
  },
  {
    id: 'exp_17', name: 'Sườn Cừu Nướng Thảo Mộc Pháp', cuisine: 'western', unlockLevel: 75,
    cookTimeSec: 32400, ingredientCost: 103400, basePricePerPlate: 2220, baseServings: 150, expReward: 22100,
    description: 'Sườn cừu non phủ vụn bánh mì hương thảo nướng hồng tái dùng kèm sốt vang đỏ.',
    visual: { vessel: 'porcelain_plate', baseColor: '#991B1B', secondaryColor: '#16A34A', sauceColor: '#581C87', mainStyle: 'grilled_meat', garnishes: ['herbs_lime'], steamLevel: 2 },
  },
  {
    id: 'exp_18', name: 'Gan Ngỗng Áp Chảo Sốt Dâu', cuisine: 'western', unlockLevel: 85,
    cookTimeSec: 45000, ingredientCost: 156200, basePricePerPlate: 2760, baseServings: 182, expReward: 32800,
    description: 'Foie Gras Pháp áp chảo vàng giòn ngoài mềm tan trong rưới sốt quả mọng chua ngọt.',
    visual: { vessel: 'porcelain_plate', baseColor: '#D97706', secondaryColor: '#BE123C', sauceColor: '#9F1239', mainStyle: 'grilled_meat', garnishes: ['mint_berry', 'gold_leaf'], steamLevel: 1 },
  },
  {
    id: 'exp_19', name: 'Lẩu Nấm Truffle Đen', cuisine: 'western', unlockLevel: 94,
    cookTimeSec: 55800, ingredientCost: 213400, basePricePerPlate: 3400, baseServings: 208, expReward: 44800,
    description: 'Nồi lẩu nước dùng kem nấm rừng quý hiếm bào lát nấm Truffle đen Périgord thơm nồng.',
    visual: { vessel: 'hotpot_twin', baseColor: '#292524', secondaryColor: '#FEF3C7', sauceColor: '#78350F', mainStyle: 'curry_stew', garnishes: ['gold_leaf', 'herbs_lime'], steamLevel: 3 },
  },

  // ---- HẢI SẢN & LẨU (+4 món -> 28 món) ----
  {
    id: 'exp_20', name: 'Tôm Tích Cháy Tỏi', cuisine: 'seafood_bbq', unlockLevel: 67,
    cookTimeSec: 23400, ingredientCost: 70400, basePricePerPlate: 1820, baseServings: 125, expReward: 15400,
    description: 'Bề bề gạch son rang bơ tỏi phi giòn rụm thơm ngất ngây hương biển cả.',
    visual: { vessel: 'cast_skillet', baseColor: '#EA580C', secondaryColor: '#FEF08A', sauceColor: '#B45309', mainStyle: 'seafood_crab', garnishes: ['scallions', 'chili_slices'], steamLevel: 2 },
  },
  {
    id: 'exp_21', name: 'Sò Huyết Xào Me Đường Thốt Nốt', cuisine: 'seafood_bbq', unlockLevel: 76,
    cookTimeSec: 33300, ingredientCost: 107800, basePricePerPlate: 2260, baseServings: 152, expReward: 23200,
    description: 'Sò huyết béo mập xào nước sốt me chua ngọt đậm đà rắc lạc rang giòn tan.',
    visual: { vessel: 'cast_skillet', baseColor: '#7C2D12', secondaryColor: '#EA580C', sauceColor: '#9A3412', mainStyle: 'seafood_crab', garnishes: ['herbs_lime', 'chili_slices'], steamLevel: 2 },
  },
  {
    id: 'exp_22', name: 'Bạch Tuộc Khổng Lồ Nướng Mỡ Hành', cuisine: 'seafood_bbq', unlockLevel: 84,
    cookTimeSec: 44100, ingredientCost: 151800, basePricePerPlate: 2720, baseServings: 179, expReward: 32000,
    description: 'Râu bạch tuộc đại dương nướng than giòn sần sật phết sa tế và mỡ hành xanh mướt.',
    visual: { vessel: 'wooden_tray', baseColor: '#BE123C', secondaryColor: '#FDE68A', sauceColor: '#16A34A', mainStyle: 'seafood_crab', garnishes: ['scallions', 'sesame'], steamLevel: 2 },
  },
  {
    id: 'exp_23', name: 'Cua Hoàng Đế Hấp Gừng Hành', cuisine: 'seafood_bbq', unlockLevel: 95,
    cookTimeSec: 56700, ingredientCost: 220000, basePricePerPlate: 3480, baseServings: 212, expReward: 46500,
    description: 'Cua Hoàng Đế Alaska đỏ rực hấp bia gừng hành giữ trọn vị thịt chắc ngọt thượng hạng.',
    visual: { vessel: 'golden_banquet', baseColor: '#DC2626', secondaryColor: '#FACC15', sauceColor: '#EA580C', mainStyle: 'seafood_crab', garnishes: ['herbs_lime', 'gold_leaf'], steamLevel: 3 },
  },

  // ---- TRÁNG MIỆNG (+4 món -> 26 món) ----
  {
    id: 'exp_24', name: 'Bánh Crème Brûlée Hạt Dẻ', cuisine: 'desserts', unlockLevel: 69,
    cookTimeSec: 25200, ingredientCost: 77000, basePricePerPlate: 1900, baseServings: 130, expReward: 16800,
    description: 'Kem trứng vani béo mịn phủ lớp đường caramel khò lửa giòn tan kèm hạt dẻ nghiền.',
    visual: { vessel: 'ceramic_bowl', baseColor: '#F59E0B', secondaryColor: '#FEF3C7', sauceColor: '#92400E', mainStyle: 'layered_cake', garnishes: ['mint_berry'], steamLevel: 0 },
  },
  {
    id: 'exp_25', name: 'Kem Trà Xanh Đậu Đỏ Hoàng Gia', cuisine: 'desserts', unlockLevel: 77,
    cookTimeSec: 34200, ingredientCost: 111100, basePricePerPlate: 2300, baseServings: 155, expReward: 24000,
    description: 'Kem Matcha Uji Nhật Bản sánh mịn ăn kèm đậu đỏ ninh mật và bánh mochi dẻo thơm.',
    visual: { vessel: 'cake_stand', baseColor: '#16A34A', secondaryColor: '#7F1D1D', sauceColor: '#DCFCE7', mainStyle: 'ice_dessert', garnishes: ['cream_swirl', 'mint_berry'], steamLevel: 0 },
  },
  {
    id: 'exp_26', name: 'Chè Tổ Yến Đường Phèn', cuisine: 'desserts', unlockLevel: 87,
    cookTimeSec: 47700, ingredientCost: 168300, basePricePerPlate: 2880, baseServings: 188, expReward: 35600,
    description: 'Tổ yến Khánh Hòa chưng cách thủy cùng đường phèn thanh mát, kỷ tử và táo đỏ.',
    visual: { vessel: 'ceramic_bowl', baseColor: '#FEF9C3', secondaryColor: '#DC2626', sauceColor: '#FDE68A', mainStyle: 'ice_dessert', garnishes: ['gold_leaf'], steamLevel: 1 },
  },
  {
    id: 'exp_27', name: 'Bánh Mousse Vàng Lá', cuisine: 'desserts', unlockLevel: 92,
    cookTimeSec: 53100, ingredientCost: 198000, basePricePerPlate: 3250, baseServings: 201, expReward: 41800,
    description: 'Bánh Mousse socola Bỉ 3 tầng phủ gương bóng và dát lá vàng thực phẩm lấp lánh.',
    visual: { vessel: 'porcelain_plate', baseColor: '#451A03', secondaryColor: '#FACC15', sauceColor: '#D97706', mainStyle: 'layered_cake', garnishes: ['gold_leaf', 'mint_berry'], steamLevel: 0 },
  },

  // ---- ĐỒ UỐNG & BÍ TRUYỀN (+3 món -> 25 món) ----
  {
    id: 'exp_28', name: 'Cà Phê Trứng Phố Cổ Thượng Hạng', cuisine: 'drinks_legendary', unlockLevel: 70,
    cookTimeSec: 26100, ingredientCost: 80300, basePricePerPlate: 1920, baseServings: 133, expReward: 17500,
    description: 'Cà phê phin đậm đà phủ lớp kem trứng đánh bông mịn như nhung thơm dịu mật ong.',
    visual: { vessel: 'tall_glass', baseColor: '#451A03', secondaryColor: '#FEF08A', sauceColor: '#B45309', mainStyle: 'boba_tea', garnishes: ['cream_swirl'], steamLevel: 1 },
  },
  {
    id: 'exp_29', name: 'Trà Ô Long Hoàng Kim Trân Châu', cuisine: 'drinks_legendary', unlockLevel: 81,
    cookTimeSec: 39600, ingredientCost: 135300, basePricePerPlate: 2540, baseServings: 168, expReward: 28400,
    description: 'Trà Ô Long nướng cao nguyên ủ lạnh kết hợp sữa tươi kem mặn và trân châu mật mía.',
    visual: { vessel: 'tall_glass', baseColor: '#D97706', secondaryColor: '#FFFBEB', sauceColor: '#78350F', mainStyle: 'boba_tea', garnishes: ['lemon_straw', 'cream_swirl'], steamLevel: 0 },
  },
  {
    id: 'exp_30', name: 'Cơm Trứng Nhím Biển Uni', cuisine: 'drinks_legendary', unlockLevel: 89,
    cookTimeSec: 49500, ingredientCost: 176000, basePricePerPlate: 3000, baseServings: 192, expReward: 37200,
    description: 'Bát cơm giấm ấm phủ đầy nhím biển Uni vàng óng, trứng cá hồi Ikura và vảy vàng 24K.',
    visual: { vessel: 'golden_banquet', baseColor: '#F59E0B', secondaryColor: '#DC2626', sauceColor: '#1E293B', mainStyle: 'sushi_sashimi', garnishes: ['gold_leaf', 'scallions'], steamLevel: 1 },
  },
];
