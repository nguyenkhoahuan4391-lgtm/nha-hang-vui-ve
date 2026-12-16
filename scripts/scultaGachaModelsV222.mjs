// ============================================================================
// 12 MÔ HÌNH SCULTA-3D ĐỘC BẢN V2.2.2 (4 QUÀ BẠCH KIM THÀNH TỰU + 8 NỘI THẤT 4 HÒM MỚI)
// Kín khít watertight/manifold 100%, 0 PART_INTERSECTION lint
// ============================================================================

export const SCULTA_V222_MODELS = [
  // ---- 4 QUÀ ĐỘC QUYỀN BẠCH KIM (THÀNH TỰU KHÓ) ----
  {
    variant: 'ach_counter_platinum_crystal',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.74, 0.74, 0.07, z0=0) | bevel(top_rim, 0.014, segs=1)
l2_p_body = box(0.66, 0.66, 0.37, z0=0.07) | bevel(vertical, 0.032, segs=1)
l2_a_emblem = box(0.025, 0.44, 0.16, at=(0.343, 0, 0.25))
l3_s_deck = box(0.74, 0.74, 0.04, z0=0.44)
l4_a_tray = box(0.46, 0.46, 0.022, z0=0.58)
l5_g_vitrine = box(0.60, 0.60, 0.28, z0=0) | shell(0.022, open_top=true) | rot(180, 0, 0) | align_z0(0.48)
l6_s_crown = box(0.64, 0.64, 0.035, z0=0.76) | bevel(top_rim, 0.012, segs=1)
l7_a_gem = cone(0.07, 0.01, 0.11, segs=6, z0=0.795)
`,
  },
  {
    variant: 'ach_stove_eternal_flame',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.74, 0.74, 0.08, z0=0) | bevel(top_rim, 0.016, segs=1)
l2_p_obsidian = box(0.64, 0.64, 0.40, z0=0.08) | bevel(vertical, 0.036, segs=1)
l2_a_rune = box(0.024, 0.38, 0.18, at=(0.332, 0, 0.28))
l3_s_rim = box(0.72, 0.72, 0.06, z0=0.48) | bevel(top_rim, 0.016, segs=1)
l4_a_flame = cyl(0.19, 0.024, segs=12, z0=0.54)
l5_i_grate = cone(0.17, 0.22, 0.065, segs=14, z0=0.564)
l5_s_pyl1 = cone(0.04, 0.012, 0.14, segs=6, at=(-0.27, -0.27, 0.61))
l5_s_pyl2 = cone(0.04, 0.012, 0.14, segs=6, at=(-0.27, 0.27, 0.61))
`,
  },
  {
    variant: 'ach_decor_michelin_trophy',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_step1 = box(0.56, 0.56, 0.10, z0=0) | bevel(top_rim, 0.016, segs=1)
l2_s_step2 = box(0.42, 0.42, 0.26, z0=0.10) | bevel(vertical, 0.025, segs=1)
l3_a_band = box(0.46, 0.46, 0.04, z0=0.36)
l4_p_pedestal = cone(0.15, 0.08, 0.16, segs=10, z0=0.40)
l5_p_cup = cone(0.09, 0.22, 0.24, segs=10, z0=0.56)
l6_a_star = cone(0.11, 0.01, 0.16, segs=5, z0=0.80)
`,
  },
  {
    variant: 'ach_table_triumph_marble',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_col1 = cyl(0.13, 0.39, segs=10, at=(-0.56, 0, 0.195))
l1_s_col2 = cyl(0.13, 0.39, segs=10, at=(0.56, 0, 0.195))
l2_a_trim = box(1.56, 0.68, 0.05, z0=0.39) | bevel(vertical, 0.025, segs=1)
l3_p_marble = box(1.68, 0.78, 0.06, z0=0.44) | bevel(top_rim, 0.018, segs=1)
l4_a_inlay = box(1.36, 0.22, 0.014, z0=0.50)
l5_s_vase = cone(0.055, 0.035, 0.12, segs=8, z0=0.514)
`,
  },

  // ---- HÒM #8: ĐÊM BANGKOK (3.500 XU) ----
  {
    variant: 'gacha_decor_bangkok_cart',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_wheel1 = cyl(0.10, 0.05, segs=10, rot=(90, 0, 0), at=(-0.22, -0.32, 0.10))
l1_s_wheel2 = cyl(0.10, 0.05, segs=10, rot=(90, 0, 0), at=(0.22, -0.32, 0.10))
l1_s_wheel3 = cyl(0.10, 0.05, segs=10, rot=(90, 0, 0), at=(-0.22, 0.32, 0.10))
l1_s_wheel4 = cyl(0.10, 0.05, segs=10, rot=(90, 0, 0), at=(0.22, 0.32, 0.10))
l2_p_cart = box(0.66, 0.56, 0.32, z0=0.14) | bevel(vertical, 0.025, segs=1)
l3_w_counter = box(0.72, 0.62, 0.04, z0=0.46)
l3_s_post1 = cyl(0.026, 0.44, segs=8, at=(-0.31, -0.26, 0.72))
l3_s_post2 = cyl(0.026, 0.44, segs=8, at=(0.31, -0.26, 0.72))
l3_s_post3 = cyl(0.026, 0.44, segs=8, at=(-0.31, 0.26, 0.72))
l3_s_post4 = cyl(0.026, 0.44, segs=8, at=(0.31, 0.26, 0.72))
l4_p_awning = cone(0.54, 0.16, 0.20, segs=4, rot=(0, 0, 45), z0=0.94)
l5_a_bulb1 = sphere(0.036, segs=8, at=(-0.20, 0.27, 0.90))
l5_a_bulb2 = sphere(0.036, segs=8, at=(0.0, 0.27, 0.90))
l5_a_bulb3 = sphere(0.036, segs=8, at=(0.20, 0.27, 0.90))
`,
  },
  {
    variant: 'gacha_stove_bangkok_wok',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.72, 0.72, 0.08, z0=0)
l2_p_hearth = box(0.64, 0.64, 0.38, z0=0.08) | bevel(vertical, 0.035, segs=1)
l2_a_vent = box(0.025, 0.40, 0.14, at=(0.333, 0, 0.25))
l3_s_top = box(0.72, 0.72, 0.05, z0=0.46) | bevel(top_rim, 0.015, segs=1)
l4_a_ring = cyl(0.20, 0.025, segs=12, z0=0.51)
l5_i_wok = cone(0.14, 0.21, 0.09, segs=14, at=(0.04, 0, 0.58))
l5_s_rack = box(0.08, 0.54, 0.15, at=(-0.30, 0, 0.585))
`,
  },

  // ---- HÒM #9: HẺM NƯỚNG SEOUL (5.500 XU) ----
  {
    variant: 'gacha_stove_seoul_hanok',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.74, 0.74, 0.08, z0=0) | bevel(top_rim, 0.016, segs=1)
l2_p_hanok = box(0.64, 0.64, 0.38, z0=0.08) | bevel(vertical, 0.03, segs=1)
l2_a_lattice = box(0.024, 0.44, 0.22, at=(0.332, 0, 0.27))
l3_s_stone = box(0.74, 0.74, 0.06, z0=0.46) | bevel(top_rim, 0.015, segs=1)
l4_a_grill = cyl(0.21, 0.03, segs=12, at=(0.08, 0, 0.535))
l4_c_queue = box(0.20, 0.46, 0.035, at=(-0.23, 0, 0.538))
l5_i_hood = cone(0.20, 0.12, 0.10, segs=8, at=(-0.23, 0, 0.61))
`,
  },
  {
    variant: 'gacha_decor_seoul_neon',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.56, 0.34, 0.09, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_s_post1 = cyl(0.034, 0.42, segs=8, at=(-0.20, 0, 0.30))
l2_s_post2 = cyl(0.034, 0.42, segs=8, at=(0.20, 0, 0.30))
l3_s_frame = box(0.66, 0.16, 0.44, z0=0.51) | bevel(vertical, 0.025, segs=1)
l4_p_neon1 = box(0.56, 0.03, 0.14, at=(0, 0.095, 0.80))
l4_a_neon2 = box(0.52, 0.03, 0.12, at=(0, 0.095, 0.63))
l5_a_bar = cyl(0.025, 0.60, segs=8, rot=(0, 90, 0), at=(0, 0, 0.99))
`,
  },

  // ---- HÒM #10: HOÀNG HÔN SANTORINI (8.000 XU) ----
  {
    variant: 'gacha_counter_santorini',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.74, 0.74, 0.07, z0=0)
l2_p_limestone = box(0.66, 0.66, 0.37, z0=0.07) | bevel(vertical, 0.035, segs=1)
l2_a_arch = box(0.025, 0.44, 0.22, at=(0.343, 0, 0.25))
l3_p_deck = box(0.74, 0.74, 0.04, z0=0.44)
l4_a_shelf = box(0.46, 0.46, 0.022, z0=0.58)
l5_g_vitrine = box(0.60, 0.60, 0.26, z0=0) | shell(0.022, open_top=true) | rot(180, 0, 0) | align_z0(0.48)
l6_a_dome = cone(0.36, 0.14, 0.16, segs=10, z0=0.74)
l7_m_cap = sphere(0.05, segs=8, at=(0, 0, 0.95))
`,
  },
  {
    variant: 'gacha_table_santorini_dome',
    spanX: 2,
    spanY: 1,
    code: `
l1_p_arch1 = box(0.22, 0.56, 0.39, at=(-0.56, 0, 0.195)) | bevel(vertical, 0.035, segs=1)
l1_p_arch2 = box(0.22, 0.56, 0.39, at=(0.56, 0, 0.195)) | bevel(vertical, 0.035, segs=1)
l2_s_band = box(1.58, 0.70, 0.05, z0=0.39)
l3_p_top = box(1.68, 0.78, 0.06, z0=0.44) | bevel(top_rim, 0.018, segs=1)
l4_s_runner = box(1.42, 0.28, 0.016, z0=0.50)
l5_a_bowl = cone(0.07, 0.11, 0.07, segs=10, z0=0.516)
`,
  },

  // ---- HÒM #11: ĐẾ CHẾ PHƯỢNG HOÀNG (10.000 XU) ----
  {
    variant: 'gacha_stove_phoenix_kiln',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.74, 0.74, 0.08, z0=0) | bevel(top_rim, 0.018, segs=1)
l2_p_kiln = box(0.64, 0.64, 0.40, z0=0.08) | bevel(vertical, 0.04, segs=1)
l2_a_crest = box(0.025, 0.40, 0.20, at=(0.333, 0, 0.28))
l3_a_rim = box(0.74, 0.74, 0.06, z0=0.48) | bevel(top_rim, 0.018, segs=1)
l4_f_fire = cyl(0.19, 0.024, segs=12, z0=0.54)
l5_i_cauldron = cone(0.16, 0.22, 0.08, segs=14, z0=0.564)
l5_a_wing1 = box(0.06, 0.16, 0.18, at=(-0.27, -0.22, 0.63))
l5_a_wing2 = box(0.06, 0.16, 0.18, at=(-0.27, 0.22, 0.63))
`,
  },
  {
    variant: 'gacha_decor_phoenix_screen',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.76, 0.30, 0.08, z0=0) | bevel(top_rim, 0.014, segs=1)
l2_p_center = box(0.32, 0.08, 0.74, at=(0, -0.02, 0.45)) | bevel(top_rim, 0.012, segs=1)
l2_p_left = box(0.24, 0.08, 0.66, rot=(0, 0, 22), at=(-0.28, 0.04, 0.41)) | bevel(top_rim, 0.012, segs=1)
l2_p_right = box(0.24, 0.08, 0.66, rot=(0, 0, -22), at=(0.28, 0.04, 0.41)) | bevel(top_rim, 0.012, segs=1)
l3_a_emblem = sphere(0.07, segs=10, at=(0, 0.09, 0.56))
l4_a_crown = cone(0.14, 0.02, 0.10, segs=6, z0=0.82)
`,
  },
];
