"""Lot 2 Blender Cycles Renderer: Cute Big-Head Chibi Characters (1:2.1 ratio, 4 Iso Dirs x 4 Poses).

Renders 23 distinct Chibi archetypes (Owner, Shop Staff, Exclusive/Seasonal Staff, VIP Noble,
and 10 diverse Customer & ZingMe-style Guests) in Cozy Toy Diorama Cycles + Warm Thin LineArt.
"""
import argparse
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
    add_box,
    add_cyl,
    add_dome,
    add_sphere,
    add_torus,
    blend_hex,
    clear_scene_objects,
    configure_studio_scene,
    create_asset_root,
    make_mat,
    parent_to_root,
    render_to_png,
    set_root_iso_rotation,
)

LOT2_DIR = os.path.join(RENDER_DIR, "lot_2")
META_OUT = os.path.join(LOT2_DIR, "lot2_meta")

ARCHETYPES: list[dict] = [
    # --- OWNER & CORE SHOP STAFF (poses: idle, walk_a, walk_b, work) ---
    {"id": "chibi_owner", "role": "owner", "skin": "#FDE2C4", "hair": "#4A2E1B", "hairStyle": "short", "outfit": "#DC2626", "accent": "#FACC15", "apron": "#FFFDF8", "hat": "owner_crown", "prop": "tray"},
    {"id": "chibi_chef", "role": "chef", "skin": "#FAD5B0", "hair": "#3B2314", "hairStyle": "short", "outfit": "#FFFDF8", "accent": "#EA580C", "apron": "#EA580C", "hat": "chef_toque", "prop": "wok"},
    {"id": "chibi_waiter", "role": "waiter", "skin": "#FFE5CC", "hair": "#5C3A21", "hairStyle": "ponytail", "outfit": "#F59E0B", "accent": "#FFFBEB", "apron": "#FFFFFF", "hat": "ribbon", "prop": "tray"},
    {"id": "chibi_janitor", "role": "janitor", "skin": "#FDE2C4", "hair": "#3B2314", "hairStyle": "bob", "outfit": "#10B981", "accent": "#FEF08A", "apron": "#059669", "hat": "bandana", "prop": "broom"},
    # --- EXCLUSIVE & SEASONAL HERO STAFF ---
    {"id": "chibi_excl_king", "role": "chef", "skin": "#FFE5CC", "hair": "#5C3A21", "hairStyle": "short", "outfit": "#FFFDF8", "accent": "#FACC15", "apron": "#D97706", "hat": "gold_crown", "prop": "wok"},
    {"id": "chibi_excl_butler", "role": "waiter", "skin": "#FFE8D2", "hair": "#E2E8F0", "hairStyle": "short", "outfit": "#1E293B", "accent": "#10B981", "apron": "#F8FAFC", "hat": "platinum_toque", "prop": "tray"},
    {"id": "chibi_excl_celestial", "role": "chef", "skin": "#FFE5CC", "hair": "#1E3A8A", "hairStyle": "ponytail", "outfit": "#0284C7", "accent": "#E0F2FE", "apron": "#BAE6FD", "hat": "ice_tiara", "prop": "tray"},
    {"id": "chibi_excl_venice", "role": "waiter", "skin": "#FDE2C4", "hair": "#451A03", "hairStyle": "short", "outfit": "#991B1B", "accent": "#FACC15", "apron": "#FEF3C7", "hat": "venice_feather", "prop": "tray"},
    {"id": "chibi_excl_asia", "role": "chef", "skin": "#FAD5B0", "hair": "#1F2937", "hairStyle": "spiky", "outfit": "#1E1B4B", "accent": "#EF4444", "apron": "#FFFFFF", "hat": "headband", "prop": "wok"},
    {"id": "chibi_excl_nonla", "role": "janitor", "skin": "#FFE5CC", "hair": "#292524", "hairStyle": "bob", "outfit": "#9333EA", "accent": "#FDE68A", "apron": "#FEF3C7", "hat": "nonla", "prop": "broom"},
    {"id": "chibi_staff_xmas", "role": "waiter", "skin": "#FFE5CC", "hair": "#5C3A21", "hairStyle": "bob", "outfit": "#DC2626", "accent": "#FFFFFF", "apron": "#FFFFFF", "hat": "santa", "prop": "tray"},
    {"id": "chibi_staff_halloween", "role": "waiter", "skin": "#FDE2C4", "hair": "#3B0764", "hairStyle": "ponytail", "outfit": "#6D28D9", "accent": "#FB923C", "apron": "#1E1B4B", "hat": "witch", "prop": "tray"},
    # --- VIP NOBLE & 10 DIVERSE CUSTOMERS / ZINGME GUESTS (poses: idle, walk_a, walk_b, sit_eat) ---
    {"id": "chibi_vip_noble", "role": "vip", "skin": "#FFE8D2", "hair": "#1E3A8A", "hairStyle": "short", "outfit": "#0369A1", "accent": "#FACC15", "apron": "#F8FAFC", "hat": "vip_crown", "prop": "none"},
    {"id": "chibi_cust_0", "role": "customer", "skin": "#FDE2C4", "hair": "#4A2E1B", "hairStyle": "bob", "outfit": "#F43F5E", "accent": "#FEF3C7", "apron": "", "hat": "ribbon", "prop": "none"},
    {"id": "chibi_cust_1", "role": "customer", "skin": "#FAD5B0", "hair": "#3B2314", "hairStyle": "short", "outfit": "#0EA5E9", "accent": "#E0F2FE", "apron": "", "hat": "cap", "prop": "none"},
    {"id": "chibi_cust_2", "role": "customer", "skin": "#FFE5CC", "hair": "#6D3B1E", "hairStyle": "ponytail", "outfit": "#10B981", "accent": "#FEF9C3", "apron": "", "hat": "none", "prop": "none"},
    {"id": "chibi_cust_3", "role": "customer", "skin": "#F6CCA2", "hair": "#452715", "hairStyle": "twin_buns", "outfit": "#A855F7", "accent": "#FCE7F3", "apron": "", "hat": "none", "prop": "none"},
    {"id": "chibi_cust_4", "role": "customer", "skin": "#FDE2C4", "hair": "#57331D", "hairStyle": "spiky", "outfit": "#F59E0B", "accent": "#FFFBEB", "apron": "", "hat": "none", "prop": "none"},
    {"id": "chibi_cust_5", "role": "customer", "skin": "#FFE5CC", "hair": "#7C2D12", "hairStyle": "bob", "outfit": "#EC4899", "accent": "#FFF1F2", "apron": "", "hat": "beret", "prop": "none"},
    {"id": "chibi_cust_6", "role": "customer", "skin": "#FAD5B0", "hair": "#292524", "hairStyle": "ponytail", "outfit": "#14B8A6", "accent": "#CCFBF1", "apron": "", "hat": "none", "prop": "none"},
    {"id": "chibi_cust_7", "role": "customer", "skin": "#FDE2C4", "hair": "#5C3A21", "hairStyle": "short", "outfit": "#6366F1", "accent": "#E0E7FF", "apron": "", "hat": "beret", "prop": "none"},
    {"id": "chibi_cust_8", "role": "customer", "skin": "#FFE5CC", "hair": "#92400E", "hairStyle": "twin_buns", "outfit": "#FB7185", "accent": "#FFFBEB", "apron": "", "hat": "ribbon", "prop": "none"},
    {"id": "chibi_cust_9", "role": "customer", "skin": "#F6CCA2", "hair": "#1F2937", "hairStyle": "short", "outfit": "#84CC16", "accent": "#FEF9C3", "apron": "", "hat": "cap", "prop": "none"},
]


def build_chibi_character(spec: dict, pose: str) -> bpy.types.Object:
    """Build adorable 1:2.1 big-head Chibi facing +X (Game rot 0 SE)."""
    root = create_asset_root(f"Root_{spec['id']}_{pose}")
    objs: list = []

    m_skin = make_mat(spec["skin"], "skin")
    m_hair = make_mat(spec["hair"], "hair")
    m_outfit = make_mat(spec["outfit"], "fabric")
    m_outfit_dark = make_mat(blend_hex(spec["outfit"], "#2B1810", 0.35), "fabric")
    m_acc = make_mat(spec["accent"], "gold" if spec["accent"] in ("#FACC15", "#F59E0B") else "fabric")
    m_shoe = make_mat("#5C3A21", "wood")
    m_sole = make_mat("#FFF7ED", "ceramic")
    m_eye = make_mat("#1C0E08", "eye")
    m_white = make_mat("#FFFFFF", "ceramic", emission=0.18)
    m_blush = make_mat("#FF8FA3", "fabric", alpha=0.82)
    m_mouth = make_mat("#B91C1C", "fabric")

    is_sit = pose == "sit_eat"
    is_work = pose == "work"
    stride = 0.085 if pose == "walk_a" else (-0.085 if pose == "walk_b" else 0.0)
    bob = 0.032 if pose in ("walk_a", "walk_b") else 0.0
    body_z = (0.19 if is_sit else 0.21) + bob

    # 1. CHUBBY LEGS & CUTE ROUNDED SHOES
    if is_sit:
        # Legs bent forward neatly onto chair seat!
        for sy in (-0.082, 0.082):
            objs.append(add_cyl(0.11, sy, 0.21, 0.052, 0.055, 0.16, m_outfit_dark, verts=14, bevel=0.015, rot_xyz=(0.0, math.radians(82.0), 0.0)))
            objs.append(add_sphere(0.22, sy, 0.17, 0.072, 0.058, 0.052, m_shoe, segs=14, rings=8))
    else:
        for idx, sy in enumerate((-0.078, 0.078)):
            fx = stride if idx == 0 else -stride
            fz = 0.025 if (idx == 0 and stride > 0) or (idx == 1 and stride < 0) else 0.0
            objs.append(add_cyl(fx * 0.6, sy, 0.07 + fz, 0.054, 0.058, 0.17, m_outfit_dark, verts=14, bevel=0.01))
            objs.append(add_sphere(fx + 0.025, sy, 0.058 + fz, 0.088, 0.064, 0.052, m_shoe, segs=14, rings=8))
            objs.append(add_cyl(fx + 0.022, sy, 0.008 + fz, 0.082, 0.084, 0.022, m_sole, verts=14, bevel=0.004))

    # 2. PLUMP CHIBI TORSO & LAYERED COZY OUTFIT (cleanly separated layers, 0 z-fighting!)
    objs.append(add_cyl(0.0, 0.0, body_z, 0.172, 0.132, 0.31, m_outfit, verts=22, bevel=0.042))
    # Soft skirt / jacket hem flare
    objs.append(add_cyl(0.0, 0.0, body_z - 0.012, 0.192, 0.172, 0.088, m_outfit, verts=22, bevel=0.025))
    # Cute rounded collar & buttons clearly proud of torso surface
    objs.append(add_torus(0.0, 0.0, body_z + 0.295, 0.118, 0.032, m_acc, major_seg=20, minor_seg=8))

    # Role apron / bow / VIP cape (sculpted cleanly OUTSIDE torso curvature -> zero clipping!)
    if spec.get("apron"):
        m_ap = make_mat(spec["apron"], "fabric")
        # Curved apron skirt hugging lower torso cleanly
        objs.append(add_cyl(0.024, 0.0, body_z + 0.005, 0.178, 0.156, 0.18, m_ap, verts=20, bevel=0.024))
        # Cute front bib tucked neatly at chest
        objs.append(add_box(0.145, 0.0, body_z + 0.165, 0.042, 0.14, 0.115, m_ap, bevel=0.016))
        # Waist apron strap + adorable tied bow on back!
        objs.append(add_torus(0.0, 0.0, body_z + 0.175, 0.162, 0.022, m_ap, major_seg=20, minor_seg=8))
        objs.append(add_sphere(-0.172, 0.0, body_z + 0.175, 0.032, 0.032, 0.032, m_ap, segs=10, rings=6))
        objs.append(add_sphere(-0.19, -0.058, body_z + 0.175, 0.028, 0.062, 0.038, m_ap, segs=10, rings=6))
        objs.append(add_sphere(-0.19, 0.058, body_z + 0.175, 0.028, 0.062, 0.038, m_ap, segs=10, rings=6))
    else:
        for bz in (0.11, 0.20):
            objs.append(add_sphere(0.162, 0.0, body_z + bz, 0.020, 0.022, 0.022, m_acc, segs=10, rings=6))
    if spec["role"] == "vip":
        # Royal cape draping down back
        objs.append(add_box(-0.125, 0.0, body_z - 0.015, 0.13, 0.34, 0.31, make_mat("#1D4ED8", "fabric"), bevel=0.04))
        objs.append(add_torus(0.0, 0.0, body_z + 0.29, 0.148, 0.040, make_mat("#FFFBEB", "fabric")))

    # 3. CHUBBY ARMS & HANDS + ROLE PROPS
    arm_z = body_z + 0.22
    if is_sit:
        # Raised cute arms holding chopsticks/fork happily
        for sy in (-0.175, 0.175):
            objs.append(add_sphere(0.09, sy * 0.92, arm_z - 0.02, 0.095, 0.058, 0.056, m_outfit, segs=14, rings=8, rot_xyz=(0.0, math.radians(-18), 0.0)))
            objs.append(add_sphere(0.18, sy * 0.80, arm_z + 0.01, 0.048, 0.048, 0.048, m_skin, segs=12, rings=8))
        # Cute little chopsticks in right hand
        objs.append(add_cyl(0.24, -0.11, arm_z + 0.01, 0.008, 0.006, 0.16, make_mat("#92400E", "wood"), verts=8, bevel=0.0, rot_xyz=(0.0, math.radians(70), math.radians(15))))
    elif is_work and spec["prop"] == "tray":
        # Both arms forward holding silver serving tray with golden cloche!
        for sy in (-0.165, 0.165):
            objs.append(add_sphere(0.11, sy * 0.9, arm_z - 0.02, 0.105, 0.056, 0.056, m_outfit, segs=14, rings=8))
            objs.append(add_sphere(0.21, sy * 0.78, arm_z - 0.01, 0.046, 0.046, 0.046, m_skin, segs=12, rings=8))
        objs.append(add_cyl(0.27, 0.0, arm_z + 0.02, 0.15, 0.16, 0.024, make_mat("#E2E8F0", "metal"), verts=20, bevel=0.006))
        objs.append(add_dome(0.27, 0.0, arm_z + 0.042, 0.11, 0.11, 0.105, make_mat("#FDE047", "gold"), segs=16, rings=8))
        objs.append(add_sphere(0.27, 0.0, arm_z + 0.155, 0.022, 0.022, 0.022, make_mat("#F59E0B", "gold"), segs=10, rings=6))
    elif is_work and spec["prop"] == "wok":
        # Holding cute dark frying pan & wooden spatula
        objs.append(add_sphere(0.10, -0.165, arm_z - 0.02, 0.10, 0.056, 0.056, m_outfit, segs=14, rings=8))
        objs.append(add_sphere(0.19, -0.15, arm_z - 0.01, 0.046, 0.046, 0.046, m_skin, segs=12, rings=8))
        objs.append(add_cyl(0.30, -0.10, arm_z - 0.02, 0.11, 0.13, 0.055, make_mat("#334155", "metal"), verts=18, bevel=0.01))
        objs.append(add_sphere(0.30, -0.10, arm_z + 0.035, 0.075, 0.075, 0.035, make_mat("#F59E0B", "food"), segs=12, rings=6))
        objs.append(add_sphere(0.06, 0.175, arm_z + 0.02, 0.095, 0.056, 0.056, m_outfit, segs=14, rings=8))
        objs.append(add_sphere(0.15, 0.175, arm_z + 0.05, 0.046, 0.046, 0.046, m_skin, segs=12, rings=8))
        objs.append(add_cyl(0.18, 0.18, arm_z + 0.04, 0.014, 0.016, 0.22, make_mat("#B45309", "wood"), verts=10, bevel=0.004, rot_xyz=(0.0, math.radians(25), 0.0)))
    elif is_work and spec["prop"] == "broom":
        # Holding wooden broom diagonally
        for sy in (-0.17, 0.17):
            objs.append(add_sphere(0.08, sy, arm_z - 0.03, 0.095, 0.056, 0.056, m_outfit, segs=14, rings=8))
            objs.append(add_sphere(0.17, sy * 0.72, arm_z - 0.03, 0.046, 0.046, 0.046, m_skin, segs=12, rings=8))
        objs.append(add_cyl(0.22, -0.02, 0.08, 0.018, 0.018, 0.56, make_mat("#92400E", "wood"), verts=10, bevel=0.004, rot_xyz=(math.radians(-14), math.radians(10), 0.0)))
        objs.append(add_cyl(0.25, -0.11, 0.01, 0.10, 0.045, 0.14, make_mat("#EAB308", "fabric"), verts=14, bevel=0.012))
    else:
        for idx, sy in enumerate((-0.185, 0.185)):
            swing = -stride * 1.1 if idx == 0 else stride * 1.1
            objs.append(add_sphere(swing, sy, arm_z - 0.05, 0.062, 0.062, 0.105, m_outfit, segs=14, rings=8, rot_xyz=(0.0, swing * 3.0, 0.0)))
            objs.append(add_sphere(swing * 1.25, sy * 1.03, arm_z - 0.145, 0.048, 0.048, 0.048, m_skin, segs=12, rings=8))

    # 4. OVERSIZED CUTE CHIBI HEAD (1:2.1 ratio -> huge, plump, irresistible!)
    head_z = body_z + 0.555
    objs.append(add_sphere(0.0, 0.0, head_z, 0.255, 0.282, 0.250, m_skin, segs=26, rings=16))
    # Tiny rounded ears
    for sy in (-0.275, 0.275):
        objs.append(add_sphere(-0.01, sy, head_z - 0.02, 0.042, 0.048, 0.058, m_skin, segs=12, rings=8))

    # BIG SPARKLING KAWAII EYES + DOUBLE CATCHLIGHTS + FLUSH ROSY BLUSH CHEEKS + CUTE SMILE
    for sy in (-0.102, 0.102):
        # Glossy espresso eye oval nestled smoothly into face
        objs.append(add_sphere(0.224, sy, head_z - 0.012, 0.032, 0.046, 0.056, m_eye, segs=14, rings=10))
        # Large upper specular catchlight
        objs.append(add_sphere(0.252, sy - 0.014, head_z + 0.015, 0.012, 0.017, 0.019, m_white, segs=10, rings=6))
        # Tiny lower sparkle glint
        objs.append(add_sphere(0.250, sy + 0.015, head_z - 0.022, 0.008, 0.010, 0.010, m_white, segs=8, rings=6))
        # Soft rosy blush flush on cheek (never pokes past side silhouette!)
        objs.append(add_sphere(0.214, sy * 1.42, head_z - 0.072, 0.016, 0.042, 0.024, m_blush, segs=12, rings=6))

    # Cute tiny warm smile nestled cleanly on chin
    if is_sit:
        objs.append(add_sphere(0.238, 0.0, head_z - 0.090, 0.016, 0.036, 0.026, make_mat("#E11D48", "fabric"), segs=12, rings=6))
    else:
        objs.append(add_sphere(0.238, 0.0, head_z - 0.088, 0.012, 0.030, 0.013, make_mat("#B45309", "fabric"), segs=12, rings=6))

    # 5. VOLUMETRIC SCULPTED CHIBI HAIR (soft matte Nendoroid layered locks, ZERO flat crown patch!)
    hat = spec["hat"]
    # Main hair shell wrapping crown & back smoothly
    objs.append(add_sphere(-0.020, 0.0, head_z + 0.046, 0.268, 0.292, 0.252, m_hair, segs=26, rings=16))
    # Sculpted curved bangs parting softly across forehead (tucked cleanly under hats/caps/headbands!)
    if hat in ("cap", "bandana", "headband"):
        objs.append(add_sphere(0.082, 0.0, head_z + 0.102, 0.132, 0.138, 0.088, m_hair, segs=16, rings=10))
        for sy in (-0.112, 0.112):
            objs.append(add_sphere(0.080, sy, head_z + 0.088, 0.125, 0.115, 0.092, m_hair, segs=14, rings=10))
    else:
        objs.append(add_sphere(0.112, 0.0, head_z + 0.145, 0.152, 0.145, 0.102, m_hair, segs=18, rings=10))
        for sy in (-0.116, 0.116):
            objs.append(add_sphere(0.102, sy, head_z + 0.116, 0.138, 0.124, 0.110, m_hair, segs=16, rings=10))
    # Cute soft side hair locks framing cheeks gently
    for sy in (-0.238, 0.238):
        objs.append(add_sphere(0.078, sy, head_z + 0.005, 0.072, 0.056, 0.118, m_hair, segs=14, rings=8))

    hs = spec["hairStyle"]
    if hs == "bob":
        for sy in (-0.255, 0.255):
            objs.append(add_sphere(-0.02, sy, head_z - 0.085, 0.11, 0.078, 0.165, m_hair, segs=14, rings=8))
        objs.append(add_sphere(-0.18, 0.0, head_z - 0.09, 0.14, 0.25, 0.16, m_hair, segs=16, rings=10))
    elif hs == "ponytail":
        objs.append(add_sphere(-0.27, 0.0, head_z + 0.05, 0.06, 0.06, 0.06, m_acc, segs=10, rings=6))
        objs.append(add_sphere(-0.34, 0.0, head_z - 0.06, 0.095, 0.095, 0.165, m_hair, segs=14, rings=10, rot_xyz=(0.0, math.radians(22), 0.0)))
    elif hs == "twin_buns":
        for sy in (-0.23, 0.23):
            objs.append(add_sphere(-0.08, sy, head_z + 0.21, 0.105, 0.105, 0.105, m_hair, segs=16, rings=10))
            objs.append(add_torus(-0.08, sy * 0.92, head_z + 0.17, 0.075, 0.022, m_acc))
    elif hs == "bun":
        objs.append(add_sphere(-0.14, 0.0, head_z + 0.24, 0.12, 0.12, 0.11, m_hair, segs=16, rings=10))
    elif hs == "spiky":
        for ay in (-0.12, 0.0, 0.12):
            objs.append(add_cyl(0.06, ay, head_z + 0.22, 0.065, 0.01, 0.14, m_hair, verts=10, bevel=0.0, rot_xyz=(ay * 1.4, math.radians(-18), 0.0)))

    # 6. ROLE / THEME HEADGEAR
    hz_top = head_z + 0.235
    if hat in ("chef_toque", "platinum_toque"):
        m_hat = make_mat("#F8FAFC", "fabric")
        m_band = make_mat("#10B981" if hat == "platinum_toque" else "#EA580C", "fabric")
        objs.append(add_cyl(0.0, 0.0, hz_top - 0.03, 0.20, 0.21, 0.10, m_band, verts=20, bevel=0.015))
        for px, py, r_p in ((0.0, 0.0, 0.16), (-0.10, 0.08, 0.125), (0.09, 0.09, 0.12), (-0.09, -0.09, 0.125), (0.09, -0.08, 0.12)):
            objs.append(add_sphere(px, py, hz_top + 0.14, r_p, r_p, r_p * 0.92, m_hat, segs=14, rings=10))
    elif hat == "owner_crown":
        m_beret = make_mat("#B91C1C", "fabric")
        m_beret_rim = make_mat("#7F1D1D", "fabric")
        m_gold = make_mat("#FACC15", "gold")
        objs.append(add_torus(-0.015, 0.0, hz_top - 0.015, 0.235, 0.030, m_beret_rim, major_seg=22, minor_seg=8))
        objs.append(add_sphere(-0.02, 0.0, hz_top + 0.055, 0.268, 0.276, 0.118, m_beret, segs=22, rings=12))
        objs.append(add_torus(-0.01, 0.0, hz_top + 0.012, 0.232, 0.024, m_gold, major_seg=22, minor_seg=8))
        objs.append(add_cyl(0.02, 0.0, hz_top + 0.135, 0.095, 0.115, 0.11, m_gold, verts=8, bevel=0.012))
        objs.append(add_sphere(0.02, 0.0, hz_top + 0.255, 0.035, 0.035, 0.035, make_mat("#EF4444", "platinum")))
    elif hat in ("gold_crown", "vip_crown", "ice_tiara"):
        m_cr = make_mat("#BAE6FD" if hat == "ice_tiara" else "#FACC15", "platinum" if hat == "ice_tiara" else "gold")
        m_gem = make_mat("#38BDF8" if hat == "ice_tiara" else "#EF4444", "platinum")
        objs.append(add_cyl(0.0, 0.0, hz_top - 0.01, 0.16, 0.19, 0.13, m_cr, verts=12, bevel=0.015))
        for k in range(5):
            a = 2.0 * math.pi * k / 5.0
            objs.append(add_sphere(math.cos(a) * 0.165, math.sin(a) * 0.165, hz_top + 0.13, 0.035, 0.035, 0.045, m_cr, segs=10, rings=6))
        objs.append(add_sphere(0.175, 0.0, hz_top + 0.06, 0.035, 0.038, 0.045, m_gem, segs=10, rings=6))
    elif hat == "ribbon":
        m_rb = make_mat(spec["outfit"], "fabric")
        objs.append(add_sphere(0.055, -0.095, hz_top + 0.068, 0.052, 0.088, 0.052, m_rb, segs=12, rings=8, rot_xyz=(math.radians(-10), math.radians(-8), 0.0)))
        objs.append(add_sphere(0.055, 0.095, hz_top + 0.068, 0.052, 0.088, 0.052, m_rb, segs=12, rings=8, rot_xyz=(math.radians(10), math.radians(-8), 0.0)))
        objs.append(add_sphere(0.062, 0.0, hz_top + 0.072, 0.044, 0.044, 0.044, m_acc, segs=12, rings=8))
    elif hat in ("bandana", "headband"):
        m_bd = make_mat(spec["accent"], "fabric")
        objs.append(add_torus(-0.010, 0.0, head_z + 0.130, 0.268, 0.036, m_bd, major_seg=22, minor_seg=8))
        objs.append(add_sphere(0.262, 0.0, head_z + 0.130, 0.032, 0.045, 0.045, make_mat("#FACC15", "gold"), segs=10, rings=6))
    elif hat == "nonla":
        objs.append(add_cyl(0.0, 0.0, hz_top - 0.04, 0.36, 0.02, 0.25, make_mat("#FDE68A", "wood"), verts=24, bevel=0.01))
    elif hat == "santa":
        objs.append(add_torus(0.0, 0.0, hz_top - 0.01, 0.22, 0.048, make_mat("#FFFFFF", "fabric")))
        objs.append(add_cyl(-0.02, 0.0, hz_top + 0.01, 0.21, 0.035, 0.28, make_mat("#DC2626", "fabric"), verts=18, bevel=0.01, rot_xyz=(0.0, math.radians(-22), 0.0)))
        objs.append(add_sphere(-0.14, 0.0, hz_top + 0.27, 0.068, 0.068, 0.068, make_mat("#FFFFFF", "fabric")))
    elif hat == "witch":
        m_w = make_mat("#4C1D95", "fabric")
        objs.append(add_cyl(0.0, 0.0, hz_top - 0.02, 0.34, 0.31, 0.045, m_w, verts=22, bevel=0.012))
        objs.append(add_cyl(-0.02, 0.0, hz_top + 0.01, 0.19, 0.025, 0.34, m_w, verts=18, bevel=0.01, rot_xyz=(0.0, math.radians(-14), 0.0)))
        objs.append(add_torus(0.0, 0.0, hz_top + 0.04, 0.185, 0.028, make_mat("#FB923C", "fabric")))
    elif hat == "venice_feather":
        objs.append(add_torus(-0.02, 0.0, hz_top - 0.01, 0.235, 0.028, make_mat("#7F1D1D", "fabric"), major_seg=22, minor_seg=8))
        objs.append(add_sphere(-0.03, 0.0, hz_top + 0.055, 0.268, 0.280, 0.118, make_mat("#991B1B", "fabric"), segs=20, rings=12, rot_xyz=(math.radians(-8), math.radians(-10), 0.0)))
        objs.append(add_sphere(-0.05, 0.21, hz_top + 0.21, 0.04, 0.12, 0.16, make_mat("#FEF08A", "fabric"), rot_xyz=(0.4, 0.0, 0.0)))
    elif hat == "beret":
        # Plush tilted French beret with snug dark ribbed inner band & crown stem (0 flat pancake!)
        objs.append(add_torus(-0.02, 0.01, hz_top - 0.020, 0.242, 0.030, m_outfit_dark, major_seg=22, minor_seg=8, rot_xyz=(math.radians(-7), math.radians(-10), 0.0)))
        objs.append(add_sphere(-0.045, 0.025, hz_top + 0.058, 0.282, 0.292, 0.128, m_outfit, segs=22, rings=12, rot_xyz=(math.radians(-9), math.radians(-12), 0.0)))
        objs.append(add_cyl(-0.075, 0.045, hz_top + 0.165, 0.018, 0.014, 0.052, m_outfit_dark, verts=10, bevel=0.004, rot_xyz=(math.radians(-14), math.radians(-18), 0.0)))
    elif hat == "cap":
        # Full 3D baseball cap wrapping CLEANLY OUTSIDE hair sphere + contrasting band rim + visor + crown button!
        objs.append(add_dome(-0.004, 0.0, head_z + 0.114, 0.294, 0.312, 0.232, m_outfit, segs=24, rings=12))
        objs.append(add_torus(-0.004, 0.0, head_z + 0.120, 0.294, 0.025, m_outfit_dark, major_seg=24, minor_seg=8))
        objs.append(add_sphere(-0.004, 0.0, head_z + 0.348, 0.032, 0.032, 0.024, m_outfit_dark, segs=12, rings=8))
        # Curved front cap visor cleanly attached right at front headband rim
        objs.append(add_sphere(0.258, 0.0, head_z + 0.114, 0.155, 0.205, 0.028, m_outfit_dark, segs=18, rings=8, rot_xyz=(0.0, math.radians(11), 0.0)))

    parent_to_root(objs, root)
    return root


def collect_lot2_jobs() -> list[dict]:
    jobs = []
    for spec in ARCHETYPES:
        poses = ["idle", "walk_a", "walk_b", "sit_eat"] if spec["role"] in ("customer", "vip") else ["idle", "walk_a", "walk_b", "work"]
        for pose in poses:
            for rot in range(4):
                jobs.append({
                    "id": f"{spec['id']}_{pose}_r{rot}",
                    "spec": spec,
                    "pose": pose,
                    "rot": rot,
                    "atlasGroup": "lot2_staff" if spec["role"] not in ("customer", "vip") else "lot2_guests",
                })
    return jobs


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--worker", type=int, default=0)
    parser.add_argument("--total-workers", type=int, default=1)
    parser.add_argument("--threads", type=int, default=0)
    parser.add_argument("--only-ids", nargs="*", default=None)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args(argv)

    # Group by (spec, pose) so we only build the Chibi mesh ONCE per pose, then rotate 4 times!
    all_jobs = collect_lot2_jobs()
    if args.only_ids:
        only_set = set(args.only_ids)
        all_jobs = [j for j in all_jobs if any(j["id"] == k or j["id"].startswith(k + "_") for k in only_set)]

    grouped: dict[tuple[str, str], list[dict]] = {}
    for j in all_jobs:
        grouped.setdefault((j["spec"]["id"], j["pose"]), []).append(j)
    group_list = list(grouped.values())
    if not args.only_ids:
        group_list = [g for idx, g in enumerate(group_list) if idx % args.total_workers == args.worker]

    os.makedirs(LOT2_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    res_w, res_h = 320, 384
    log_w, log_h = 80.0, 96.0
    piv_x, piv_y = configure_studio_scene(
        samples=24,
        res_w=res_w,
        res_h=res_h,
        logical_w=log_w,
        logical_h=log_h,
        target_z=0.58,
        line_thickness=1.18,
        use_freestyle=True,
        use_shadow_catcher=True,
        threads=args.threads,
    )

    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()
    done = 0
    total = sum(len(g) for g in group_list)

    for g in group_list:
        spec = g[0]["spec"]
        pose = g[0]["pose"]
        need_any = args.force or any(not os.path.exists(os.path.join(LOT2_DIR, f"{j['id']}.png")) for j in g)
        root = None
        if need_any:
            clear_scene_objects()
            root = build_chibi_character(spec, pose)

        for j in g:
            aid = j["id"]
            png_path = os.path.join(LOT2_DIR, f"{aid}.png")
            meta_entries[aid] = {
                "lot": 2, "atlasGroup": j["atlasGroup"], "status": "rendered",
                "pngPath": png_path, "logicalW": log_w, "logicalH": log_h,
                "pivotX": round(piv_x, 2), "pivotY": round(piv_y, 2), "samples": 24,
            }
            if not args.force and os.path.exists(png_path):
                done += 1
                continue
            set_root_iso_rotation(root, j["rot"])
            t0 = time.perf_counter()
            render_to_png(png_path)
            done += 1
            if done % 16 == 0 or done == total:
                print(f"[LOT2 W{args.worker}] ({done}/{total}) {aid} ({time.perf_counter()-t0:.2f}s)", flush=True)

    meta_file = f"{META_OUT}_redo.json" if args.only_ids else f"{META_OUT}_w{args.worker}.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[LOT2 W{args.worker}] FINISHED {len(meta_entries)} sprites in {time.perf_counter()-t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
