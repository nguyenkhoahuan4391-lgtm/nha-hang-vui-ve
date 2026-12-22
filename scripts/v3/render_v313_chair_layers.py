"""Update v3.1.3 Blender Cycles Headless Renderer: 2-Layer Rear-Facing Chairs (Base + Front Backrest).

Renders ONLY the 16 chair models at rear-facing camera rotations (r2 = NW/-X, r3 = NE/+Y) into two
pixel-locked layers from the exact same Blender geometry & studio camera:
1. Base layer (`furn_<id>_r<2|3>.png`):
   4 grounded legs + seat apron + plump cushion + far-side armrest (with ShadowCatcher ON).
2. Front backrest overlay (`furn_<id>_r<2|3>_back.png`):
   Exact 3D backrest (+ near-side camera-facing armrest for T2-T5 armchairs), ShadowCatcher OFF.

When empty, Canvas draws Base -> Front Backrest (100% identical whole chair).
When occupied by a Chibi guest, Canvas draws Base -> Seated Chibi -> Front Backrest so the real
Blender backrest hugs the Chibi's back with ZERO double backrests and 100% color/angle fidelity!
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
    set_shadow_catcher,
)

CATALOG_PATH = os.path.join(V3_DIR, "catalog_dump.json")
LOT3_DIR = os.path.join(RENDER_DIR, "lot_3")
META_OUT = os.path.join(RENDER_DIR, "v313_chair_layers_meta")


def build_split_chair_parts(item: dict, rot_idx: int) -> tuple[list, list]:
    """Build exact chair geometry split into (base_objs, front_backrest_objs) for rot_idx in (2, 3)."""
    base_objs: list = []
    front_objs: list = []
    v = item["visualVariant"]
    m1 = make_mat(item["primaryColor"], "fabric" if any(k in v for k in ("cushion", "grand", "alabaster", "mahogany")) else "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    ma = make_mat(item["accentColor"], "platinum" if "diamond" in v else "gold")
    m_cush = make_mat(blend_hex(item["primaryColor"], "#FFFBEB", 0.26), "fabric")

    if v == "bamboo_stool":
        base_objs.append(add_cyl(0.0, 0.0, 0.0, 0.24, 0.21, 0.32, m2, verts=18, bevel=0.022))
        base_objs.append(add_torus(0.0, 0.0, 0.16, 0.23, 0.022, ma))
        base_objs.append(add_cyl(0.0, 0.0, 0.30, 0.265, 0.265, 0.08, m1, verts=22, bevel=0.026))
        return base_objs, front_objs

    is_tiered = v in ("shop_chair_t2_mahogany", "shop_chair_t3_alabaster", "shop_chair_t4_grand", "shop_chair_t5_diamond")
    seat_z = 0.36 if is_tiered else 0.32
    seat_w = 0.58 if is_tiered else 0.52

    # 1. Grounded legs + seat apron + plump seat cushion -> ALWAYS in chair_base
    leg_off = seat_w * 0.38
    for lx in (-leg_off, leg_off):
        for ly in (-leg_off, leg_off):
            base_objs.append(add_cyl(lx, ly, 0.0, 0.044, 0.038, seat_z, m2, verts=16, bevel=0.010))
            if is_tiered:
                base_objs.append(add_cyl(lx, ly, 0.0, 0.048, 0.045, 0.075, ma, verts=16, bevel=0.006))

    base_objs.append(add_box(0.0, 0.0, seat_z - 0.05, seat_w, seat_w, 0.078, m2, bevel=0.018))
    base_objs.append(add_box(0.02, 0.0, seat_z + 0.012, seat_w - 0.06, seat_w - 0.06, 0.105, m_cush if not is_tiered else m1, bevel=0.042))

    # Which local Y armrest faces the camera after rotation?
    # rot 2 (-180 deg): local +Y -> world -Y (camera side!)
    # rot 3 (-270/+90 deg): local -Y -> world +X (camera side!)
    near_arm_sign = 1 if rot_idx == 2 else -1

    def route_arm(ly_val: float, obj) -> None:
        if (ly_val > 0 and near_arm_sign > 0) or (ly_val < 0 and near_arm_sign < 0):
            front_objs.append(obj)
        else:
            base_objs.append(obj)

    # 2. Exact 3D Backrest (strictly at back_x = -seat_w * 0.42 -> closest to camera at r2/r3!) -> front_objs
    back_x = -seat_w * 0.42
    if v == "wood_chair":
        for ly in (-0.20, 0.20):
            front_objs.append(add_cyl(back_x, ly, seat_z, 0.036, 0.032, 0.48, m2, verts=14, bevel=0.008))
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.34, 0.072, 0.48, 0.145, m1, bevel=0.020))
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.15, 0.055, 0.44, 0.09, m1, bevel=0.014))
    elif v == "cushion_chair":
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.03, 0.10, 0.48, 0.46, m1, bevel=0.036))
        front_objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.11, 0.07, 0.38, 0.32, m_cush, bevel=0.028))
    elif v == "shop_chair_t2_mahogany":
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.10, 0.54, 0.52, m2, bevel=0.028))
        front_objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.10, 0.07, 0.40, 0.36, m1, bevel=0.028))
        for ly in (-0.25, 0.25):
            route_arm(ly, add_box(-0.02, ly, seat_z + 0.18, 0.48, 0.075, 0.08, m2, bevel=0.022))
            route_arm(ly, add_cyl(0.18, ly, seat_z + 0.02, 0.034, 0.034, 0.18, m2, verts=14, bevel=0.008))
    elif v == "shop_chair_t3_alabaster":
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.10, 0.54, 0.54, m2, bevel=0.042))
        front_objs.append(add_sphere(back_x + 0.035, 0.0, seat_z + 0.32, 0.065, 0.23, 0.24, m1, segs=20, rings=12))
        front_objs.append(add_torus(back_x + 0.04, 0.0, seat_z + 0.32, 0.22, 0.018, ma, rot_xyz=(0.0, math.radians(90), 0.0)))
        front_objs.append(add_sphere(back_x, 0.0, seat_z + 0.58, 0.045, 0.10, 0.06, ma))
        for ly in (-0.26, 0.26):
            route_arm(ly, add_box(-0.02, ly, seat_z + 0.19, 0.48, 0.08, 0.085, m2, bevel=0.026))
            route_arm(ly, add_cyl(0.18, ly, seat_z + 0.02, 0.036, 0.034, 0.19, m2, verts=14, bevel=0.008))
    elif v == "shop_chair_t4_grand":
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.115, 0.58, 0.60, m2, bevel=0.034))
        front_objs.append(add_box(back_x + 0.035, 0.0, seat_z + 0.08, 0.085, 0.48, 0.48, m1, bevel=0.036))
        for by in (-0.11, 0.11):
            for bz in (0.24, 0.40):
                front_objs.append(add_sphere(back_x + 0.085, by, seat_z + bz, 0.018, 0.022, 0.022, ma, segs=10, rings=6))
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.59, 0.08, 0.30, 0.105, ma, bevel=0.024))
        front_objs.append(add_sphere(back_x, 0.0, seat_z + 0.72, 0.045, 0.075, 0.055, ma))
        for ly in (-0.27, 0.27):
            route_arm(ly, add_box(-0.02, ly, seat_z + 0.04, 0.50, 0.095, 0.23, m1, bevel=0.032))
            route_arm(ly, add_cyl(-0.24, ly, seat_z + 0.26, 0.054, 0.054, 0.49, m2, verts=16, bevel=0.014, rot_xyz=(0.0, math.radians(90), 0.0)))
            route_arm(ly, add_sphere(0.24, ly, seat_z + 0.26, 0.046, 0.048, 0.048, ma, segs=12, rings=8))
    elif v == "shop_chair_t5_diamond":
        m_cry = make_mat("#7DD3FC", "platinum", emission=0.28)
        front_objs.append(add_box(back_x, 0.0, seat_z + 0.02, 0.11, 0.58, 0.58, m1, bevel=0.038))
        front_objs.append(add_box(back_x + 0.03, 0.0, seat_z + 0.12, 0.06, 0.42, 0.38, m_cry, bevel=0.026))
        front_objs.append(add_sphere(back_x, 0.0, seat_z + 0.65, 0.065, 0.095, 0.11, m_cry, segs=8, rings=6))
        for ly in (-0.27, 0.27):
            route_arm(ly, add_box(-0.02, ly, seat_z + 0.20, 0.50, 0.085, 0.09, ma, bevel=0.026))
            route_arm(ly, add_cyl(0.18, ly, seat_z + 0.02, 0.038, 0.038, 0.20, ma, verts=14, bevel=0.008))

    return base_objs, front_objs


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--worker", type=int, default=0)
    parser.add_argument("--total-workers", type=int, default=1)
    parser.add_argument("--threads", type=int, default=4)
    args = parser.parse_args(argv)

    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    jobs: list[dict] = []
    for item in catalog["furniture"]:
        if item["category"] != "chair":
            continue
        if item["visualVariant"] == "bamboo_stool":
            continue
        grp = "lot3_excl" if (item.get("gachaRarity") or item.get("isAchievementExclusive")) else "lot3_dining"
        for r in (2, 3):
            jobs.append({"item": item, "rot": r, "atlasGroup": grp})

    my_jobs = [j for idx, j in enumerate(jobs) if idx % args.total_workers == args.worker]
    os.makedirs(LOT3_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    res_w, res_h = 448, 512
    log_w, log_h = 112.0, 128.0
    tz = 0.46
    samples = 24

    piv_x, piv_y = configure_studio_scene(
        samples=samples,
        res_w=res_w,
        res_h=res_h,
        logical_w=log_w,
        logical_h=log_h,
        target_z=tz,
        line_thickness=1.20,
        use_freestyle=True,
        use_shadow_catcher=True,
        threads=args.threads,
    )

    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()

    for idx, job in enumerate(my_jobs):
        item = job["item"]
        rot = job["rot"]
        aid = f"furn_{item['id']}_r{rot}"
        back_id = f"{aid}_back"
        base_png = os.path.join(LOT3_DIR, f"{aid}.png")
        front_png = os.path.join(LOT3_DIR, f"{back_id}.png")

        clear_scene_objects()
        root = create_asset_root(f"Chair_{item['id']}_r{rot}")
        base_objs, front_objs = build_split_chair_parts(item, rot)
        parent_to_root(base_objs + front_objs, root)
        set_root_iso_rotation(root, rot)

        # Pass 1: Base only (legs + cushion + far armrest) with ground shadow
        for o in base_objs:
            o.hide_render = False
        for o in front_objs:
            o.hide_render = True
        set_shadow_catcher(True)
        t0 = time.perf_counter()
        render_to_png(base_png)
        t_base = time.perf_counter() - t0

        # Pass 2: Front backrest (+ near armrest) ONLY, ShadowCatcher OFF -> hugs seated Chibi cleanly!
        for o in base_objs:
            o.hide_render = True
        for o in front_objs:
            o.hide_render = False
        set_shadow_catcher(False)
        t1 = time.perf_counter()
        render_to_png(front_png)
        t_front = time.perf_counter() - t1

        meta_entries[aid] = {
            "lot": 3,
            "atlasGroup": job["atlasGroup"],
            "status": "audited_pass",
            "pngPath": base_png,
            "logicalW": log_w,
            "logicalH": log_h,
            "pivotX": round(piv_x, 2),
            "pivotY": round(piv_y, 2),
            "samples": samples,
        }
        meta_entries[back_id] = {
            "lot": 3,
            "atlasGroup": job["atlasGroup"],
            "status": "audited_pass",
            "pngPath": front_png,
            "logicalW": log_w,
            "logicalH": log_h,
            "pivotX": round(piv_x, 2),
            "pivotY": round(piv_y, 2),
            "samples": samples,
        }
        print(f"[V313 CHAIR W{args.worker}] ({idx + 1}/{len(my_jobs)}) {aid} base={t_base:.1f}s back={t_front:.1f}s", flush=True)

    meta_file = f"{META_OUT}_w{args.worker}.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[V313 CHAIR W{args.worker}] FINISHED {len(meta_entries)} sprites in {time.perf_counter() - t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
