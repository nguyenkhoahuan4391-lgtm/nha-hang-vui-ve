"""Lot 4 Blender Cycles Renderer: ALL 270 Dishes (230 Base + 21 Seasonal + 18 Gacha + 1 Platinum).

Sculpts appetizing Cozy Toy Diorama 3D vessels (10 authentic culinary vessels), main food
compositions (15 rich sculpted culinary styles with unique per-recipe color/seed variation),
and glossy garnishes (scallions, chili, fried egg, sesame, lime/herbs, gold leaf, cream swirl, berries).
"""
import argparse
import hashlib
import json
import math
import os
import sys
import time
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from v3_studio_core import (
    RENDER_DIR,
    V3_DIR,
    add_bowl_shell,
    add_box,
    add_cyl,
    add_dome,
    add_sphere,
    add_torus,
    blend_hex,
    clear_scene_objects,
    configure_studio_scene,
    make_mat,
    render_to_png,
)

CATALOG_PATH = os.path.join(V3_DIR, "catalog_dump.json")
LOT4_DIR = os.path.join(RENDER_DIR, "lot_4")
META_OUT = os.path.join(LOT4_DIR, "lot4_meta")


def stable_seed(text: str) -> int:
    return int(hashlib.md5(text.encode("utf-8")).hexdigest()[:8], 16)


def build_vessel(vessel: str, recipe: dict) -> float:
    """Build 3D culinary vessel and return z-height where main food rests."""
    is_gold = bool(recipe.get("isLegendary") or recipe.get("gachaRarity") in ("gold", "diamond") or recipe.get("isAchievementExclusive"))
    m_rim_gold = make_mat("#FACC15", "gold")

    if vessel == "ceramic_bowl":
        m_b = make_mat("#FFFBF2" if not is_gold else "#FEF3C7", "ceramic")
        m_band = make_mat("#0284C7" if recipe.get("cuisine") == "japanese" else "#DC2626" if recipe.get("cuisine") == "chinese" else "#15803D", "ceramic")
        add_bowl_shell(0.0, 0.0, 0.0, 0.24, 0.50, 0.34, 0.06, m_b)
        add_torus(0.0, 0.0, 0.24, 0.45, 0.025, m_rim_gold if is_gold else m_band)
        return 0.22

    if vessel == "clay_pot":
        m_c = make_mat("#8C4A27", "stone")
        m_in = make_mat("#5C2D14", "stone")
        add_bowl_shell(0.0, 0.0, 0.0, 0.30, 0.46, 0.36, 0.065, m_c)
        add_torus(0.0, 0.0, 0.34, 0.44, 0.038, m_in)
        for sy in (-0.48, 0.48):
            add_box(0.0, sy, 0.24, 0.14, 0.09, 0.07, m_c, bevel=0.02)
        return 0.24

    if vessel == "cast_skillet":
        m_fe = make_mat("#292524", "metal")
        add_bowl_shell(0.0, 0.0, 0.0, 0.42, 0.48, 0.17, 0.05, m_fe)
        add_box(0.58, 0.0, 0.09, 0.34, 0.11, 0.05, m_fe, bevel=0.018)
        return 0.09

    if vessel == "wooden_tray":
        m_w = make_mat("#B87442", "wood")
        m_w2 = make_mat("#8C4F27", "wood")
        add_box(0.0, 0.0, 0.0, 0.96, 0.80, 0.08, m_w, bevel=0.025)
        add_box(0.0, -0.37, 0.06, 0.96, 0.07, 0.07, m_w2, bevel=0.018)
        add_box(0.0, 0.37, 0.06, 0.96, 0.07, 0.07, m_w2, bevel=0.018)
        add_box(-0.45, 0.0, 0.06, 0.07, 0.80, 0.07, m_w2, bevel=0.018)
        add_box(0.45, 0.0, 0.06, 0.07, 0.80, 0.07, m_w2, bevel=0.018)
        return 0.09

    if vessel == "bamboo_steamer":
        m_b1 = make_mat("#E6C280", "wood")
        m_b2 = make_mat("#C6974E", "wood")
        add_cyl(0.0, 0.0, 0.0, 0.46, 0.47, 0.26, m_b1, verts=24, bevel=0.02)
        add_torus(0.0, 0.0, 0.25, 0.46, 0.036, m_b2)
        add_cyl(0.0, 0.0, 0.18, 0.41, 0.41, 0.03, make_mat("#FDE68A", "fabric"), verts=20, bevel=0.005)
        return 0.21

    if vessel == "hotpot_twin":
        m_pot = make_mat("#CBD5E1" if not is_gold else "#F59E0B", "metal")
        add_bowl_shell(0.0, 0.0, 0.0, 0.36, 0.50, 0.32, 0.055, m_pot)
        for sy in (-0.52, 0.52):
            add_torus(0.0, sy, 0.22, 0.08, 0.024, make_mat("#DC2626", "ceramic"))
        # Yin-yang divider wall across pot!
        add_box(0.0, 0.0, 0.08, 0.04, 0.84, 0.22, m_pot, bevel=0.01)
        return 0.23

    if vessel == "golden_banquet":
        m_g = make_mat("#F59E0B", "gold")
        m_p = make_mat("#FFFBEB", "ceramic")
        add_cyl(0.0, 0.0, 0.0, 0.32, 0.26, 0.10, m_g, verts=22, bevel=0.02)
        add_cyl(0.0, 0.0, 0.09, 0.52, 0.56, 0.08, m_g, verts=24, bevel=0.025)
        add_cyl(0.0, 0.0, 0.15, 0.45, 0.46, 0.03, m_p, verts=24, bevel=0.01)
        return 0.17

    if vessel == "cake_stand":
        m_st = make_mat("#FCE7F3" if recipe.get("cuisine") == "desserts" else "#FFFDF8", "ceramic")
        add_cyl(0.0, 0.0, 0.0, 0.24, 0.14, 0.09, m_st, verts=20, bevel=0.02)
        add_cyl(0.0, 0.0, 0.08, 0.08, 0.08, 0.15, m_st, verts=16, bevel=0.01)
        add_cyl(0.0, 0.0, 0.21, 0.48, 0.50, 0.06, m_st, verts=24, bevel=0.02)
        return 0.27

    if vessel == "tall_glass":
        m_gl = make_mat("#E0F2FE", "glass", alpha=0.52)
        add_cyl(0.0, 0.0, 0.0, 0.24, 0.26, 0.07, make_mat("#F8FAFC", "ceramic"), verts=22, bevel=0.015)
        add_cyl(0.0, 0.0, 0.06, 0.23, 0.31, 0.62, m_gl, verts=22, bevel=0.016)
        return 0.09

    # Default: porcelain_plate
    m_pl = make_mat("#FFFDF8", "ceramic")
    m_ring = make_mat(recipe["visual"].get("sauceColor", "#EA580C"), "ceramic")
    add_cyl(0.0, 0.0, 0.0, 0.38, 0.52, 0.09, m_pl, verts=26, bevel=0.025)
    add_torus(0.0, 0.0, 0.085, 0.46, 0.022, m_rim_gold if is_gold else m_ring)
    return 0.09


def build_food_sculpture(recipe: dict, z0: float) -> float:
    """Build distinct appetizing 3D food sculpture; return garnish top z."""
    vis = recipe["visual"]
    style = vis.get("mainStyle", "rice_platter")
    c_base = vis.get("baseColor", "#F59E0B")
    c_sec = vis.get("secondaryColor", "#FEF08A")
    c_sauce = vis.get("sauceColor", "#DC2626")
    seed = stable_seed(recipe["id"])
    ang_off = (seed % 360) * math.pi / 180.0

    m_base = make_mat(c_base, "food")
    m_sec = make_mat(c_sec, "food")
    m_sauce = make_mat(c_sauce, "broth")
    m_rice = make_mat("#FFFDF7", "food")

    if style == "noodle_soup":
        # Rich glossy broth meniscus + coiled noodle waves + sliced char-siu/beef & soft boiled egg!
        add_cyl(0.0, 0.0, z0, 0.41, 0.42, 0.06, m_sauce, verts=22, bevel=0.01)
        for i in range(6):
            a = ang_off + i * 0.95
            add_torus(math.cos(a) * 0.14, math.sin(a) * 0.14, z0 + 0.075, 0.13, 0.036, m_sec)
        for k in range(3):
            a = ang_off + k * 0.65 - 0.5
            add_cyl(math.cos(a) * 0.20, math.sin(a) * 0.20, z0 + 0.09, 0.12, 0.12, 0.045, m_base, verts=14, bevel=0.014, rot_xyz=(0.2, 0.25, a))
        # Soft-boiled egg half!
        add_sphere(-0.16, -0.15, z0 + 0.11, 0.11, 0.09, 0.06, m_rice)
        add_sphere(-0.16, -0.15, z0 + 0.15, 0.055, 0.05, 0.035, make_mat("#F59E0B", "food"))
        return z0 + 0.18

    if style == "curry_stew":
        # Glossy stew/curry pool + hearty braised meat chunks, carrots & potatoes!
        add_cyl(0.0, 0.0, z0, 0.40, 0.41, 0.07, m_sauce, verts=22, bevel=0.012)
        if vis.get("vessel") == "hotpot_twin":
            # Split red spicy & creamy white broth halves!
            add_box(-0.18, 0.0, z0 + 0.01, 0.30, 0.66, 0.06, make_mat("#DC2626", "broth"), bevel=0.02)
            add_box(0.18, 0.0, z0 + 0.01, 0.30, 0.66, 0.06, make_mat("#FEF3C7", "broth"), bevel=0.02)
        for k in range(5):
            a = ang_off + k * 1.25
            r = 0.17 if k < 4 else 0.0
            add_sphere(math.cos(a) * r, math.sin(a) * r, z0 + 0.11, 0.11, 0.095, 0.085, m_base if k % 2 == 0 else m_sec)
        return z0 + 0.19

    if style == "sushi_sashimi":
        # Sculpted maki rolls + nigiri sushi pieces lined neatly on wooden board!
        for i, ox in enumerate((-0.24, 0.0, 0.24)):
            add_box(ox, -0.14, z0, 0.18, 0.26, 0.12, m_rice, bevel=0.04)
            add_box(ox, -0.14, z0 + 0.11, 0.20, 0.28, 0.05, m_base if i != 1 else m_sec, bevel=0.02)
            # Nori seaweed maki roll in back row
            add_cyl(ox, 0.18, z0, 0.105, 0.105, 0.13, make_mat("#1C2520", "fabric"), verts=16, bevel=0.015)
            add_cyl(ox, 0.18, z0 + 0.115, 0.085, 0.085, 0.025, m_rice, verts=14, bevel=0.005)
            add_sphere(ox, 0.18, z0 + 0.14, 0.042, 0.042, 0.022, m_sauce)
        return z0 + 0.17

    if style == "dimsum_dumpling":
        # 5 plump pleated dumplings / bao buns nestled in circle!
        for k in range(5):
            a = ang_off + k * (2.0 * math.pi / 5.0)
            r = 0.20 if k < 4 else 0.0
            add_dome(math.cos(a) * r, math.sin(a) * r, z0, 0.14, 0.13, 0.15, m_base if k % 2 == 0 else m_sec, segs=14, rings=8)
            add_sphere(math.cos(a) * r, math.sin(a) * r, z0 + 0.15, 0.045, 0.045, 0.032, m_sauce)
        return z0 + 0.19

    if style == "grilled_meat":
        # Juicy marbled seared steak / ribs / grilled pork chop with glossy sear stripes & sides!
        add_box(-0.04, 0.02, z0, 0.56, 0.42, 0.16, m_base, bevel=0.065)
        for gx in (-0.18, -0.04, 0.10):
            add_box(gx, 0.02, z0 + 0.145, 0.05, 0.34, 0.025, make_mat("#451A03", "food"), bevel=0.008)
        # Roasted potato / dipping sauce ramekin on side
        add_sphere(0.24, -0.20, z0 + 0.09, 0.12, 0.10, 0.085, m_sec)
        add_cyl(-0.24, -0.22, z0, 0.10, 0.11, 0.08, make_mat("#FFFBEB", "ceramic"), verts=14, bevel=0.01)
        add_cyl(-0.24, -0.22, z0 + 0.06, 0.08, 0.08, 0.03, m_sauce, verts=14, bevel=0.005)
        return z0 + 0.19

    if style == "skewers_bbq":
        # 3 juicy glazed skewers laid diagonally across tray/plate!
        m_sk = make_mat("#D97706", "wood")
        for sy in (-0.18, 0.0, 0.18):
            add_cyl(-0.34, sy - 0.05, z0 + 0.09, 0.016, 0.016, 0.72, m_sk, verts=8, bevel=0.0, rot_xyz=(0.0, math.radians(90), 0.18))
            for idx, sx in enumerate((-0.20, -0.05, 0.10, 0.24)):
                add_sphere(sx, sy + sx * 0.16, z0 + 0.10, 0.085, 0.078, 0.072, m_base if idx % 2 == 0 else m_sec)
        return z0 + 0.18

    if style == "whole_poultry":
        # Golden-glazed roast chicken / Peking duck / turkey with plump drumsticks!
        add_sphere(0.0, 0.0, z0 + 0.17, 0.32, 0.24, 0.20, m_base, segs=18, rings=12)
        for sy in (-0.20, 0.20):
            add_sphere(0.14, sy, z0 + 0.13, 0.14, 0.095, 0.095, m_sec)
            add_cyl(0.26, sy * 1.1, z0 + 0.14, 0.028, 0.035, 0.12, make_mat("#FFFBEB", "ceramic"), verts=10, bevel=0.006, rot_xyz=(0.0, math.radians(78), 0.0))
        return z0 + 0.36

    if style == "seafood_crab":
        # Plump bright coral crab / lobster / king prawns on bed of greens!
        add_cyl(0.0, 0.0, z0, 0.38, 0.40, 0.05, make_mat("#4D7C0F", "foliage"), verts=16, bevel=0.015)
        add_sphere(0.0, 0.0, z0 + 0.14, 0.26, 0.22, 0.14, m_base, segs=18, rings=10)
        for sy in (-0.26, 0.26):
            add_sphere(0.22, sy, z0 + 0.13, 0.13, 0.095, 0.09, m_sec)
            for lx in (-0.14, -0.02, 0.10):
                add_cyl(lx, sy * 1.05, z0 + 0.06, 0.032, 0.022, 0.18, m_base, verts=8, bevel=0.005, rot_xyz=(sy * 2.8, 0.0, 0.0))
        return z0 + 0.28

    if style == "imperial_feast":
        # Grand multi-tier banquet centerpiece with sculpted golden centerpiece dome & encircling delicacies!
        add_cyl(0.0, 0.0, z0, 0.38, 0.34, 0.12, m_sauce, verts=18, bevel=0.02)
        add_dome(0.0, 0.0, z0 + 0.11, 0.26, 0.26, 0.24, m_base, segs=18, rings=10)
        for k in range(6):
            a = ang_off + k * (math.pi / 3.0)
            add_sphere(math.cos(a) * 0.30, math.sin(a) * 0.30, z0 + 0.12, 0.095, 0.095, 0.085, m_sec)
        add_sphere(0.0, 0.0, z0 + 0.36, 0.075, 0.075, 0.075, make_mat("#FACC15", "gold"))
        return z0 + 0.42

    if style == "burger_pizza":
        if "pizza" in recipe["id"] or "banh_xeo" in recipe["id"] or (seed % 2 == 1 and "burger" not in recipe["id"]):
            # Crispy cheesy golden pizza / tart with toppings!
            add_cyl(0.0, 0.0, z0, 0.42, 0.42, 0.07, m_base, verts=22, bevel=0.02)
            add_cyl(0.0, 0.0, z0 + 0.06, 0.35, 0.35, 0.03, m_sec, verts=20, bevel=0.008)
            for k in range(6):
                a = ang_off + k * (math.pi / 3.0)
                add_cyl(math.cos(a) * 0.20, math.sin(a) * 0.20, z0 + 0.08, 0.07, 0.07, 0.025, m_sauce, verts=12, bevel=0.006)
            return z0 + 0.12
        # Stacked juicy gourmet burger!
        add_cyl(0.0, 0.0, z0, 0.28, 0.29, 0.08, m_base, verts=20, bevel=0.025)
        add_cyl(0.0, 0.0, z0 + 0.07, 0.31, 0.31, 0.04, make_mat("#22C55E", "foliage"), verts=16, bevel=0.01)
        add_cyl(0.0, 0.0, z0 + 0.10, 0.29, 0.29, 0.08, make_mat("#78350F", "food"), verts=18, bevel=0.02)
        add_box(0.0, 0.0, z0 + 0.17, 0.46, 0.46, 0.03, make_mat("#FACC15", "food"), bevel=0.008, rot_xyz=(0.0, 0.0, 0.4))
        add_dome(0.0, 0.0, z0 + 0.19, 0.29, 0.29, 0.18, m_base, segs=20, rings=10)
        for ox, oy in ((-0.08, -0.05), (0.07, 0.06), (0.0, -0.10), (0.10, -0.04), (-0.06, 0.09)):
            add_sphere(ox, oy, z0 + 0.365, 0.022, 0.015, 0.012, make_mat("#FEF3C7", "food"), segs=8, rings=5)
        return z0 + 0.37

    if style == "layered_cake":
        # Two-tier frosted cozy patisserie cake with piped cream pearls & fruit topper!
        add_cyl(0.0, 0.0, z0, 0.34, 0.34, 0.22, m_base, verts=22, bevel=0.025)
        add_cyl(0.0, 0.0, z0 + 0.10, 0.35, 0.35, 0.04, m_sec, verts=22, bevel=0.01)
        add_cyl(0.0, 0.0, z0 + 0.21, 0.24, 0.24, 0.16, m_sec, verts=20, bevel=0.022)
        for k in range(6):
            a = k * (math.pi / 3.0)
            add_sphere(math.cos(a) * 0.26, math.sin(a) * 0.26, z0 + 0.24, 0.052, 0.052, 0.052, make_mat("#FFFDF8", "food"))
        add_sphere(0.0, 0.0, z0 + 0.41, 0.085, 0.085, 0.095, m_sauce)
        return z0 + 0.48

    if style == "ice_dessert":
        # Shaved ice / parfait scoops with syrupy glaze & wafer roll!
        for ox, oy, oz, m in [(-0.13, 0.08, 0.12, m_base), (0.13, -0.06, 0.12, m_sec), (0.0, 0.0, 0.24, m_base)]:
            add_sphere(ox, oy, z0 + oz, 0.16, 0.16, 0.15, m, segs=16, rings=10)
        add_cyl(0.18, 0.12, z0 + 0.24, 0.032, 0.032, 0.30, make_mat("#D97706", "food"), verts=10, bevel=0.008, rot_xyz=(0.3, 0.45, 0.0))
        return z0 + 0.40

    if style in ("cocktail_drink", "boba_tea"):
        # Filled vibrant gradient drink inside glass + boba pearls / ice cubes + whipped topping & straw!
        add_cyl(0.0, 0.0, z0 + 0.02, 0.20, 0.26, 0.46, m_base, verts=20, bevel=0.015)
        if style == "boba_tea":
            m_boba = make_mat("#29160C", "eye")
            for k in range(7):
                a = k * 0.9
                add_sphere(math.cos(a) * 0.13, math.sin(a) * 0.13, z0 + 0.07, 0.045, 0.045, 0.045, m_boba)
            add_dome(0.0, 0.0, z0 + 0.47, 0.24, 0.24, 0.16, m_sec, segs=18, rings=8)
            add_cyl(0.08, -0.04, z0 + 0.45, 0.036, 0.036, 0.42, make_mat("#1C1917", "ceramic"), verts=12, bevel=0.004, rot_xyz=(0.15, 0.22, 0.0))
        else:
            add_cyl(0.0, 0.0, z0 + 0.47, 0.25, 0.26, 0.06, m_sec, verts=20, bevel=0.01)
            add_cyl(0.10, -0.05, z0 + 0.40, 0.022, 0.022, 0.44, make_mat("#F43F5E", "ceramic"), verts=10, bevel=0.003, rot_xyz=(0.18, 0.26, 0.0))
            add_cyl(-0.22, 0.04, z0 + 0.56, 0.12, 0.12, 0.035, make_mat("#FDE047", "food"), verts=14, bevel=0.008, rot_xyz=(0.6, 0.4, 0.0))
        return z0 + 0.64

    # Default: rice_platter (fluffy dome of golden/white rice + savory topping slices + dipping sauce!)
    add_dome(-0.10, 0.06, z0, 0.27, 0.25, 0.22, m_rice if (seed % 3 != 0) else m_sec, segs=18, rings=10)
    for k in range(3):
        add_box(0.14 + k * 0.03, -0.14 + k * 0.12, z0 + 0.02, 0.22, 0.12, 0.08, m_base, bevel=0.028, rot_xyz=(0.0, 0.0, 0.3))
    add_cyl(0.22, -0.22, z0, 0.09, 0.10, 0.06, m_sauce, verts=14, bevel=0.01)
    return z0 + 0.23


def build_garnishes(garnishes: list[str], top_z: float) -> None:
    for g in garnishes[:3]:
        if g == "scallions":
            m = make_mat("#22C55E", "foliage")
            for ox, oy in ((-0.10, 0.04), (0.08, -0.06), (0.02, 0.10)):
                add_torus(ox, oy, top_z, 0.036, 0.014, m, major_seg=10, minor_seg=6)
        elif g == "chili_slices":
            m = make_mat("#EF4444", "food")
            for ox, oy in ((0.12, 0.06), (-0.06, -0.10)):
                add_cyl(ox, oy, top_z, 0.04, 0.04, 0.022, m, verts=10, bevel=0.005)
        elif g == "fried_egg":
            add_cyl(0.06, -0.04, top_z - 0.02, 0.16, 0.15, 0.028, make_mat("#FFFDF8", "food"), verts=16, bevel=0.008)
            add_dome(0.06, -0.04, top_z + 0.005, 0.075, 0.075, 0.055, make_mat("#F59E0B", "food"), segs=12, rings=6)
        elif g == "herbs_lime":
            hz_g = 0.14 if top_z > 0.38 else top_z
            add_sphere(-0.24 if top_z > 0.38 else -0.18, -0.18 if top_z > 0.38 else -0.14, hz_g, 0.075, 0.05, 0.035, make_mat("#16A34A", "foliage"))
            add_sphere(0.26 if top_z > 0.38 else 0.20, -0.18 if top_z > 0.38 else -0.14, hz_g, 0.075, 0.065, 0.055, make_mat("#84CC16", "food"))
        elif g == "gold_leaf":
            add_box(0.0, 0.0, top_z + 0.01, 0.11, 0.11, 0.018, make_mat("#FACC15", "gold", emission=0.25), bevel=0.005, rot_xyz=(0.2, 0.15, 0.6))
        elif g == "cream_swirl":
            add_dome(0.0, 0.0, top_z - 0.02, 0.12, 0.12, 0.12, make_mat("#FFFDF8", "food"), segs=14, rings=8)
        elif g == "mint_berry":
            add_sphere(0.0, 0.0, top_z + 0.04, 0.068, 0.068, 0.075, make_mat("#E11D48", "food"))
            add_sphere(-0.08, 0.06, top_z + 0.02, 0.06, 0.035, 0.025, make_mat("#16A34A", "foliage"))
        elif g in ("sesame", "peanuts"):
            m = make_mat("#FEF3C7" if g == "sesame" else "#D97706", "food")
            for ox, oy in ((-0.08, -0.04), (0.06, 0.05), (0.0, -0.09), (0.09, -0.04)):
                add_sphere(ox, oy, top_z + 0.01, 0.024, 0.018, 0.015, m, segs=8, rings=5)


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--worker", type=int, default=0)
    parser.add_argument("--total-workers", type=int, default=1)
    parser.add_argument("--threads", type=int, default=0)
    parser.add_argument("--only-ids", nargs="*", default=None)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args(argv)

    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    recipes = catalog["recipes"]
    if args.only_ids:
        only_set = set(args.only_ids)
        recipes = [r for r in recipes if f"dish_{r['id']}" in only_set]
    else:
        recipes = [r for idx, r in enumerate(recipes) if idx % args.total_workers == args.worker]

    os.makedirs(LOT4_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    res = 320
    log = 80.0
    piv_x, piv_y = configure_studio_scene(
        samples=24,
        res_w=res,
        res_h=res,
        logical_w=log,
        logical_h=log,
        target_z=0.30,
        line_thickness=1.15,
        use_freestyle=True,
        use_shadow_catcher=True,
        threads=args.threads,
    )

    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()
    for idx, rec in enumerate(recipes):
        aid = f"dish_{rec['id']}"
        png_path = os.path.join(LOT4_DIR, f"{aid}.png")
        grp = "lot4_dishes_a" if rec["cuisine"] in ("vietnamese", "chinese", "japanese", "korean") else "lot4_dishes_b"
        meta_entries[aid] = {
            "lot": 4, "atlasGroup": grp, "status": "rendered",
            "pngPath": png_path, "logicalW": log, "logicalH": log,
            "pivotX": round(piv_x, 2), "pivotY": round(piv_y, 2), "samples": 24,
        }
        if not args.force and os.path.exists(png_path):
            continue
        clear_scene_objects()
        z_food = build_vessel(rec["visual"].get("vessel", "porcelain_plate"), rec)
        top_z = build_food_sculpture(rec, z_food)
        build_garnishes(rec["visual"].get("garnishes", []), top_z)
        t0 = time.perf_counter()
        render_to_png(png_path)
        if (idx + 1) % 20 == 0 or idx + 1 == len(recipes):
            print(f"[LOT4 W{args.worker}] ({idx+1}/{len(recipes)}) {aid} ({time.perf_counter()-t0:.2f}s)", flush=True)

    meta_file = f"{META_OUT}_w{args.worker}.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[LOT4 W{args.worker}] FINISHED {len(meta_entries)} dishes in {time.perf_counter()-t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
