"""Lot 3 Blender Cycles Renderer v3.1.0: All 164 Furniture Items with 512/768px Supersampling & Exact FoodSocket Anchors."""
import argparse
import json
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
    clear_scene_objects,
    configure_studio_scene,
    create_asset_root,
    find_food_socket,
    parent_to_root,
    project_socket_anchor_offset,
    render_to_png,
    set_root_iso_rotation,
)
from furniture_models import (
    build_chair_model,
    build_counter_model,
    build_stove_model,
    build_table_model,
    build_wc_model,
)
from furniture_models_decor import build_decor_model

CATALOG_PATH = os.path.join(V3_DIR, "catalog_dump.json")
LOT3_DIR = os.path.join(RENDER_DIR, "lot_3")
META_OUT = os.path.join(LOT3_DIR, "lot3_meta")

RADIAL_DECOR_VARIANTS = {
    "bonsai_pot",
    "blossom_tree",
    "lantern_stand",
    "gacha_lantern_kyoto_moon",
    "gacha_koi_rockery",
    "gacha_fountain_lion",
    "shop_decor_t5_fountain",
    "shop_decor_t2_porcelain",
    "shop_decor_t3_marble_urn",
    "shop_decor_t4_column",
    "shop_decor_t5_ice_sculpture",
    "gacha_decor_venice_chandelier",
    "gacha_decor_celestial_orb",
    "ach_decor_michelin_trophy",
    "gacha_decor_nordic_lighthouse",
    "gacha_decor_fiesta_pinata",
}

RADIAL_SEASONAL_IDS = {
    "sdec_xmas_tree",
    "sdec_ny_firework",
    "sdec_tet_blossom",
    "sdec_val_candle",
    "sdec_304_lotus",
    "sdec_ma_lantern",
    "sdec_ma_moon",
    "sdec_hal_lamp",
}


def needs_4_rotations(item: dict) -> bool:
    cat = item["category"]
    if cat in ("chair", "stove", "counter", "wc"):
        return True
    if cat == "table":
        v = item["visualVariant"]
        is_wide = item.get("width", 1) > 1 or item.get("depth", 1) > 1
        if is_wide:
            return True
        if v in ("round_table", "gacha_table_parasol", "gacha_table_santorini_dome", "gacha_table_morocco_lantern"):
            return False
        return True
    if item["id"] in RADIAL_SEASONAL_IDS:
        return False
    if item["visualVariant"] in RADIAL_DECOR_VARIANTS:
        return False
    return True


def build_furniture_root(item: dict) -> bpy.types.Object:
    root = create_asset_root(f"Furn_{item['id']}")
    cat = item["category"]
    if cat == "stove":
        objs = build_stove_model(item)
    elif cat == "counter":
        objs = build_counter_model(item)
    elif cat == "table":
        objs = build_table_model(item)
    elif cat == "chair":
        objs = build_chair_model(item)
    elif cat == "wc":
        objs = build_wc_model(item)
    else:
        objs = build_decor_model(item)
    parent_to_root(objs, root)
    return root


def collect_lot3_items(catalog: dict) -> list[dict]:
    items = []
    for f in catalog["furniture"]:
        nrot = 4 if needs_4_rotations(f) else 1
        is_wide = f.get("width", 1) > 1 or f.get("depth", 1) > 1
        cat = f["category"]
        if f.get("gachaRarity") or f.get("isAchievementExclusive"):
            grp = "lot3_excl"
        elif cat in ("stove", "counter", "wc"):
            grp = "lot3_kitchen"
        elif cat in ("table", "chair"):
            grp = "lot3_dining"
        else:
            grp = "lot3_decor"
        items.append({"item": f, "nrot": nrot, "wide": is_wide, "atlasGroup": grp})
    return items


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

    entries = collect_lot3_items(catalog)
    only_set = set(args.only_ids) if args.only_ids else None
    if only_set:
        entries = [e for e in entries if any(f"furn_{e['item']['id']}_r{r}" in only_set for r in range(e["nrot"]))]
    else:
        entries = [e for idx, e in enumerate(entries) if idx % args.total_workers == args.worker]

    os.makedirs(LOT3_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    meta_entries: dict[str, dict] = {}
    t_start = time.perf_counter()
    done = 0
    total = sum(e["nrot"] for e in entries)

    for e in entries:
        item = e["item"]
        is_wide = e["wide"]
        nrot = e["nrot"]
        is_excl = bool(item.get("gachaRarity") or item.get("isAchievementExclusive"))
        res_w, res_h = (768, 652) if is_wide else ((512, 512) if is_excl else (448, 512))
        log_w, log_h = (160.0, 136.0) if is_wide else (112.0, 128.0)
        tz = 0.44 if is_wide else (0.46 if item["category"] == "chair" else 0.54)
        samples = 28 if is_excl else 24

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

        rot_list = [r for r in range(nrot) if not only_set or f"furn_{item['id']}_r{r}" in only_set]
        # Always build geometry if we need to render OR compute FoodSocket anchor!
        needs_socket = item["category"] in ("counter", "table", "stove")
        need_render_any = args.force or any(not os.path.exists(os.path.join(LOT3_DIR, f"furn_{item['id']}_r{r}.png")) for r in rot_list)
        root = None
        socket_obj = None
        if need_render_any or needs_socket:
            clear_scene_objects()
            root = build_furniture_root(item)
            socket_obj = find_food_socket(root)

        for r in rot_list:
            aid = f"furn_{item['id']}_r{r}"
            png_path = os.path.join(LOT3_DIR, f"{aid}.png")
            if root is not None:
                set_root_iso_rotation(root, r)
            food_anchor = (
                project_socket_anchor_offset(socket_obj, log_w, log_h, piv_x, piv_y)
                if socket_obj is not None
                else None
            )
            entry = {
                "lot": 3, "atlasGroup": e["atlasGroup"], "status": "rendered",
                "pngPath": png_path, "logicalW": log_w, "logicalH": log_h,
                "pivotX": round(piv_x, 2), "pivotY": round(piv_y, 2), "samples": samples,
            }
            if food_anchor is not None:
                entry["foodAnchor"] = food_anchor
            meta_entries[aid] = entry

            if not args.force and os.path.exists(png_path):
                done += 1
                continue
            t0 = time.perf_counter()
            render_to_png(png_path)
            done += 1
            if done % 15 == 0 or done == total:
                print(f"[LOT3 W{args.worker}] ({done}/{total}) {aid} ({time.perf_counter()-t0:.2f}s)", flush=True)

    meta_file = f"{META_OUT}_redo.json" if args.only_ids else f"{META_OUT}_w{args.worker}.json"
    with open(meta_file, "w", encoding="utf-8") as f:
        json.dump(meta_entries, f, ensure_ascii=False, indent=2)
    print(f"[LOT3 W{args.worker}] FINISHED {len(meta_entries)} sprites in {time.perf_counter()-t_start:.1f}s -> {meta_file}")


if __name__ == "__main__":
    main()
