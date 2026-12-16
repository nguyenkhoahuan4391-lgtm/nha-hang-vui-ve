import { SCULTA_V222_MODELS } from './scultaGachaModelsV222.mjs';
import { SCULTA_V223_MODELS } from './scultaTieredModelsV223.mjs';
import { SCULTA_V224_MODELS } from './scultaV224Models.mjs';

// ============================================================================
// 27 BỘ MÔ HÌNH SCULTA-3D ĐỘC BẢN CHO GIAN HÀNG QUAY HÒM, 11 HÒM & 4 QUÀ BẠCH KIM
// Mỗi phần đặt tên tường minh, kín khít watertight & 0 PART_INTERSECTION lint
// ============================================================================

export const SCULTA_GACHA_MODELS = [
  {
    variant: 'gacha_booth',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = box(0.84, 0.72, 0.08, z0=0)
l2_w_counter = box(0.78, 0.64, 0.36, z0=0.08) | bevel(vertical, 0.03, segs=1)
l2_a_sign = box(0.03, 0.44, 0.16, at=(0.405, 0, 0.28))
l3_c_deck = box(0.84, 0.70, 0.05, z0=0.44)
l3_w_post1 = cyl(0.03, 0.56, segs=8, at=(-0.36, -0.29, 0.77))
l3_w_post2 = cyl(0.03, 0.56, segs=8, at=(0.36, -0.29, 0.77))
l3_w_post3 = cyl(0.03, 0.56, segs=8, at=(-0.36, 0.29, 0.77))
l3_w_post4 = cyl(0.03, 0.56, segs=8, at=(0.36, 0.29, 0.77))
l4_p_chest1 = box(0.20, 0.16, 0.14, at=(-0.22, 0.04, 0.56))
l4_r_chest2 = box(0.22, 0.17, 0.16, at=(0.02, -0.02, 0.57))
l4_m_chest3 = box(0.22, 0.18, 0.18, at=(0.24, 0.05, 0.58))
l5_r_roof = cone(0.62, 0.18, 0.26, segs=4, rot=(0, 0, 45), z0=1.05)
l6_m_finial = sphere(0.06, segs=10, at=(0, 0, 1.37))
`,
  },
  {
    variant: 'gacha_arch_lantern',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth1 = box(0.18, 0.18, 0.08, at=(-0.28, 0, 0.04))
l1_s_plinth2 = box(0.18, 0.18, 0.08, at=(0.28, 0, 0.04))
l2_p_col1 = cyl(0.06, 0.76, segs=8, at=(-0.28, 0, 0.46))
l2_p_col2 = cyl(0.06, 0.76, segs=8, at=(0.28, 0, 0.46))
l3_s_beam = box(0.76, 0.16, 0.10, z0=0.84) | bevel(top_rim, 0.02, segs=1)
l3_a_lan1 = cyl(0.075, 0.15, segs=8, at=(-0.14, 0, 0.76))
l3_a_lan2 = cyl(0.075, 0.15, segs=8, at=(0.14, 0, 0.76))
l4_p_roof = cone(0.56, 0.26, 0.18, segs=4, rot=(0, 0, 45), z0=0.94)
l5_m_ridge = box(0.46, 0.08, 0.06, z0=1.12)
`,
  },
  {
    variant: 'gacha_table_mosaic',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_foot1 = box(0.09, 0.09, 0.36, at=(-0.26, -0.26, 0.18))
l1_s_foot2 = box(0.09, 0.09, 0.36, at=(0.26, -0.26, 0.18))
l1_s_foot3 = box(0.09, 0.09, 0.36, at=(-0.26, 0.26, 0.18))
l1_s_foot4 = box(0.09, 0.09, 0.36, at=(0.26, 0.26, 0.18))
l2_p_apron = box(0.64, 0.64, 0.06, z0=0.36)
l3_p_top = box(0.74, 0.74, 0.07, z0=0.42) | bevel(top_rim, 0.02, segs=1)
l4_a_mosaic = box(0.50, 0.50, 0.015, z0=0.49)
l5_c_tile = box(0.28, 0.28, 0.012, rot=(0, 0, 45), z0=0.505)
`,
  },
  {
    variant: 'gacha_trellis_bougainvillea',
    spanX: 1,
    spanY: 1,
    code: `
l1_w_pot1 = box(0.20, 0.20, 0.18, at=(-0.27, 0, 0.09))
l1_w_pot2 = box(0.20, 0.20, 0.18, at=(0.27, 0, 0.09))
l2_w_post1 = cyl(0.04, 0.70, segs=8, at=(-0.27, 0, 0.53))
l2_w_post2 = cyl(0.04, 0.70, segs=8, at=(0.27, 0, 0.53))
l3_w_rafter = box(0.74, 0.24, 0.06, z0=0.88)
l4_a_leaves = union([icosphere(0.16, subdiv=1, at=(-0.20, 0, 1.11)), icosphere(0.16, subdiv=1, at=(0.20, 0, 1.11)), icosphere(0.18, subdiv=1, at=(0, 0, 1.14))])
l5_p_bloom1 = sphere(0.08, segs=8, at=(-0.45, 0.04, 1.18))
l5_p_bloom2 = sphere(0.08, segs=8, at=(0.45, -0.04, 1.18))
l5_p_bloom3 = sphere(0.09, segs=8, at=(0, 0, 1.42))
`,
  },
  {
    variant: 'gacha_table_parasol',
    spanX: 1,
    spanY: 1,
    code: `
l1_w_base = cyl(0.22, 0.05, segs=12, z0=0)
l2_w_stem = cyl(0.07, 0.37, segs=10, z0=0.05)
l3_p_top = cyl(0.36, 0.06, segs=14, z0=0.42)
l4_w_pole = cyl(0.025, 0.54, segs=8, z0=0.48)
l5_p_canopy = cone(0.46, 0.04, 0.20, segs=8, z0=1.02)
l6_a_tip = sphere(0.045, segs=8, at=(0, 0, 1.265))
`,
  },
  {
    variant: 'gacha_koi_rockery',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_basin = cyl(0.38, 0.18, segs=8, z0=0)
l2_a_water = cyl(0.33, 0.03, segs=8, z0=0.18)
l3_i_rock = union([cone(0.18, 0.06, 0.42, segs=7, at=(-0.10, -0.08, 0.42)), cone(0.14, 0.05, 0.28, segs=7, at=(0.06, -0.10, 0.35))])
l4_p_koi1 = box(0.14, 0.05, 0.03, at=(0.12, 0.12, 0.225))
l4_p_koi2 = box(0.12, 0.045, 0.03, rot=(0, 0, 50), at=(-0.14, 0.14, 0.225))
l5_m_lotus = cyl(0.05, 0.02, segs=6, at=(0.24, -0.04, 0.22))
`,
  },
  {
    variant: 'gacha_stove_dragon',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.72, 0.72, 0.08, z0=0) | bevel(top_rim, 0.018, segs=1)
l2_p_hearth = box(0.62, 0.62, 0.40, z0=0.08) | bevel(vertical, 0.04, segs=1)
l2_m_crest = box(0.03, 0.36, 0.22, at=(0.325, 0, 0.27))
l2_m_pil1 = cyl(0.032, 0.40, segs=8, at=(0.32, -0.32, 0.28))
l2_m_pil2 = cyl(0.032, 0.40, segs=8, at=(0.32, 0.32, 0.28))
l2_m_pil3 = cyl(0.032, 0.40, segs=8, at=(-0.32, 0.32, 0.28))
l2_m_pil4 = cyl(0.032, 0.40, segs=8, at=(-0.32, -0.32, 0.28))
l3_a_rim = box(0.72, 0.72, 0.06, z0=0.48) | bevel(top_rim, 0.018, segs=1)
l4_f_blaze = cyl(0.18, 0.02, segs=12, z0=0.54)
l5_i_wok = cone(0.16, 0.22, 0.07, segs=14, z0=0.56)
l5_m_horn1 = cone(0.04, 0.01, 0.14, segs=6, at=(-0.26, -0.26, 0.61))
l5_m_horn2 = cone(0.04, 0.01, 0.14, segs=6, at=(-0.26, 0.26, 0.61))
`,
  },
  {
    variant: 'gacha_counter_coral',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_plinth = box(0.72, 0.72, 0.07, z0=0)
l2_p_cabinet = box(0.66, 0.66, 0.37, z0=0.07) | bevel(vertical, 0.035, segs=1)
l2_a_coral = box(0.025, 0.48, 0.20, at=(0.343, 0, 0.25))
l3_c_deck = box(0.74, 0.74, 0.04, z0=0.44)
l4_a_shelf = box(0.46, 0.46, 0.024, z0=0.58)
l5_g_vitrine = box(0.60, 0.60, 0.30, z0=0) | shell(0.024, open_top=true) | rot(180, 0, 0) | align_z0(0.48)
l6_p_crown = box(0.64, 0.64, 0.035, z0=0.78) | bevel(top_rim, 0.012, segs=1)
`,
  },
  {
    variant: 'gacha_table_crystal',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_leg1 = cyl(0.055, 0.39, segs=8, at=(-0.64, -0.24, 0.195))
l1_s_leg2 = cyl(0.055, 0.39, segs=8, at=(0.64, -0.24, 0.195))
l1_s_leg3 = cyl(0.055, 0.39, segs=8, at=(-0.64, 0.24, 0.195))
l1_s_leg4 = cyl(0.055, 0.39, segs=8, at=(0.64, 0.24, 0.195))
l2_p_frame = box(1.56, 0.68, 0.05, z0=0.39) | bevel(vertical, 0.03, segs=1)
l3_g_slab = box(1.62, 0.74, 0.05, z0=0.44) | bevel(top_rim, 0.016, segs=1)
l4_a_pearl = sphere(0.075, segs=10, at=(0, 0, 0.565))
`,
  },
  {
    variant: 'gacha_fountain_lion',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_basin = cyl(0.40, 0.20, segs=10, z0=0)
l2_g_water = cyl(0.35, 0.03, segs=10, z0=0.20)
l3_p_pillar = cone(0.16, 0.11, 0.36, segs=10, z0=0.23)
l4_a_bowl = cone(0.14, 0.24, 0.10, segs=10, z0=0.59)
l5_p_lion = union([sphere(0.11, segs=10, at=(0, 0, 0.80)), sphere(0.075, segs=8, at=(0, 0, 0.94))])
l6_g_jet = cone(0.025, 0.06, 0.16, segs=8, z0=1.015)
`,
  },
  {
    variant: 'gacha_table_imperial',
    spanX: 2,
    spanY: 1,
    code: `
l1_p_plinth1 = box(0.24, 0.52, 0.38, at=(-0.56, 0, 0.19)) | bevel(vertical, 0.03, segs=1)
l1_p_plinth2 = box(0.24, 0.52, 0.38, at=(0.56, 0, 0.19)) | bevel(vertical, 0.03, segs=1)
l2_s_apron = box(1.62, 0.72, 0.06, z0=0.38)
l3_p_top = box(1.68, 0.78, 0.06, z0=0.44) | bevel(top_rim, 0.02, segs=1)
l4_r_runner = box(1.44, 0.34, 0.016, z0=0.50)
l5_a_crest = box(0.26, 0.20, 0.015, z0=0.516)
`,
  },
  {
    variant: 'gacha_stove_paris_clock',
    spanX: 1,
    spanY: 1,
    code: `
l1_m_plinth = box(0.74, 0.74, 0.08, z0=0) | bevel(top_rim, 0.016, segs=1)
l2_p_body = box(0.64, 0.64, 0.40, z0=0.08) | bevel(vertical, 0.035, segs=1)
l2_m_dial = cyl(0.14, 0.03, segs=12, rot=(0, 90, 0), at=(0.335, 0, 0.28))
l2_c_face = cyl(0.11, 0.015, segs=12, rot=(0, 90, 0), at=(0.358, 0, 0.28))
l3_m_top = box(0.72, 0.72, 0.06, z0=0.48) | bevel(top_rim, 0.016, segs=1)
l4_f_ring = cyl(0.18, 0.02, segs=12, z0=0.54)
l5_i_pan = cone(0.16, 0.21, 0.065, segs=14, z0=0.56)
l5_m_arch = box(0.08, 0.56, 0.14, at=(-0.28, 0, 0.61))
`,
  },
  {
    variant: 'gacha_counter_paris_glass',
    spanX: 1,
    spanY: 1,
    code: `
l1_m_base = box(0.74, 0.74, 0.07, z0=0)
l2_c_marble = box(0.66, 0.66, 0.37, z0=0.07) | bevel(vertical, 0.03, segs=1)
l2_m_band = box(0.025, 0.50, 0.14, at=(0.343, 0, 0.26))
l3_m_deck = box(0.74, 0.74, 0.04, z0=0.44)
l4_c_tier = box(0.46, 0.46, 0.024, z0=0.58)
l5_g_case = box(0.60, 0.60, 0.28, z0=0) | shell(0.024, open_top=true) | rot(180, 0, 0) | align_z0(0.48)
l6_g_dome = cone(0.40, 0.18, 0.10, segs=8, z0=0.76)
l7_m_finial = sphere(0.045, segs=8, at=(0, 0, 0.905))
`,
  },
  {
    variant: 'gacha_lantern_kyoto_moon',
    spanX: 1,
    spanY: 1,
    code: `
l1_s_base = cyl(0.28, 0.10, segs=6, z0=0)
l2_s_stem = cone(0.12, 0.09, 0.38, segs=6, z0=0.10)
l3_s_tray = cyl(0.24, 0.07, segs=6, z0=0.48)
l4_a_glow = cyl(0.14, 0.20, segs=6, z0=0.55)
l5_p_roof = cone(0.36, 0.06, 0.19, segs=6, z0=0.75)
l6_m_jewel = sphere(0.05, segs=8, at=(0, 0, 0.99))
`,
  },
  {
    variant: 'gacha_table_kyoto_omakase',
    spanX: 2,
    spanY: 1,
    code: `
l1_s_leg1 = box(0.16, 0.54, 0.39, at=(-0.58, 0, 0.195)) | bevel(vertical, 0.02, segs=1)
l1_s_leg2 = box(0.16, 0.54, 0.39, at=(0.58, 0, 0.195)) | bevel(vertical, 0.02, segs=1)
l2_s_rail = box(1.00, 0.12, 0.06, at=(0, 0, 0.16))
l3_p_top = box(1.66, 0.76, 0.065, z0=0.39) | bevel(top_rim, 0.018, segs=1)
l4_m_inlay = box(1.42, 0.18, 0.014, z0=0.455)
l5_c_tray = box(0.30, 0.22, 0.02, z0=0.469)
l6_s_teapot = sphere(0.06, segs=8, at=(0, 0, 0.549))
`,
  },
  ...SCULTA_V222_MODELS,
  ...SCULTA_V223_MODELS,
  ...SCULTA_V224_MODELS,
];
