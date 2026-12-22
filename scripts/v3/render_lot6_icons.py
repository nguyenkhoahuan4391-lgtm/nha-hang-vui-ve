"""Lot 6 Blender Cycles Renderer: Core Map & UI Icons + Surface Hazards (Trash, Roach, Soap, Coin, Star, Status)."""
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
    clear_scene_objects,
    configure_studio_scene,
    make_mat,
    render_to_png,
)

LOT6_DIR = os.path.join(RENDER_DIR, "lot_6")
META_OUT = os.path.join(LOT6_DIR, "lot6_meta")

ICON_IDS = [
    "ui_coin",
    "ui_star",
    "ui_zing_star",
    "ui_trash",
    "ui_roach",
    "ui_soap_bubbles",
    "ui_dirty_plates",
    "ui_ready_bell",
    "ui_alert_bang",
    "ui_sleep_z",
    "ui_heart",
    "ui_angry",
    "ui_vip_crown",
    "ui_broom",
    "ui_sparkle",
    "ui_rain_splash",
]


def build_icon(icon_id: str) -> None:
    if icon_id == "ui_coin":
        m_g = make_mat("#FACC15", "gold")
        m_rim = make_mat("#D97706", "gold")
        add_cyl(0.0, 0.0, 0.15, 0.36, 0.36, 0.12, m_g, verts=24, bevel=0.025, rot_xyz=(math.radians(60), 0.0, math.radians(45)))
        add_torus(0.0, 0.0, 0.22, 0.25, 0.032, m_rim, rot_xyz=(math.radians(60), 0.0, math.radians(45)))

    elif icon_id in ("ui_star", "ui_zing_star"):
        m_s = make_mat("#FDE047" if icon_id == "ui_star" else "#FB7185", "gold", emission=0.28)
        m_core = make_mat("#FEF9C3", "flame", emission=0.45)
        # Camera looks from (+1, -1, +1); lay 5-point star upright in the screen plane (normal = (1,-1,0))!
        add_sphere(0.0, 0.0, 0.34, 0.16, 0.16, 0.16, m_core)
        for k in range(5):
            a = 2.0 * math.pi * k / 5.0 + math.pi * 0.5
            r_h = math.cos(a) * 0.22
            r_z = math.sin(a) * 0.22
            # Horizontal axis in screen plane is (1/sqrt2, 1/sqrt2, 0)
            px = r_h * 0.7071
            py = r_h * 0.7071
            add_sphere(px, py, 0.34 + r_z, 0.11, 0.11, 0.11, m_s, segs=12, rings=8)
            add_sphere(px * 1.48, py * 1.48, 0.34 + r_z * 1.48, 0.065, 0.065, 0.065, m_s, segs=10, rings=6)

    elif icon_id == "ui_trash":
        # Crumpled paper ball, banana peel & soda cup!
        m_pap = make_mat("#F5ECE0", "fabric")
        m_ban = make_mat("#FACC15", "food")
        m_cup = make_mat("#EF4444", "ceramic")
        add_sphere(-0.14, 0.06, 0.14, 0.16, 0.14, 0.13, m_pap, segs=12, rings=8)
        add_sphere(-0.04, -0.05, 0.11, 0.12, 0.11, 0.10, m_pap, segs=10, rings=6)
        add_cyl(0.16, 0.08, 0.08, 0.08, 0.11, 0.22, m_cup, verts=14, bevel=0.01, rot_xyz=(math.radians(78), math.radians(15), 0.3))
        add_torus(0.14, -0.14, 0.07, 0.13, 0.045, m_ban, rot_xyz=(0.3, -0.2, 0.5))

    elif icon_id == "ui_roach":
        # Stylized cute-cartoon brown roach with glossy shell & curled antennae
        m_sh = make_mat("#7C2D12", "ceramic")
        m_hd = make_mat("#451A03", "wood")
        add_sphere(0.0, 0.0, 0.12, 0.24, 0.14, 0.095, m_sh, segs=16, rings=10)
        add_sphere(0.22, 0.0, 0.11, 0.09, 0.085, 0.075, m_hd, segs=12, rings=8)
        for lx in (-0.12, 0.0, 0.11):
            for sy in (-1, 1):
                add_cyl(lx, sy * 0.18, 0.05, 0.014, 0.012, 0.18, m_hd, verts=8, bevel=0.0, rot_xyz=(sy * 1.15, 0.0, 0.0))
        for sy in (-1, 1):
            add_cyl(0.32, sy * 0.09, 0.14, 0.01, 0.008, 0.22, m_hd, verts=8, bevel=0.0, rot_xyz=(sy * 0.4, math.radians(65), 0.0))

    elif icon_id == "ui_soap_bubbles":
        m_b1 = make_mat("#BAE6FD", "glass", alpha=0.68, emission=0.22)
        m_b2 = make_mat("#FBCFE8", "glass", alpha=0.62, emission=0.25)
        add_sphere(-0.14, 0.06, 0.24, 0.19, 0.19, 0.19, m_b1)
        add_sphere(0.16, -0.08, 0.32, 0.14, 0.14, 0.14, m_b2)
        add_sphere(0.04, 0.16, 0.46, 0.10, 0.10, 0.10, m_b1)
        add_sphere(-0.22, -0.14, 0.12, 0.09, 0.09, 0.09, m_b2)

    elif icon_id == "ui_dirty_plates":
        m_p1 = make_mat("#F8FAFC", "ceramic")
        m_p2 = make_mat("#E2E8F0", "ceramic")
        m_stain = make_mat("#D97706", "food")
        for i in range(4):
            z = i * 0.075
            add_cyl(0.01 * (i % 2), -0.01 * (i % 2), z, 0.24, 0.30, 0.065, m_p1 if i % 2 == 0 else m_p2, verts=20, bevel=0.014)
        add_sphere(0.05, 0.03, 0.30, 0.11, 0.08, 0.025, m_stain)

    elif icon_id == "ui_ready_bell":
        m_g = make_mat("#FACC15", "gold")
        m_base = make_mat("#78350F", "wood")
        add_cyl(0.0, 0.0, 0.02, 0.36, 0.34, 0.07, m_base, verts=22, bevel=0.018)
        add_dome(0.0, 0.0, 0.08, 0.30, 0.30, 0.28, m_g, segs=22, rings=12)
        add_cyl(0.0, 0.0, 0.35, 0.05, 0.075, 0.08, m_g, verts=14, bevel=0.014)

    elif icon_id == "ui_alert_bang":
        m_r = make_mat("#EF4444", "ceramic", emission=0.25)
        add_cyl(0.0, 0.0, 0.26, 0.075, 0.12, 0.42, m_r, verts=16, bevel=0.03)
        add_sphere(0.0, 0.0, 0.11, 0.085, 0.085, 0.085, m_r)

    elif icon_id == "ui_sleep_z":
        m_z = make_mat("#60A5FA", "ceramic", emission=0.25)
        for idx, (ox, oz, sc) in enumerate([(-0.14, 0.12, 0.65), (0.04, 0.34, 0.90), (0.20, 0.56, 0.55)]):
            add_box(ox, 0.0, oz + 0.14 * sc, 0.22 * sc, 0.07 * sc, 0.055 * sc, m_z, bevel=0.01)
            add_box(ox, 0.0, oz, 0.22 * sc, 0.07 * sc, 0.055 * sc, m_z, bevel=0.01)
            add_box(ox, 0.0, oz + 0.02 * sc, 0.055 * sc, 0.07 * sc, 0.20 * sc, m_z, bevel=0.01, rot_xyz=(0.0, math.radians(-42), 0.0))

    elif icon_id == "ui_heart":
        m_h = make_mat("#F43F5E", "ceramic", emission=0.22)
        # Screen-plane horizontal axis is (+1, +1, 0) so both top heart lobes face camera cleanly!
        add_sphere(-0.11, -0.11, 0.40, 0.165, 0.165, 0.165, m_h, segs=18, rings=12)
        add_sphere(0.11, 0.11, 0.40, 0.165, 0.165, 0.165, m_h, segs=18, rings=12)
        add_sphere(0.0, 0.0, 0.28, 0.16, 0.16, 0.15, m_h, segs=16, rings=10)
        add_cyl(0.0, 0.0, 0.07, 0.015, 0.21, 0.25, m_h, verts=18, bevel=0.015)

    elif icon_id == "ui_angry":
        m_a = make_mat("#DC2626", "ceramic", emission=0.20)
        m_w = make_mat("#FFFBEB", "ceramic", emission=0.25)
        m_e = make_mat("#1C0E08", "eye")
        add_sphere(0.0, 0.0, 0.30, 0.28, 0.28, 0.26, m_a, segs=22, rings=14)
        # Camera is at (+0.707, -0.707) -> place expressive furrowed brows & eyes facing camera!
        add_sphere(0.14, -0.22, 0.30, 0.042, 0.042, 0.048, m_e)
        add_sphere(0.22, -0.14, 0.30, 0.042, 0.042, 0.048, m_e)
        add_box(0.13, -0.23, 0.36, 0.09, 0.04, 0.036, m_w, bevel=0.008, rot_xyz=(0.0, 0.42, math.radians(45)))
        add_box(0.23, -0.13, 0.36, 0.09, 0.04, 0.036, m_w, bevel=0.008, rot_xyz=(0.0, -0.42, math.radians(45)))
        add_box(0.20, -0.20, 0.20, 0.04, 0.12, 0.045, m_w, bevel=0.01, rot_xyz=(0.0, 0.0, math.radians(-45)))

    elif icon_id == "ui_vip_crown":
        m_g = make_mat("#FACC15", "gold")
        m_r = make_mat("#EF4444", "platinum")
        add_cyl(0.0, 0.0, 0.08, 0.26, 0.32, 0.22, m_g, verts=10, bevel=0.025)
        for k in range(5):
            a = 2.0 * math.pi * k / 5.0
            add_sphere(math.cos(a) * 0.28, math.sin(a) * 0.28, 0.33, 0.055, 0.055, 0.065, m_g)
        add_sphere(0.24, -0.24, 0.18, 0.065, 0.065, 0.075, m_r)

    elif icon_id == "ui_broom":
        m_w = make_mat("#92400E", "wood")
        m_s = make_mat("#EAB308", "fabric")
        m_b = make_mat("#DC2626", "fabric")
        add_cyl(0.0, 0.0, 0.24, 0.036, 0.036, 0.56, m_w, verts=12, bevel=0.008, rot_xyz=(0.0, math.radians(-22), 0.0))
        add_cyl(-0.10, 0.0, 0.04, 0.20, 0.08, 0.24, m_s, verts=16, bevel=0.02)
        add_torus(-0.08, 0.0, 0.24, 0.085, 0.025, m_b)

    elif icon_id == "ui_sparkle":
        m_sp = make_mat("#FEF08A", "flame", emission=1.1)
        add_sphere(0.0, 0.0, 0.34, 0.10, 0.10, 0.32, m_sp)
        add_sphere(0.0, 0.0, 0.34, 0.32, 0.10, 0.10, m_sp)
        add_sphere(0.0, 0.0, 0.34, 0.10, 0.32, 0.10, m_sp)

    elif icon_id == "ui_rain_splash":
        m_r = make_mat("#BAE6FD", "glass", alpha=0.72, emission=0.45)
        add_torus(0.0, 0.0, 0.04, 0.32, 0.026, m_r)
        add_torus(0.0, 0.0, 0.04, 0.17, 0.020, m_r)
        add_sphere(0.0, 0.0, 0.14, 0.055, 0.055, 0.085, m_r)


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--threads", type=int, default=0)
    parser.add_argument("--only-ids", nargs="*", default=None)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args(argv)

    ids = [i for i in ICON_IDS if not args.only_ids or i in set(args.only_ids)]
    os.makedirs(LOT6_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()
    for aid in ids:
        is_ground = aid in ("ui_trash", "ui_roach", "ui_dirty_plates", "ui_rain_splash")
        res = 320
        log = 64.0
        piv_x, piv_y = configure_studio_scene(
            samples=32,
            res_w=res,
            res_h=res,
            logical_w=log,
            logical_h=log,
            target_z=0.14 if is_ground else 0.30,
            line_thickness=1.20,
            use_freestyle=(aid != "ui_rain_splash"),
            use_shadow_catcher=is_ground and aid != "ui_rain_splash",
            threads=args.threads,
        )
        png_path = os.path.join(LOT6_DIR, f"{aid}.png")
        meta_entries[aid] = {
            "lot": 6, "atlasGroup": "lot6_icons", "status": "rendered",
            "pngPath": png_path, "logicalW": log, "logicalH": log,
            "pivotX": round(piv_x, 2), "pivotY": round(piv_y, 2), "samples": 32,
        }
        if not args.force and os.path.exists(png_path):
            continue
        clear_scene_objects()
        build_icon(aid)
        render_to_png(png_path)
        print(f"[LOT6] {aid} rendered", flush=True)

    meta_file = f"{META_OUT}_redo.json" if args.only_ids else f"{META_OUT}_w0.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[LOT6] FINISHED {len(meta_entries)} icons in {time.perf_counter()-t_start:.1f}s")


if __name__ == "__main__":
    main()
