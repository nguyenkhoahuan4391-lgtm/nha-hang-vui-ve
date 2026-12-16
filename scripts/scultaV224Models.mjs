// ============================================================================
// 16 BỘ MÔ HÌNH SCULTA-3D V2.2.4: 10 ĐỘC QUYỀN (5 HÒM MỚI) + 6 ĐỒ SHOP TẦNG 5
// Kín khít watertight 100%, không cắt lồng nhau (0 PART_INTERSECTION)
// ============================================================================

export const SCULTA_V224_MODELS = [
  // ---- 10 NỘI THẤT ĐỘC QUYỀN 5 HÒM MỚI ----
  {
    variant: 'gacha_counter_mekong_sampan',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_keel = box(0.76, 0.56, 0.08, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_p_hull = box(0.70, 0.62, 0.34, z0=0.08) | bevel(vertical, 0.06, segs=1)
l2_a_prow1 = cone(0.085, 0.025, 0.14, segs=6, rot=(0, -30, 0), at=(-0.47, 0, 0.31))
l2_a_prow2 = cone(0.085, 0.025, 0.14, segs=6, rot=(0, 30, 0), at=(0.47, 0, 0.31))
l3_s_rim = box(0.78, 0.66, 0.05, z0=0.42)
l4_g_vitrine = box(0.66, 0.54, 0.24, z0=0.47) | bevel(top_rim, 0.016, segs=1)
l5_a_canopy = box(0.70, 0.58, 0.035, z0=0.71)
`,
  },
  {
    variant: 'gacha_table_mekong_hut',
    spanX: 1,
    spanY: 1,
    code: `
l1_w_leg1 = cyl(0.04, 0.38, segs=8, at=(-0.25, -0.25, 0.19))
l1_w_leg2 = cyl(0.04, 0.38, segs=8, at=(0.25, -0.25, 0.19))
l1_w_leg3 = cyl(0.04, 0.38, segs=8, at=(-0.25, 0.25, 0.19))
l1_w_leg4 = cyl(0.04, 0.38, segs=8, at=(0.25, 0.25, 0.19))
l2_p_top = box(0.74, 0.74, 0.07, z0=0.38) | bevel(top_rim, 0.016, segs=1)
l3_w_pole = cyl(0.03, 0.50, segs=8, z0=0.45)
l4_a_thatch = cone(0.46, 0.06, 0.22, segs=6, z0=0.95)
l5_s_finial = sphere(0.045, segs=8, at=(0, 0, 1.218))
`,
  },
  {
    variant: 'gacha_decor_fiesta_pinata',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = cyl(0.30, 0.10, segs=10, z0=0)
l2_p_pole = cyl(0.055, 0.84, segs=8, z0=0.10)
l3_a_arm = box(0.46, 0.06, 0.06, at=(0.14, 0, 0.97))
l4_p_pinata = icosphere(0.14, subdiv=1, at=(0.26, 0, 0.76))
l5_a_cone1 = cone(0.045, 0.01, 0.09, segs=6, at=(0.26, 0, 0.56))
l5_a_cone2 = cone(0.045, 0.01, 0.09, segs=6, rot=(0, 90, 0), at=(0.46, 0, 0.76))
l6_m_top = sphere(0.06, segs=8, at=(0, 0, 1.06))
`,
  },
  {
    variant: 'gacha_stove_fiesta_comal',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.74, 0.74, 0.08, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_p_adobe = box(0.64, 0.64, 0.38, z0=0.08) | bevel(vertical, 0.04, segs=1)
l2_a_arch = box(0.025, 0.36, 0.22, at=(0.335, 0, 0.25))
l3_s_rim = box(0.72, 0.72, 0.06, z0=0.46) | bevel(top_rim, 0.015, segs=1)
l4_i_comal = cyl(0.24, 0.035, segs=14, z0=0.52)
l5_a_skillet = cone(0.16, 0.20, 0.06, segs=12, z0=0.555)
`,
  },
  {
    variant: 'gacha_counter_morocco_marrakech',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.80, 0.72, 0.08, z0=0)
l2_p_body = box(0.74, 0.64, 0.36, z0=0.08) | bevel(vertical, 0.03, segs=1)
l2_a_zellige = box(0.022, 0.44, 0.22, at=(0.384, 0, 0.26))
l3_a_deck = box(0.80, 0.70, 0.05, z0=0.44)
l4_g_vitrine = box(0.66, 0.56, 0.24, z0=0.49) | bevel(top_rim, 0.018, segs=1)
l5_p_dome = cone(0.32, 0.06, 0.14, segs=8, z0=0.73)
l6_m_spire = sphere(0.045, segs=8, at=(0, 0, 0.916))
`,
  },
  {
    variant: 'gacha_table_morocco_lantern',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_ped1 = box(0.24, 0.44, 0.38, at=(-0.52, 0, 0.19)) | bevel(vertical, 0.03, segs=1)
l1_s_ped2 = box(0.24, 0.44, 0.38, at=(0.52, 0, 0.19)) | bevel(vertical, 0.03, segs=1)
l2_a_apron = box(1.56, 0.66, 0.05, z0=0.38)
l3_p_top = box(1.68, 0.76, 0.07, z0=0.43) | bevel(top_rim, 0.018, segs=1)
l4_a_rug = box(1.32, 0.36, 0.014, z0=0.50)
l5_m_lantern = cyl(0.075, 0.14, segs=6, z0=0.514)
l6_a_cap = cone(0.09, 0.015, 0.07, segs=6, z0=0.654)
`,
  },
  {
    variant: 'gacha_stove_nordic_fjord',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.76, 0.74, 0.08, z0=0)
l2_p_stone = box(0.68, 0.66, 0.40, z0=0.08) | bevel(vertical, 0.03, segs=1)
l2_a_firebox = box(0.025, 0.36, 0.20, at=(0.355, 0, 0.25))
l3_s_top = box(0.74, 0.72, 0.055, z0=0.48) | bevel(top_rim, 0.015, segs=1)
l4_i_griddle = cyl(0.20, 0.03, segs=12, z0=0.535)
l4_s_chimney = cyl(0.07, 0.32, segs=8, at=(-0.24, -0.22, 0.698))
`,
  },
  {
    variant: 'gacha_decor_nordic_lighthouse',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_rock = cyl(0.36, 0.12, segs=8, z0=0)
l2_p_base = cone(0.24, 0.19, 0.28, segs=10, z0=0.12)
l3_c_mid = cone(0.19, 0.15, 0.26, segs=10, z0=0.40)
l4_p_upper = cone(0.15, 0.12, 0.20, segs=10, z0=0.66)
l5_a_lamp = cyl(0.12, 0.14, segs=10, z0=0.86)
l6_p_roof = cone(0.16, 0.02, 0.14, segs=10, z0=1.00)
`,
  },
  {
    variant: 'gacha_counter_diamond_prism',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.84, 0.74, 0.08, z0=0) | bevel(top_rim, 0.018, segs=1)
l2_p_prism = box(0.76, 0.66, 0.36, z0=0.08) | bevel(vertical, 0.05, segs=1)
l2_a_gem1 = box(0.022, 0.14, 0.14, rot=(45, 0, 0), at=(0.394, -0.17, 0.26))
l2_a_gem2 = box(0.022, 0.14, 0.14, rot=(45, 0, 0), at=(0.394, 0.17, 0.26))
l3_s_collar = box(0.82, 0.72, 0.05, z0=0.44) | bevel(top_rim, 0.015, segs=1)
l4_g_case = box(0.70, 0.58, 0.26, z0=0.49) | bevel(top_rim, 0.022, segs=1)
l5_a_crown = box(0.74, 0.62, 0.035, z0=0.75)
l6_a_facet = cone(0.10, 0.01, 0.12, segs=6, z0=0.785)
`,
  },
  {
    variant: 'gacha_table_diamond_ice',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_ped1 = cone(0.18, 0.10, 0.38, segs=6, at=(-0.54, 0, 0.19))
l1_s_ped2 = cone(0.18, 0.10, 0.38, segs=6, at=(0.54, 0, 0.19))
l2_s_frame = box(1.60, 0.68, 0.055, z0=0.38) | bevel(vertical, 0.03, segs=1)
l3_p_ice = box(1.72, 0.78, 0.075, z0=0.435) | bevel(top_rim, 0.022, segs=1)
l4_a_crystal = box(1.36, 0.36, 0.015, z0=0.51)
l5_a_spire = cone(0.08, 0.01, 0.14, segs=6, z0=0.525)
`,
  },

  // ---- 6 NỘI THẤT SHOP TẦNG 5 (7.800 – 9.800 XU | 0 SKILL) ----
  {
    variant: 'shop_chair_t5_diamond',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = cyl(0.035, 0.27, segs=8, at=(-0.18, -0.18, 0.135))
l1_s_leg2 = cyl(0.035, 0.27, segs=8, at=(0.18, -0.18, 0.135))
l1_s_leg3 = cyl(0.035, 0.27, segs=8, at=(-0.18, 0.18, 0.135))
l1_s_leg4 = cyl(0.035, 0.27, segs=8, at=(0.18, 0.18, 0.135))
l2_p_seat = box(0.46, 0.46, 0.07, z0=0.27) | bevel(top_rim, 0.018, segs=1)
l3_a_pad = box(0.36, 0.30, 0.04, at=(0, 0.03, 0.362))
l4_p_back = box(0.44, 0.065, 0.36, at=(0, -0.20, 0.522)) | bevel(top_rim, 0.016, segs=1)
l5_a_crest = cone(0.08, 0.01, 0.08, segs=6, at=(0, -0.20, 0.744))
`,
  },
  {
    variant: 'shop_decor_t5_ice_sculpture',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.50, 0.50, 0.10, z0=0) | bevel(top_rim, 0.018, segs=1)
l2_p_pedestal = cyl(0.18, 0.32, segs=8, z0=0.10)
l3_s_tray = cyl(0.24, 0.045, segs=8, z0=0.42)
l4_a_body = icosphere(0.15, subdiv=1, at=(0, 0, 0.64))
l5_p_wing1 = box(0.045, 0.20, 0.24, rot=(0, 14, 0), at=(-0.22, 0, 0.75))
l5_p_wing2 = box(0.045, 0.20, 0.24, rot=(0, -14, 0), at=(0.22, 0, 0.75))
l6_a_spire = cone(0.07, 0.01, 0.16, segs=6, z0=0.84)
`,
  },
  {
    variant: 'shop_table_t5_palace',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_base1 = box(0.30, 0.44, 0.08, at=(-0.50, 0, 0.04))
l1_s_base2 = box(0.30, 0.44, 0.08, at=(0.50, 0, 0.04))
l2_p_col1 = cyl(0.095, 0.34, segs=8, at=(-0.50, 0, 0.25))
l2_p_col2 = cyl(0.095, 0.34, segs=8, at=(0.50, 0, 0.25))
l3_s_apron = box(1.56, 0.64, 0.05, z0=0.42)
l4_p_glass = box(1.70, 0.76, 0.075, z0=0.47) | bevel(top_rim, 0.02, segs=1)
l5_a_strip = box(1.40, 0.26, 0.014, z0=0.545)
`,
  },
  {
    variant: 'shop_counter_t5_crystal',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.82, 0.72, 0.08, z0=0)
l2_p_cabinet = box(0.76, 0.66, 0.38, z0=0.08) | bevel(vertical, 0.032, segs=1)
l2_a_trim = box(0.022, 0.48, 0.22, at=(0.394, 0, 0.27))
l3_s_deck = box(0.82, 0.72, 0.05, z0=0.46) | bevel(top_rim, 0.015, segs=1)
l4_g_case = box(0.68, 0.56, 0.24, z0=0.51) | bevel(top_rim, 0.018, segs=1)
l5_a_bar = box(0.70, 0.58, 0.03, z0=0.75)
`,
  },
  {
    variant: 'shop_decor_t5_fountain',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_basin = cyl(0.38, 0.16, segs=10, z0=0)
l2_a_pool = cyl(0.33, 0.03, segs=10, z0=0.16)
l3_p_col1 = cyl(0.11, 0.28, segs=8, z0=0.19)
l4_a_tier1 = cone(0.12, 0.26, 0.08, segs=10, z0=0.47)
l5_p_col2 = cyl(0.075, 0.20, segs=8, z0=0.55)
l6_a_tier2 = cone(0.08, 0.18, 0.07, segs=10, z0=0.75)
l7_p_orb = sphere(0.065, segs=10, at=(0, 0, 0.89))
`,
  },
  {
    variant: 'shop_stove_t5_platinum',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.76, 0.74, 0.08, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_p_hearth = box(0.68, 0.66, 0.40, z0=0.08) | bevel(vertical, 0.032, segs=1)
l2_a_door = box(0.025, 0.44, 0.24, at=(0.355, 0, 0.26))
l3_s_top = box(0.76, 0.74, 0.055, z0=0.48) | bevel(top_rim, 0.015, segs=1)
l4_i_ring = cyl(0.20, 0.025, segs=12, z0=0.535)
l5_p_pot = cyl(0.16, 0.10, segs=12, z0=0.56)
l5_a_hood = box(0.10, 0.60, 0.16, at=(-0.31, 0, 0.618))
`,
  },
  // ---- HÒM #18: ĐÀI THIÊN VĂN TINH TÚ (15.000 XU — KHUNG XANH LAM) ----
  {
    variant: 'gacha_stove_celestial_eclipse',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.78, 0.76, 0.08, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_p_kiln = box(0.70, 0.68, 0.40, z0=0.08) | bevel(vertical, 0.04, segs=1)
l2_a_star_door = box(0.024, 0.44, 0.24, at=(0.365, 0, 0.27))
l3_s_rim = box(0.78, 0.76, 0.055, z0=0.48) | bevel(top_rim, 0.016, segs=1)
l4_a_eclipse = cyl(0.23, 0.026, segs=12, z0=0.535)
l5_p_cauldron = cyl(0.16, 0.11, segs=12, z0=0.561)
l6_a_arc_hood = box(0.11, 0.62, 0.19, at=(-0.32, 0, 0.635)) | bevel(top_rim, 0.018, segs=1)
`,
  },
  {
    variant: 'gacha_decor_celestial_orb',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = cyl(0.34, 0.10, segs=10, z0=0)
l2_s_pedestal = cone(0.24, 0.15, 0.24, segs=10, z0=0.10)
l3_a_collar = cyl(0.18, 0.05, segs=10, z0=0.34)
l4_s_ring_bottom = cone(0.14, 0.27, 0.12, segs=12, z0=0.39)
l5_p_orb = sphere(0.19, segs=12, at=(0, 0, 0.71))
l6_a_crown = cone(0.09, 0.02, 0.12, segs=8, z0=0.91)
`,
  },
];
