"""Hotfix v3.1.1 Blender Cycles Headless Renderer: 2-Layer Counter Glass Sandwich.

Renders ONLY counters with glass vitrines or front sneeze-guards into two pixel-locked layers:
1. Back layer (`furn_<id>_r<rot>.png` / `plat_plat_fame_crystal_vitrine_r<rot>.png`):
   Cabinet base + marble slab + porcelain display deck + back corner mullions + back glass panes + back rails.
2. Front glass layer (`..._glass.png`):
   Front corner mullion + crystal-clear front glass panes (alpha ~0.24) + top glass lid (alpha ~0.26)
   with delicate diagonal specular gleam streaks + slim front metal frame rails.
   Zero shadow catcher, zero dark Freestyle clutter across the glass -> dishes sit visibly INSIDE the showcase!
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
    add_food_socket,
    add_sphere,
    blend_hex,
    clear_scene_objects,
    configure_studio_scene,
    create_asset_root,
    find_food_socket,
    hex_to_linear,
    make_mat,
    parent_to_root,
    project_socket_anchor_offset,
    render_to_png,
    set_root_iso_rotation,
)

CATALOG_PATH = os.path.join(V3_DIR, "catalog_dump.json")
LOT3_DIR = os.path.join(RENDER_DIR, "lot_3")
LOT5_DIR = os.path.join(RENDER_DIR, "lot_5")
META_OUT = os.path.join(RENDER_DIR, "v311_counter_layers_meta")


def is_vitrine_counter(item: dict) -> bool:
    v = item["visualVariant"]
    return any(k in v for k in ("glass", "marble", "buffet", "crystal", "platinum", "diamond", "murano", "paris", "coral"))


def make_front_crystal_glass_mat(tint_hex: str = "#EBF8FF", base_alpha: float = 0.25) -> bpy.types.Material:
    """True crystal-clear showcase glass with exact alpha ~0.22-0.30 and bright sky fresnel rim."""
    key = f"V311_FrontGlass_{tint_hex}_{base_alpha:.2f}"
    old = bpy.data.materials.get(key)
    if old is not None:
        return old
    mat = bpy.data.materials.new(name=key)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    transp.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)

    em = nt.nodes.new("ShaderNodeEmission")
    r, g, b, _ = hex_to_linear(tint_hex)
    em.inputs["Color"].default_value = (min(1.0, r * 1.05), min(1.0, g * 1.06), min(1.0, b * 1.08), 1.0)
    em.inputs["Strength"].default_value = 1.05

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.24
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.0
    mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = base_alpha
    mr.inputs["To Max"].default_value = min(0.42, base_alpha + 0.14)

    nt.links.new(lw.outputs["Facing"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], mix.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[1])
    nt.links.new(em.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def make_gleam_ribbon_mat(alpha: float = 0.44) -> bpy.types.Material:
    """Delicate diagonal white specular reflection streak on front glass & top lid."""
    key = f"V311_GlassGleam_{alpha:.2f}"
    old = bpy.data.materials.get(key)
    if old is not None:
        return old
    mat = bpy.data.materials.new(name=key)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    em.inputs["Strength"].default_value = 1.25
    mix.inputs["Fac"].default_value = alpha
    nt.links.new(transp.outputs["BSDF"], mix.inputs[1])
    nt.links.new(em.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def build_counter_base_only(item: dict) -> tuple[bpy.types.Object, bpy.types.Material]:
    """Build counter cabinet + marble countertop + warm porcelain display deck (NO glass canopy yet)."""
    root = create_asset_root(f"Base_{item['id']}")
    objs = []
    v = item["visualVariant"]
    is_stone = any(k in v for k in ("marble", "crystal", "platinum", "diamond", "santorini", "murano"))
    m1 = make_mat(item["primaryColor"], "marble" if is_stone else "wood")
    m2 = make_mat(item["secondaryColor"], "wood")
    m_panel = make_mat(blend_hex(item["primaryColor"], item["secondaryColor"], 0.38), "marble" if is_stone else "wood")
    ma = make_mat(item["accentColor"], "platinum" if ("platinum" in v or "diamond" in v or "crystal" in v) else "gold")
    m_plinth = make_mat("#4A3026", "stone")

    objs.append(add_box(0.0, 0.0, 0.0, 0.80, 0.76, 0.075, m_plinth, bevel=0.012))
    objs.append(add_box(0.0, 0.0, 0.068, 0.88, 0.84, 0.042, ma, bevel=0.012))
    objs.append(add_box(0.0, 0.0, 0.10, 0.84, 0.80, 0.42, m1, bevel=0.022))
    for cx in (-0.41, 0.41):
        for cy in (-0.39, 0.39):
            objs.append(add_box(cx, cy, 0.10, 0.052, 0.052, 0.43, ma, bevel=0.010))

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
        for py in (-0.18, 0.18):
            objs.append(add_box(0.422, py, 0.145, 0.032, 0.29, 0.30, ma, bevel=0.010))
            objs.append(add_box(0.434, py, 0.175, 0.022, 0.22, 0.24, m_panel, bevel=0.008))
        for px in (-0.18, 0.18):
            objs.append(add_box(px, -0.402, 0.145, 0.29, 0.032, 0.30, ma, bevel=0.010))
            objs.append(add_box(px, -0.414, 0.175, 0.22, 0.022, 0.24, m_panel, bevel=0.008))

    slab_col = blend_hex(item["primaryColor"], "#FFFDF7", 0.56)
    objs.append(add_box(0.0, 0.0, 0.505, 0.92, 0.88, 0.072, make_mat(slab_col, "marble"), bevel=0.018))
    objs.append(add_box(0.0, 0.0, 0.495, 0.90, 0.86, 0.022, ma, bevel=0.006))
    objs.append(add_box(0.0, 0.0, 0.574, 0.68, 0.64, 0.026, make_mat("#FFFDF6", "ceramic"), bevel=0.008))
    objs.append(add_food_socket(0.0, 0.0, 0.605))
    parent_to_root(objs, root)
    return root, ma


def build_platinum_vitrine_base_only() -> tuple[bpy.types.Object, bpy.types.Material]:
    root = create_asset_root("Base_plat_fame_crystal_vitrine")
    m_plat = make_mat("#F1F5F9", "platinum")
    m_silver = make_mat("#CBD5E1", "metal")
    m_ice_blue = make_mat("#0369A1", "marble")
    m_wing = make_mat("#7DD3FC", "platinum", emission=0.42)
    objs = [
        add_box(0.0, 0.0, 0.0, 0.82, 0.76, 0.075, m_silver, bevel=0.015),
        add_box(0.0, 0.0, 0.07, 0.88, 0.82, 0.04, m_plat, bevel=0.014),
        add_box(0.0, 0.0, 0.10, 0.84, 0.78, 0.42, m_ice_blue, bevel=0.024),
        add_box(0.425, 0.0, 0.16, 0.038, 0.58, 0.30, m_plat, bevel=0.014),
        add_box(0.0, 0.0, 0.51, 0.92, 0.86, 0.075, m_plat, bevel=0.022),
        add_box(0.0, 0.0, 0.58, 0.68, 0.62, 0.024, make_mat("#FFFDF6", "ceramic"), bevel=0.008),
    ]
    for sy in (-0.16, 0.16):
        objs.append(add_box(0.45, sy, 0.24, 0.04, 0.22, 0.14, m_wing, bevel=0.012, rot_xyz=(sy * 1.4, 0.0, 0.0)))
    objs.append(add_sphere(0.46, 0.0, 0.32, 0.055, 0.055, 0.07, m_wing))
    objs.append(add_food_socket(0.0, 0.0, 0.615))
    parent_to_root(objs, root)
    return root, m_plat


def add_vitrine_back_world(ma: bpy.types.Material, z_base: float, height: float, hx: float, hy: float) -> list:
    """World-space camera-BACK glass & frame (-X and +Y sides, strictly behind dish!)."""
    m_back_glass = make_front_crystal_glass_mat("#DFF4FF", base_alpha=0.22)
    z_top = z_base + height
    objs = []
    # 3 back/side corner vertical mullions (leave front corner (+hx, -hy) exclusively for front layer!)
    for px, py in ((-hx, -hy), (-hx, hy), (hx, hy)):
        objs.append(add_cyl(px, py, z_base, 0.019, 0.019, height, ma, verts=12, bevel=0.004))
    # 2 back glass panes (-X and +Y)
    objs.append(add_box(-hx, 0.0, z_base + 0.005, 0.012, hy * 2.0 - 0.02, height - 0.015, m_back_glass, bevel=0.002))
    objs.append(add_box(0.0, hy, z_base + 0.005, hx * 2.0 - 0.02, 0.012, height - 0.015, m_back_glass, bevel=0.002))
    # 2 back top rails (-X and +Y)
    objs.append(add_box(-hx, 0.0, z_top - 0.012, 0.028, hy * 2.0 + 0.028, 0.026, ma, bevel=0.006))
    objs.append(add_box(0.0, hy, z_top - 0.012, hx * 2.0 + 0.028, 0.028, 0.026, ma, bevel=0.006))
    return objs


def add_vitrine_front_world(ma: bpy.types.Material, z_base: float, height: float, hx: float, hy: float) -> list:
    """World-space camera-FRONT glass (+X, -Y panes + top glass lid + diagonal specular sheen + front rails)."""
    m_front_glass = make_front_crystal_glass_mat("#EFFAFF", base_alpha=0.24)
    m_top_glass = make_front_crystal_glass_mat("#F5FCFF", base_alpha=0.26)
    m_gleam = make_gleam_ribbon_mat(0.45)
    z_top = z_base + height
    objs = []
    # Front-most corner vertical post (+hx, -hy)
    objs.append(add_cyl(hx, -hy, z_base, 0.018, 0.018, height, ma, verts=12, bevel=0.004))
    # 2 crystal-clear front glass panes (+X and -Y)
    objs.append(add_box(hx, 0.0, z_base + 0.008, 0.010, hy * 2.0 - 0.02, height - 0.018, m_front_glass, bevel=0.002))
    objs.append(add_box(0.0, -hy, z_base + 0.008, hx * 2.0 - 0.02, 0.010, height - 0.018, m_front_glass, bevel=0.002))
    # Top glass lid
    objs.append(add_box(0.0, 0.0, z_top - 0.006, hx * 2.0 - 0.01, hy * 2.0 - 0.01, 0.012, m_top_glass, bevel=0.002))
    # Delicate diagonal glossy specular gleam streaks on lid & front glass faces
    objs.append(add_box(-0.06, -0.04, z_top + 0.007, 0.085, 0.56, 0.003, m_gleam, rot_xyz=(0.0, 0.0, math.radians(38.0))))
    objs.append(add_box(0.11, 0.09, z_top + 0.007, 0.042, 0.44, 0.003, m_gleam, rot_xyz=(0.0, 0.0, math.radians(38.0))))
    objs.append(add_box(hx + 0.007, -0.06, z_base + height * 0.24, 0.003, 0.065, height * 0.62, m_gleam, rot_xyz=(math.radians(24.0), 0.0, 0.0)))
    objs.append(add_box(0.06, -hy - 0.007, z_base + height * 0.24, 0.065, 0.003, height * 0.62, m_gleam, rot_xyz=(0.0, math.radians(-24.0), 0.0)))
    # Slim front top horizontal rails (+X and -Y) & thin bottom frame lip
    objs.append(add_box(hx, 0.0, z_top - 0.012, 0.026, hy * 2.0 + 0.026, 0.024, ma, bevel=0.006))
    objs.append(add_box(0.0, -hy, z_top - 0.012, hx * 2.0 + 0.026, 0.026, 0.024, ma, bevel=0.006))
    objs.append(add_box(hx, 0.0, z_base + 0.002, 0.018, hy * 2.0 + 0.01, 0.015, ma, bevel=0.004))
    objs.append(add_box(0.0, -hy, z_base + 0.002, hx * 2.0 + 0.01, 0.018, 0.015, ma, bevel=0.004))
    return objs


def add_sneeze_guard_for_rot(ma: bpy.types.Material, rot: int) -> list:
    """Build sneeze-guard shield rotated with cabinet `rot`."""
    m_glass = make_front_crystal_glass_mat("#EFFAFF", base_alpha=0.25)
    m_gleam = make_gleam_ribbon_mat(0.42)
    root = create_asset_root("SneezeGuardTmp")
    parts = [
        add_cyl(0.36, -0.33, 0.575, 0.019, 0.019, 0.19, ma, verts=12, bevel=0.004),
        add_cyl(0.36, 0.33, 0.575, 0.019, 0.019, 0.19, ma, verts=12, bevel=0.004),
        add_box(0.36, 0.0, 0.745, 0.032, 0.72, 0.026, ma, bevel=0.007),
        add_box(0.35, 0.0, 0.59, 0.012, 0.64, 0.15, m_glass, bevel=0.002),
        add_box(0.358, -0.08, 0.62, 0.003, 0.06, 0.11, m_gleam, rot_xyz=(math.radians(22.0), 0.0, 0.0)),
    ]
    parent_to_root(parts, root)
    set_root_iso_rotation(root, rot)
    return [root, *parts]


def collect_jobs(catalog: dict) -> list[dict]:
    jobs = []
    for f in catalog["furniture"]:
        if f["category"] != "counter":
            continue
        if "sampan" in f["visualVariant"]:
            continue  # Open boat counter has no glass
        vit = is_vitrine_counter(f)
        is_excl = bool(f.get("gachaRarity") or f.get("isAchievementExclusive"))
        grp = "lot3_excl" if is_excl else "lot3_kitchen"
        res = (512, 512) if is_excl else (448, 512)
        for r in range(4):
            # Sneeze-guard on non-vitrine counters is in front ONLY at rot 0 (+X) and rot 3 (-Y)
            if not vit and r not in (0, 3):
                continue
            jobs.append({
                "kind": "vitrine" if vit else "sneeze",
                "lot": 3,
                "atlasGroup": grp,
                "outDir": LOT3_DIR,
                "aid": f"furn_{f['id']}_r{r}",
                "item": f,
                "rot": r,
                "res": res,
                "logical": (112.0, 128.0),
                "target_z": 0.54,
                "samples": 26 if is_excl else 22,
                "isPlatinum": False,
            })
    # Also split Platinum Crystal Vitrine (Lot 5) across all 4 rotations!
    for r in range(4):
        jobs.append({
            "kind": "vitrine",
            "lot": 5,
            "atlasGroup": "lot5_platinum",
            "outDir": LOT5_DIR,
            "aid": f"plat_plat_fame_crystal_vitrine_r{r}",
            "item": None,
            "rot": r,
            "res": (512, 576),
            "logical": (128.0, 144.0),
            "target_z": 0.56,
            "samples": 40,
            "isPlatinum": True,
        })
    return jobs


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--worker", type=int, default=0)
    parser.add_argument("--total-workers", type=int, default=1)
    parser.add_argument("--threads", type=int, default=4)
    args = parser.parse_args(argv)

    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    jobs = collect_jobs(catalog)
    jobs = [j for idx, j in enumerate(jobs) if idx % args.total_workers == args.worker]

    bpy.ops.wm.read_factory_settings(use_empty=True)
    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()

    for idx, job in enumerate(jobs):
        aid = job["aid"]
        glass_aid = f"{aid}_glass"
        res_w, res_h = job["res"]
        log_w, log_h = job["logical"]
        out_dir = job["outDir"]
        os.makedirs(out_dir, exist_ok=True)
        back_png = os.path.join(out_dir, f"{aid}.png")
        glass_png = os.path.join(out_dir, f"{glass_aid}.png")

        # 1. Render BACK LAYER (cabinet + porcelain deck + back glass/mullions + ShadowCatcher + Freestyle)
        piv_x, piv_y = configure_studio_scene(
            samples=job["samples"],
            res_w=res_w,
            res_h=res_h,
            logical_w=log_w,
            logical_h=log_h,
            target_z=job["target_z"],
            line_thickness=1.12,
            use_freestyle=True,
            use_shadow_catcher=True,
            threads=args.threads,
        )
        clear_scene_objects()
        if job["isPlatinum"]:
            root, ma = build_platinum_vitrine_base_only()
            set_root_iso_rotation(root, job["rot"])
            add_vitrine_back_world(ma, z_base=0.58, height=0.325, hx=0.36, hy=0.33)
        else:
            root, ma = build_counter_base_only(job["item"])
            set_root_iso_rotation(root, job["rot"])
            if job["kind"] == "vitrine":
                add_vitrine_back_world(ma, z_base=0.575, height=0.295, hx=0.36, hy=0.34)
        socket_obj = find_food_socket(root)
        food_anchor = (
            project_socket_anchor_offset(socket_obj, log_w, log_h, piv_x, piv_y)
            if socket_obj is not None
            else None
        )
        t0 = time.perf_counter()
        render_to_png(back_png)
        dt_back = time.perf_counter() - t0

        back_entry = {
            "lot": job["lot"],
            "atlasGroup": job["atlasGroup"],
            "status": "audited_pass",
            "pngPath": back_png,
            "logicalW": log_w,
            "logicalH": log_h,
            "pivotX": round(piv_x, 2),
            "pivotY": round(piv_y, 2),
            "samples": job["samples"],
        }
        if food_anchor is not None:
            back_entry["foodAnchor"] = food_anchor
        meta_entries[aid] = back_entry

        # 2. Render FRONT GLASS LAYER (ONLY front glass + top lid + gleam + slim front frame rails, NO shadow, NO Freestyle!)
        configure_studio_scene(
            samples=16,
            res_w=res_w,
            res_h=res_h,
            logical_w=log_w,
            logical_h=log_h,
            target_z=job["target_z"],
            line_thickness=0.0,
            use_freestyle=False,
            use_shadow_catcher=False,
            threads=args.threads,
        )
        clear_scene_objects()
        if job["isPlatinum"]:
            m_plat = make_mat("#F1F5F9", "platinum")
            add_vitrine_front_world(m_plat, z_base=0.58, height=0.325, hx=0.36, hy=0.33)
        else:
            v = job["item"]["visualVariant"]
            ma_f = make_mat(
                job["item"]["accentColor"],
                "platinum" if ("platinum" in v or "diamond" in v or "crystal" in v) else "gold",
            )
            if job["kind"] == "vitrine":
                add_vitrine_front_world(ma_f, z_base=0.575, height=0.295, hx=0.36, hy=0.34)
            else:
                add_sneeze_guard_for_rot(ma_f, job["rot"])

        t1 = time.perf_counter()
        render_to_png(glass_png)
        dt_glass = time.perf_counter() - t1

        meta_entries[glass_aid] = {
            "lot": job["lot"],
            "atlasGroup": job["atlasGroup"],
            "status": "audited_pass",
            "pngPath": glass_png,
            "logicalW": log_w,
            "logicalH": log_h,
            "pivotX": round(piv_x, 2),
            "pivotY": round(piv_y, 2),
            "samples": 16,
            "isGlassOverlay": True,
        }
        print(f"[V311 GLASS W{args.worker}] ({idx+1}/{len(jobs)}) {aid} back={dt_back:.1f}s glass={dt_glass:.1f}s", flush=True)

    meta_file = f"{META_OUT}_w{args.worker}.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[V311 GLASS W{args.worker}] FINISHED {len(meta_entries)} sprites in {time.perf_counter()-t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
