"""Lot 5 Blender Cycles Renderer v3.1.0: 6 Hero Platinum Fame Rewards (512/768px AgX Pearlescent + Exact FoodSockets)."""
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
    add_food_socket,
    add_sphere,
    add_torus,
    clear_scene_objects,
    configure_studio_scene,
    create_asset_root,
    find_food_socket,
    make_mat,
    parent_to_root,
    project_socket_anchor_offset,
    render_to_png,
    set_root_iso_rotation,
)

LOT5_DIR = os.path.join(RENDER_DIR, "lot_5")
META_OUT = os.path.join(LOT5_DIR, "lot5_meta")


def build_platinum_hero(item_id: str) -> bpy.types.Object:
    root = create_asset_root(f"Hero_{item_id}")
    objs: list = []

    m_plat = make_mat("#F1F5F9", "platinum")
    m_silver = make_mat("#CBD5E1", "platinum")
    m_gold = make_mat("#FBBF24", "gold")
    m_champ = make_mat("#FDE68A", "gold")

    if item_id == "plat_fame_star_pedestal":
        m_ice = make_mat("#38BDF8", "platinum", emission=0.75)
        m_glow = make_mat("#BAE6FD", "flame", emission=1.5)
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.44, 0.40, 0.10, m_silver, verts=8, bevel=0.020))
        objs.append(add_cyl(0.0, 0.0, 0.09, 0.34, 0.28, 0.12, m_plat, verts=8, bevel=0.018))
        objs.append(add_cyl(0.0, 0.0, 0.20, 0.16, 0.14, 0.42, m_plat, verts=12, bevel=0.016))
        objs.append(add_torus(0.0, 0.0, 0.42, 0.19, 0.028, m_ice))
        objs.append(add_cyl(0.0, 0.0, 0.60, 0.22, 0.28, 0.08, m_silver, verts=8, bevel=0.016))
        objs.append(add_torus(0.0, 0.0, 1.02, 0.34, 0.026, m_plat, rot_xyz=(math.radians(65), math.radians(20), 0.0)))
        objs.append(add_torus(0.0, 0.0, 1.02, 0.29, 0.022, m_ice, rot_xyz=(math.radians(65), math.radians(-35), math.radians(60))))
        objs.append(add_torus(0.0, 0.0, 1.02, 0.22, 0.018, m_champ, rot_xyz=(0.0, 0.0, 0.0)))
        objs.append(add_sphere(0.0, 0.0, 1.02, 0.10, 0.10, 0.10, m_glow))
        for _ in (0, 90):
            objs.append(add_cyl(0.0, 0.0, 0.86, 0.01, 0.04, 0.16, m_glow, verts=8, bevel=0.0))
            objs.append(add_cyl(0.0, 0.0, 1.02, 0.04, 0.01, 0.16, m_glow, verts=8, bevel=0.0))

    elif item_id == "plat_fame_sakura_arch":
        m_pink = make_mat("#F9A8D4", "fabric", emission=0.14)
        m_rose = make_mat("#F472B6", "fabric")
        m_petal = make_mat("#FCE7F3", "ceramic")
        for sy in (-0.36, 0.36):
            objs.append(add_box(0.0, sy, 0.0, 0.24, 0.24, 0.12, m_silver, bevel=0.022))
            objs.append(add_cyl(0.0, sy, 0.10, 0.085, 0.072, 0.78, m_plat, verts=16, bevel=0.014))
            objs.append(add_torus(0.0, sy, 0.85, 0.095, 0.022, m_champ))
        for i in range(9):
            a = math.radians(i * 22.5)
            py = -0.36 * math.cos(a)
            pz = 0.88 + 0.38 * math.sin(a)
            objs.append(add_sphere(0.0, py, pz, 0.068, 0.082, 0.082, m_plat, segs=14, rings=10))
        objs.append(add_torus(0.04, 0.0, 1.24, 0.14, 0.032, m_gold, rot_xyz=(0.0, math.radians(90), 0.0)))
        for bx, by, bz, r in [
            (0.05, -0.34, 0.96, 0.12), (0.04, -0.24, 1.15, 0.13), (0.05, 0.0, 1.32, 0.14),
            (0.04, 0.24, 1.15, 0.13), (0.05, 0.34, 0.96, 0.12), (-0.05, -0.32, 0.82, 0.10), (0.06, 0.32, 0.82, 0.10),
        ]:
            objs.append(add_sphere(bx, by, bz, r * 0.85, r, r * 0.9, m_pink, segs=14, rings=10))
            objs.append(add_sphere(bx + 0.04, by + 0.03, bz + 0.03, r * 0.45, r * 0.48, r * 0.45, m_petal, segs=10, rings=6))
            objs.append(add_sphere(bx + 0.03, by - 0.04, bz - 0.02, r * 0.38, r * 0.38, r * 0.38, m_rose, segs=10, rings=6))

    elif item_id == "plat_fame_jade_fountain":
        m_jade = make_mat("#10B981", "marble")
        m_jade_lt = make_mat("#A7F3D0", "marble")
        m_water = make_mat("#67E8F9", "broth", alpha=0.86, emission=0.25)
        objs.append(add_cyl(0.0, 0.0, 0.0, 0.48, 0.45, 0.14, m_plat, verts=12, bevel=0.022))
        objs.append(add_cyl(0.0, 0.0, 0.13, 0.46, 0.50, 0.18, m_jade, verts=16, bevel=0.024))
        objs.append(add_cyl(0.0, 0.0, 0.24, 0.41, 0.41, 0.05, m_water, verts=20, bevel=0.01))
        objs.append(add_cyl(0.0, 0.0, 0.25, 0.14, 0.11, 0.36, m_plat, verts=14, bevel=0.015))
        objs.append(add_cyl(0.0, 0.0, 0.58, 0.24, 0.31, 0.14, m_jade_lt, verts=16, bevel=0.022))
        objs.append(add_cyl(0.0, 0.0, 0.67, 0.25, 0.25, 0.04, m_water, verts=18, bevel=0.008))
        objs.append(add_cyl(0.0, 0.0, 0.69, 0.08, 0.03, 0.28, m_plat, verts=12, bevel=0.01))
        objs.append(add_sphere(0.0, 0.0, 1.02, 0.085, 0.085, 0.11, m_water))
        for k in range(6):
            a = 2.0 * math.pi * k / 6.0
            objs.append(add_sphere(math.cos(a) * 0.19, math.sin(a) * 0.19, 0.84, 0.038, 0.038, 0.065, m_water, segs=10, rings=6))
            objs.append(add_sphere(math.cos(a) * 0.34, math.sin(a) * 0.34, 0.46, 0.042, 0.042, 0.075, m_water, segs=10, rings=6))

    elif item_id == "plat_fame_imperial_table":
        m_silk = make_mat("#FFFBEB", "fabric")
        m_mahog = make_mat("#7C3412", "wood")
        for lx in (-0.70, 0.70):
            for ly in (-0.28, 0.28):
                objs.append(add_cyl(lx, ly, 0.0, 0.065, 0.055, 0.44, m_mahog, verts=16, bevel=0.012))
                objs.append(add_torus(lx, ly, 0.12, 0.068, 0.018, m_gold))
        objs.append(add_box(0.0, 0.0, 0.24, 1.72, 0.78, 0.30, m_silk, bevel=0.042))
        objs.append(add_box(0.0, 0.0, 0.25, 1.76, 0.82, 0.065, m_gold, bevel=0.016))
        objs.append(add_box(0.0, 0.0, 0.52, 1.82, 0.84, 0.08, m_plat, bevel=0.022))
        objs.append(add_box(0.0, 0.0, 0.59, 1.62, 0.28, 0.02, m_gold, bevel=0.008))
        objs.append(add_cyl(0.0, 0.0, 0.60, 0.10, 0.06, 0.10, m_gold, verts=14, bevel=0.01))
        objs.append(add_sphere(0.0, 0.0, 0.74, 0.055, 0.055, 0.055, make_mat("#FEF08A", "flame", emission=1.4)))
        objs.append(add_food_socket(0.0, 0.0, 0.615))

    elif item_id == "plat_fame_crystal_vitrine":
        m_ice_blue = make_mat("#0369A1", "marble")
        m_glass = make_mat("#E0F2FE", "glass", alpha=0.52)
        m_wing = make_mat("#7DD3FC", "platinum", emission=0.40)
        objs.append(add_box(0.0, 0.0, 0.0, 0.82, 0.76, 0.075, m_silver, bevel=0.015))
        objs.append(add_box(0.0, 0.0, 0.07, 0.88, 0.82, 0.04, m_plat, bevel=0.014))
        objs.append(add_box(0.0, 0.0, 0.10, 0.84, 0.78, 0.42, m_ice_blue, bevel=0.024))
        objs.append(add_box(0.425, 0.0, 0.16, 0.038, 0.58, 0.30, m_plat, bevel=0.014))
        objs.append(add_box(0.0, 0.0, 0.51, 0.92, 0.86, 0.075, m_plat, bevel=0.022))
        objs.append(add_box(0.0, 0.0, 0.58, 0.68, 0.62, 0.024, make_mat("#FFFBF2", "ceramic"), bevel=0.008))
        # Crystal-clear open-front bright pane vitrine with platinum mullions
        for px in (-0.36, 0.36):
            for py in (-0.33, 0.33):
                objs.append(add_cyl(px, py, 0.58, 0.022, 0.022, 0.33, m_plat, verts=12, bevel=0.004))
        objs.append(add_box(0.0, 0.0, 0.90, 0.76, 0.70, 0.016, m_glass, bevel=0.004))
        objs.append(add_box(-0.36, 0.0, 0.59, 0.015, 0.66, 0.31, m_glass, bevel=0.003))
        objs.append(add_box(0.0, 0.33, 0.59, 0.72, 0.015, 0.31, m_glass, bevel=0.003))
        objs.append(add_box(0.0, -0.33, 0.90, 0.78, 0.032, 0.032, m_plat, bevel=0.008))
        objs.append(add_box(0.0, 0.33, 0.90, 0.78, 0.032, 0.032, m_plat, bevel=0.008))
        objs.append(add_box(-0.36, 0.0, 0.90, 0.032, 0.72, 0.032, m_plat, bevel=0.008))
        objs.append(add_box(0.36, 0.0, 0.90, 0.032, 0.72, 0.032, m_plat, bevel=0.008))
        for sy in (-0.16, 0.16):
            objs.append(add_box(0.45, sy, 0.24, 0.04, 0.22, 0.14, m_wing, bevel=0.012, rot_xyz=(sy * 1.4, 0.0, 0.0)))
        objs.append(add_sphere(0.46, 0.0, 0.32, 0.055, 0.055, 0.07, m_wing))
        objs.append(add_food_socket(0.0, 0.0, 0.615))

    elif item_id == "plat_fame_phoenix_hearth":
        m_crim = make_mat("#7F1D1D", "marble")
        m_dark = make_mat("#29100E", "stone")
        m_ember = make_mat("#FB923C", "flame", emission=1.8)
        objs.append(add_box(0.0, 0.0, 0.0, 0.90, 0.86, 0.10, m_silver, bevel=0.022))
        objs.append(add_box(0.0, 0.0, 0.09, 0.84, 0.80, 0.50, m_crim, bevel=0.028))
        objs.append(add_box(0.42, 0.0, 0.14, 0.06, 0.44, 0.32, m_plat, bevel=0.018))
        objs.append(add_box(0.44, 0.0, 0.17, 0.04, 0.32, 0.22, m_ember, bevel=0.014))
        objs.append(add_box(0.0, 0.0, 0.57, 0.92, 0.88, 0.085, m_plat, bevel=0.022))
        objs.append(add_cyl(0.0, 0.0, 0.65, 0.28, 0.26, 0.045, m_dark, verts=22, bevel=0.01))
        objs.append(add_torus(0.0, 0.0, 0.695, 0.22, 0.026, m_gold))
        objs.append(add_box(-0.34, 0.0, 0.64, 0.16, 0.76, 0.42, m_crim, bevel=0.026))
        objs.append(add_box(-0.34, 0.0, 1.04, 0.22, 0.82, 0.08, m_plat, bevel=0.020))
        for sy in (-0.28, 0.28):
            objs.append(add_box(-0.32, sy, 0.94, 0.07, 0.28, 0.28, m_gold, bevel=0.02, rot_xyz=(sy * 1.1, 0.0, 0.0)))
        objs.append(add_sphere(-0.30, 0.0, 1.15, 0.09, 0.09, 0.11, m_ember))
        objs.append(add_food_socket(0.0, 0.0, 0.725))

    parent_to_root(objs, root)
    return root


def collect_lot5_jobs() -> list[dict]:
    specs = [
        ("plat_fame_star_pedestal", 1, False),
        ("plat_fame_sakura_arch", 4, False),
        ("plat_fame_jade_fountain", 1, False),
        ("plat_fame_imperial_table", 4, True),
        ("plat_fame_crystal_vitrine", 4, False),
        ("plat_fame_phoenix_hearth", 4, False),
    ]
    jobs = []
    for item_id, nrot, is_wide in specs:
        for r in range(nrot):
            jobs.append({"id": f"plat_{item_id}_r{r}", "itemId": item_id, "rot": r, "wide": is_wide})
    return jobs


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--threads", type=int, default=0)
    parser.add_argument("--only-ids", nargs="*", default=None)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args(argv)

    jobs = collect_lot5_jobs()
    if args.only_ids:
        only_set = set(args.only_ids)
        jobs = [j for j in jobs if j["id"] in only_set]

    os.makedirs(LOT5_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()

    grouped: dict[str, list[dict]] = {}
    for j in jobs:
        grouped.setdefault(j["itemId"], []).append(j)

    for item_id, g in grouped.items():
        is_wide = g[0]["wide"]
        res_w, res_h = (768, 692) if is_wide else (512, 576)
        log_w, log_h = (160.0, 144.0) if is_wide else (128.0, 144.0)
        piv_x, piv_y = configure_studio_scene(
            samples=56,
            res_w=res_w,
            res_h=res_h,
            logical_w=log_w,
            logical_h=log_h,
            target_z=0.58 if not is_wide else 0.42,
            line_thickness=1.25,
            use_freestyle=True,
            use_shadow_catcher=True,
            threads=args.threads,
        )
        clear_scene_objects()
        root = build_platinum_hero(item_id)
        socket_obj = find_food_socket(root)
        for j in g:
            aid = j["id"]
            png_path = os.path.join(LOT5_DIR, f"{aid}.png")
            set_root_iso_rotation(root, j["rot"])
            food_anchor = (
                project_socket_anchor_offset(socket_obj, log_w, log_h, piv_x, piv_y)
                if socket_obj is not None
                else None
            )
            entry = {
                "lot": 5, "atlasGroup": "lot5_platinum", "status": "rendered",
                "pngPath": png_path, "logicalW": log_w, "logicalH": log_h,
                "pivotX": round(piv_x, 2), "pivotY": round(piv_y, 2), "samples": 56,
            }
            if food_anchor is not None:
                entry["foodAnchor"] = food_anchor
            meta_entries[aid] = entry

            if not args.force and os.path.exists(png_path):
                continue
            t0 = time.perf_counter()
            render_to_png(png_path)
            print(f"[LOT5] {aid} rendered in {time.perf_counter()-t0:.2f}s", flush=True)

    meta_file = f"{META_OUT}_w0.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[LOT5] FINISHED {len(meta_entries)} hero sprites in {time.perf_counter()-t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
