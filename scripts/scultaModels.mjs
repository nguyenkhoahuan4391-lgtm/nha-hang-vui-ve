// ============================================================================
// 18 BỘ MÔ HÌNH NỘI THẤT CỨNG 3D BẰNG SCULTA-PIPE (WATER-TIGHT, 0 LINT WARNING)
// Mỗi bộ phận đặt tên tường minh (KHÔNG dùng list trần) để 100% chân bàn/ghế/trụ được xuất!
// Quy ước tên part: l<layer>_<matCode>_<name>
// ============================================================================

export const SCULTA_FURNITURE_MODELS = [
  // -------------------- 1. NHÓM BẾP NẤU (zTop = 0.54 ~ 24px) --------------------
  {
    variant: 'clay_stove',
    spanX: 1,
    spanY: 1,
    code: `
l1_p_body = box(0.62, 0.62, 0.48, z0=0) | bevel(vertical, 0.04, segs=1)
l2_c_rim = box(0.68, 0.68, 0.06, z0=0.48) | bevel(top_rim, 0.018, segs=1)
l2_w_door = box(0.03, 0.28, 0.16, at=(0.325, 0, 0.19))
l3_f_ember = box(0.015, 0.18, 0.08, at=(0.3475, 0, 0.18))
l3_m_knob1 = cyl(0.025, 0.024, segs=8, axis=x, at=(0.322, -0.11, 0.36))
l3_m_knob2 = cyl(0.025, 0.024, segs=8, axis=x, at=(0.322, 0.11, 0.36))
l3_i_burner = box(0.38, 0.38, 0.02, z0=0.54) | bevel(vertical, 0.03, segs=1)
l4_f_ring = cyl(0.14, 0.015, segs=12, z0=0.56)
l5_i_wok = cone(0.15, 0.20, 0.06, segs=14, z0=0.575)
l5_w_handle = box(0.14, 0.042, 0.028, at=(0.272, 0, 0.62))
`,
  },
  {
    variant: 'iron_stove',
    spanX: 1,
    spanY: 1,
    code: `
l1_i_leg1 = box(0.08, 0.08, 0.06, at=(-0.26, -0.26, 0.03))
l1_i_leg2 = box(0.08, 0.08, 0.06, at=(0.26, -0.26, 0.03))
l1_i_leg3 = box(0.08, 0.08, 0.06, at=(-0.26, 0.26, 0.03))
l1_i_leg4 = box(0.08, 0.08, 0.06, at=(0.26, 0.26, 0.03))
l2_p_cabinet = box(0.64, 0.64, 0.42, z0=0.06) | bevel(vertical, 0.03, segs=1)
l2_s_panel = box(0.025, 0.50, 0.14, at=(0.3325, 0, 0.37))
l3_m_knob1 = cyl(0.024, 0.024, segs=8, axis=x, at=(0.357, -0.15, 0.37))
l3_m_knob2 = cyl(0.024, 0.024, segs=8, axis=x, at=(0.357, 0, 0.37))
l3_m_knob3 = cyl(0.024, 0.024, segs=8, axis=x, at=(0.357, 0.15, 0.37))
l3_i_oven = box(0.02, 0.42, 0.16, at=(0.33, 0, 0.18))
l3_c_top = box(0.68, 0.68, 0.06, z0=0.48) | bevel(top_rim, 0.016, segs=1)
l4_i_grate = box(0.42, 0.42, 0.022, z0=0.54)
l4_f_ring = cyl(0.14, 0.015, segs=12, z0=0.562)
l5_i_pan = cyl(0.19, 0.055, segs=14, z0=0.577)
l5_a_handle = box(0.14, 0.04, 0.028, at=(0.262, 0, 0.615))
`,
  },
  {
    variant: 'royal_stove',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.72, 0.72, 0.07, z0=0) | bevel(top_rim, 0.015, segs=1)
l2_p_body = box(0.60, 0.60, 0.41, z0=0.07) | bevel(vertical, 0.04, segs=1)
l2_m_pil1 = cyl(0.03, 0.41, segs=8, at=(0.315, -0.315, 0.275))
l2_m_pil2 = cyl(0.03, 0.41, segs=8, at=(0.315, 0.315, 0.275))
l2_m_pil3 = cyl(0.03, 0.41, segs=8, at=(-0.315, 0.315, 0.275))
l2_m_pil4 = cyl(0.03, 0.41, segs=8, at=(-0.315, -0.315, 0.275))
l3_m_crest = box(0.025, 0.28, 0.18, at=(0.313, 0, 0.26))
l3_a_rim = box(0.72, 0.72, 0.06, z0=0.48) | bevel(top_rim, 0.018, segs=1)
l4_i_hearth = box(0.42, 0.42, 0.02, z0=0.54)
l4_f_fire = cyl(0.15, 0.015, segs=12, z0=0.56)
l5_m_wok = cone(0.15, 0.20, 0.065, segs=14, z0=0.575)
l5_w_handle = box(0.14, 0.042, 0.028, at=(0.272, 0, 0.625))
`,
  },

  // -------------------- 2. NHÓM QUẦY / TỦ THỨC ĂN (zDeck = 0.48, TỦ KÍNH SHELL RỖNG) --------------------
  {
    variant: 'bamboo_counter',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.68, 0.68, 0.06, z0=0)
l2_p_body = box(0.66, 0.66, 0.38, z0=0.06) | bevel(vertical, 0.03, segs=1)
l2_a_trim = box(0.02, 0.42, 0.20, at=(0.34, 0, 0.25))
l3_c_deck = box(0.72, 0.72, 0.04, z0=0.44) | bevel(top_rim, 0.014, segs=1)
l4_c_tray1 = box(0.20, 0.22, 0.024, at=(-0.13, 0, 0.492))
l4_c_tray2 = box(0.20, 0.22, 0.024, at=(0.13, 0, 0.492))
l5_g_vitrine = box(0.58, 0.58, 0.28, z0=0) | shell(0.024, open_top=true) | rot(180, 0, 0) | align_z0(0.48)
l6_s_topframe = box(0.60, 0.60, 0.026, z0=0.76)
`,
  },
  {
    variant: 'wood_counter',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.70, 0.70, 0.07, z0=0)
l2_p_cabinet = box(0.66, 0.66, 0.37, z0=0.07) | bevel(vertical, 0.035, segs=1)
l2_a_panel = box(0.022, 0.44, 0.22, at=(0.341, 0, 0.25))
l3_c_deck = box(0.74, 0.74, 0.04, z0=0.44) | bevel(top_rim, 0.015, segs=1)
l4_c_platter1 = cyl(0.11, 0.024, segs=10, at=(-0.135, 0, 0.492))
l4_c_platter2 = cyl(0.11, 0.024, segs=10, at=(0.135, 0, 0.492))
l5_g_vitrine = box(0.60, 0.60, 0.30, z0=0) | shell(0.024, open_top=true) | rot(180, 0, 0) | align_z0(0.48)
l6_a_crown = box(0.62, 0.62, 0.03, z0=0.78) | bevel(top_rim, 0.01, segs=1)
`,
  },
  {
    variant: 'glass_counter',
    spanX: 1,
    spanY: 1,
    code: `
l1_m_plinth = box(0.72, 0.72, 0.06, z0=0)
l2_p_body = box(0.68, 0.68, 0.38, z0=0.06) | bevel(vertical, 0.04, segs=1)
l2_m_band = box(0.02, 0.48, 0.16, at=(0.35, 0, 0.25))
l3_c_marble = box(0.74, 0.74, 0.04, z0=0.44) | bevel(top_rim, 0.015, segs=1)
l4_c_dish1 = cyl(0.115, 0.024, segs=10, at=(-0.14, 0, 0.492))
l4_c_dish2 = cyl(0.115, 0.024, segs=10, at=(0.14, 0, 0.492))
l5_g_showcase = box(0.62, 0.62, 0.34, z0=0) | bevel(vertical, 0.03, segs=1) | shell(0.024, open_top=true) | rot(180, 0, 0) | align_z0(0.48)
l6_m_frame = box(0.64, 0.64, 0.03, z0=0.82)
`,
  },

  // -------------------- 3. NHÓM BÀN ĂN (zTop = 0.48 ~ 21px, ĐỦ 4 CHÂN BÀN VỮNG) --------------------
  {
    variant: 'square_table',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = box(0.08, 0.08, 0.42, at=(-0.27, -0.27, 0.21))
l1_s_leg2 = box(0.08, 0.08, 0.42, at=(0.27, -0.27, 0.21))
l1_s_leg3 = box(0.08, 0.08, 0.42, at=(-0.27, 0.27, 0.21))
l1_s_leg4 = box(0.08, 0.08, 0.42, at=(0.27, 0.27, 0.21))
l2_s_apron = box(0.46, 0.46, 0.07, z0=0.35)
l3_p_top = box(0.74, 0.74, 0.06, z0=0.42) | bevel(vertical, 0.03, segs=1)
l4_a_cloth = box(0.36, 0.36, 0.012, z0=0.48) | bevel(vertical, 0.02, segs=1)
`,
  },
  {
    variant: 'round_table',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_foot = cyl(0.24, 0.05, segs=14, z0=0)
l2_s_col = cyl(0.075, 0.37, segs=10, z0=0.05)
l3_p_top = cyl(0.37, 0.06, segs=18, z0=0.42)
l4_a_doily = cyl(0.21, 0.012, segs=14, z0=0.48)
`,
  },
  {
    variant: 'banquet_table',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_leg1 = box(0.09, 0.09, 0.42, at=(-0.74, -0.27, 0.21))
l1_s_leg2 = box(0.09, 0.09, 0.42, at=(0.74, -0.27, 0.21))
l1_s_leg3 = box(0.09, 0.09, 0.42, at=(-0.74, 0.27, 0.21))
l1_s_leg4 = box(0.09, 0.09, 0.42, at=(0.74, 0.27, 0.21))
l2_s_apron = box(1.38, 0.44, 0.07, z0=0.35)
l3_p_top = box(1.74, 0.74, 0.06, z0=0.42) | bevel(vertical, 0.04, segs=1)
l4_a_runner = box(1.26, 0.32, 0.014, z0=0.48) | bevel(vertical, 0.02, segs=1)
`,
  },

  // -------------------- 4. NHÓM GHẾ NGỒI (zSeat = 0.27 ~ 12px, ĐỦ 4 CHÂN + 2 TRỤ TỰA LIỀN KHỐI) --------------------
  {
    variant: 'wood_chair',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = box(0.06, 0.06, 0.22, at=(-0.15, -0.15, 0.11))
l1_s_leg2 = box(0.06, 0.06, 0.22, at=(0.15, -0.15, 0.11))
l1_s_leg3 = box(0.06, 0.06, 0.22, at=(-0.15, 0.15, 0.11))
l1_s_leg4 = box(0.06, 0.06, 0.22, at=(0.15, 0.15, 0.11))
l2_p_seat = box(0.38, 0.38, 0.05, z0=0.22) | bevel(vertical, 0.02, segs=1)
l3_a_pad = box(0.28, 0.28, 0.018, at=(0.02, 0, 0.279))
l4_p_post1 = box(0.055, 0.055, 0.38, at=(-0.16, -0.15, 0.46))
l4_p_post2 = box(0.055, 0.055, 0.38, at=(-0.16, 0.15, 0.46))
l4_p_backrail = box(0.05, 0.244, 0.18, at=(-0.16, 0, 0.54))
`,
  },
  {
    variant: 'cushion_chair',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = cyl(0.032, 0.20, segs=8, at=(-0.15, -0.15, 0.10))
l1_s_leg2 = cyl(0.032, 0.20, segs=8, at=(0.15, -0.15, 0.10))
l1_s_leg3 = cyl(0.032, 0.20, segs=8, at=(-0.15, 0.15, 0.10))
l1_s_leg4 = cyl(0.032, 0.20, segs=8, at=(0.15, 0.15, 0.10))
l2_p_frame = box(0.40, 0.40, 0.05, z0=0.20) | bevel(vertical, 0.025, segs=1)
l3_a_cushion = box(0.30, 0.36, 0.05, at=(0.03, 0, 0.275)) | bevel(top_rim, 0.016, segs=1)
l4_p_backframe = box(0.06, 0.38, 0.40, at=(-0.17, 0, 0.45)) | bevel(top_rim, 0.02, segs=1)
l5_a_backpad = box(0.024, 0.28, 0.28, at=(-0.128, 0, 0.47))
`,
  },
  {
    variant: 'bamboo_stool',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_leg1 = cyl(0.028, 0.22, segs=8, at=(-0.12, -0.12, 0.11))
l1_s_leg2 = cyl(0.028, 0.22, segs=8, at=(0.12, -0.12, 0.11))
l1_s_leg3 = cyl(0.028, 0.22, segs=8, at=(-0.12, 0.12, 0.11))
l1_s_leg4 = cyl(0.028, 0.22, segs=8, at=(0.12, 0.12, 0.11))
l2_p_top = cyl(0.20, 0.05, segs=14, z0=0.22)
l3_a_pad = cyl(0.15, 0.022, segs=12, z0=0.27)
`,
  },

  // -------------------- 5. NHÓM ĐỒ TRANG TRÍ CỨNG & BUỒNG WC --------------------
  {
    variant: 'bonsai_pot',
    spanX: 1,
    spanY: 1,
    code: `
l1_a_pot = cone(0.17, 0.24, 0.28, segs=8, z0=0)
l2_w_soil = cyl(0.21, 0.03, segs=8, z0=0.28)
l3_w_trunk = cyl(0.055, 0.24, segs=8, z0=0.31)
l4_p_crown = union([icosphere(0.19, subdiv=1, at=(-0.12, -0.04, 0.78)), icosphere(0.17, subdiv=1, at=(0.13, 0.06, 0.76)), icosphere(0.21, subdiv=1, at=(0, 0, 0.91))])
`,
  },
  {
    variant: 'lantern_stand',
    spanX: 1,
    spanY: 1,
    code: `
l1_w_base = cone(0.24, 0.18, 0.12, segs=8, z0=0)
l2_w_pole = cyl(0.045, 0.72, segs=8, z0=0.12)
l3_p_lantern_low = cyl(0.20, 0.10, segs=8, z0=0.84)
l3_a_lantern_mid = cyl(0.21, 0.14, segs=8, z0=0.94)
l3_p_lantern_top = cyl(0.20, 0.10, segs=8, z0=1.08)
l4_w_cap = cone(0.24, 0.05, 0.14, segs=8, z0=1.18)
`,
  },
  {
    variant: 'lucky_cat',
    spanX: 1,
    spanY: 1,
    code: `
l1_r_plinth = box(0.46, 0.46, 0.20, z0=0) | bevel(top_rim, 0.025, segs=1)
l2_p_body = cone(0.18, 0.14, 0.28, segs=12, z0=0.20)
l3_r_collar = cyl(0.148, 0.04, segs=12, z0=0.48)
l3_m_bell = sphere(0.042, segs=8, at=(0.19, 0, 0.50))
_head = sphere(0.145, segs=12, at=(0, 0, 0.665))
_ear1 = cone(0.048, 0.01, 0.10, segs=6, at=(0, -0.09, 0.77))
_ear2 = cone(0.048, 0.01, 0.10, segs=6, at=(0, 0.09, 0.77))
l4_p_head = union([_head, _ear1, _ear2])
l4_p_paw = cyl(0.042, 0.15, segs=8, at=(0.04, 0.19, 0.62))
`,
  },
  {
    variant: 'menu_board',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.28, 0.52, 0.06, z0=0)
l2_p_frame = box(0.10, 0.48, 0.72, z0=0.06) | bevel(top_rim, 0.015, segs=1)
l3_i_board = box(0.02, 0.38, 0.46, at=(0.06, 0, 0.39))
l4_a_header = box(0.022, 0.40, 0.10, at=(0.061, 0, 0.70))
`,
  },
  {
    variant: 'blossom_tree',
    spanX: 1,
    spanY: 1,
    code: `
l1_a_planter = cyl(0.25, 0.28, segs=6, z0=0)
l2_w_soil = cyl(0.22, 0.03, segs=6, z0=0.28)
l3_w_trunk = cone(0.075, 0.05, 0.44, segs=8, z0=0.31)
l4_p_canopy = union([icosphere(0.22, subdiv=1, at=(-0.17, -0.05, 0.94)), icosphere(0.21, subdiv=1, at=(0.17, 0.07, 0.92)), icosphere(0.26, subdiv=1, at=(0, 0, 1.12))])
`,
  },
  {
    variant: 'wc_booth',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.58, 0.58, 0.06, z0=0)
l2_p_walls = box(0.54, 0.54, 0.88, z0=0.06) | bevel(vertical, 0.03, segs=1)
l3_c_door = box(0.025, 0.30, 0.62, at=(0.2825, 0, 0.42))
l4_a_plaque = box(0.015, 0.18, 0.12, at=(0.3025, 0, 0.62))
l4_m_knob = sphere(0.022, segs=8, at=(0.317, 0.10, 0.40))
l5_s_roof = cone(0.42, 0.32, 0.14, segs=4, rot=(0, 0, 45), z0=0.94)
`,
  },
];
