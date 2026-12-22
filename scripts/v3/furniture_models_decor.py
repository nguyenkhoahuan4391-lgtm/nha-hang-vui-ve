"""Lot 3 Blender 3D Model Builders (Part 2: All Shop, Seasonal, Gacha & Achievement Decor).

Every single seasonal decor item (14) and gacha/achievement exclusive decor item gets its own
distinct handcrafted Cozy Toy Diorama 3D sculpture!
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


def build_decor_model(item: dict) -> list:
    objs = []
    iid = item["id"]
    v = item["visualVariant"]
    m1 = make_mat(item["primaryColor"], "ceramic" if any(k in v for k in ("porcelain", "urn", "ice", "fountain", "crystal")) else "wood")
    m2 = make_mat(item["secondaryColor"], "stone")
    ma = make_mat(item["accentColor"], "gold")

    # ---- 14 BESPOKE SEASONAL DECOR ITEMS ----
    if iid == "sdec_xmas_tree":
        m_pine = make_mat("#15803D", "foliage")
        m_pine2 = make_mat("#16A34A", "foliage")
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.16, 0.12, 0.24, make_mat("#7C3F1D", "wood"), verts=14, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.20, 0.44, 0.16, 0.40, m_pine, verts=18, bevel=0.025))
        objs.append(add_cyl(0.0, 0.0, 0.50, 0.36, 0.12, 0.36, m_pine2, verts=18, bevel=0.022))
        objs.append(add_cyl(0.0, 0.0, 0.78, 0.26, 0.03, 0.34, m_pine, verts=18, bevel=0.015))
        objs.append(add_sphere(0.0, 0.0, 1.15, 0.095, 0.095, 0.095, make_mat("#FDE047", "flame", emission=1.1)))
        for idx, (ox, oy, oz) in enumerate([(0.30, -0.14, 0.34), (-0.18, -0.30, 0.36), (0.22, -0.16, 0.62), (-0.16, -0.22, 0.65), (0.14, -0.10, 0.88)]):
            oc = "#EF4444" if idx % 2 == 0 else "#FACC15"
            objs.append(add_sphere(ox, oy, oz, 0.055, 0.055, 0.055, make_mat(oc, "gold" if idx % 2 else "ceramic")))
        return objs

    if iid == "sdec_xmas_snowman":
        m_sn = make_mat("#F8FAFC", "ceramic")
        m_sc = make_mat("#DC2626", "fabric")
        objs.append(add_sphere(0.0, 0.0, 0.26, 0.30, 0.30, 0.27, m_sn, segs=20, rings=12))
        objs.append(add_sphere(0.0, 0.0, 0.62, 0.22, 0.22, 0.20, m_sn, segs=20, rings=12))
        objs.append(add_torus(0.0, 0.0, 0.45, 0.20, 0.048, m_sc))
        objs.append(add_box(0.18, -0.10, 0.28, 0.08, 0.09, 0.19, m_sc, bevel=0.02))
        # Carrot nose & glossy coal eyes (+X front)
        objs.append(add_cyl(0.24, 0.0, 0.62, 0.035, 0.008, 0.14, make_mat("#EA580C", "food"), verts=10, bevel=0.0, rot_xyz=(0.0, math.radians(90), 0.0)))
        for ey in (-0.08, 0.08):
            objs.append(add_sphere(0.20, ey, 0.68, 0.028, 0.028, 0.028, make_mat("#1C0E08", "eye")))
        # Cute top hat
        objs.append(add_cyl(0.0, 0.0, 0.79, 0.20, 0.19, 0.04, make_mat("#1E293B", "fabric"), verts=18, bevel=0.01))
        objs.append(add_cyl(0.0, 0.0, 0.82, 0.14, 0.15, 0.20, make_mat("#1E293B", "fabric"), verts=18, bevel=0.015))
        return objs

    if iid == "sdec_ny_clock":
        objs.append(add_box(0.0, 0.0, 0.0, 0.44, 0.44, 0.16, m2, bevel=0.025))
        objs.append(add_box(0.0, 0.0, 0.14, 0.34, 0.34, 0.68, m1, bevel=0.025))
        objs.append(add_box(0.0, 0.0, 0.80, 0.42, 0.42, 0.38, ma, bevel=0.03))
        objs.append(add_cyl(0.22, 0.0, 0.99, 0.15, 0.15, 0.04, make_mat("#FFFBEB", "ceramic"), verts=20, bevel=0.008, rot_xyz=(0.0, math.radians(90), 0.0)))
        objs.append(add_cyl(0.0, 0.0, 1.18, 0.24, 0.04, 0.20, m2, verts=4, bevel=0.015, rot_xyz=(0.0, 0.0, math.radians(45))))
        return objs

    if iid == "sdec_ny_firework":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.32, 0.28, 0.18, m2, verts=16, bevel=0.02))
        for rx, ry, col in ((-0.10, -0.06, "#EF4444"), (0.10, 0.05, "#FACC15"), (0.0, -0.10, "#38BDF8")):
            objs.append(add_cyl(rx, ry, 0.16, 0.06, 0.06, 0.42, make_mat(col, "ceramic"), verts=12, bevel=0.01))
            objs.append(add_cyl(rx, ry, 0.58, 0.075, 0.01, 0.16, ma, verts=12, bevel=0.0))
        objs.append(add_sphere(0.0, 0.0, 0.92, 0.14, 0.14, 0.14, make_mat("#FEF08A", "flame", emission=1.15)))
        return objs

    if iid == "sdec_tet_blossom":
        # Tet yellow Mai & pink Dao blossom bonsai in red ceramic pot!
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.22, 0.30, 0.26, make_mat("#DC2626", "ceramic"), verts=16, bevel=0.025))
        objs.append(add_torus(0.0, 0.0, 0.24, 0.28, 0.025, ma))
        objs.append(add_cyl(0.0, 0.0, 0.24, 0.08, 0.05, 0.52, make_mat("#6B3D1D", "wood"), verts=12, bevel=0.01))
        for bx, by, bz, col in [
            (0.0, 0.0, 0.86, "#FACC15"), (-0.22, 0.12, 0.74, "#FACC15"), (0.22, -0.12, 0.76, "#FB7185"),
            (0.14, 0.18, 0.84, "#FDE047"), (-0.14, -0.18, 0.80, "#F43F5E"),
        ]:
            objs.append(add_sphere(bx, by, bz, 0.17, 0.17, 0.14, make_mat(col, "fabric")))
        return objs

    if iid == "sdec_tet_couplet":
        # Red Lunar New Year wooden couplet arch with hanging golden scrolls!
        for sy in (-0.34, 0.34):
            objs.append(add_cyl(0.0, sy, 0.0, 0.065, 0.055, 1.06, m1, verts=14, bevel=0.012))
            objs.append(add_box(0.05, sy, 0.34, 0.04, 0.14, 0.52, make_mat("#DC2626", "fabric"), bevel=0.012))
            objs.append(add_box(0.07, sy, 0.42, 0.025, 0.07, 0.34, ma, bevel=0.008))
        objs.append(add_box(0.0, 0.0, 1.02, 0.16, 0.92, 0.12, m2, bevel=0.025))
        objs.append(add_box(0.0, 0.0, 1.13, 0.22, 0.98, 0.09, ma, bevel=0.022))
        return objs

    if iid == "sdec_val_arch":
        for sy in (-0.34, 0.34):
            objs.append(add_cyl(0.0, sy, 0.0, 0.06, 0.05, 0.72, make_mat("#FFF1F2", "ceramic"), verts=14, bevel=0.012))
        for i in range(9):
            a = math.radians(i * 22.5)
            objs.append(add_sphere(0.0, -0.34 * math.cos(a), 0.72 + 0.36 * math.sin(a), 0.10, 0.11, 0.10, make_mat("#EC4899" if i % 2 == 0 else "#F472B6", "fabric")))
        objs.append(add_sphere(0.04, 0.0, 1.08, 0.11, 0.12, 0.11, make_mat("#F43F5E", "ceramic")))
        return objs

    if iid == "sdec_val_candle":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.24, 0.14, 0.12, ma, verts=18, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.10, 0.055, 0.045, 0.54, ma, verts=14, bevel=0.01))
        for sy, dz in ((-0.20, 0.62), (0.0, 0.70), (0.20, 0.62)):
            objs.append(add_cyl(0.0, sy, dz, 0.048, 0.046, 0.22, make_mat("#FFF1F2", "ceramic"), verts=12, bevel=0.01))
            objs.append(add_sphere(0.0, sy, dz + 0.26, 0.036, 0.036, 0.058, make_mat("#FEF08A", "flame", emission=1.3)))
        return objs

    if iid == "sdec_304_flag":
        objs.append(add_box(0.0, 0.0, 0.0, 0.36, 0.36, 0.14, make_mat("#E2E8F0", "stone"), bevel=0.025))
        objs.append(add_cyl(0.0, -0.12, 0.12, 0.04, 0.032, 1.12, ma, verts=14, bevel=0.008))
        objs.append(add_sphere(0.0, -0.12, 1.26, 0.06, 0.06, 0.06, ma))
        objs.append(add_box(0.0, 0.14, 0.84, 0.05, 0.50, 0.34, make_mat("#DC2626", "fabric"), bevel=0.014))
        objs.append(add_sphere(0.035, 0.14, 1.01, 0.035, 0.095, 0.095, make_mat("#FACC15", "gold")))
        return objs

    if iid == "sdec_304_lotus":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.42, 0.46, 0.18, make_mat("#E2E8F0", "stone"), verts=20, bevel=0.025))
        objs.append(add_cyl(0.0, 0.0, 0.15, 0.38, 0.38, 0.05, make_mat("#38BDF8", "broth"), verts=20, bevel=0.008))
        for k in range(6):
            a = 2.0 * math.pi * k / 6.0
            objs.append(add_sphere(math.cos(a) * 0.18, math.sin(a) * 0.18, 0.26, 0.12, 0.10, 0.10, make_mat("#EC4899", "fabric")))
        objs.append(add_sphere(0.0, 0.0, 0.30, 0.11, 0.11, 0.11, make_mat("#FEF08A", "food")))
        return objs

    if iid in ("sdec_ma_lantern", "sdec_ma_moon"):
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.24, 0.20, 0.14, m2, verts=16, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.12, 0.05, 0.04, 0.64, m2, verts=12, bevel=0.008))
        if iid == "sdec_ma_moon":
            objs.append(add_sphere(0.0, 0.0, 0.92, 0.28, 0.28, 0.28, make_mat("#FDE047", "flame", emission=0.85)))
        else:
            objs.append(add_sphere(0.0, 0.0, 0.88, 0.22, 0.22, 0.22, make_mat("#FB923C", "flame", emission=0.95)))
            objs.append(add_torus(0.0, 0.0, 0.88, 0.25, 0.032, ma, rot_xyz=(0.0, math.radians(90), 0.0)))
        return objs

    if iid == "sdec_hal_pumpkin":
        m_p = make_mat("#EA580C", "food")
        m_g = make_mat("#FDE047", "flame", emission=1.35)
        for px, py, r in ((0.0, 0.0, 0.26), (-0.26, 0.16, 0.17), (0.24, -0.18, 0.16)):
            objs.append(add_sphere(px, py, r * 0.85, r, r, r * 0.82, m_p, segs=16, rings=10))
            objs.append(add_cyl(px, py, r * 1.55, 0.03, 0.02, 0.10, make_mat("#15803D", "wood"), verts=8, bevel=0.005))
        for ey in (-0.09, 0.09):
            objs.append(add_sphere(0.24, ey, 0.28, 0.035, 0.045, 0.045, m_g))
        objs.append(add_box(0.24, 0.0, 0.14, 0.04, 0.16, 0.06, m_g, bevel=0.01))
        return objs

    if iid == "sdec_hal_lamp":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.22, 0.16, 0.12, make_mat("#4C1D95", "metal"), verts=16, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.10, 0.05, 0.04, 0.78, make_mat("#4C1D95", "metal"), verts=12, bevel=0.008))
        objs.append(add_sphere(0.0, 0.0, 0.96, 0.16, 0.16, 0.16, make_mat("#FB923C", "flame", emission=1.1)))
        objs.append(add_cyl(0.0, 0.0, 1.08, 0.28, 0.03, 0.28, make_mat("#581C87", "fabric"), verts=16, bevel=0.01))
        return objs

    # ---- SHOP, TIERED & GACHA/ACHIEVEMENT DECOR VARIANTS ----
    if v == "bonsai_pot" or v == "blossom_tree":
        is_blossom = v == "blossom_tree"
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.22, 0.28, 0.24, m2, verts=16, bevel=0.024))
        objs.append(add_cyl(0.0, 0.0, 0.22, 0.075, 0.05, 0.56 if is_blossom else 0.36, make_mat("#7C4621", "wood"), verts=12, bevel=0.01))
        leaf_m = make_mat(item["primaryColor"], "foliage" if not is_blossom else "fabric")
        leaf_m2 = make_mat(item["accentColor"], "fabric")
        puffs = [(0.0, 0.0, 0.88, 0.28), (-0.22, 0.14, 0.76, 0.20), (0.22, -0.14, 0.74, 0.19), (0.08, -0.18, 0.96, 0.18)] if is_blossom else [(0.0, 0.0, 0.66, 0.24), (-0.18, 0.12, 0.56, 0.18), (0.18, -0.10, 0.58, 0.17)]
        for px, py, pz, r in puffs:
            objs.append(add_sphere(px, py, pz, r, r, r * 0.8, leaf_m))
        for fx, fy, fz in ((0.22, -0.18, 0.82 if is_blossom else 0.62), (-0.12, -0.20, 0.92 if is_blossom else 0.68)):
            objs.append(add_sphere(fx, fy, fz, 0.055, 0.055, 0.05, leaf_m2))

    elif v in ("lantern_stand", "gacha_lantern_kyoto_moon"):
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.24, 0.18, 0.12, m2, verts=16, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.10, 0.05, 0.04, 0.76, m2, verts=12, bevel=0.008))
        objs.append(add_sphere(0.0, 0.0, 0.94, 0.18, 0.18, 0.22, make_mat(item["primaryColor"], "flame", emission=0.85)))
        objs.append(add_cyl(0.0, 0.0, 1.14, 0.22, 0.06, 0.12, ma, verts=12, bevel=0.015))

    elif v == "lucky_cat":
        # Adorable plump Maneki-Neko lucky cat facing +X!
        m_cat = make_mat(item["primaryColor"], "ceramic")
        objs.append(add_box(0.0, 0.0, 0.0, 0.52, 0.52, 0.12, make_mat("#DC2626", "fabric"), bevel=0.035))
        objs.append(add_sphere(0.0, 0.0, 0.34, 0.22, 0.24, 0.23, m_cat))
        objs.append(add_sphere(0.0, 0.0, 0.64, 0.21, 0.22, 0.19, m_cat))
        for sy in (-0.13, 0.13):
            objs.append(add_cyl(0.0, sy, 0.78, 0.075, 0.015, 0.14, m_cat, verts=10, bevel=0.01))
        objs.append(add_torus(0.0, 0.0, 0.50, 0.17, 0.032, make_mat("#DC2626", "fabric")))
        objs.append(add_sphere(0.18, 0.0, 0.48, 0.055, 0.055, 0.055, ma))
        # Raised waving paw!
        objs.append(add_sphere(0.14, 0.19, 0.54, 0.065, 0.065, 0.12, m_cat))
        for ey in (-0.08, 0.08):
            objs.append(add_sphere(0.19, ey, 0.66, 0.025, 0.028, 0.028, make_mat("#1C0E08", "eye")))

    elif v in ("gacha_arch_lantern", "gacha_trellis_bougainvillea", "gacha_decor_seoul_neon"):
        for sy in (-0.36, 0.36):
            objs.append(add_cyl(0.0, sy, 0.0, 0.065, 0.055, 1.05, m2, verts=14, bevel=0.012))
        objs.append(add_box(0.0, 0.0, 1.02, 0.22, 0.96, 0.16, m1, bevel=0.03))
        if "neon" in v:
            objs.append(add_box(0.04, 0.0, 0.90, 0.08, 0.72, 0.24, make_mat("#38BDF8", "flame", emission=1.2), bevel=0.02))
        elif "bougainvillea" in v:
            for by in (-0.28, 0.0, 0.28):
                objs.append(add_sphere(0.06, by, 1.15, 0.16, 0.18, 0.14, make_mat("#EC4899", "fabric")))
        else:
            for by in (-0.24, 0.0, 0.24):
                objs.append(add_sphere(0.04, by, 0.90, 0.08, 0.08, 0.10, make_mat("#FDE047", "flame", emission=1.0)))

    elif v in ("gacha_koi_rockery", "gacha_fountain_lion", "shop_decor_t5_fountain"):
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.46, 0.48, 0.22, m2, verts=18, bevel=0.03))
        objs.append(add_cyl(0.0, 0.0, 0.18, 0.41, 0.41, 0.05, make_mat("#38BDF8", "broth"), verts=20, bevel=0.008))
        objs.append(add_cyl(0.0, 0.0, 0.20, 0.16, 0.12, 0.44, m1, verts=14, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.62, 0.24, 0.28, 0.12, m1, verts=16, bevel=0.02))
        objs.append(add_sphere(0.0, 0.0, 0.82, 0.11, 0.11, 0.14, make_mat("#BAE6FD", "glass", alpha=0.82)))

    elif v in ("shop_decor_t3_screen", "gacha_decor_phoenix_screen"):
        # Tri-fold ornate decorative screen facing +X
        objs.append(add_box(0.0, 0.0, 0.0, 0.08, 0.44, 0.98, m1, bevel=0.018))
        objs.append(add_box(0.08, -0.32, 0.0, 0.08, 0.30, 0.96, m1, bevel=0.018, rot_xyz=(0.0, 0.0, math.radians(-26))))
        objs.append(add_box(0.08, 0.32, 0.0, 0.08, 0.30, 0.96, m1, bevel=0.018, rot_xyz=(0.0, 0.0, math.radians(26))))
        objs.append(add_box(0.04, 0.0, 0.32, 0.03, 0.28, 0.42, ma, bevel=0.01))

    elif v == "gacha_decor_bangkok_cart":
        # Cute street food cart with wheels & canopy!
        objs.append(add_box(0.0, 0.0, 0.16, 0.72, 0.56, 0.44, m1, bevel=0.028))
        for sy in (-0.29, 0.34):
            objs.append(add_cyl(0.0, sy, 0.14, 0.14, 0.14, 0.05, m2, verts=16, bevel=0.01, rot_xyz=(math.radians(90), 0.0, 0.0)))
        for px in (-0.30, 0.30):
            for py in (-0.22, 0.22):
                objs.append(add_cyl(px, py, 0.58, 0.025, 0.025, 0.48, ma, verts=10, bevel=0.005))
        objs.append(add_box(0.0, 0.0, 1.04, 0.86, 0.70, 0.12, ma, bevel=0.028))

    elif v == "shop_decor_t4_harp":
        # Golden concert harp on plush plinth with angled soundbox & gleaming strings
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.32, 0.28, 0.12, m2, verts=18, bevel=0.02))
        objs.append(add_cyl(0.20, 0.0, 0.10, 0.045, 0.036, 0.92, ma, verts=12, bevel=0.01))
        objs.append(add_cyl(-0.18, 0.0, 0.10, 0.068, 0.045, 0.80, ma, verts=12, bevel=0.01, rot_xyz=(0.0, math.radians(18), 0.0)))
        objs.append(add_box(0.06, 0.0, 0.88, 0.38, 0.075, 0.13, ma, bevel=0.028, rot_xyz=(0.0, math.radians(-14), 0.0)))
        m_str = make_mat("#FEF08A", "gold", emission=0.25)
        for sx, sh in ((-0.06, 0.66), (0.01, 0.72), (0.08, 0.76), (0.14, 0.78)):
            objs.append(add_cyl(sx, 0.0, 0.16, 0.009, 0.009, sh, m_str, verts=6, bevel=0.0))

    elif v in ("gacha_decor_venice_chandelier", "gacha_decor_celestial_orb", "ach_decor_michelin_trophy", "shop_decor_t5_ice_sculpture"):
        # Luxury sculpted centerpiece pedestal (chandelier / orb / trophy / ice sculpture)
        m_hero = make_mat(item["accentColor"], "platinum" if ("ice" in v or "celestial" in v or "michelin" in v) else "gold")
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.36, 0.30, 0.16, m2, verts=16, bevel=0.025))
        objs.append(add_cyl(0.0, 0.0, 0.15, 0.15, 0.12, 0.46, m1, verts=14, bevel=0.018))
        objs.append(add_sphere(0.0, 0.0, 0.82, 0.22, 0.22, 0.24, m_hero, segs=16, rings=10))
        objs.append(add_torus(0.0, 0.0, 0.82, 0.28, 0.028, ma, rot_xyz=(math.radians(58), math.radians(24), 0.0)))

    elif v == "gacha_decor_nordic_lighthouse":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.34, 0.28, 0.20, m2, verts=18, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.18, 0.26, 0.21, 0.30, make_mat("#F8FAFC", "ceramic"), verts=18, bevel=0.015))
        objs.append(add_cyl(0.0, 0.0, 0.47, 0.21, 0.17, 0.28, make_mat("#DC2626", "ceramic"), verts=18, bevel=0.015))
        objs.append(add_cyl(0.0, 0.0, 0.74, 0.17, 0.16, 0.20, make_mat("#FEF08A", "flame", emission=1.15), verts=16, bevel=0.01))
        objs.append(add_cyl(0.0, 0.0, 0.93, 0.20, 0.03, 0.18, make_mat("#DC2626", "ceramic"), verts=16, bevel=0.01))

    elif v == "gacha_decor_fiesta_pinata":
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.28, 0.24, 0.14, m2, verts=16, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.12, 0.045, 0.04, 0.74, m2, verts=12, bevel=0.008))
        objs.append(add_sphere(0.0, 0.0, 0.86, 0.21, 0.21, 0.21, make_mat("#EC4899", "fabric")))
        for k, col in enumerate(("#FACC15", "#38BDF8", "#10B981", "#FB923C", "#A855F7")):
            a = 2.0 * math.pi * k / 5.0
            dx, dy = math.cos(a), math.sin(a)
            objs.append(add_sphere(dx * 0.25, dy * 0.25, 0.86, 0.11, 0.09, 0.09, make_mat(col, "fabric"), segs=12, rings=8, rot_xyz=(0.0, 0.0, a)))
        objs.append(add_cyl(0.0, 0.0, 1.03, 0.09, 0.015, 0.20, make_mat("#FACC15", "fabric"), verts=10, bevel=0.005))

    else:
        # Elegant porcelain vase, marble urn, classical column, or sculpted pedestal
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.30, 0.26, 0.16, m2, verts=16, bevel=0.022))
        objs.append(add_cyl(0.0, 0.0, 0.14, 0.16, 0.24, 0.44, m1, verts=18, bevel=0.025))
        objs.append(add_cyl(0.0, 0.0, 0.56, 0.24, 0.16, 0.24, m1, verts=18, bevel=0.022))
        objs.append(add_torus(0.0, 0.0, 0.78, 0.17, 0.028, ma))
        objs.append(add_sphere(0.0, 0.0, 0.90, 0.18, 0.18, 0.14, make_mat(blend_hex(item["accentColor"], "#FB7185", 0.35), "fabric")))

    return objs
