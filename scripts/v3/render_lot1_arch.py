"""Lot 1 Blender Cycles Renderer v3.1.0: Architecture, PBR Floors/Walls, Unified Gacha Booth & Architect Mode Blocks.

Upgrades over v3.0.0:
- High-res supersampled renders (512px tiles/walls/props, 768px unified Gacha Booth & elevation/stairs)
- Deep recessed grout seams, real WoodPlank & StoneMarble PBR shaders, tonal per-plank variation
- Complete self-contained 3D Gacha Booth (canopy, chest, gems, lanterns baked in 1 unified sprite -> zero 2D overlap)
- Full Architect Mode 3D block kit: +1 elevation stone/wood risers, 4-dir 3-step wooden & stone stairs,
  half-walls, crystal glass partitions, dining archways, patio garden fences & main doorway frames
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
    set_root_iso_rotation,
)

CATALOG_PATH = os.path.join(V3_DIR, "catalog_dump.json")
LOT1_DIR = os.path.join(RENDER_DIR, "lot_1")
META_OUT = os.path.join(LOT1_DIR, "lot1_meta")


def build_floor_tile(fid: str, primary: str, secondary: str, accent: str, theme: str) -> list:
    objs = []
    mat_acc = make_mat(accent, "gold" if ("gold" in fid or "royal" in theme) else "marble")
    mat_grout = make_mat(blend_hex(secondary, "#2E1C14", 0.65), "stone")

    # Deep recessed grout bed slightly oversized (+0.008) for 0-seam tile stitching
    objs.append(add_box(0.0, 0.0, 0.0, 1.01, 1.01, 0.018, mat_grout, bevel=0.0))

    if any(k in fid for k in ("ironwood", "oak", "deck", "hinoki", "versailles")):
        # 4 individual beveled planks with subtle per-plank wood shade variation, cross-joint & brass dowels!
        shades = [
            primary,
            blend_hex(primary, secondary, 0.36),
            blend_hex(primary, "#FFF7E6", 0.14),
            blend_hex(primary, secondary, 0.52),
        ]
        for i in range(4):
            py = -0.375 + i * 0.25
            m = make_mat(shades[i], "wood")
            split_x = -0.18 if i % 2 == 0 else 0.20
            w_left = split_x + 0.502 - 0.005
            w_right = 0.502 - split_x - 0.005
            objs.append(add_box(-0.502 + w_left * 0.5, py, 0.014, w_left, 0.240, 0.036, m, bevel=0.009, segments=2))
            objs.append(add_box(split_x + 0.005 + w_right * 0.5, py, 0.014, w_right, 0.240, 0.036, m, bevel=0.009, segments=2))
            objs.append(add_cyl(split_x - 0.04, py, 0.046, 0.013, 0.013, 0.008, mat_acc, verts=8, bevel=0.0))
            objs.append(add_cyl(split_x + 0.04, py, 0.046, 0.013, 0.013, 0.008, mat_acc, verts=8, bevel=0.0))
    elif any(k in fid for k in ("tatami", "zen")):
        objs.append(add_box(0.0, 0.0, 0.014, 0.93, 0.93, 0.036, make_mat(primary, "fabric"), bevel=0.012, segments=2))
        objs.append(add_box(0.0, -0.455, 0.016, 1.0, 0.085, 0.040, make_mat(accent, "fabric"), bevel=0.008, segments=2))
        objs.append(add_box(0.0, 0.455, 0.016, 1.0, 0.085, 0.040, make_mat(accent, "fabric"), bevel=0.008, segments=2))
    elif any(k in fid for k in ("sand", "lagoon")):
        is_lagoon = "lagoon" in fid
        objs.append(add_box(0.0, 0.0, 0.008, 1.01, 1.01, 0.032, make_mat(primary, "ceramic" if is_lagoon else "stone"), bevel=0.008))
        m_wave = make_mat(blend_hex(primary, "#FFFFFF", 0.45) if is_lagoon else secondary, "ceramic" if is_lagoon else "stone")
        for wi, wy in enumerate((-0.30, -0.04, 0.24)):
            objs.append(add_box(0.02 * ((-1) ** wi), wy, 0.032, 0.84, 0.10, 0.015, m_wave, bevel=0.007, segments=2, rot_xyz=(0.0, 0.0, math.radians(10 if wi % 2 == 0 else -8))))
        if not is_lagoon:
            objs.append(add_sphere(-0.22, 0.18, 0.052, 0.055, 0.045, 0.028, make_mat("#FBCFE8", "ceramic"), segs=12, rings=6))
            objs.append(add_sphere(0.26, -0.22, 0.048, 0.042, 0.036, 0.022, make_mat("#FDE68A", "stone"), segs=10, rings=6))
        else:
            m_foam = make_mat("#E0F2FE", "ceramic")
            for fx, fy in ((-0.26, -0.18), (0.24, 0.16), (0.04, -0.28)):
                objs.append(add_sphere(fx, fy, 0.048, 0.048, 0.032, 0.014, m_foam, segs=10, rings=6))
    elif fid in ("street_road_mark", "street_road_plain"):
        objs.append(add_box(0.0, 0.0, 0.008, 1.01, 1.01, 0.032, make_mat(primary, "stone"), bevel=0.006))
        if fid == "street_road_mark":
            objs.append(add_box(0.0, 0.0, 0.038, 0.56, 0.11, 0.010, make_mat("#FDE047", "fabric"), bevel=0.004, segments=2))
    elif fid == "street_curb_lawn":
        objs.append(add_box(0.0, 0.0, 0.008, 1.01, 1.01, 0.034, make_mat(primary, "foliage"), bevel=0.008))
        m_g1 = make_mat("#4D7C0F", "foliage")
        m_g2 = make_mat("#84CC16", "foliage")
        for bx, by in ((-0.28, -0.20), (0.22, -0.24), (-0.18, 0.25), (0.26, 0.20), (0.0, -0.02)):
            for tilt in (-0.38, 0.0, 0.38):
                objs.append(add_cyl(bx + tilt * 0.05, by, 0.036, 0.024, 0.004, 0.10, m_g1 if tilt != 0 else m_g2, verts=6, bevel=0.0, rot_xyz=(tilt * 0.6, tilt, 0.0)))
        for dx, dy, fc in ((-0.08, 0.12, "#FEF9C3"), (0.14, -0.06, "#FBCFE8"), (-0.24, -0.02, "#FFFFFF")):
            objs.append(add_sphere(dx, dy, 0.065, 0.034, 0.034, 0.018, make_mat(fc, "fabric"), segs=10, rings=6))
            objs.append(add_sphere(dx, dy, 0.075, 0.016, 0.016, 0.012, make_mat("#FACC15", "fabric"), segs=8, rings=5))
    elif fid in ("street_patio", "street_sidewalk"):
        # Warm chiseled flagstone cobbles with distinct stone bevels & deep grout
        for ix, ox in enumerate((-0.245, 0.245)):
            for iy, oy in enumerate((-0.245, 0.245)):
                col = primary if (ix + iy) % 2 == 0 else secondary
                objs.append(add_box(ox, oy, 0.012, 0.452, 0.452, 0.040, make_mat(col, "stone"), bevel=0.018, segments=2))
    else:
        # 2x2 real veined marble / glazed terracotta tiles with refined thin grout & diamond medallion inlay
        tile_kind = "marble" if any(k in fid for k in ("marble", "jade", "diamond", "royal", "gold", "kitchen", "porcelain")) else "stone"
        for ix, ox in enumerate((-0.250, 0.250)):
            for iy, oy in enumerate((-0.250, 0.250)):
                col = primary if (ix + iy) % 2 == 0 else blend_hex(primary, secondary, 0.58)
                objs.append(add_box(ox, oy, 0.014, 0.482, 0.482, 0.038, make_mat(col, tile_kind), bevel=0.012, segments=2))
        objs.append(add_box(0.0, 0.0, 0.020, 0.20, 0.20, 0.036, mat_acc, bevel=0.009, segments=2, rot_xyz=(0.0, 0.0, math.radians(45.0))))
    return objs


def build_wall_segment(wid: str, primary: str, secondary: str, accent: str, side: str) -> list:
    objs = []
    wt = 0.34
    wh = 1.58
    mat_wall = make_mat(primary, "marble" if ("porcelain" in wid or "kitchen" in wid or "marble" in wid) else "stone")
    mat_wain = make_mat(blend_hex(secondary, primary, 0.30), "wood")
    mat_trim = make_mat(accent, "wood")
    mat_cap = make_mat(blend_hex(accent, "#FFF7E6", 0.34), "wood")

    if side == "l":
        cx, cy = -wt * 0.5, 0.0
        objs.append(add_box(cx, cy, 0.0, wt, 1.015, wh, mat_wall, bevel=0.014, segments=2))
        objs.append(add_box(cx, cy, wh - 0.04, wt + 0.055, 1.02, 0.088, mat_cap, bevel=0.018, segments=2))
        objs.append(add_box(0.016, cy, 0.0, 0.048, 1.01, 0.54, mat_wain, bevel=0.010, segments=2))
        objs.append(add_box(0.034, cy, 0.52, 0.060, 1.015, 0.068, mat_trim, bevel=0.012, segments=2))
        for py in (-0.25, 0.25):
            objs.append(add_box(0.042, py, 0.21, 0.026, 0.36, 0.25, mat_cap, bevel=0.008, segments=2))
        objs.append(add_box(0.038, cy, 0.0, 0.058, 1.015, 0.19, mat_trim, bevel=0.012, segments=2))
    else:
        cx, cy = 0.0, wt * 0.5
        objs.append(add_box(cx, cy, 0.0, 1.015, wt, wh, mat_wall, bevel=0.014, segments=2))
        objs.append(add_box(cx, cy, wh - 0.04, 1.02, wt + 0.055, 0.088, mat_cap, bevel=0.018, segments=2))
        objs.append(add_box(cx, -0.016, 0.0, 1.01, 0.048, 0.54, mat_wain, bevel=0.010, segments=2))
        objs.append(add_box(cx, -0.034, 0.52, 1.015, 0.060, 0.068, mat_trim, bevel=0.012, segments=2))
        for px in (-0.25, 0.25):
            objs.append(add_box(px, -0.042, 0.21, 0.36, 0.026, 0.25, mat_cap, bevel=0.008, segments=2))
        objs.append(add_box(cx, -0.038, 0.0, 1.015, 0.058, 0.19, mat_trim, bevel=0.012, segments=2))
    return objs


def build_architect_block(block_id: str, rot: int = 0) -> bpy.types.Object:
    """Build v3.1.0 Architect Mode blocks (+1 Elevation Risers, 4-dir 3-Step Stairs, Partitions, Arches, Patio Fences)."""
    root = create_asset_root(f"ArchBlock_{block_id}")
    objs: list = []

    m_wood = make_mat("#9A5B2C", "wood")
    m_wood_dk = make_mat("#5C3419", "wood")
    m_wood_lt = make_mat("#D69E66", "wood")
    m_stone = make_mat("#D6C7B2", "stone")
    m_stone_dk = make_mat("#8C7A66", "stone")
    m_marble = make_mat("#F5EFE6", "marble")
    m_gold = make_mat("#D97706", "gold")
    m_glass = make_mat("#BAE6FD", "glass", alpha=0.52)

    # 1. +1 ELEVATION PLATFORM RISER BLOCKS (exact height 0.30m ~= 16.2px logical!)
    if block_id in ("arch_elev_riser_stone", "arch_elev_riser_wood"):
        is_stone = block_id.endswith("_stone")
        m_main = m_stone if is_stone else m_wood_dk
        m_trim = m_marble if is_stone else m_wood_lt
        # Core foundation block resting at z=0..0.30
        objs.append(add_box(0.0, 0.0, 0.0, 1.01, 1.01, 0.295, m_main, bevel=0.010, segments=2))
        # Chiseled masonry stone courses OR wooden wainscot panels on visible +X and -Y faces
        if is_stone:
            for ix in (-0.25, 0.25):
                objs.append(add_box(ix, -0.50, 0.02, 0.45, 0.035, 0.11, m_stone_dk, bevel=0.008))
                objs.append(add_box(ix * 0.9, -0.50, 0.14, 0.45, 0.035, 0.11, m_stone, bevel=0.008))
            for iy in (-0.25, 0.25):
                objs.append(add_box(0.50, iy, 0.02, 0.035, 0.45, 0.11, m_stone_dk, bevel=0.008))
                objs.append(add_box(0.50, iy * 0.9, 0.14, 0.035, 0.45, 0.11, m_stone, bevel=0.008))
        else:
            for ix in (-0.25, 0.25):
                objs.append(add_box(ix, -0.50, 0.03, 0.42, 0.032, 0.21, m_wood, bevel=0.008))
            for iy in (-0.25, 0.25):
                objs.append(add_box(0.50, iy, 0.03, 0.032, 0.42, 0.21, m_wood, bevel=0.008))
        # Beveled top cornice rim
        objs.append(add_box(0.0, 0.0, 0.265, 1.03, 1.03, 0.038, m_trim, bevel=0.009))

    # 2. 4-DIRECTION 3-STEP STAIRS (ascends from +X (low, z=0) UP toward -X (high, z=0.30) at rot=0!)
    elif block_id.startswith("arch_stairs_"):
        is_stone = "_stone" in block_id
        m_step = m_marble if is_stone else m_wood
        m_side = m_stone_dk if is_stone else m_wood_dk
        # 3 crisp beveled stair steps ascending toward -X
        # Step 1 (lowest, +X): x in [0.16, 0.49], h = 0.10
        # Step 2 (mid):        x in [-0.17, 0.18], h = 0.20
        # Step 3 (top, -X):    x in [-0.50, -0.15], h = 0.30
        steps = [
            (0.325, 0.33, 0.10),
            (0.005, 0.35, 0.20),
            (-0.325, 0.35, 0.30),
        ]
        for sx, sw, sh in steps:
            objs.append(add_box(sx, 0.0, 0.0, sw, 0.84, sh, m_step, bevel=0.014, segments=2))
            # Gleaming brass anti-slip stair nosing strip on front lip of every tread!
            objs.append(add_box(sx + sw * 0.46, 0.0, sh - 0.016, 0.036, 0.82, 0.020, m_gold, bevel=0.005))
        # Sculpted side stringers & cute stair newel posts
        for sy in (-0.45, 0.45):
            objs.append(add_box(0.0, sy, 0.0, 0.98, 0.09, 0.34, m_side, bevel=0.016))
            objs.append(add_box(0.44, sy, 0.0, 0.12, 0.12, 0.48, m_side, bevel=0.016))
            objs.append(add_sphere(0.44, sy, 0.51, 0.055, 0.055, 0.048, m_gold))
            objs.append(add_box(-0.44, sy, 0.0, 0.12, 0.12, 0.62, m_side, bevel=0.016))
            objs.append(add_sphere(-0.44, sy, 0.65, 0.055, 0.055, 0.048, m_gold))

    # 3. INTERIOR PARTITIONS, ARCHWAYS, PATIO FENCES & DOOR FRAMES (built along Y for 'l', rotated -90 deg for 'r')
    elif block_id.startswith(("arch_part_", "arch_patio_", "arch_door_frame")):
        is_r = block_id.endswith("_r")
        base_kind = block_id[:-2]
        if base_kind == "arch_part_half":
            # Low wainscoted half-wall divider (height 0.72m)
            objs.append(add_box(-0.08, 0.0, 0.0, 0.18, 1.01, 0.68, m_wood, bevel=0.014))
            objs.append(add_box(-0.08, 0.0, 0.66, 0.24, 1.03, 0.07, m_wood_lt, bevel=0.016))
            objs.append(add_box(0.02, 0.0, 0.16, 0.025, 0.76, 0.38, m_wood_dk, bevel=0.008))
            objs.append(add_box(0.03, 0.0, 0.21, 0.020, 0.66, 0.28, m_marble, bevel=0.006))
        elif base_kind == "arch_part_glass":
            # Architectural cafe glass partition with brass mullions
            objs.append(add_box(-0.07, 0.0, 0.0, 0.16, 1.01, 0.42, m_wood_dk, bevel=0.014))
            objs.append(add_box(-0.07, 0.0, 0.41, 0.20, 1.02, 0.05, m_gold, bevel=0.010))
            for py in (-0.46, 0.0, 0.46):
                objs.append(add_box(-0.07, py, 0.45, 0.065, 0.065, 0.92, m_gold, bevel=0.010))
            objs.append(add_box(-0.07, 0.0, 1.34, 0.09, 1.02, 0.075, m_wood_dk, bevel=0.012))
            objs.append(add_box(-0.07, 0.0, 0.46, 0.025, 0.90, 0.88, m_glass, bevel=0.004))
        elif base_kind == "arch_part_arch":
            # Open classical dining archway (walkable!)
            for py in (-0.44, 0.44):
                objs.append(add_box(-0.08, py, 0.0, 0.20, 0.16, 1.48, m_wood_dk, bevel=0.018))
                objs.append(add_box(-0.08, py, 0.0, 0.24, 0.20, 0.14, m_stone, bevel=0.014))
            objs.append(add_box(-0.08, 0.0, 1.32, 0.22, 1.04, 0.24, m_wood, bevel=0.020))
            objs.append(add_box(-0.08, 0.0, 1.54, 0.26, 1.06, 0.07, m_gold, bevel=0.014))
            objs.append(add_sphere(0.03, 0.0, 1.42, 0.045, 0.09, 0.09, m_gold))
        elif base_kind == "arch_patio_fence":
            # Cozy outdoor garden patio balustrade fence
            objs.append(add_box(-0.06, 0.0, 0.0, 0.16, 1.01, 0.14, m_stone, bevel=0.014))
            for py in (-0.46, 0.46):
                objs.append(add_box(-0.06, py, 0.12, 0.12, 0.12, 0.56, m_wood_dk, bevel=0.014))
                objs.append(add_sphere(-0.06, py, 0.71, 0.055, 0.055, 0.05, m_gold))
            for py in (-0.28, -0.10, 0.10, 0.28):
                objs.append(add_cyl(-0.06, py, 0.13, 0.025, 0.025, 0.46, m_wood, verts=10, bevel=0.005))
            objs.append(add_box(-0.06, 0.0, 0.58, 0.12, 0.98, 0.06, m_wood_lt, bevel=0.012))
        elif base_kind == "arch_door_frame":
            # Main street entrance portal frame with warm awning & golden lanterns
            for py in (-0.44, 0.44):
                objs.append(add_box(-0.08, py, 0.0, 0.22, 0.16, 1.52, m_wood_dk, bevel=0.018))
            objs.append(add_box(-0.04, 0.0, 1.38, 0.34, 1.06, 0.18, make_mat("#B91C1C", "fabric"), bevel=0.022))
            objs.append(add_box(0.08, 0.0, 1.36, 0.10, 1.02, 0.05, m_gold, bevel=0.010))
            for py in (-0.40, 0.40):
                objs.append(add_sphere(0.10, py, 1.15, 0.065, 0.065, 0.075, make_mat("#FEF08A", "flame", emission=1.4)))

        if is_r:
            parent_to_root(objs, root)
            root.rotation_euler = (0.0, 0.0, -math.radians(90.0))
            bpy.context.view_layer.update()
            return root

    parent_to_root(objs, root)
    if rot != 0:
        set_root_iso_rotation(root, rot)
    return root


def build_arch_prop(prop_id: str) -> list:
    objs = []
    if prop_id in ("arch_window_l", "arch_window_r"):
        is_l = prop_id.endswith("_l")
        mat_wood = make_mat("#7C4420", "wood")
        mat_sill = make_mat("#B87442", "wood")
        mat_glass = make_mat("#BAE6FD", "glass", alpha=0.60)
        mat_curtain = make_mat("#FED7AA", "fabric")
        mat_pot = make_mat("#EA580C", "ceramic")
        mat_leaf = make_mat("#4D7C0F", "foliage")
        mat_flw = make_mat("#FB7185", "fabric")
        root = create_asset_root("WinTmp")
        parts = [
            add_box(0.0, 0.0, 0.48, 0.15, 1.18, 0.10, mat_sill, bevel=0.018),
            add_box(-0.02, 0.0, 1.24, 0.11, 1.12, 0.08, mat_wood, bevel=0.016),
            add_box(-0.02, -0.52, 0.56, 0.11, 0.08, 0.70, mat_wood, bevel=0.016),
            add_box(-0.02, 0.52, 0.56, 0.11, 0.08, 0.70, mat_wood, bevel=0.016),
            add_box(-0.01, 0.0, 0.58, 0.05, 0.05, 0.66, mat_wood, bevel=0.01),
            add_box(-0.01, 0.0, 0.89, 0.05, 1.0, 0.05, mat_wood, bevel=0.01),
            add_box(-0.04, 0.0, 0.58, 0.03, 0.96, 0.66, mat_glass, bevel=0.005),
            add_sphere(0.0, -0.36, 1.10, 0.04, 0.16, 0.16, mat_curtain),
            add_sphere(0.0, 0.36, 1.10, 0.04, 0.16, 0.16, mat_curtain),
            add_box(0.09, 0.0, 0.55, 0.13, 0.56, 0.11, mat_pot, bevel=0.018),
        ]
        for fy in (-0.18, 0.0, 0.18):
            parts.append(add_sphere(0.10, fy, 0.69, 0.075, 0.09, 0.07, mat_leaf))
            parts.append(add_sphere(0.12, fy, 0.74, 0.038, 0.038, 0.032, mat_flw))
        if not is_l:
            parent_to_root(parts, root)
            root.rotation_euler = (0.0, 0.0, -math.radians(90.0))
            bpy.context.view_layer.update()
        objs.extend(parts)
        objs.append(root)

    elif prop_id == "arch_door_pillar":
        mat_stone = make_mat("#D6C2A3", "stone")
        mat_wood = make_mat("#7C4420", "wood")
        mat_gold = make_mat("#F59E0B", "gold")
        mat_bulb = make_mat("#FEF08A", "flame", emission=1.5)
        objs.append(add_box(0.0, 0.0, 0.0, 0.32, 0.32, 0.10, mat_stone, bevel=0.022))
        objs.append(add_box(0.0, 0.0, 0.08, 0.22, 0.22, 0.48, mat_wood, bevel=0.020))
        objs.append(add_box(0.0, 0.0, 0.54, 0.28, 0.28, 0.07, mat_gold, bevel=0.016))
        objs.append(add_sphere(0.0, 0.0, 0.72, 0.13, 0.13, 0.13, mat_bulb))
        objs.append(add_cyl(0.0, 0.0, 0.82, 0.10, 0.03, 0.07, mat_gold, verts=16, bevel=0.01))

    elif prop_id == "arch_street_lamp":
        mat_iron = make_mat("#1E293B", "metal")
        mat_trim = make_mat("#64748B", "metal")
        mat_bulb = make_mat("#FEF9C3", "flame", emission=1.6)
        mat_cap = make_mat("#0F172A", "metal")
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.22, 0.17, 0.10, mat_iron, verts=20, bevel=0.018))
        objs.append(add_cyl(0.0, 0.0, 0.09, 0.14, 0.10, 0.14, mat_trim, verts=18, bevel=0.016))
        objs.append(add_cyl(0.0, 0.0, 0.21, 0.055, 0.042, 0.88, mat_iron, verts=16, bevel=0.01))
        objs.append(add_torus(0.0, 0.0, 0.65, 0.06, 0.018, mat_trim))
        objs.append(add_cyl(0.0, 0.0, 1.06, 0.11, 0.13, 0.06, mat_cap, verts=16, bevel=0.012))
        objs.append(add_sphere(0.0, 0.0, 1.22, 0.15, 0.15, 0.16, mat_bulb))
        objs.append(add_cyl(0.0, 0.0, 1.35, 0.17, 0.04, 0.11, mat_cap, verts=16, bevel=0.012))
        objs.append(add_sphere(0.0, 0.0, 1.48, 0.04, 0.04, 0.045, make_mat("#F59E0B", "gold")))

    elif prop_id in ("arch_park_tree", "arch_park_tree_snow"):
        is_snow = prop_id.endswith("_snow")
        mat_bark = make_mat("#7C4420", "wood")
        mat_l1 = make_mat("#3F6212", "foliage")
        mat_l2 = make_mat("#4D7C0F", "foliage")
        mat_l3 = make_mat("#65A30D", "foliage")
        mat_l4 = make_mat("#84CC16", "foliage")
        mat_flw = make_mat("#EF4444" if is_snow else "#FB7185", "fabric")
        mat_flw2 = make_mat("#FDE047", "fabric")
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.21, 0.12, 0.64, mat_bark, verts=16, bevel=0.02))
        objs.append(add_cyl(-0.10, 0.04, 0.36, 0.06, 0.04, 0.26, mat_bark, verts=10, bevel=0.01, rot_xyz=(0.2, math.radians(-32), 0.0)))
        objs.append(add_cyl(0.10, -0.05, 0.40, 0.055, 0.035, 0.24, mat_bark, verts=10, bevel=0.01, rot_xyz=(-0.2, math.radians(30), 0.0)))
        for bx, by, r in ((-0.24, 0.14, 0.17), (0.24, -0.14, 0.16), (0.14, 0.22, 0.14), (-0.12, -0.22, 0.15)):
            objs.append(add_dome(bx, by, 0.0, r, r * 0.92, r * 0.78, mat_l1 if bx < 0 else mat_l2, segs=12, rings=6))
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
        outer_flw = [
            (0.46, -0.18, 0.84), (0.30, -0.44, 0.96), (-0.18, -0.46, 0.88),
            (0.14, -0.34, 1.18), (0.38, 0.06, 1.02), (-0.36, -0.04, 0.96),
            (0.24, -0.22, 0.14), (-0.20, -0.26, 0.12),
        ]
        for idx, (fx, fy, fz) in enumerate(outer_flw):
            objs.append(add_sphere(fx, fy, fz, 0.068, 0.068, 0.060, mat_flw if idx % 2 == 0 else mat_flw2, segs=12, rings=6))
            objs.append(add_sphere(fx + 0.02, fy - 0.02, fz + 0.03, 0.026, 0.026, 0.024, make_mat("#FFFBEB", "fabric"), segs=8, rings=5))

    elif prop_id == "arch_gacha_booth":
        # UNIFIED SINGLE-LAYER 3D GACHA TREASURE PAVILION (zero 2D vector overlay ever drawn on top!)
        mat_stone = make_mat("#D6C2A3", "stone")
        mat_stone2 = make_mat("#B09777", "stone")
        mat_wood = make_mat("#7C3F1D", "wood")
        mat_marble = make_mat("#FAF5EB", "marble")
        mat_purp = make_mat("#6B21A8", "fabric")
        mat_red = make_mat("#B91C1C", "fabric")
        mat_cream = make_mat("#FEF3C7", "fabric")
        mat_gold = make_mat("#F59E0B", "gold")
        mat_gem = make_mat("#38BDF8", "platinum", emission=0.85)
        mat_bulb = make_mat("#FEF08A", "flame", emission=1.7)

        # Stepped octagonal flagstone dais
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.78, 0.74, 0.06, mat_stone2, verts=8, bevel=0.016))
        objs.append(add_cyl(0.0, 0.0, 0.055, 0.68, 0.65, 0.045, mat_stone, verts=8, bevel=0.014))

        # Carved wooden counter body with recessed royal velvet panels & brass trim frames
        objs.append(add_box(0.0, 0.0, 0.095, 0.90, 0.74, 0.54, mat_wood, bevel=0.024))
        objs.append(add_box(0.455, 0.0, 0.14, 0.036, 0.58, 0.42, mat_gold, bevel=0.012))
        objs.append(add_box(0.468, 0.0, 0.17, 0.026, 0.48, 0.34, mat_purp, bevel=0.010))
        objs.append(add_box(0.0, -0.375, 0.14, 0.72, 0.036, 0.42, mat_gold, bevel=0.012))
        objs.append(add_box(0.0, -0.388, 0.17, 0.62, 0.026, 0.34, mat_purp, bevel=0.010))
        # Marble countertop slab
        objs.append(add_box(0.0, 0.0, 0.62, 0.98, 0.82, 0.075, mat_marble, bevel=0.020))

        # 4 sculpted brass-ringed wooden canopy columns
        for px in (-0.39, 0.39):
            for py in (-0.31, 0.31):
                objs.append(add_cyl(px, py, 0.68, 0.044, 0.038, 0.62, mat_wood, verts=14, bevel=0.008))
                objs.append(add_torus(px, py, 0.76, 0.046, 0.012, mat_gold))
                objs.append(add_torus(px, py, 1.24, 0.044, 0.012, mat_gold))

        # Ornate striped royal pavilion roof with scalloped valence & golden orb finial
        objs.append(add_box(0.0, 0.0, 1.26, 1.14, 0.98, 0.10, mat_gold, bevel=0.024))
        for k in range(5):
            ly = -0.36 + k * 0.18
            objs.append(add_sphere(0.56, ly, 1.24, 0.045, 0.075, 0.06, mat_red if k % 2 == 0 else mat_cream, segs=10, rings=6))
        for k in range(6):
            lx = -0.45 + k * 0.18
            objs.append(add_sphere(lx, -0.48, 1.24, 0.075, 0.045, 0.06, mat_red if k % 2 == 0 else mat_cream, segs=10, rings=6))
        objs.append(add_cyl(0.0, 0.0, 1.34, 0.72, 0.14, 0.40, mat_red, verts=8, bevel=0.022))
        objs.append(add_torus(0.0, 0.0, 1.54, 0.44, 0.022, mat_gold))
        objs.append(add_sphere(0.0, 0.0, 1.79, 0.11, 0.11, 0.11, mat_gold))

        # Ornate CS2-style Treasure Chest resting right on the marble counter with glowing diamond lock + coin stacks!
        objs.append(add_box(0.04, -0.02, 0.695, 0.44, 0.30, 0.20, mat_purp, bevel=0.022))
        objs.append(add_box(0.04, -0.02, 0.87, 0.46, 0.32, 0.09, mat_gold, bevel=0.020))
        objs.append(add_sphere(0.26, -0.02, 0.84, 0.062, 0.062, 0.062, mat_gem))
        # Tiny gleaming gold coin stacks & mini crystal gems flanking the chest
        for gx, gy, gh in ((-0.26, -0.18, 0.08), (-0.18, -0.22, 0.12), (0.30, 0.16, 0.09)):
            objs.append(add_cyl(gx, gy, 0.695, 0.055, 0.055, gh, mat_gold, verts=14, bevel=0.008))
        # Warm glowing fairy lantern orbs hung cleanly under 3D canopy eaves
        for ly in (-0.34, 0.0, 0.34):
            objs.append(add_sphere(0.54, ly, 1.19, 0.048, 0.048, 0.048, mat_bulb))
        for lx in (-0.36, 0.0, 0.36):
            objs.append(add_sphere(lx, -0.46, 1.19, 0.048, 0.048, 0.048, mat_bulb))

    elif prop_id == "arch_corner_pillar":
        mat_wood = make_mat("#7C4420", "wood")
        mat_cap = make_mat("#D9A066", "wood")
        objs.append(add_box(0.0, 0.0, 0.0, 0.36, 0.36, 1.62, mat_wood, bevel=0.022))
        objs.append(add_box(0.0, 0.0, 1.60, 0.43, 0.43, 0.09, mat_cap, bevel=0.020))
        objs.append(add_box(0.0, 0.0, 0.0, 0.42, 0.42, 0.18, mat_cap, bevel=0.018))

    return objs


def collect_lot1_jobs(catalog: dict) -> list[dict]:
    jobs: list[dict] = []
    # 1. Floor tiles (supersampled 512x288 for ultra-crisp wood planks & marble veins!)
    for fl in catalog["floors"]:
        jobs.append({
            "id": f"arch_{fl['id']}",
            "kind": "floor",
            "params": (fl["id"], fl["primaryColor"], fl["secondaryColor"], fl["accentColor"], fl["theme"]),
            "res": (512, 276), "logical": (96.0, 52.0), "target_z": 0.02, "samples": 28, "freestyle": False, "shadow": False,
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
            "res": (512, 276), "logical": (96.0, 52.0), "target_z": 0.02, "samples": 28, "freestyle": False, "shadow": False,
        })

    # 2. 18 Wall themes (left & right segments) + kitchen right wall segment (supersampled 320x528)
    for wl in catalog["walls"]:
        for side in ("l", "r"):
            jobs.append({
                "id": f"arch_{wl['id']}_{side}",
                "kind": "wall",
                "params": (wl["id"], wl["primaryColor"], wl["secondaryColor"], wl["accentColor"], side),
                "res": (320, 528), "logical": (80.0, 132.0), "target_z": 0.78, "samples": 28, "freestyle": True, "shadow": False,
            })
    jobs.append({
        "id": "arch_wall_kitchen_r",
        "kind": "wall",
        "params": ("wall_kitchen", "#FAF2E4", "#E8DAC4", "#C89B6E", "r"),
        "res": (320, 528), "logical": (80.0, 132.0), "target_z": 0.78, "samples": 28, "freestyle": True, "shadow": False,
    })

    # 3. Hero Architectural Props (supersampled 512px / 768px Gacha Booth!)
    props = [
        ("arch_window_l", (448, 560), (96.0, 120.0), 0.78, 36, False),
        ("arch_window_r", (448, 560), (96.0, 120.0), 0.78, 36, False),
        ("arch_door_pillar", (384, 512), (64.0, 88.0), 0.42, 36, True),
        ("arch_street_lamp", (384, 640), (72.0, 120.0), 0.74, 36, True),
        ("arch_park_tree", (576, 656), (120.0, 136.0), 0.68, 36, True),
        ("arch_park_tree_snow", (576, 656), (120.0, 136.0), 0.68, 36, True),
        ("arch_gacha_booth", (768, 768), (152.0, 168.0), 0.85, 48, True),
        ("arch_corner_pillar", (360, 680), (72.0, 136.0), 0.82, 32, False),
    ]
    for pid, res, log, tz, smp, sh in props:
        jobs.append({
            "id": pid,
            "kind": "prop",
            "params": (pid,),
            "res": res, "logical": log, "target_z": tz, "samples": smp, "freestyle": True, "shadow": sh,
        })

    # 4. NEW v3.1.0 ARCHITECT MODE BLOCKS (+1 Elevation Risers, 4-dir 3-Step Stairs, Partitions, Arches, Fences, Door Frames)
    jobs.append({
        "id": "arch_elev_riser_stone",
        "kind": "architect",
        "params": ("arch_elev_riser_stone", 0),
        "res": (512, 384), "logical": (96.0, 72.0), "target_z": 0.15, "samples": 32, "freestyle": True, "shadow": False,
    })
    jobs.append({
        "id": "arch_elev_riser_wood",
        "kind": "architect",
        "params": ("arch_elev_riser_wood", 0),
        "res": (512, 384), "logical": (96.0, 72.0), "target_z": 0.15, "samples": 32, "freestyle": True, "shadow": False,
    })
    for style in ("wood", "stone"):
        for r in range(4):
            jobs.append({
                "id": f"arch_stairs_{style}_r{r}",
                "kind": "architect",
                "params": (f"arch_stairs_{style}", r),
                "res": (512, 464), "logical": (104.0, 94.0), "target_z": 0.24, "samples": 36, "freestyle": True, "shadow": True,
            })
    for part_id in (
        "arch_part_half_l", "arch_part_half_r",
        "arch_part_glass_l", "arch_part_glass_r",
        "arch_part_arch_l", "arch_part_arch_r",
        "arch_patio_fence_l", "arch_patio_fence_r",
        "arch_door_frame_l", "arch_door_frame_r",
    ):
        jobs.append({
            "id": part_id,
            "kind": "architect",
            "params": (part_id, 0),
            "res": (360, 560), "logical": (84.0, 132.0), "target_z": 0.72, "samples": 32, "freestyle": True, "shadow": False,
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
            line_thickness=1.15 if job["kind"] in ("wall", "architect") else 1.25,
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
        elif job["kind"] == "architect":
            build_architect_block(*job["params"])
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

    meta_file = f"{META_OUT}_redo.json" if args.only_ids else f"{META_OUT}_w{args.worker}.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[LOT1 W{args.worker}] FINISHED {len(meta_entries)} assets in {time.perf_counter() - t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
