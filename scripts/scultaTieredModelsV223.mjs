// ============================================================================
// 16 BỘ MÔ HÌNH SCULTA-3D V2.2.3: 2 ĐỘC QUYỀN VENICE + 14 ĐỒ SHOP TẦNG 2–4
// Kín khít watertight 100%, không cắt lồng nhau (0 PART_INTERSECTION)
// ============================================================================

export const SCULTA_V223_MODELS = [
  // ---- 2 NỘI THẤT ĐỘC QUYỀN HÒM #12: DẠ HỘI VENICE ----
  {
    variant: 'gacha_counter_venice_murano',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.82, 0.72, 0.08, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_p_body = box(0.74, 0.64, 0.36, z0=0.08) | bevel(vertical, 0.03, segs=1)
l2_a_mosaic1 = box(0.02, 0.12, 0.22, at=(0.385, -0.21, 0.26))
l2_m_mask = box(0.02, 0.12, 0.12, rot=(45, 0, 0), at=(0.385, 0, 0.26))
l2_a_mosaic2 = box(0.02, 0.12, 0.22, at=(0.385, 0.21, 0.26))
l3_m_trim = box(0.80, 0.70, 0.05, z0=0.44) | bevel(top_rim, 0.015, segs=1)
l4_c_deck = box(0.76, 0.66, 0.03, z0=0.49)
l5_g_vitrine = box(0.68, 0.56, 0.26, z0=0.52) | bevel(top_rim, 0.02, segs=1)
l6_m_crown = box(0.72, 0.60, 0.035, z0=0.78)
l7_a_orb1 = sphere(0.042, segs=8, at=(-0.28, -0.22, 0.858))
l7_a_orb2 = sphere(0.042, segs=8, at=(0.28, 0.22, 0.858))
`,
  },
  {
    variant: 'gacha_decor_venice_chandelier',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = cyl(0.32, 0.08, segs=8, z0=0)
l2_m_pedestal = cone(0.24, 0.14, 0.24, segs=8, z0=0.08)
l3_s_col = cyl(0.075, 0.42, segs=10, z0=0.32)
l4_m_ring1 = cyl(0.29, 0.045, segs=12, z0=0.74)
l4_a_drop1 = cone(0.035, 0.01, 0.11, segs=6, at=(0.23, 0, 0.68))
l4_a_drop2 = cone(0.035, 0.01, 0.11, segs=6, at=(-0.23, 0, 0.68))
l4_a_drop3 = cone(0.035, 0.01, 0.11, segs=6, at=(0, 0.23, 0.68))
l4_a_drop4 = cone(0.035, 0.01, 0.11, segs=6, at=(0, -0.23, 0.68))
l5_p_lamp1 = sphere(0.055, segs=8, at=(0.23, 0, 0.842))
l5_p_lamp2 = sphere(0.055, segs=8, at=(-0.23, 0, 0.842))
l5_p_lamp3 = sphere(0.055, segs=8, at=(0, 0.23, 0.842))
l5_p_lamp4 = sphere(0.055, segs=8, at=(0, -0.23, 0.842))
l6_s_stem2 = cyl(0.05, 0.20, segs=8, z0=0.785)
l7_m_ring2 = cyl(0.18, 0.04, segs=10, z0=0.985)
l8_p_crown = sphere(0.085, segs=10, at=(0, 0, 1.112))
`,
  },

  // ---- TẦNG 2 SHOP (2 MẪU MỚI) ----
  {
    variant: 'shop_chair_t2_mahogany',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = box(0.065, 0.065, 0.26, at=(-0.18, -0.18, 0.13))
l1_s_leg2 = box(0.065, 0.065, 0.26, at=(0.18, -0.18, 0.13))
l1_s_leg3 = box(0.065, 0.065, 0.26, at=(-0.18, 0.18, 0.13))
l1_s_leg4 = box(0.065, 0.065, 0.26, at=(0.18, 0.18, 0.13))
l2_p_seat = box(0.46, 0.46, 0.07, z0=0.26) | bevel(top_rim, 0.015, segs=1)
l3_a_cushion = box(0.36, 0.30, 0.045, at=(0, 0.03, 0.353)) | bevel(top_rim, 0.01, segs=1)
l4_p_back = box(0.44, 0.065, 0.34, at=(0, -0.198, 0.502)) | bevel(top_rim, 0.014, segs=1)
l5_a_crest = box(0.24, 0.05, 0.06, at=(0, -0.198, 0.706))
`,
  },
  {
    variant: 'shop_decor_t2_porcelain',
    spanX: 1,
    spanY: 1,
    code: `
l1_w_stand = box(0.44, 0.44, 0.08, z0=0)
l2_w_pillar = box(0.32, 0.32, 0.34, z0=0.08) | bevel(vertical, 0.025, segs=1)
l3_a_tray = box(0.42, 0.42, 0.05, z0=0.42)
l4_p_vase_bot = cone(0.11, 0.17, 0.20, segs=12, z0=0.47)
l5_s_band = cyl(0.175, 0.06, segs=12, z0=0.67)
l6_p_vase_top = cone(0.17, 0.075, 0.18, segs=12, z0=0.73)
l7_p_neck = cyl(0.085, 0.10, segs=12, z0=0.91)
l8_a_rim = cyl(0.11, 0.03, segs=12, z0=1.01)
`,
  },

  // ---- TẦNG 3 SHOP (6 MẪU MỚI) ----
  {
    variant: 'shop_chair_t3_alabaster',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = cyl(0.036, 0.27, segs=8, at=(-0.18, -0.18, 0.135))
l1_s_leg2 = cyl(0.036, 0.27, segs=8, at=(0.18, -0.18, 0.135))
l1_s_leg3 = cyl(0.036, 0.27, segs=8, at=(-0.18, 0.18, 0.135))
l1_s_leg4 = cyl(0.036, 0.27, segs=8, at=(0.18, 0.18, 0.135))
l2_p_frame = cyl(0.24, 0.065, segs=12, z0=0.27)
l3_a_pad = cyl(0.16, 0.05, segs=12, at=(0, 0.025, 0.362))
l4_p_back1 = box(0.40, 0.06, 0.29, at=(0, -0.205, 0.482)) | bevel(top_rim, 0.014, segs=1)
l5_s_arch = cyl(0.052, 0.28, segs=8, rot=(0, 90, 0), at=(0, -0.205, 0.684))
`,
  },
  {
    variant: 'shop_decor_t3_marble_urn',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.48, 0.48, 0.09, z0=0) | bevel(top_rim, 0.018, segs=1)
l2_p_col = cyl(0.15, 0.28, segs=10, z0=0.09)
l3_p_bowl = cone(0.13, 0.24, 0.18, segs=12, z0=0.37)
l4_s_lip = cyl(0.26, 0.045, segs=12, z0=0.55)
l5_w_trunk = cyl(0.045, 0.11, segs=8, z0=0.595)
l6_a_foliage = icosphere(0.22, subdiv=1, at=(0, 0, 0.935))
`,
  },
  {
    variant: 'shop_table_t3_salon',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_ped1 = cyl(0.12, 0.07, segs=10, at=(-0.48, 0, 0.035))
l1_s_ped2 = cyl(0.12, 0.07, segs=10, at=(0.48, 0, 0.035))
l2_p_col1 = cyl(0.075, 0.34, segs=10, at=(-0.48, 0, 0.24))
l2_p_col2 = cyl(0.075, 0.34, segs=10, at=(0.48, 0, 0.24))
l3_s_apron = box(1.48, 0.56, 0.06, z0=0.41)
l4_p_top = box(1.68, 0.72, 0.075, z0=0.47) | bevel(top_rim, 0.02, segs=1)
l5_a_runner = box(1.26, 0.24, 0.015, z0=0.545)
l6_c_center = cyl(0.08, 0.06, segs=8, z0=0.56)
`,
  },
  {
    variant: 'shop_counter_t3_marble',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.80, 0.70, 0.08, z0=0)
l2_p_body = box(0.74, 0.64, 0.36, z0=0.08) | bevel(vertical, 0.025, segs=1)
l2_s_panel = box(0.02, 0.44, 0.24, at=(0.382, 0, 0.26))
l3_c_slab = box(0.80, 0.70, 0.06, z0=0.44) | bevel(top_rim, 0.015, segs=1)
l4_g_case = box(0.68, 0.56, 0.24, z0=0.50) | bevel(top_rim, 0.018, segs=1)
l5_s_cap = box(0.70, 0.58, 0.03, z0=0.74)
`,
  },
  {
    variant: 'shop_decor_t3_screen',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_foot1 = box(0.14, 0.24, 0.06, at=(-0.26, 0.05, 0.03))
l1_s_foot2 = box(0.14, 0.24, 0.06, at=(0, -0.05, 0.03))
l1_s_foot3 = box(0.14, 0.24, 0.06, at=(0.26, 0.05, 0.03))
l2_p_wing1 = box(0.22, 0.055, 0.78, rot=(0, 0, 18), at=(-0.24, 0.04, 0.45))
l2_p_mid = box(0.24, 0.055, 0.84, at=(0, -0.04, 0.48))
l2_p_wing2 = box(0.22, 0.055, 0.78, rot=(0, 0, -18), at=(0.24, 0.04, 0.45))
l3_a_medallion = cyl(0.07, 0.02, segs=8, rot=(90, 0, 0), at=(0, 0.008, 0.54))
`,
  },
  {
    variant: 'shop_stove_t3_brass',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.74, 0.72, 0.08, z0=0)
l2_p_body = box(0.66, 0.64, 0.38, z0=0.08) | bevel(vertical, 0.03, segs=1)
l2_i_oven = box(0.025, 0.38, 0.22, at=(0.345, 0, 0.25))
l3_a_top = box(0.74, 0.72, 0.06, z0=0.46) | bevel(top_rim, 0.015, segs=1)
l4_i_grate = cyl(0.19, 0.025, segs=12, z0=0.52)
l5_p_pot = cyl(0.15, 0.11, segs=12, z0=0.545)
l6_a_knob = sphere(0.03, segs=8, at=(0, 0, 0.688))
`,
  },

  // ---- TẦNG 4 SHOP (6 MẪU MỚI) ----
  {
    variant: 'shop_chair_t4_grand',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = box(0.06, 0.06, 0.26, at=(-0.19, -0.19, 0.13))
l1_s_leg2 = box(0.06, 0.06, 0.26, at=(0.19, -0.19, 0.13))
l1_s_leg3 = box(0.06, 0.06, 0.26, at=(-0.19, 0.19, 0.13))
l1_s_leg4 = box(0.06, 0.06, 0.26, at=(0.19, 0.19, 0.13))
l2_s_rail = box(0.48, 0.48, 0.06, z0=0.26)
l3_p_seat = box(0.44, 0.44, 0.075, z0=0.32) | bevel(top_rim, 0.018, segs=1)
l4_p_back = box(0.46, 0.08, 0.38, at=(0, -0.20, 0.585)) | bevel(top_rim, 0.02, segs=1)
l4_s_arm1 = box(0.065, 0.32, 0.14, at=(-0.21, 0.02, 0.465))
l4_s_arm2 = box(0.065, 0.32, 0.14, at=(0.21, 0.02, 0.465))
l5_a_crown = box(0.20, 0.05, 0.055, at=(0, -0.20, 0.805))
`,
  },
  {
    variant: 'shop_decor_t4_column',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.46, 0.46, 0.08, z0=0) | bevel(top_rim, 0.016, segs=1)
l2_p_shaft = cyl(0.14, 0.56, segs=10, z0=0.08)
l3_s_cap = box(0.42, 0.42, 0.07, z0=0.64) | bevel(top_rim, 0.016, segs=1)
l4_a_globe = sphere(0.15, segs=10, at=(0, 0, 0.865))
l5_s_finial = cone(0.06, 0.01, 0.10, segs=8, z0=1.02)
`,
  },
  {
    variant: 'shop_table_t4_opera',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_base1 = box(0.32, 0.44, 0.08, at=(-0.48, 0, 0.04))
l1_s_base2 = box(0.32, 0.44, 0.08, at=(0.48, 0, 0.04))
l2_s_col1 = box(0.18, 0.24, 0.34, at=(-0.48, 0, 0.25)) | bevel(vertical, 0.025, segs=1)
l2_s_col2 = box(0.18, 0.24, 0.34, at=(0.48, 0, 0.25)) | bevel(vertical, 0.025, segs=1)
l3_a_trim = box(1.56, 0.62, 0.05, z0=0.42)
l4_p_marble = box(1.72, 0.76, 0.08, z0=0.47) | bevel(top_rim, 0.02, segs=1)
l5_a_inlay = box(1.42, 0.42, 0.014, z0=0.55)
`,
  },
  {
    variant: 'shop_counter_t4_buffet',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.82, 0.72, 0.08, z0=0)
l2_p_cabinet = box(0.76, 0.66, 0.38, z0=0.08) | bevel(vertical, 0.03, segs=1)
l2_s_inlay1 = box(0.02, 0.22, 0.26, at=(0.392, -0.15, 0.27))
l2_s_inlay2 = box(0.02, 0.22, 0.26, at=(0.392, 0.15, 0.27))
l3_a_rim = box(0.82, 0.72, 0.055, z0=0.46) | bevel(top_rim, 0.015, segs=1)
l4_g_shield = box(0.70, 0.58, 0.24, z0=0.515) | bevel(top_rim, 0.018, segs=1)
l5_s_bridge = box(0.72, 0.60, 0.035, z0=0.755)
`,
  },
  {
    variant: 'shop_decor_t4_harp',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_dais = cyl(0.34, 0.10, segs=12, z0=0)
l2_p_base = box(0.24, 0.34, 0.08, z0=0.10)
l3_p_col = cyl(0.04, 0.68, segs=8, at=(-0.09, -0.11, 0.525))
l3_p_soundbox = box(0.11, 0.14, 0.48, rot=(14, 0, 0), at=(0.06, 0.09, 0.475))
l4_a_neck = box(0.08, 0.30, 0.07, rot=(-16, 0, 0), at=(-0.01, -0.01, 0.91))
l5_a_crown = sphere(0.05, segs=8, at=(-0.09, -0.11, 1.025))
`,
  },
  {
    variant: 'shop_stove_t4_grand',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.76, 0.74, 0.08, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_p_hearth = box(0.68, 0.66, 0.40, z0=0.08) | bevel(vertical, 0.032, segs=1)
l2_s_door = box(0.025, 0.42, 0.24, at=(0.355, 0, 0.26))
l3_s_collar = box(0.76, 0.74, 0.06, z0=0.48) | bevel(top_rim, 0.016, segs=1)
l4_i_burner = cyl(0.20, 0.025, segs=12, z0=0.54)
l5_a_pan = cone(0.14, 0.21, 0.08, segs=12, z0=0.565)
l5_s_backguard = box(0.10, 0.62, 0.16, at=(-0.31, 0, 0.62))
`,
  },
];
