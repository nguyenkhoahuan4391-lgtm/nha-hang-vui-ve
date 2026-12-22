"""Lot 3 Blender 3D Model Builders (Part 1: Stoves, Counters, Tables, Chairs, WC).

All models face +X (Game rot 0 = SE) with footprint centered at (0,0,0), resting at z = 0.
Every chair (T1-T5) has backrest strictly at -X so rot 0/1/2/3 aligns 100% with seated Chibis.
"""
import math
from v3_studio_core import (
    add_box,
    add_cyl,
    add_dome,
    add_sphere,
    add_torus,
    blend_hex,
    make_mat,
)


def build_stove_model(item: dict) -> list:
    objs = []
    v = item["visualVariant"]
    m1 = make_mat(item["primaryColor"], "ceramic" if "clay" in v or "porcelain" in v else "metal" if "iron" in v or "platinum" in v else "wood")
    m2 = make_mat(item["secondaryColor"], "stone")
    ma = make_mat(item["accentColor"], "gold")
    m_dark = make_mat("#292524", "metal")
    m_fire = make_mat("#FB923C", "flame", emission=1.35)
    m_pot = make_mat("#475569", "metal")

    # Grounded plinth & main oven body
    objs.append(add_box(0.0, 0.0, 0.0, 0.86, 0.84, 0.09, m2, bevel=0.02))
    objs.append(add_box(0.0, 0.0, 0.08, 0.80, 0.78, 0.48, m1, bevel=0.032))
    # Front oven door / hearth window (+X face)
    objs.append(add_box(0.40, 0.0, 0.14, 0.05, 0.46, 0.30, m2, bevel=0.016))
    objs.append(add_box(0.42, 0.0, 0.18, 0.035, 0.34, 0.20, m_fire, bevel=0.012))
    # Cute brass temperature knobs on front top edge
    for ky in (-0.22, 0.0, 0.22):
        objs.append(add_cyl(0.42, ky, 0.48, 0.032, 0.032, 0.035, ma, verts=12, bevel=0.008, rot_xyz=(0.0, math.radians(90), 0.0)))
    # Top stove surface + cast-iron burner ring + wok/pot grate
    objs.append(add_box(0.0, 0.0, 0.54, 0.86, 0.84, 0.07, m2, bevel=0.02))
    objs.append(add_cyl(0.02, 0.0, 0.60, 0.25, 0.24, 0.04, m_dark, verts=20, bevel=0.01))
    objs.append(add_torus(0.02, 0.0, 0.65, 0.20, 0.026, ma))
    # Cute cooking wok/pan resting on grate
    objs.append(add_cyl(0.02, 0.0, 0.64, 0.17, 0.23, 0.085, m_pot, verts=20, bevel=0.014))

    # Variant-specific sculptural signature details!
    if "clay" in v or "bangkok" in v or "fiesta" in v:
        # Terracotta earthen rim & cozy rear backsplash shelf with spice jars
        objs.append(add_box(-0.34, 0.0, 0.60, 0.13, 0.76, 0.24, m1, bevel=0.025))
        for sy, sc in ((-0.20, "#DC2626"), (0.0, "#FACC15"), (0.20, "#16A34A")):
            objs.append(add_cyl(-0.33, sy, 0.84, 0.045, 0.04, 0.11, make_mat(sc, "ceramic"), verts=12, bevel=0.01))
    elif "dragon" in v or "phoenix" in v:
        # Imperial sculpted arched dragon/phoenix hood at -X
        objs.append(add_box(-0.32, 0.0, 0.60, 0.16, 0.78, 0.44, m1, bevel=0.03))
        objs.append(add_box(-0.32, 0.0, 1.02, 0.24, 0.86, 0.09, ma, bevel=0.025))
        objs.append(add_sphere(-0.30, 0.0, 1.15, 0.09, 0.16, 0.09, ma))
        for sy in (-0.34, 0.34):
            objs.append(add_sphere(-0.30, sy, 1.11, 0.06, 0.08, 0.08, m_fire))
    elif "paris_clock" in v:
        # Parisian brass range with ornate clock tower backsplash
        objs.append(add_box(-0.32, 0.0, 0.60, 0.15, 0.78, 0.42, m1, bevel=0.028))
        objs.append(add_cyl(-0.26, 0.0, 0.96, 0.16, 0.16, 0.07, ma, verts=20, bevel=0.015, rot_xyz=(0.0, math.radians(90), 0.0)))
        objs.append(add_cyl(-0.22, 0.0, 0.96, 0.12, 0.12, 0.04, make_mat("#FFFBEB", "ceramic"), verts=20, bevel=0.006, rot_xyz=(0.0, math.radians(90), 0.0)))
    elif "seoul_hanok" in v:
        # Curved Hanok tiled eave hood over stone grill
        objs.append(add_box(-0.33, 0.0, 0.60, 0.14, 0.78, 0.38, m2, bevel=0.022))
        objs.append(add_box(-0.24, 0.0, 0.96, 0.38, 0.88, 0.11, make_mat("#334155", "ceramic"), bevel=0.03))
        objs.append(add_box(-0.24, 0.0, 1.05, 0.24, 0.92, 0.06, ma, bevel=0.02))
    elif "celestial" in v or "eternal" in v or "platinum" in v or "grand" in v or "royal" in v or "brass" in v or "nordic" in v:
        # Premium range hood + metallic chimney & ornamental emblem
        m_hood = make_mat(item["accentColor"], "platinum" if ("platinum" in v or "eternal" in v or "celestial" in v) else "gold")
        objs.append(add_box(-0.32, 0.0, 0.60, 0.16, 0.78, 0.40, m1, bevel=0.028))
        objs.append(add_box(-0.24, 0.0, 0.98, 0.34, 0.82, 0.09, m_hood, bevel=0.022))
        if "celestial" in v:
            objs.append(add_torus(-0.26, 0.0, 1.18, 0.14, 0.024, m_hood, rot_xyz=(0.0, math.radians(90), 0.0)))
        elif "eternal" in v:
            objs.append(add_sphere(-0.26, 0.0, 1.15, 0.09, 0.09, 0.11, make_mat("#10B981", "flame", emission=1.1)))
        else:
            objs.append(add_cyl(-0.32, 0.0, 1.05, 0.12, 0.09, 0.18, m_hood, verts=16, bevel=0.015))
    else:
        # Classic iron backsplash & exhaust vent
        objs.append(add_box(-0.34, 0.0, 0.60, 0.12, 0.78, 0.28, m2, bevel=0.02))
        objs.append(add_box(-0.32, 0.0, 0.86, 0.18, 0.80, 0.06, ma, bevel=0.016))
    return objs


def build_counter_model(item: dict) -> list:
    objs = []
    v = item["visualVariant"]
    m1 = make_mat(item["primaryColor"], "ceramic" if ("marble" in v or "crystal" in v or "platinum" in v or "diamond" in v or "santorini" in v or "murano" in v) else "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    ma = make_mat(item["accentColor"], "gold" if "platinum" not in v and "diamond" not in v else "platinum")
    m_glass = make_mat("#E0F2FE", "glass", alpha=0.62)

    if "sampan" in v:
        # Mekong curved wooden sampan food boat counter!
        objs.append(add_box(0.0, 0.0, 0.0, 0.76, 0.88, 0.46, m1, bevel=0.14))
        objs.append(add_cyl(0.0, -0.42, 0.10, 0.28, 0.18, 0.36, m2, verts=12, bevel=0.03))
        objs.append(add_cyl(0.0, 0.42, 0.10, 0.28, 0.18, 0.36, m2, verts=12, bevel=0.03))
        objs.append(add_box(0.0, 0.0, 0.44, 0.82, 0.84, 0.08, ma, bevel=0.025))
    else:
        # Base plinth + sculpted front counter body
        objs.append(add_box(0.0, 0.0, 0.0, 0.88, 0.84, 0.09, m2, bevel=0.02))
        objs.append(add_box(0.0, 0.0, 0.08, 0.82, 0.78, 0.44, m1, bevel=0.03))
        # Front decorative relief panel (+X face)
        if "bamboo" in v:
            for by in (-0.28, -0.14, 0.0, 0.14, 0.28):
                objs.append(add_cyl(0.41, by, 0.10, 0.042, 0.042, 0.40, ma, verts=12, bevel=0.008))
        elif "morocco" in v or "santorini" in v:
            objs.append(add_box(0.41, 0.0, 0.14, 0.04, 0.54, 0.30, m2, bevel=0.018))
            objs.append(add_dome(0.42, 0.0, 0.36, 0.04, 0.20, 0.12, ma, segs=12, rings=6))
        elif "coral" in v:
            objs.append(add_box(0.41, 0.0, 0.14, 0.04, 0.56, 0.30, ma, bevel=0.02))
            for sy in (-0.20, 0.0, 0.20):
                objs.append(add_sphere(0.44, sy, 0.28, 0.045, 0.065, 0.065, make_mat("#FB7185", "ceramic")))
        else:
            objs.append(add_box(0.41, 0.0, 0.15, 0.045, 0.56, 0.28, ma, bevel=0.015))
            objs.append(add_box(0.425, 0.0, 0.19, 0.03, 0.44, 0.20, m1, bevel=0.012))

        # Thick smooth countertop slab
        objs.append(add_box(0.0, 0.0, 0.50, 0.90, 0.86, 0.08, blend_hex_mat(item["primaryColor"], "#FFFBEB", 0.35, "ceramic"), bevel=0.024))

    # Glass sneeze-guard / showcase vitrine hood on top (low-profile so dishes shine inside!)
    has_vitrine = any(k in v for k in ("glass", "marble", "buffet", "crystal", "platinum", "diamond", "murano", "paris", "coral"))
    if has_vitrine:
        objs.append(add_box(0.0, 0.0, 0.57, 0.74, 0.70, 0.26, m_glass, bevel=0.018))
        for px in (-0.35, 0.35):
            for py in (-0.33, 0.33):
                objs.append(add_cyl(px, py, 0.57, 0.022, 0.022, 0.28, ma, verts=10, bevel=0.004))
        objs.append(add_box(0.0, 0.0, 0.84, 0.78, 0.74, 0.045, ma, bevel=0.014))
    else:
        # Subtle brass sneeze rail along front edge
        for py in (-0.32, 0.32):
            objs.append(add_cyl(0.36, py, 0.57, 0.022, 0.022, 0.16, ma, verts=10, bevel=0.005))
        objs.append(add_box(0.36, 0.0, 0.71, 0.045, 0.70, 0.035, ma, bevel=0.012))
    return objs


def blend_hex_mat(hex_a: str, hex_b: str, t: float, kind: str):
    return make_mat(blend_hex(hex_a, hex_b, t), kind)


def build_table_model(item: dict) -> list:
    objs = []
    v = item["visualVariant"]
    is_wide = item.get("width", 1) > 1 or item.get("depth", 1) > 1
    wx = 1.74 if is_wide else 0.82
    wy = 0.78 if is_wide else 0.82
    m_top = make_mat(item["primaryColor"], "ceramic" if any(k in v for k in ("marble", "crystal", "diamond", "mosaic", "santorini")) else "wood")
    m_leg = make_mat(item["secondaryColor"], "wood")
    m_acc = make_mat(item["accentColor"], "gold" if "diamond" not in v else "platinum")
    m_cloth = make_mat(blend_hex(item["primaryColor"], "#FFFDF7", 0.45), "fabric")

    if "round" in v or "parasol" in v or "santorini_dome" in v or "morocco_lantern" in v:
        # Pedestal round cozy table
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.26, 0.16, 0.09, m_leg, verts=20, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.08, 0.085, 0.075, 0.44, m_leg, verts=16, bevel=0.012))
        objs.append(add_cyl(0.0, 0.0, 0.50, 0.44, 0.46, 0.08, m_top, verts=24, bevel=0.022))
        objs.append(add_torus(0.0, 0.0, 0.53, 0.44, 0.022, m_acc))
        if "parasol" in v:
            # Beach parasol umbrella rising cleanly at center!
            objs.append(add_cyl(0.0, 0.0, 0.56, 0.032, 0.028, 0.72, m_leg, verts=12, bevel=0.006))
            objs.append(add_cyl(0.0, 0.0, 1.18, 0.58, 0.08, 0.22, m_acc, verts=12, bevel=0.02))
            objs.append(add_sphere(0.0, 0.0, 1.42, 0.055, 0.055, 0.055, m_top))
        elif "morocco_lantern" in v:
            objs.append(add_cyl(0.0, 0.0, 0.58, 0.08, 0.06, 0.16, make_mat("#FDE047", "flame", emission=0.85), verts=8, bevel=0.01))
    else:
        # 4 sculpted tapered legs
        lx_off = wx * 0.40
        ly_off = wy * 0.38
        for lx in (-lx_off, lx_off):
            for ly in (-ly_off, ly_off):
                objs.append(add_cyl(lx, ly, 0.0, 0.055, 0.048, 0.50, m_leg, verts=14, bevel=0.012))
                objs.append(add_torus(lx, ly, 0.10, 0.056, 0.014, m_acc))
        # Table apron & cozy draped tablecloth on banquet / luxury tables
        if is_wide or any(k in v for k in ("salon", "opera", "palace", "imperial", "triumph", "diamond")):
            objs.append(add_box(0.0, 0.0, 0.28, wx - 0.06, wy - 0.06, 0.24, m_cloth, bevel=0.04))
            objs.append(add_box(0.0, 0.0, 0.29, wx - 0.02, wy - 0.02, 0.055, m_acc, bevel=0.014))
        else:
            objs.append(add_box(0.0, 0.0, 0.42, wx - 0.10, wy - 0.10, 0.10, m_leg, bevel=0.018))
        # Thick rounded tabletop
        objs.append(add_box(0.0, 0.0, 0.50, wx, wy, 0.085, m_top, bevel=0.025))
        # Center runner / mosaic inlay strip
        objs.append(add_box(0.0, 0.0, 0.578, wx * 0.82, wy * 0.34, 0.018, m_acc, bevel=0.008))

        if "mekong_hut" in v:
            # Cozy thatched bamboo corner posts & rustic hut eaves frame scaled to actual footprint!
            hx, hy = wx * 0.44, wy * 0.44
            for lx in (-hx, hx):
                for ly in (-hy, hy):
                    objs.append(add_cyl(lx, ly, 0.56, 0.032, 0.028, 0.56, m_leg, verts=10, bevel=0.006))
            objs.append(add_box(0.0, 0.0, 1.10, wx + 0.14, wy + 0.14, 0.12, make_mat("#D97706", "fabric"), bevel=0.04))
            objs.append(add_box(0.0, 0.0, 1.20, wx * 0.72, wy * 0.72, 0.08, make_mat("#B45309", "fabric"), bevel=0.03))
        elif "kyoto_omakase" in v:
            # Tiny hinoki wood sushi stand + cute sake bottle centerpiece
            objs.append(add_box(0.0, 0.0, 0.59, 0.46, 0.24, 0.05, make_mat("#FDE68A", "wood"), bevel=0.012))
            objs.append(add_cyl(0.42, 0.0, 0.59, 0.05, 0.03, 0.14, make_mat("#F8FAFC", "ceramic"), verts=12, bevel=0.01))
    return objs


def build_chair_model(item: dict) -> list:
    """ALL chairs & T2-T5 armchairs strictly face +X (backrest at -X)!"""
    objs = []
    v = item["visualVariant"]
    m1 = make_mat(item["primaryColor"], "fabric" if any(k in v for k in ("cushion", "grand", "alabaster")) else "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    ma = make_mat(item["accentColor"], "platinum" if "diamond" in v else "gold")
    m_cush = make_mat(blend_hex(item["primaryColor"], "#FFFBEB", 0.28), "fabric")

    if v == "bamboo_stool":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.24, 0.21, 0.32, m2, verts=16, bevel=0.025))
        objs.append(add_torus(0.0, 0.0, 0.16, 0.23, 0.024, ma))
        objs.append(add_cyl(0.0, 0.0, 0.30, 0.26, 0.26, 0.08, m1, verts=20, bevel=0.028))
        return objs

    is_tiered = v in ("shop_chair_t2_mahogany", "shop_chair_t3_alabaster", "shop_chair_t4_grand", "shop_chair_t5_diamond")
    seat_z = 0.36 if is_tiered else 0.32
    seat_w = 0.58 if is_tiered else 0.52

    # 4 grounded tapered legs strictly inside seat perimeter!
    leg_off = seat_w * 0.38
    for lx in (-leg_off, leg_off):
        for ly in (-leg_off, leg_off):
            objs.append(add_cyl(lx, ly, 0.0, 0.044, 0.040, seat_z, m2, verts=14, bevel=0.01))
            if is_tiered:
                objs.append(add_torus(lx, ly, 0.07, 0.046, 0.012, ma))

    # Wooden seat apron + plump rounded seat cushion
    objs.append(add_box(0.0, 0.0, seat_z - 0.05, seat_w, seat_w, 0.075, m2, bevel=0.02))
    objs.append(add_box(0.02, 0.0, seat_z + 0.01, seat_w - 0.06, seat_w - 0.06, 0.10, m_cush if not is_tiered else m1, bevel=0.042))

    # Backrest strictly at -X (so seat opens cleanly toward +X = SE!)
    back_x = -seat_w * 0.42
    if v == "wood_chair":
        for ly in (-0.20, 0.20):
            objs.append(add_cyl(back_x, ly, seat_z, 0.036, 0.032, 0.48, m2, verts=12, bevel=0.008))
        objs.append(add_box(back_x, 0.0, seat_z + 0.34, 0.075, 0.48, 0.15, m1, bevel=0.022))
        objs.append(add_box(back_x, 0.0, seat_z + 0.15, 0.055, 0.44, 0.09, m1, bevel=0.016))
    elif v == "cushion_chair":
        objs.append(add_box(back_x, 0.0, seat_z + 0.03, 0.10, 0.48, 0.46, m1, bevel=0.038))
        objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.11, 0.07, 0.38, 0.32, m_cush, bevel=0.03))
    elif v == "shop_chair_t2_mahogany":
        # Rich mahogany armchair with carved rails & side armrests
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.10, 0.54, 0.52, m2, bevel=0.03))
        objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.10, 0.07, 0.40, 0.36, m1, bevel=0.03))
        for ly in (-0.25, 0.25):
            objs.append(add_box(-0.02, ly, seat_z + 0.18, 0.48, 0.075, 0.08, m2, bevel=0.025))
            objs.append(add_cyl(0.18, ly, seat_z + 0.02, 0.034, 0.034, 0.18, m2, verts=12, bevel=0.008))
    elif v == "shop_chair_t3_alabaster":
        # Sculpted oval medallion alabaster armchair with curved armrests
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.10, 0.54, 0.54, m2, bevel=0.045))
        objs.append(add_sphere(back_x + 0.03, 0.0, seat_z + 0.32, 0.065, 0.23, 0.24, m1, segs=18, rings=12))
        objs.append(add_sphere(back_x, 0.0, seat_z + 0.58, 0.045, 0.10, 0.06, ma))
        for ly in (-0.26, 0.26):
            objs.append(add_box(-0.02, ly, seat_z + 0.19, 0.48, 0.08, 0.085, m2, bevel=0.028))
            objs.append(add_cyl(0.18, ly, seat_z + 0.02, 0.036, 0.034, 0.19, m2, verts=12, bevel=0.008))
    elif v == "shop_chair_t4_grand":
        # Grand Opera wingback velvet armchair with rolled gold-trimmed arms & crest!
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.12, 0.58, 0.60, m1, bevel=0.048))
        objs.append(add_box(back_x, 0.0, seat_z + 0.58, 0.08, 0.26, 0.11, ma, bevel=0.026))
        for ly in (-0.27, 0.27):
            objs.append(add_box(-0.02, ly, seat_z + 0.04, 0.50, 0.095, 0.24, m1, bevel=0.035))
            objs.append(add_cyl(-0.24, ly, seat_z + 0.26, 0.055, 0.055, 0.48, m2, verts=14, bevel=0.015, rot_xyz=(0.0, math.radians(90), 0.0)))
    elif v == "shop_chair_t5_diamond":
        # Royal Diamond Crystal Throne Armchair with faceted ice-blue crest!
        m_cry = make_mat("#7DD3FC", "platinum", emission=0.22)
        objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.11, 0.58, 0.58, m1, bevel=0.042))
        objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.12, 0.06, 0.42, 0.38, m_cry, bevel=0.028))
        objs.append(add_sphere(back_x, 0.0, seat_z + 0.65, 0.065, 0.095, 0.11, m_cry, segs=8, rings=6))
        for ly in (-0.27, 0.27):
            objs.append(add_box(-0.02, ly, seat_z + 0.20, 0.50, 0.085, 0.09, ma, bevel=0.028))
            objs.append(add_cyl(0.18, ly, seat_z + 0.02, 0.038, 0.038, 0.20, ma, verts=12, bevel=0.008))
    return objs


def build_wc_model(item: dict) -> list:
    objs = []
    m1 = make_mat(item["primaryColor"], "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    ma = make_mat(item["accentColor"], "gold")
    objs.append(add_box(0.0, 0.0, 0.0, 0.86, 0.86, 0.08, m2, bevel=0.02))
    objs.append(add_box(0.0, 0.0, 0.07, 0.80, 0.80, 1.02, m1, bevel=0.03))
    # Cute pitched roof
    objs.append(add_box(0.0, 0.0, 1.06, 0.94, 0.94, 0.12, m2, bevel=0.03))
    objs.append(add_cyl(0.0, 0.0, 1.15, 0.54, 0.12, 0.22, m2, verts=4, bevel=0.025, rot_xyz=(0.0, 0.0, math.radians(45))))
    # Front cabin door (+X) + brass handle + cute WC medallion
    objs.append(add_box(0.40, 0.0, 0.11, 0.05, 0.50, 0.86, blend_hex_mat(item["primaryColor"], "#FFFBEB", 0.30, "wood"), bevel=0.018))
    objs.append(add_sphere(0.44, 0.16, 0.54, 0.032, 0.032, 0.032, ma))
    objs.append(add_cyl(0.43, 0.0, 0.78, 0.09, 0.09, 0.03, ma, verts=16, bevel=0.008, rot_xyz=(0.0, math.radians(90), 0.0)))
    return objs
