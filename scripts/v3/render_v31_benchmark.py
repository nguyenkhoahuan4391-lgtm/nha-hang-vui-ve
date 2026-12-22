"""Mandatory 8-Asset v3.1.0 Quality Benchmark Renderer (runs in Blender 4.2.3 headless).

Renders 8 representative high-detail assets using the new AgX Medium High Contrast +
Compositor (Image + Albedo + Normal) Denoise + Post-Denoise LineArt pipeline:
  1. Wood floor tile (arch_floor_vn_ironwood)
  2. Marble floor tile (arch_floor_eu_marble)
  3. Service showcase counter WITH projected FoodSocket (furn_counter_t4_grand_buffet_r0)
  4. Tier 4 armchair (furn_chair_t4_grand_r0)
  5. Chibi character (chibi_owner_idle_r0)
  6. Signature Phở dish (dish_vn_01)
  7. Unified single-layer Gacha Booth (arch_gacha_booth, 768x768)
  8. Architect Mode +1 elevation stone riser + 3-step wood stairs (arch_elev_riser_stone & arch_stairs_wood_r0)
"""
import json
import os
import sys
import time
import bpy

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from v3_studio_core import (
    AUDIT_DIR,
    V3_DIR,
    clear_scene_objects,
    configure_studio_scene,
    find_food_socket,
    project_socket_anchor_offset,
    render_to_png,
    set_root_iso_rotation,
)
from render_lot1_arch import build_arch_prop, build_architect_block, build_floor_tile
from render_lot2_chibi import ARCHETYPES, build_chibi_character
from render_lot3_furniture import build_furniture_root
from render_lot4_dishes import build_food_sculpture, build_garnishes, build_vessel

CATALOG_PATH = os.path.join(V3_DIR, "catalog_dump.json")
BENCH_DIR = os.path.join(AUDIT_DIR, "benchmark_v31")


def main() -> None:
    os.makedirs(BENCH_DIR, exist_ok=True)
    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    floors = {x["id"]: x for x in catalog["floors"]}
    furns = {x["id"]: x for x in catalog["furniture"]}
    recipes = {x["id"]: x for x in catalog["recipes"]}

    # Find exact IDs present in catalog
    wood_fl = floors.get("floor_vn_ironwood") or next(x for x in catalog["floors"] if "wood" in x["id"] or "oak" in x["id"])
    marble_fl = floors.get("floor_eu_marble") or next(x for x in catalog["floors"] if "marble" in x["id"] or "jade" in x["id"])
    counter_item = next(
        (x for x in catalog["furniture"] if x["category"] == "counter" and ("buffet" in x["visualVariant"] or "glass" in x["visualVariant"] or "marble" in x["visualVariant"])),
        next(x for x in catalog["furniture"] if x["category"] == "counter"),
    )
    chair_item = next(
        (x for x in catalog["furniture"] if x["visualVariant"] == "shop_chair_t4_grand"),
        next(x for x in catalog["furniture"] if x["category"] == "chair"),
    )
    dish_rec = next((x for x in catalog["recipes"] if "pho" in x["id"]), catalog["recipes"][0])

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bench_meta: dict[str, dict] = {}
    t_all = time.perf_counter()

    def run_item(key: str, label: str, res_w: int, res_h: int, log_w: float, log_h: float, tz: float, samples: int, fs: bool, sh: bool, build_fn):
        piv_x, piv_y = configure_studio_scene(
            samples=samples, res_w=res_w, res_h=res_h, logical_w=log_w, logical_h=log_h,
            target_z=tz, line_thickness=1.20, use_freestyle=fs, use_shadow_catcher=sh,
        )
        clear_scene_objects()
        root = build_fn()
        sock = find_food_socket(root) if root is not None else None
        fa = project_socket_anchor_offset(sock, log_w, log_h, piv_x, piv_y) if sock is not None else None
        out_png = os.path.join(BENCH_DIR, f"{key}.png")
        t0 = time.perf_counter()
        render_to_png(out_png)
        dt = time.perf_counter() - t0
        bench_meta[key] = {
            "label": label, "png": out_png, "res": [res_w, res_h], "logical": [log_w, log_h],
            "pivot": [round(piv_x, 2), round(piv_y, 2)], "foodAnchor": fa, "seconds": round(dt, 2),
        }
        print(f"[BENCH] {key} ({res_w}x{res_h}, {samples}smp) -> {dt:.2f}s | foodAnchor={fa}", flush=True)

    # 1. Wood floor tile
    run_item(
        "01_floor_wood", f"1. Wood Floor ({wood_fl['id']})", 512, 276, 96.0, 52.0, 0.02, 28, False, False,
        lambda: (build_floor_tile(wood_fl["id"], wood_fl["primaryColor"], wood_fl["secondaryColor"], wood_fl["accentColor"], wood_fl["theme"]), None)[1],
    )
    # 2. Marble floor tile
    run_item(
        "02_floor_marble", f"2. Marble Floor ({marble_fl['id']})", 512, 276, 96.0, 52.0, 0.02, 28, False, False,
        lambda: (build_floor_tile(marble_fl["id"], marble_fl["primaryColor"], marble_fl["secondaryColor"], marble_fl["accentColor"], marble_fl["theme"]), None)[1],
    )
    # 3. Counter with Vitrine + FoodSocket
    def build_cnt():
        r = build_furniture_root(counter_item)
        set_root_iso_rotation(r, 0)
        return r
    run_item(
        "03_counter_vitrine", f"3. Counter + FoodSocket ({counter_item['id']})", 512, 512, 112.0, 128.0, 0.54, 32, True, True, build_cnt,
    )
    # 4. Tier 4 Armchair
    def build_chr():
        r = build_furniture_root(chair_item)
        set_root_iso_rotation(r, 0)
        return r
    run_item(
        "04_armchair_t4", f"4. T4 Armchair ({chair_item['id']})", 512, 512, 112.0, 128.0, 0.46, 32, True, True, build_chr,
    )
    # 5. Chibi Character
    def build_ch():
        r = build_chibi_character(ARCHETYPES[0], "idle")
        set_root_iso_rotation(r, 0)
        return r
    run_item(
        "05_chibi_owner", "5. Chibi Owner (AgX Crisp)", 384, 460, 80.0, 96.0, 0.58, 28, True, True, build_ch,
    )
    # 6. Signature Dish
    def build_ds():
        zf = build_vessel(dish_rec["visual"].get("vessel", "ceramic_bowl"), dish_rec)
        tz = build_food_sculpture(dish_rec, zf)
        build_garnishes(dish_rec["visual"].get("garnishes", []), tz)
        return None
    run_item(
        "06_dish_signature", f"6. Dish ({dish_rec['id']})", 384, 384, 80.0, 80.0, 0.30, 28, True, True, build_ds,
    )
    # 7. Unified Single-Layer Gacha Booth (768x768)
    run_item(
        "07_gacha_booth", "7. Unified Gacha Booth (768px)", 768, 768, 152.0, 168.0, 0.85, 44, True, True,
        lambda: (build_arch_prop("arch_gacha_booth"), None)[1],
    )
    # 8a. +1 Elevation Stone Riser & 8b. 3-Step Wooden Stairs
    run_item(
        "08a_elev_riser", "8a. +1 Elevation Riser (Stone)", 512, 384, 96.0, 72.0, 0.15, 32, True, False,
        lambda: build_architect_block("arch_elev_riser_stone", 0),
    )
    run_item(
        "08b_stairs_3step", "8b. 3-Step Stairs (Wood r0)", 512, 464, 104.0, 94.0, 0.24, 32, True, True,
        lambda: build_architect_block("arch_stairs_wood", 0),
    )

    meta_path = os.path.join(BENCH_DIR, "benchmark_meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(bench_meta, f, ensure_ascii=False, indent=2)
    print(f"[BENCHMARK DONE] 9 renders in {time.perf_counter()-t_all:.1f}s -> {meta_path}")


if __name__ == "__main__":
    main()
