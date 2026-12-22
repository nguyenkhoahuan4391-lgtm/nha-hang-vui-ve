"""Lot 1 Blender Cycles Renderer: Architecture, Floors, Walls, Windows, Street, Trees & Gacha Booth.

Renders 100% hand-painted Cycles 2x Retina sprites, registers every sprite in v3_asset_manifest.json.
Supports --worker / --total-workers for parallel CPU rendering and --only-ids for surgical redos.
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
    V3_DIR,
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
)

CATALOG_PATH = os.path.join(V3_DIR, "catalog_dump.json")
LOT1_DIR = os.path.join(RENDER_DIR, "lot_1")
META_OUT = os.path.join(LOT1_DIR, "lot1_meta")


def build_floor_tile(fid: str, primary: str, secondary: str, accent: str, theme: str) -> list:
    objs = []
    # Base slab slightly oversized (+0.008) to guarantee 0-seam tile stitching
    mat_base = make_mat(primary, "wood" if ("wood" in fid or "oak" in fid or "deck" in fid or "hinoki" in fid) else "ceramic")
    mat_sec = make_mat(secondary, "stone")
    mat_acc = make_mat(accent, "gold" if "gold" in fid or "royal" in theme else "ceramic")
    mat_grout = make_mat(blend_hex(secondary, "#4A2E1B", 0.55), "stone")

    # Grout bed
    objs.append(add_box(0.0, 0.0, 0.0, 1.01, 1.01, 0.025, mat_grout, bevel=0.0))

    if any(k in fid for k in ("ironwood", "oak", "deck", "hinoki", "versailles")):
        # 4 beveled cozy wooden planks
        for i in range(4):
            py = -0.375 + i * 0.25
            col = primary if i % 2 == 0 else blend_hex(primary, secondary, 0.42)
            m = make_mat(col, "wood")
            objs.append(add_box(0.0, py, 0.012, 0.99, 0.232, 0.036, m, bevel=0.011, segments=2))
            # Subtle warm wood nail pegs
            objs.append(add_cyl(-0.42, py, 0.044, 0.014, 0.014, 0.008, mat_acc, verts=8, bevel=0.0))
            objs.append(add_cyl(0.42, py, 0.044, 0.014, 0.014, 0.008, mat_acc, verts=8, bevel=0.0))
    elif any(k in fid for k in ("tatami", "zen")):
        # Woven tatami mat with raised cloth brocade trim
        objs.append(add_box(0.0, 0.0, 0.014, 0.94, 0.94, 0.034, make_mat(primary, "fabric"), bevel=0.012, segments=2))
        objs.append(add_box(0.0, -0.46, 0.016, 1.0, 0.08, 0.038, make_mat(accent, "fabric"), bevel=0.008, segments=2))
        objs.append(add_box(0.0, 0.46, 0.016, 1.0, 0.08, 0.038, make_mat(accent, "fabric"), bevel=0.008, segments=2))
    elif any(k in fid for k in ("sand", "lagoon")):
        # Sculpted coastal ripple bands + cute tiny seashell / water foam highlights
        is_lagoon = "lagoon" in fid
        objs.append(add_box(0.0, 0.0, 0.008, 1.01, 1.01, 0.032, make_mat(primary, "ceramic" if is_lagoon else "stone"), bevel=0.008))
        m_wave = make_mat(blend_hex(primary, "#FFFFFF", 0.45) if is_lagoon else secondary, "ceramic" if is_lagoon else "stone")
        for wi, wy in enumerate((-0.30, -0.04, 0.24)):
            objs.append(add_box(0.02 * ((-1) ** wi), wy, 0.032, 0.84, 0.10, 0.015, m_wave, bevel=0.007, segments=2, rot_xyz=(0.0, 0.0, math.radians(10 if wi % 2 == 0 else -8))))
        if not is_lagoon:
            # Tiny warm pink seashell & golden pebble on sandy floor
            objs.append(add_sphere(-0.22, 0.18, 0.052, 0.055, 0.045, 0.028, make_mat("#FBCFE8", "ceramic"), segs=12, rings=6))
            objs.append(add_sphere(0.26, -0.22, 0.048, 0.042, 0.036, 0.022, make_mat("#FDE68A", "stone"), segs=10, rings=6))
        else:
            # Tiny sparkling aqua foam dots
            m_foam = make_mat("#E0F2FE", "ceramic")
            for fx, fy in ((-0.26, -0.18), (0.24, 0.16), (0.04, -0.28)):
                objs.append(add_sphere(fx, fy, 0.048, 0.048, 0.032, 0.014, m_foam, segs=10, rings=6))
    elif fid == "street_road_mark" or fid == "street_road_plain":
        objs.append(add_box(0.0, 0.0, 0.008, 1.01, 1.01, 0.032, make_mat(primary, "stone"), bevel=0.006))
        if fid == "street_road_mark":
            objs.append(add_box(0.0, 0.0, 0.038, 0.56, 0.11, 0.010, make_mat("#FDE047", "fabric"), bevel=0.004, segments=2))
    elif fid == "street_curb_lawn":
        # Cozy layered meadow grass tile with tapered grass blade clusters & tiny blooming daisies
        objs.append(add_box(0.0, 0.0, 0.008, 1.01, 1.01, 0.034, make_mat(primary, "foliage"), bevel=0.008))
        m_g1 = make_mat("#65A30D", "foliage")
        m_g2 = make_mat("#84CC16", "foliage")
        for bx, by in ((-0.28, -0.20), (0.22, -0.24), (-0.18, 0.25), (0.26, 0.20), (0.0, -0.02)):
            for tilt in (-0.38, 0.0, 0.38):
                objs.append(add_cyl(bx + tilt * 0.05, by, 0.036, 0.026, 0.004, 0.10, m_g1 if tilt != 0 else m_g2, verts=6, bevel=0.0, rot_xyz=(tilt * 0.6, tilt, 0.0)))
        for dx, dy, fc in ((-0.08, 0.12, "#FEF9C3"), (0.14, -0.06, "#FBCFE8"), (-0.24, -0.02, "#FFFFFF")):
            objs.append(add_sphere(dx, dy, 0.065, 0.034, 0.034, 0.018, make_mat(fc, "fabric"), segs=10, rings=6))
            objs.append(add_sphere(dx, dy, 0.075, 0.016, 0.016, 0.012, make_mat("#FACC15", "fabric"), segs=8, rings=5))
    elif fid in ("street_patio", "street_sidewalk"):
        # Warm sandstone cobble flagstones (2x2 cozy beveled pavers)
        for ix, ox in enumerate((-0.245, 0.245)):
            for iy, oy in enumerate((-0.245, 0.245)):
                col = primary if (ix + iy) % 2 == 0 else secondary
                objs.append(add_box(ox, oy, 0.012, 0.465, 0.465, 0.038, make_mat(col, "stone"), bevel=0.016, segments=2))
    else:
        # 2x2 hand-glazed ceramic / marble / terracotta tiles with subtle center medallion inlay
        for ix, ox in enumerate((-0.245, 0.245)):
            for iy, oy in enumerate((-0.245, 0.245)):
                col = primary if (ix + iy) % 2 == 0 else blend_hex(primary, secondary, 0.55)
                objs.append(add_box(ox, oy, 0.012, 0.47, 0.47, 0.036, make_mat(col, "ceramic"), bevel=0.014, segments=2))
        # Center ornamental diamond tile accent
        objs.append(add_box(0.0, 0.0, 0.018, 0.21, 0.21, 0.034, mat_acc, bevel=0.009, segments=2, rot_xyz=(0.0, 0.0, math.radians(45.0))))
    return objs


def build_wall_segment(wid: str, primary: str, secondary: str, accent: str, side: str) -> list:
    """Build a 1-tile modular 3D volumetric back-wall section (height 1.60m ~= 86px, thick 0.34m).

    side == 'l': runs along game +gy (Blender -Y/+Y), inner face faces +X (SE) -> thickness in -X
    side == 'r': runs along game +gx (Blender -X/+X), inner face faces -Y (SW) -> thickness in +Y
    """
    objs = []
    wt = 0.34
    wh = 1.58  # 1.58 * 53.89 ~= 85.2 logical px (matches WALL_HEIGHT = 86!)
    mat_wall = make_mat(primary, "ceramic" if "porcelain" in wid or "kitchen" in wid else "stone")
    mat_wain = make_mat(blend_hex(secondary, primary, 0.35), "wood")
    mat_trim = make_mat(accent, "wood")
    mat_cap = make_mat(blend_hex(accent, "#FFF7E6", 0.38), "wood")

    if side == "l":
        # Runs along Y in [-0.505, 0.505], X in [-wt, 0]
        cx, cy = -wt * 0.5, 0.0
        objs.append(add_box(cx, cy, 0.0, wt, 1.015, wh, mat_wall, bevel=0.014, segments=2))
        # Top wooden wall cap molding
        objs.append(add_box(cx, cy, wh - 0.04, wt + 0.05, 1.02, 0.085, mat_cap, bevel=0.018, segments=2))
        # Wainscoting lower panel & horizontal chair rail on inner (+X) face
        objs.append(add_box(0.015, cy, 0.0, 0.045, 1.01, 0.54, mat_wain, bevel=0.010, segments=2))
        objs.append(add_box(0.032, cy, 0.52, 0.055, 1.015, 0.065, mat_trim, bevel=0.012, segments=2))
        # Recessed decorative panel frames
        for py in (-0.25, 0.25):
            objs.append(add_box(0.038, py, 0.22, 0.025, 0.36, 0.24, mat_cap, bevel=0.008, segments=2))
        # Baseboard skirting
        objs.append(add_box(0.035, cy, 0.0, 0.055, 1.015, 0.20, mat_trim, bevel=0.012, segments=2))
    else:
        # Runs along X in [-0.505, 0.505], Y in [0, wt]
        cx, cy = 0.0, wt * 0.5
        objs.append(add_box(cx, cy, 0.0, 1.015, wt, wh, mat_wall, bevel=0.014, segments=2))
        objs.append(add_box(cx, cy, wh - 0.04, 1.02, wt + 0.05, 0.085, mat_cap, bevel=0.018, segments=2))
        objs.append(add_box(cx, -0.015, 0.0, 1.01, 0.045, 0.54, mat_wain, bevel=0.010, segments=2))
        objs.append(add_box(cx, -0.032, 0.52, 1.015, 0.055, 0.065, mat_trim, bevel=0.012, segments=2))
        for px in (-0.25, 0.25):
            objs.append(add_box(px, -0.038, 0.22, 0.36, 0.025, 0.24, mat_cap, bevel=0.008, segments=2))
        objs.append(add_box(cx, -0.035, 0.0, 1.015, 0.055, 0.20, mat_trim, bevel=0.012, segments=2))
    return objs


def build_arch_prop(prop_id: str) -> list:
    objs = []
    if prop_id in ("arch_window_l", "arch_window_r"):
        is_l = prop_id.endswith("_l")
        mat_wood = make_mat("#8C4F27", "wood")
        mat_sill = make_mat("#B87442", "wood")
        mat_glass = make_mat("#BAE6FD", "glass", alpha=0.82)
        mat_curtain = make_mat("#FED7AA", "fabric")
        mat_pot = make_mat("#EA580C", "ceramic")
        mat_leaf = make_mat("#65A30D", "foliage")
        mat_flw = make_mat("#FB7185", "fabric")
        # Build facing +X (left wall), then rotate if right wall
        root = create_asset_root("WinTmp")
        # Outer frame bars
        parts = [
            add_box(0.0, 0.0, 0.48, 0.14, 1.18, 0.10, mat_sill, bevel=0.02),
            add_box(-0.02, 0.0, 1.24, 0.10, 1.12, 0.08, mat_wood, bevel=0.018),
            add_box(-0.02, -0.52, 0.56, 0.10, 0.08, 0.70, mat_wood, bevel=0.018),
            add_box(-0.02, 0.52, 0.56, 0.10, 0.08, 0.70, mat_wood, bevel=0.018),
            # Cross mullions
            add_box(-0.01, 0.0, 0.58, 0.05, 0.05, 0.66, mat_wood, bevel=0.01),
            add_box(-0.01, 0.0, 0.89, 0.05, 1.0, 0.05, mat_wood, bevel=0.01),
            # Sky glass pane
            add_box(-0.04, 0.0, 0.58, 0.03, 0.96, 0.66, mat_glass, bevel=0.005),
            # Cute cafe curtains tucked at upper corners
            add_sphere(0.0, -0.36, 1.10, 0.04, 0.16, 0.16, mat_curtain),
            add_sphere(0.0, 0.36, 1.10, 0.04, 0.16, 0.16, mat_curtain),
            # Tiny flower box on windowsill
            add_box(0.08, 0.0, 0.55, 0.13, 0.56, 0.11, mat_pot, bevel=0.02),
        ]
        for fy in (-0.18, 0.0, 0.18):
            parts.append(add_sphere(0.09, fy, 0.69, 0.075, 0.09, 0.07, mat_leaf))
            parts.append(add_sphere(0.11, fy, 0.74, 0.038, 0.038, 0.032, mat_flw))
        if not is_l:
            parent_to_root(parts, root)
            root.rotation_euler = (0.0, 0.0, -math.radians(90.0))
            bpy.context.view_layer.update()
        objs.extend(parts)
        objs.append(root)

    elif prop_id == "arch_door_pillar":
        mat_stone = make_mat("#D6C2A3", "stone")
        mat_wood = make_mat("#8C4F27", "wood")
        mat_gold = make_mat("#F59E0B", "gold")
        mat_bulb = make_mat("#FEF08A", "flame", emission=1.15)
        objs.append(add_box(0.0, 0.0, 0.0, 0.30, 0.30, 0.10, mat_stone, bevel=0.025))
        objs.append(add_box(0.0, 0.0, 0.08, 0.22, 0.22, 0.48, mat_wood, bevel=0.022))
        objs.append(add_box(0.0, 0.0, 0.54, 0.27, 0.27, 0.07, mat_gold, bevel=0.018))
        objs.append(add_sphere(0.0, 0.0, 0.72, 0.13, 0.13, 0.13, mat_bulb))
        objs.append(add_cyl(0.0, 0.0, 0.82, 0.10, 0.03, 0.07, mat_gold, verts=16, bevel=0.01))

    elif prop_id == "arch_street_lamp":
        mat_iron = make_mat("#334155", "metal")
        mat_trim = make_mat("#64748B", "metal")
        mat_bulb = make_mat("#FEF9C3", "flame", emission=1.25)
        mat_cap = make_mat("#1E293B", "metal")
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.22, 0.17, 0.10, mat_iron, verts=20, bevel=0.02))
        objs.append(add_cyl(0.0, 0.0, 0.09, 0.14, 0.10, 0.14, mat_trim, verts=18, bevel=0.018))
        objs.append(add_cyl(0.0, 0.0, 0.21, 0.055, 0.042, 0.88, mat_iron, verts=16, bevel=0.01))
        objs.append(add_torus(0.0, 0.0, 0.65, 0.06, 0.018, mat_trim))
        objs.append(add_cyl(0.0, 0.0, 1.06, 0.11, 0.13, 0.06, mat_cap, verts=16, bevel=0.012))
        objs.append(add_sphere(0.0, 0.0, 1.22, 0.15, 0.15, 0.16, mat_bulb))
        objs.append(add_cyl(0.0, 0.0, 1.35, 0.17, 0.04, 0.11, mat_cap, verts=16, bevel=0.012))
        objs.append(add_sphere(0.0, 0.0, 1.48, 0.04, 0.04, 0.045, make_mat("#F59E0B", "gold")))

    elif prop_id in ("arch_park_tree", "arch_park_tree_snow"):
        is_snow = prop_id.endswith("_snow")
        mat_bark = make_mat("#8C4F27", "wood")
        mat_l1 = make_mat("#4D7C0F", "foliage")
        mat_l2 = make_mat("#65A30D", "foliage")
        mat_l3 = make_mat("#84CC16", "foliage")
        mat_l4 = make_mat("#A3E635", "foliage")
        mat_flw = make_mat("#EF4444" if is_snow else "#FB7185", "fabric")
        mat_flw2 = make_mat("#FDE047", "fabric")
        # Rooted cozy sculpted trunk with flared roots & base bushes
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.21, 0.12, 0.64, mat_bark, verts=16, bevel=0.02))
        objs.append(add_cyl(-0.10, 0.04, 0.36, 0.06, 0.04, 0.26, mat_bark, verts=10, bevel=0.01, rot_xyz=(0.2, math.radians(-32), 0.0)))
        objs.append(add_cyl(0.10, -0.05, 0.40, 0.055, 0.035, 0.24, mat_bark, verts=10, bevel=0.01, rot_xyz=(-0.2, math.radians(30), 0.0)))
        for bx, by, r in ((-0.24, 0.14, 0.17), (0.24, -0.14, 0.16), (0.14, 0.22, 0.14), (-0.12, -0.22, 0.15)):
            objs.append(add_dome(bx, by, 0.0, r, r * 0.92, r * 0.78, mat_l1 if bx < 0 else mat_l2, segs=12, rings=6))
        # Rich 9-puff cloud-like Cozy Diorama foliage canopy
        puffs = [
            (0.0, 0.0, 0.76, 0.42, 0.40, 0.32, mat_l1),
            (-0.34, 0.16, 0.78, 0.28, 0.27, 0.25, mat_l2),
            (0.34, -0.14, 0.76, 0.28, 0.27, 0.24, mat_l2),
            (0.24, 0.26, 0.84, 0.27, 0.26, 0.24, mat_l2),
            (-0.22, -0.26, 0.82, 0.28, 0.26, 0.25, mat_l2),
            (0.18, -0.28, 0.94, 0.26, 0.25, 0.23, mat_l3),
            (-0.18, 0.24, 0.96, 0.26, 0.25, 0.23, mat_l3),
            (0.0, 0.0, 1.12, 0.34, 0.32, 0.27, mat_l3),
            (0.06, -0.06, 1.24, 0.22, 0.21, 0.17, mat_l4),
        ]
        for px, py, pz, rx, ry, rz, m in puffs:
            objs.append(add_sphere(px, py, pz, rx, ry, rz, m, segs=16, rings=10))
        if is_snow:
            mat_snow = make_mat("#F8FAFC", "ceramic")
            objs.append(add_dome(0.02, -0.02, 1.22, 0.31, 0.29, 0.22, mat_snow, segs=18, rings=10))
            for sx, sy, sz, sr in ((-0.32, 0.15, 0.90, 0.21), (0.32, -0.13, 0.88, 0.20), (-0.18, -0.24, 0.96, 0.21), (0.18, -0.25, 1.05, 0.20)):
                objs.append(add_dome(sx, sy, sz, sr, sr * 0.95, sr * 0.62, mat_snow, segs=14, rings=8))
        # Prominent adorable blossoms / winter holly berries nestled ON the outer camera-facing canopy surface!
        outer_flw = [
            (0.46, -0.18, 0.84), (0.30, -0.44, 0.96), (-0.18, -0.46, 0.88),
            (0.14, -0.34, 1.18), (0.38, 0.06, 1.02), (-0.36, -0.04, 0.96),
            (0.24, -0.22, 0.14), (-0.20, -0.26, 0.12),
        ]
        for idx, (fx, fy, fz) in enumerate(outer_flw):
            objs.append(add_sphere(fx, fy, fz, 0.068, 0.068, 0.060, mat_flw if idx % 2 == 0 else mat_flw2, segs=12, rings=6))
            objs.append(add_sphere(fx + 0.02, fy - 0.02, fz + 0.03, 0.026, 0.026, 0.024, make_mat("#FFFBEB", "fabric"), segs=8, rings=5))

    elif prop_id == "arch_gacha_booth":
        # Festive Cozy Treasure Gacha Booth (CS2 Case Stand!)
        mat_wood = make_mat("#8C4F27", "wood")
        mat_cream = make_mat("#FEF3C7", "wood")
        mat_purp = make_mat("#7E22CE", "fabric")
        mat_red = make_mat("#DC2626", "fabric")
        mat_gold = make_mat("#F59E0B", "gold")
        mat_gem = make_mat("#38BDF8", "platinum", emission=0.45)
        # Circular cobblestone base platform
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.72, 0.68, 0.07, make_mat("#E6D5B8", "stone"), verts=24, bevel=0.02))
        # Main booth counter body
        objs.append(add_box(0.0, 0.0, 0.06, 0.88, 0.72, 0.56, mat_wood, bevel=0.03))
        objs.append(add_box(0.0, 0.0, 0.60, 0.96, 0.80, 0.08, mat_cream, bevel=0.025))
        # Decorative purple front drapery panel + gold studs
        objs.append(add_box(0.44, 0.0, 0.12, 0.05, 0.56, 0.44, mat_purp, bevel=0.015))
        objs.append(add_box(0.0, -0.36, 0.12, 0.70, 0.05, 0.44, mat_purp, bevel=0.015))
        # 4 corner support posts
        for px in (-0.38, 0.38):
            for py in (-0.30, 0.30):
                objs.append(add_cyl(px, py, 0.66, 0.042, 0.038, 0.62, mat_wood, verts=12, bevel=0.008))
        # Striped festive canopy roof (cozy pitched tent)
        objs.append(add_box(0.0, 0.0, 1.24, 1.12, 0.96, 0.12, mat_gold, bevel=0.03))
        objs.append(add_cyl(0.0, 0.0, 1.33, 0.68, 0.14, 0.38, mat_red, verts=8, bevel=0.025))
        objs.append(add_sphere(0.0, 0.0, 1.76, 0.12, 0.12, 0.12, mat_gold))
        # Treasure chest resting on counter top!
        objs.append(add_box(0.05, -0.04, 0.68, 0.42, 0.30, 0.22, mat_purp, bevel=0.025))
        objs.append(add_box(0.05, -0.04, 0.86, 0.44, 0.32, 0.09, mat_gold, bevel=0.022))
        objs.append(add_sphere(0.26, -0.04, 0.82, 0.06, 0.06, 0.06, mat_gem))
        # Glowing festive string lanterns around awning
        for ly in (-0.34, 0.0, 0.34):
            objs.append(add_sphere(0.54, ly, 1.22, 0.055, 0.055, 0.055, make_mat("#FEF08A", "flame", emission=1.1)))
        for lx in (-0.36, 0.0, 0.36):
            objs.append(add_sphere(lx, -0.46, 1.22, 0.055, 0.055, 0.055, make_mat("#FDE047", "flame", emission=1.1)))

    elif prop_id == "arch_corner_pillar":
        mat_wood = make_mat("#8C4F27", "wood")
        mat_cap = make_mat("#D9A066", "wood")
        objs.append(add_box(0.0, 0.0, 0.0, 0.36, 0.36, 1.62, mat_wood, bevel=0.025))
        objs.append(add_box(0.0, 0.0, 1.60, 0.43, 0.43, 0.09, mat_cap, bevel=0.022))
        objs.append(add_box(0.0, 0.0, 0.0, 0.42, 0.42, 0.18, mat_cap, bevel=0.02))

    return objs


def collect_lot1_jobs(catalog: dict) -> list[dict]:
    jobs: list[dict] = []
    # 1. 18 Shop floor tiles + 2 kitchen tiles + 5 street/patio/road/lawn tiles
    for fl in catalog["floors"]:
        jobs.append({
            "id": f"arch_{fl['id']}",
            "kind": "floor",
            "params": (fl["id"], fl["primaryColor"], fl["secondaryColor"], fl["accentColor"], fl["theme"]),
            "res": (192, 104), "logical": (96.0, 52.0), "target_z": 0.02, "samples": 48, "freestyle": False, "shadow": False,
        })
    extra_floors = [
        ("kitchen_tile_a", "#FFFDF8", "#EFE6D5", "#E5D8C3", "kitchen"),
        ("kitchen_tile_b", "#F4ECE0", "#E4D7C2", "#D5C5AA", "kitchen"),
        ("street_patio", "#F8E9CE", "#EAD4B0", "#D4B483", "street"),
        ("street_sidewalk", "#EDE0C8", "#DFCBA8", "#C8B08A", "street"),
        ("street_road_mark", "#6C6158", "#5A5048", "#FDE047", "street"),
        ("street_road_plain", "#635850", "#544A43", "#4A413B", "street"),
        ("street_curb_lawn", "#91C864", "#7BB54E", "#65A30D", "street"),
    ]
    for fid, c1, c2, ca, th in extra_floors:
        jobs.append({
            "id": f"arch_{fid}",
            "kind": "floor",
            "params": (fid, c1, c2, ca, th),
            "res": (192, 104), "logical": (96.0, 52.0), "target_z": 0.02, "samples": 48, "freestyle": False, "shadow": False,
        })

    # 2. 18 Wall themes (left & right segments) + kitchen right wall segment
    for wl in catalog["walls"]:
        for side in ("l", "r"):
            jobs.append({
                "id": f"arch_{wl['id']}_{side}",
                "kind": "wall",
                "params": (wl["id"], wl["primaryColor"], wl["secondaryColor"], wl["accentColor"], side),
                "res": (160, 264), "logical": (80.0, 132.0), "target_z": 0.78, "samples": 48, "freestyle": True, "shadow": False,
            })
    jobs.append({
        "id": "arch_wall_kitchen_r",
        "kind": "wall",
        "params": ("wall_kitchen", "#FAF2E4", "#E8DAC4", "#C89B6E", "r"),
        "res": (160, 264), "logical": (80.0, 132.0), "target_z": 0.78, "samples": 48, "freestyle": True, "shadow": False,
    })

    # 3. Hero Architectural Props
    props = [
        ("arch_window_l", (192, 240), (96.0, 120.0), 0.78, 64, False),
        ("arch_window_r", (192, 240), (96.0, 120.0), 0.78, 64, False),
        ("arch_door_pillar", (128, 176), (64.0, 88.0), 0.42, 64, True),
        ("arch_street_lamp", (144, 240), (72.0, 120.0), 0.74, 64, True),
        ("arch_park_tree", (240, 272), (120.0, 136.0), 0.68, 64, True),
        ("arch_park_tree_snow", (240, 272), (120.0, 136.0), 0.68, 64, True),
        ("arch_gacha_booth", (304, 336), (152.0, 168.0), 0.85, 72, True),
        ("arch_corner_pillar", (144, 272), (72.0, 136.0), 0.82, 48, False),
    ]
    for pid, res, log, tz, smp, sh in props:
        jobs.append({
            "id": pid,
            "kind": "prop",
            "params": (pid,),
            "res": res, "logical": log, "target_z": tz, "samples": smp, "freestyle": True, "shadow": sh,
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

    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    jobs = collect_lot1_jobs(catalog)
    if args.only_ids:
        only_set = set(args.only_ids)
        jobs = [j for j in jobs if j["id"] in only_set]
    else:
        jobs = [j for idx, j in enumerate(jobs) if idx % args.total_workers == args.worker]

    os.makedirs(LOT1_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()

    for idx, job in enumerate(jobs):
        aid = job["id"]
        png_path = os.path.join(LOT1_DIR, f"{aid}.png")
        res_w, res_h = job["res"]
        log_w, log_h = job["logical"]
        piv_x, piv_y = configure_studio_scene(
            samples=job["samples"],
            res_w=res_w,
            res_h=res_h,
            logical_w=log_w,
            logical_h=log_h,
            target_z=job["target_z"],
            line_thickness=1.45 if job["kind"] == "wall" else 1.60,
            use_freestyle=job["freestyle"],
            use_shadow_catcher=job["shadow"],
            threads=args.threads,
        )
        if not args.force and os.path.exists(png_path):
            meta_entries[aid] = {
                "lot": 1, "atlasGroup": "lot1_arch", "status": "rendered",
                "pngPath": png_path, "logicalW": log_w, "logicalH": log_h,
                "pivotX": round(piv_x, 2), "pivotY": round(piv_y, 2), "samples": job["samples"],
            }
            continue

        clear_scene_objects()
        if job["kind"] == "floor":
            build_floor_tile(*job["params"])
        elif job["kind"] == "wall":
            build_wall_segment(*job["params"])
        else:
            build_arch_prop(*job["params"])

        t0 = time.perf_counter()
        render_to_png(png_path)
        dt = time.perf_counter() - t0
        meta_entries[aid] = {
            "lot": 1, "atlasGroup": "lot1_arch", "status": "rendered",
            "pngPath": png_path, "logicalW": log_w, "logicalH": log_h,
            "pivotX": round(piv_x, 2), "pivotY": round(piv_y, 2), "samples": job["samples"],
        }
        print(f"[LOT1 W{args.worker}] ({idx+1}/{len(jobs)}) {aid} rendered in {dt:.2f}s", flush=True)

    meta_file = f"{META_OUT}_w{args.worker}.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[LOT1 W{args.worker}] FINISHED {len(meta_entries)} assets in {time.perf_counter() - t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
