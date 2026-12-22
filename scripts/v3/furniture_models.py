"""Lot 3 Blender 3D Model Builders v3.1.0 (Part 1: Stoves, Counters, Tables, Chairs, WC).

Upgrades over v3.0.0:
- High-detail PBR geometry: stepped toe-kick plinths, recessed wood/tile front panels, chamfered
  stainless/brass corner rails, crystal-clear showcase vitrine glass with interior shelf & gleam
- Dedicated WoodPlank & StoneMarble PBR shaders (zero flat plain boxes!)
- Exact 3D FoodSocket Empty attached on EVERY stove, counter, and table for pixel-perfect food placement
- ALL chairs (T1-T5) strictly face +X (backrest at -X) so rot 0..3 aligns 100% with seated Chibis
"""
import math
from v3_studio_core import (
    add_box,
    add_cyl,
    add_dome,
    add_food_socket,
    add_sphere,
    add_torus,
    blend_hex,
    make_mat,
)


def blend_hex_mat(hex_a: str, hex_b: str, t: float, kind: str):
    return make_mat(blend_hex(hex_a, hex_b, t), kind)


def build_stove_model(item: dict) -> list:
    objs = []
    v = item["visualVariant"]
    body_kind = "ceramic" if ("clay" in v or "porcelain" in v) else "metal" if ("iron" in v or "platinum" in v or "steel" in v) else "wood"
    m1 = make_mat(item["primaryColor"], body_kind)
    m2 = make_mat(item["secondaryColor"], "stone")
    ma = make_mat(item["accentColor"], "platinum" if ("platinum" in v or "celestial" in v or "eternal" in v) else "gold")
    m_steel = make_mat("#94A3B8", "metal")
    m_dark = make_mat("#1C1917", "metal")
    m_fire = make_mat("#FB923C", "flame", emission=1.8)
    m_pot = make_mat("#334155", "metal")

    # Stepped recessed toe-kick plinth + main oven body + corner metal rails
    objs.append(add_box(0.0, 0.0, 0.0, 0.80, 0.78, 0.075, m_dark, bevel=0.015))
    objs.append(add_box(0.0, 0.0, 0.07, 0.86, 0.84, 0.04, m_steel, bevel=0.012))
    objs.append(add_box(0.0, 0.0, 0.10, 0.82, 0.80, 0.44, m1, bevel=0.024))
    for cx in (-0.40, 0.40):
        for cy in (-0.39, 0.39):
            objs.append(add_box(cx, cy, 0.10, 0.055, 0.055, 0.45, ma, bevel=0.012))

    # Detailed front oven door (+X face): recessed dark frame + glowing hearth + brass handle bar
    objs.append(add_box(0.415, 0.0, 0.14, 0.045, 0.54, 0.32, m2, bevel=0.014))
    objs.append(add_box(0.432, 0.0, 0.17, 0.032, 0.40, 0.21, m_dark, bevel=0.010))
    objs.append(add_box(0.442, 0.0, 0.19, 0.024, 0.32, 0.15, m_fire, bevel=0.008))
    objs.append(add_cyl(0.455, 0.0, 0.42, 0.014, 0.014, 0.36, ma, verts=10, bevel=0.004, rot_xyz=(math.radians(90), 0.0, 0.0)))

    # Control fascia panel + 3 sculpted brass temperature knobs
    objs.append(add_box(0.42, 0.0, 0.47, 0.04, 0.68, 0.07, m_steel, bevel=0.01))
    for ky in (-0.22, 0.0, 0.22):
        objs.append(add_cyl(0.445, ky, 0.505, 0.030, 0.026, 0.036, ma, verts=14, bevel=0.006, rot_xyz=(0.0, math.radians(90), 0.0)))

    # Heavy beveled marble/cast-iron stove top + burner spider grate + polished wok
    objs.append(add_box(0.0, 0.0, 0.54, 0.88, 0.86, 0.065, m2, bevel=0.018))
    objs.append(add_cyl(0.02, 0.0, 0.60, 0.27, 0.25, 0.038, m_dark, verts=24, bevel=0.008))
    objs.append(add_torus(0.02, 0.0, 0.648, 0.21, 0.024, ma))
    # 4 cast-iron spider prongs
    for ang in (0, 45, 90, 135):
        objs.append(add_box(0.02, 0.0, 0.625, 0.48, 0.032, 0.024, m_dark, bevel=0.006, rot_xyz=(0.0, 0.0, math.radians(ang))))
    # Cooking wok resting centered on grate with twin brass ear handles
    objs.append(add_cyl(0.02, 0.0, 0.64, 0.16, 0.235, 0.088, m_pot, verts=24, bevel=0.014))
    for hy in (-0.24, 0.24):
        objs.append(add_torus(0.02, hy, 0.71, 0.038, 0.012, ma, major_seg=12, minor_seg=6))

    # Variant-specific sculptural hood & signature details
    if "clay" in v or "bangkok" in v or "fiesta" in v:
        objs.append(add_box(-0.35, 0.0, 0.60, 0.12, 0.78, 0.26, m1, bevel=0.022))
        objs.append(add_box(-0.32, 0.0, 0.84, 0.17, 0.80, 0.04, ma, bevel=0.01))
        for sy, sc in ((-0.22, "#DC2626"), (0.0, "#FACC15"), (0.22, "#16A34A")):
            objs.append(add_cyl(-0.33, sy, 0.88, 0.046, 0.038, 0.11, make_mat(sc, "ceramic"), verts=14, bevel=0.01))
    elif "dragon" in v or "phoenix" in v:
        objs.append(add_box(-0.33, 0.0, 0.60, 0.15, 0.80, 0.44, m1, bevel=0.024))
        objs.append(add_box(-0.33, 0.0, 1.02, 0.24, 0.88, 0.085, ma, bevel=0.022))
        objs.append(add_sphere(-0.30, 0.0, 1.15, 0.09, 0.16, 0.09, ma))
        for sy in (-0.34, 0.34):
            objs.append(add_sphere(-0.30, sy, 1.11, 0.06, 0.08, 0.08, m_fire))
    elif "paris_clock" in v:
        objs.append(add_box(-0.33, 0.0, 0.60, 0.14, 0.80, 0.42, m1, bevel=0.024))
        objs.append(add_cyl(-0.26, 0.0, 0.96, 0.16, 0.16, 0.065, ma, verts=22, bevel=0.014, rot_xyz=(0.0, math.radians(90), 0.0)))
        objs.append(add_cyl(-0.22, 0.0, 0.96, 0.125, 0.125, 0.035, make_mat("#FFFBEB", "ceramic"), verts=22, bevel=0.006, rot_xyz=(0.0, math.radians(90), 0.0)))
    elif "seoul_hanok" in v:
        objs.append(add_box(-0.33, 0.0, 0.60, 0.14, 0.80, 0.38, m2, bevel=0.020))
        objs.append(add_box(-0.24, 0.0, 0.96, 0.38, 0.88, 0.10, make_mat("#334155", "ceramic"), bevel=0.025))
        objs.append(add_box(-0.24, 0.0, 1.05, 0.24, 0.92, 0.055, ma, bevel=0.018))
    elif "celestial" in v or "eternal" in v or "platinum" in v or "grand" in v or "royal" in v or "brass" in v or "nordic" in v:
        m_hood = make_mat(item["accentColor"], "platinum" if ("platinum" in v or "eternal" in v or "celestial" in v) else "gold")
        objs.append(add_box(-0.33, 0.0, 0.60, 0.15, 0.80, 0.40, m1, bevel=0.024))
        objs.append(add_box(-0.24, 0.0, 0.98, 0.34, 0.84, 0.085, m_hood, bevel=0.020))
        if "celestial" in v:
            objs.append(add_torus(-0.26, 0.0, 1.18, 0.14, 0.024, m_hood, rot_xyz=(0.0, math.radians(90), 0.0)))
        elif "eternal" in v:
            objs.append(add_sphere(-0.26, 0.0, 1.15, 0.09, 0.09, 0.11, make_mat("#10B981", "flame", emission=1.4)))
        else:
            objs.append(add_cyl(-0.32, 0.0, 1.05, 0.12, 0.09, 0.18, m_hood, verts=16, bevel=0.014))
    else:
        objs.append(add_box(-0.35, 0.0, 0.60, 0.11, 0.80, 0.28, m2, bevel=0.018))
        objs.append(add_box(-0.33, 0.0, 0.86, 0.17, 0.82, 0.055, ma, bevel=0.014))

    # Exact FoodSocket right inside the wok/burner!
    objs.append(add_food_socket(0.02, 0.0, 0.72))
    return objs


def build_counter_model(item: dict) -> list:
    """High-detail PBR Service Counter / Showcase Vitrine with chamfered metal rails, clear glass & FoodSocket."""
    objs = []
    v = item["visualVariant"]
    is_stone = any(k in v for k in ("marble", "crystal", "platinum", "diamond", "santorini", "murano"))
    m1 = make_mat(item["primaryColor"], "marble" if is_stone else "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    m_panel = make_mat(blend_hex(item["primaryColor"], item["secondaryColor"], 0.38), "marble" if is_stone else "wood")
    ma = make_mat(item["accentColor"], "platinum" if ("platinum" in v or "diamond" in v or "crystal" in v) else "gold")
    m_steel = make_mat("#CBD5E1", "metal")
    m_plinth = make_mat("#3E2723", "stone")
    m_glass = make_mat("#E0F2FE", "glass", alpha=0.52)

    if "sampan" in v:
        # Mekong curved wooden sampan boat counter with gunwale rails & woven ribs
        objs.append(add_box(0.0, 0.0, 0.0, 0.74, 0.86, 0.07, m_plinth, bevel=0.018))
        objs.append(add_box(0.0, 0.0, 0.06, 0.78, 0.90, 0.42, m1, bevel=0.14))
        objs.append(add_cyl(0.0, -0.44, 0.10, 0.28, 0.18, 0.38, m2, verts=14, bevel=0.025))
        objs.append(add_cyl(0.0, 0.44, 0.10, 0.28, 0.18, 0.38, m2, verts=14, bevel=0.025))
        objs.append(add_box(0.0, 0.0, 0.45, 0.84, 0.86, 0.075, ma, bevel=0.020))
        objs.append(add_food_socket(0.0, 0.0, 0.54))
        return objs

    # 1. Stepped recessed toe-kick plinth + metallic kickplate trim
    objs.append(add_box(0.0, 0.0, 0.0, 0.80, 0.76, 0.075, m_plinth, bevel=0.012))
    objs.append(add_box(0.0, 0.0, 0.068, 0.88, 0.84, 0.042, ma, bevel=0.012))

    # 2. Main sculpted cabinet body with 4 chamfered metal corner columns
    objs.append(add_box(0.0, 0.0, 0.10, 0.84, 0.80, 0.42, m1, bevel=0.022))
    for cx in (-0.41, 0.41):
        for cy in (-0.39, 0.39):
            objs.append(add_box(cx, cy, 0.10, 0.052, 0.052, 0.43, ma, bevel=0.010))

    # 3. Recessed architectural relief panels on BOTH visible front faces (+X and -Y)
    if "bamboo" in v:
        for by in (-0.28, -0.14, 0.0, 0.14, 0.28):
            objs.append(add_cyl(0.425, by, 0.11, 0.038, 0.038, 0.39, ma, verts=12, bevel=0.006))
        for bx in (-0.24, 0.0, 0.24):
            objs.append(add_cyl(bx, -0.405, 0.11, 0.038, 0.038, 0.39, ma, verts=12, bevel=0.006))
    elif "morocco" in v or "santorini" in v:
        objs.append(add_box(0.42, 0.0, 0.14, 0.035, 0.58, 0.31, m2, bevel=0.014))
        objs.append(add_dome(0.43, 0.0, 0.35, 0.035, 0.20, 0.11, ma, segs=14, rings=6))
        objs.append(add_box(0.0, -0.40, 0.14, 0.56, 0.035, 0.31, m2, bevel=0.014))
    elif "coral" in v:
        objs.append(add_box(0.42, 0.0, 0.14, 0.035, 0.58, 0.31, ma, bevel=0.016))
        for sy in (-0.20, 0.0, 0.20):
            objs.append(add_sphere(0.445, sy, 0.29, 0.042, 0.062, 0.062, make_mat("#FB7185", "ceramic")))
    else:
        # 2 crisp raised wainscoting panel frames on front (+X) + 2 on side (-Y) with brass studs
        for py in (-0.18, 0.18):
            objs.append(add_box(0.422, py, 0.145, 0.032, 0.29, 0.30, ma, bevel=0.010))
            objs.append(add_box(0.434, py, 0.175, 0.022, 0.22, 0.24, m_panel, bevel=0.008))
        for px in (-0.18, 0.18):
            objs.append(add_box(px, -0.402, 0.145, 0.29, 0.032, 0.30, ma, bevel=0.010))
            objs.append(add_box(px, -0.414, 0.175, 0.22, 0.022, 0.24, m_panel, bevel=0.008))

    # 4. Thick veined marble / glazed stone countertop slab with chamfered metallic lip
    slab_col = blend_hex(item["primaryColor"], "#FFFDF7", 0.52)
    objs.append(add_box(0.0, 0.0, 0.505, 0.92, 0.88, 0.072, make_mat(slab_col, "marble"), bevel=0.018))
    objs.append(add_box(0.0, 0.0, 0.495, 0.90, 0.86, 0.022, ma, bevel=0.006))

    # 5. Built-in warm porcelain / champagne display tray deck right on top (bright stage so every dish pops!)
    m_deck = make_mat("#FFFBF2", "ceramic")
    objs.append(add_box(0.0, 0.0, 0.574, 0.68, 0.64, 0.026, m_deck, bevel=0.008))

    # 6. Crystal-clear open-front showcase vitrine canopy OR elegant brass sneeze-guard rail + gleam strips
    has_vitrine = any(k in v for k in ("glass", "marble", "buffet", "crystal", "platinum", "diamond", "murano", "paris", "coral"))
    if has_vitrine:
        # Slim vertical metal mullions at 4 corners (bright airy glass roof & back panels, open viewing cavity!)
        for px in (-0.36, 0.36):
            for py in (-0.34, 0.34):
                objs.append(add_cyl(px, py, 0.575, 0.020, 0.020, 0.30, ma, verts=12, bevel=0.004))
        # Rear crystal panes + clear glass top shelf + subtle white diagonal specular highlight streak on top!
        objs.append(add_box(0.0, 0.0, 0.865, 0.74, 0.70, 0.016, m_glass, bevel=0.004))
        objs.append(add_box(-0.36, 0.0, 0.58, 0.015, 0.68, 0.285, m_glass, bevel=0.003))
        objs.append(add_box(0.0, 0.34, 0.58, 0.72, 0.015, 0.285, m_glass, bevel=0.003))
        # Mid interior slim shelf rail along back wall (extra patisserie showcase depth!)
        objs.append(add_box(-0.24, 0.0, 0.72, 0.22, 0.64, 0.014, m_glass, bevel=0.003))
        # Subtle bright metallic canopy frame rails
        objs.append(add_box(0.0, -0.34, 0.864, 0.76, 0.032, 0.032, ma, bevel=0.008))
        objs.append(add_box(0.0, 0.34, 0.864, 0.76, 0.032, 0.032, ma, bevel=0.008))
        objs.append(add_box(-0.36, 0.0, 0.864, 0.032, 0.72, 0.032, ma, bevel=0.008))
        objs.append(add_box(0.36, 0.0, 0.864, 0.032, 0.72, 0.032, ma, bevel=0.008))
    else:
        # Elegant brass sneeze-guard posts + clear sky glass shield on front (+X)
        for py in (-0.33, 0.33):
            objs.append(add_cyl(0.36, py, 0.575, 0.020, 0.020, 0.19, ma, verts=12, bevel=0.004))
        objs.append(add_box(0.36, 0.0, 0.745, 0.036, 0.72, 0.030, ma, bevel=0.008))
        objs.append(add_box(0.34, 0.0, 0.59, 0.016, 0.64, 0.15, m_glass, bevel=0.003))

    # EXACT FoodSocket right on top of the brushed-steel tray deck!
    objs.append(add_food_socket(0.0, 0.0, 0.605))
    return objs


def build_table_model(item: dict) -> list:
    objs = []
    v = item["visualVariant"]
    is_wide = item.get("width", 1) > 1 or item.get("depth", 1) > 1
    wx = 1.74 if is_wide else 0.84
    wy = 0.78 if is_wide else 0.84
    is_marble = any(k in v for k in ("marble", "crystal", "diamond", "mosaic", "santorini"))
    m_top = make_mat(item["primaryColor"], "marble" if is_marble else "wood")
    m_leg = make_mat(item["secondaryColor"], "wood")
    m_acc = make_mat(item["accentColor"], "platinum" if "diamond" in v else "gold")
    m_cloth = make_mat(blend_hex(item["primaryColor"], "#FFFDF7", 0.45), "fabric")

    if "round" in v or "parasol" in v or "santorini_dome" in v or "morocco_lantern" in v:
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.27, 0.17, 0.085, m_leg, verts=22, bevel=0.018))
        objs.append(add_torus(0.0, 0.0, 0.085, 0.17, 0.016, m_acc))
        objs.append(add_cyl(0.0, 0.0, 0.08, 0.082, 0.072, 0.44, m_leg, verts=18, bevel=0.012))
        objs.append(add_cyl(0.0, 0.0, 0.50, 0.44, 0.465, 0.082, m_top, verts=28, bevel=0.020))
        objs.append(add_torus(0.0, 0.0, 0.535, 0.45, 0.020, m_acc))
        if "parasol" in v:
            objs.append(add_cyl(0.0, 0.0, 0.56, 0.030, 0.026, 0.72, m_leg, verts=12, bevel=0.006))
            objs.append(add_cyl(0.0, 0.0, 1.18, 0.58, 0.08, 0.22, m_acc, verts=12, bevel=0.02))
            objs.append(add_sphere(0.0, 0.0, 1.42, 0.055, 0.055, 0.055, m_top))
        elif "morocco_lantern" in v:
            objs.append(add_cyl(0.0, 0.0, 0.58, 0.075, 0.055, 0.15, make_mat("#FDE047", "flame", emission=1.1), verts=8, bevel=0.01))
    else:
        lx_off = wx * 0.40
        ly_off = wy * 0.38
        for lx in (-lx_off, lx_off):
            for ly in (-ly_off, ly_off):
                objs.append(add_cyl(lx, ly, 0.0, 0.054, 0.044, 0.50, m_leg, verts=16, bevel=0.010))
                objs.append(add_cyl(lx, ly, 0.0, 0.058, 0.055, 0.07, m_acc, verts=16, bevel=0.006))
        if is_wide or any(k in v for k in ("salon", "opera", "palace", "imperial", "triumph", "diamond")):
            objs.append(add_box(0.0, 0.0, 0.27, wx - 0.05, wy - 0.05, 0.25, m_cloth, bevel=0.038))
            objs.append(add_box(0.0, 0.0, 0.28, wx - 0.01, wy - 0.01, 0.05, m_acc, bevel=0.012))
        else:
            objs.append(add_box(0.0, 0.0, 0.41, wx - 0.10, wy - 0.10, 0.11, m_leg, bevel=0.016))
        objs.append(add_box(0.0, 0.0, 0.50, wx, wy, 0.082, m_top, bevel=0.020))
        # Subtle inlaid metallic trim border + table runner
        objs.append(add_box(0.0, 0.0, 0.576, wx * 0.84, wy * 0.30, 0.016, m_acc, bevel=0.006))

        if "mekong_hut" in v:
            hx, hy = wx * 0.44, wy * 0.44
            for lx in (-hx, hx):
                for ly in (-hy, hy):
                    objs.append(add_cyl(lx, ly, 0.56, 0.032, 0.028, 0.56, m_leg, verts=12, bevel=0.006))
            objs.append(add_box(0.0, 0.0, 1.10, wx + 0.14, wy + 0.14, 0.12, make_mat("#D97706", "fabric"), bevel=0.035))
            objs.append(add_box(0.0, 0.0, 1.20, wx * 0.72, wy * 0.72, 0.08, make_mat("#B45309", "fabric"), bevel=0.025))
        elif "kyoto_omakase" in v:
            objs.append(add_box(0.0, 0.0, 0.59, 0.46, 0.24, 0.045, make_mat("#FDE68A", "wood"), bevel=0.012))
            objs.append(add_cyl(0.42, 0.0, 0.59, 0.05, 0.03, 0.14, make_mat("#F8FAFC", "ceramic"), verts=14, bevel=0.008))

    objs.append(add_food_socket(0.0, 0.0, 0.595))
    return objs


def build_chair_model(item: dict) -> list:
    """ALL chairs & T2-T5 armchairs strictly face +X (backrest at -X)! Upgraded sculpted cushions & gilded trim."""
    objs = []
    v = item["visualVariant"]
    m1 = make_mat(item["primaryColor"], "fabric" if any(k in v for k in ("cushion", "grand", "alabaster", "mahogany")) else "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    ma = make_mat(item["accentColor"], "platinum" if "diamond" in v else "gold")
    m_cush = make_mat(blend_hex(item["primaryColor"], "#FFFBEB", 0.26), "fabric")

    if v == "bamboo_stool":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.24, 0.21, 0.32, m2, verts=18, bevel=0.022))
        objs.append(add_torus(0.0, 0.0, 0.16, 0.23, 0.022, ma))
        objs.append(add_cyl(0.0, 0.0, 0.30, 0.265, 0.265, 0.08, m1, verts=22, bevel=0.026))
        return objs

    is_tiered = v in ("shop_chair_t2_mahogany", "shop_chair_t3_alabaster", "shop_chair_t4_grand", "shop_chair_t5_diamond")
    seat_z = 0.36 if is_tiered else 0.32
    seat_w = 0.58 if is_tiered else 0.52

    # 4 grounded sculpted legs with brass ferrules strictly inside seat perimeter
    leg_off = seat_w * 0.38
    for lx in (-leg_off, leg_off):
        for ly in (-leg_off, leg_off):
            objs.append(add_cyl(lx, ly, 0.0, 0.044, 0.038, seat_z, m2, verts=16, bevel=0.010))
            if is_tiered:
                objs.append(add_cyl(lx, ly, 0.0, 0.048, 0.045, 0.075, ma, verts=16, bevel=0.006))

    # Carved wooden seat apron + plump rounded velvet/fabric cushion with piping rim
    objs.append(add_box(0.0, 0.0, seat_z - 0.05, seat_w, seat_w, 0.078, m2, bevel=0.018))
    objs.append(add_box(0.02, 0.0, seat_z + 0.012, seat_w - 0.06, seat_w - 0.06, 0.105, m_cush if not is_tiered else m1, bevel=0.042))

    back_x = -seat_w * 0.42
    if v == "wood_chair":
        for ly in (-0.20, 0.20):
            objs.append(add_cyl(back_x, ly, seat_z, 0.036, 0.032, 0.48, m2, verts=14, bevel=0.008))
        objs.append(add_box(back_x, 0.0, seat_z + 0.34, 0.072, 0.48, 0.145, m1, bevel=0.020))
        objs.append(add_box(back_x, 0.0, seat_z + 0.15, 0.055, 0.44, 0.09, m1, bevel=0.014))
    elif v == "cushion_chair":
        objs.append(add_box(back_x, 0.0, seat_z + 0.03, 0.10, 0.48, 0.46, m1, bevel=0.036))
        objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.11, 0.07, 0.38, 0.32, m_cush, bevel=0.028))
    elif v == "shop_chair_t2_mahogany":
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.10, 0.54, 0.52, m2, bevel=0.028))
        objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.10, 0.07, 0.40, 0.36, m1, bevel=0.028))
        for ly in (-0.25, 0.25):
            objs.append(add_box(-0.02, ly, seat_z + 0.18, 0.48, 0.075, 0.08, m2, bevel=0.022))
            objs.append(add_cyl(0.18, ly, seat_z + 0.02, 0.034, 0.034, 0.18, m2, verts=14, bevel=0.008))
    elif v == "shop_chair_t3_alabaster":
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.10, 0.54, 0.54, m2, bevel=0.042))
        objs.append(add_sphere(back_x + 0.035, 0.0, seat_z + 0.32, 0.065, 0.23, 0.24, m1, segs=20, rings=12))
        objs.append(add_torus(back_x + 0.04, 0.0, seat_z + 0.32, 0.22, 0.018, ma, rot_xyz=(0.0, math.radians(90), 0.0)))
        objs.append(add_sphere(back_x, 0.0, seat_z + 0.58, 0.045, 0.10, 0.06, ma))
        for ly in (-0.26, 0.26):
            objs.append(add_box(-0.02, ly, seat_z + 0.19, 0.48, 0.08, 0.085, m2, bevel=0.026))
            objs.append(add_cyl(0.18, ly, seat_z + 0.02, 0.036, 0.034, 0.19, m2, verts=14, bevel=0.008))
    elif v == "shop_chair_t4_grand":
        # Grand Opera wingback velvet armchair with tufted gold buttons, carved frame & rolled arms!
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.115, 0.58, 0.60, m2, bevel=0.034))
        objs.append(add_box(back_x + 0.035, 0.0, seat_z + 0.08, 0.085, 0.48, 0.48, m1, bevel=0.036))
        # Tufted velvet gold buttons on backrest (+X face)
        for by in (-0.11, 0.11):
            for bz in (0.24, 0.40):
                objs.append(add_sphere(back_x + 0.085, by, seat_z + bz, 0.018, 0.022, 0.022, ma, segs=10, rings=6))
        # Carved gilded crown crest atop backrest
        objs.append(add_box(back_x, 0.0, seat_z + 0.59, 0.08, 0.30, 0.105, ma, bevel=0.024))
        objs.append(add_sphere(back_x, 0.0, seat_z + 0.72, 0.045, 0.075, 0.055, ma))
        for ly in (-0.27, 0.27):
            objs.append(add_box(-0.02, ly, seat_z + 0.04, 0.50, 0.095, 0.23, m1, bevel=0.032))
            objs.append(add_cyl(-0.24, ly, seat_z + 0.26, 0.054, 0.054, 0.49, m2, verts=16, bevel=0.014, rot_xyz=(0.0, math.radians(90), 0.0)))
            objs.append(add_sphere(0.24, ly, seat_z + 0.26, 0.046, 0.048, 0.048, ma, segs=12, rings=8))
    elif v == "shop_chair_t5_diamond":
        m_cry = make_mat("#7DD3FC", "platinum", emission=0.28)
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.11, 0.58, 0.58, m1, bevel=0.038))
        objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.12, 0.06, 0.42, 0.38, m_cry, bevel=0.026))
        objs.append(add_sphere(back_x, 0.0, seat_z + 0.65, 0.065, 0.095, 0.11, m_cry, segs=8, rings=6))
        for ly in (-0.27, 0.27):
            objs.append(add_box(-0.02, ly, seat_z + 0.20, 0.50, 0.085, 0.09, ma, bevel=0.026))
            objs.append(add_cyl(0.18, ly, seat_z + 0.02, 0.038, 0.038, 0.20, ma, verts=14, bevel=0.008))
    return objs


def build_wc_model(item: dict) -> list:
    objs = []
    m1 = make_mat(item["primaryColor"], "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    ma = make_mat(item["accentColor"], "gold")
    objs.append(add_box(0.0, 0.0, 0.0, 0.86, 0.86, 0.08, m2, bevel=0.018))
    objs.append(add_box(0.0, 0.0, 0.07, 0.80, 0.80, 1.02, m1, bevel=0.026))
    objs.append(add_box(0.0, 0.0, 1.06, 0.94, 0.94, 0.12, m2, bevel=0.026))
    objs.append(add_cyl(0.0, 0.0, 1.15, 0.54, 0.12, 0.22, m2, verts=4, bevel=0.022, rot_xyz=(0.0, 0.0, math.radians(45))))
    objs.append(add_box(0.40, 0.0, 0.11, 0.05, 0.50, 0.86, blend_hex_mat(item["primaryColor"], "#FFFBEB", 0.30, "wood"), bevel=0.016))
    objs.append(add_sphere(0.44, 0.16, 0.54, 0.032, 0.032, 0.032, ma))
    objs.append(add_cyl(0.43, 0.0, 0.78, 0.09, 0.09, 0.03, ma, verts=16, bevel=0.008, rot_xyz=(0.0, math.radians(90), 0.0)))
    return objs
