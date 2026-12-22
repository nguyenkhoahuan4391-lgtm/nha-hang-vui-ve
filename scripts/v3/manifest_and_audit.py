"""Checkpoint Manifest Manager, Contact Sheet Generator & Dual-Tier WebP Atlas Packer (v3.0.0).

Runs under D:\\.venvs\\video-tools\\Scripts\\python.exe (Pillow 11.3 + NumPy + WebP).
"""
import argparse
import json
import math
import os
from datetime import datetime
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = r"D:\Projects\NhaHangVuiVe"
V3_DIR = os.path.join(ROOT_DIR, "assets", "v3")
MANIFEST_PATH = os.path.join(V3_DIR, "v3_asset_manifest.json")
AUDIT_DIR = os.path.join(V3_DIR, "audit")
PUBLIC_V3_DIR = os.path.join(ROOT_DIR, "public", "assets", "v3")


def load_manifest() -> dict:
    if os.path.exists(MANIFEST_PATH):
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "version": "3.0.0",
        "style": "Style C - Cozy Toy Diorama + Hand-Painted Brush + Warm Thin LineArt (#3D281E)",
        "updatedAt": datetime.now().isoformat(),
        "assets": {},
    }


def save_manifest(manifest: dict) -> None:
    os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)
    manifest["updatedAt"] = datetime.now().isoformat()
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)


def make_checker_tile(w: int, h: int, cell: int = 16) -> Image.Image:
    bg = Image.new("RGBA", (w, h), (244, 237, 224, 255))
    draw = ImageDraw.Draw(bg)
    c_alt = (231, 222, 205, 255)
    for y in range(0, h, cell):
        for x in range(0, w, cell):
            if ((x // cell) + (y // cell)) % 2 == 1:
                draw.rectangle([x, y, min(w - 1, x + cell - 1), min(h - 1, y + cell - 1)], fill=c_alt)
    return bg


def generate_contact_sheets(lot: int, max_per_page: int = 48, cols: int = 8, cell_w: int = 210, cell_h: int = 232) -> list[str]:
    manifest = load_manifest()
    items = [
        (aid, meta)
        for aid, meta in manifest["assets"].items()
        if meta.get("lot") == lot and os.path.exists(meta.get("pngPath", ""))
    ]
    items.sort(key=lambda kv: kv[0])
    if not items:
        print(f"[AUDIT] Lot {lot}: no rendered assets found.")
        return []

    os.makedirs(AUDIT_DIR, exist_ok=True)
    pages = max(1, math.ceil(len(items) / max_per_page))
    out_paths: list[str] = []
    try:
        font = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 12)
        font_hdr = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 18)
    except Exception:
        font = ImageFont.load_default()
        font_hdr = font

    for p in range(pages):
        chunk = items[p * max_per_page : (p + 1) * max_per_page]
        rows = math.ceil(len(chunk) / cols)
        hdr_h = 44
        sheet_w = cols * cell_w + 16
        sheet_h = hdr_h + rows * cell_h + 16
        sheet = Image.new("RGBA", (sheet_w, sheet_h), (62, 42, 30, 255))
        draw = ImageDraw.Draw(sheet)
        title = f"LOT {lot} CONTACT SHEET (Page {p + 1}/{pages} — {len(chunk)}/{len(items)} sprites) | Blender Cycles v3.0.0"
        draw.text((14, 11), title, fill=(255, 245, 224, 255), font=font_hdr)

        for idx, (aid, meta) in enumerate(chunk):
            r = idx // cols
            c = idx % cols
            x0 = 8 + c * cell_w
            y0 = hdr_h + 8 + r * cell_h
            img_box_h = cell_h - 30

            tile_bg = make_checker_tile(cell_w - 6, img_box_h - 4, 14)
            sheet.paste(tile_bg, (x0 + 3, y0 + 2))

            try:
                im = Image.open(meta["pngPath"]).convert("RGBA")
                # Trim lightly only for display scaling so full silhouette is crystal clear
                max_w = cell_w - 14
                max_h = img_box_h - 10
                scale = min(max_w / im.width, max_h / im.height, 1.0)
                if scale < 1.0:
                    im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.Resampling.LANCZOS)
                px = x0 + 3 + (cell_w - 6 - im.width) // 2
                py = y0 + 2 + (img_box_h - 4 - im.height) // 2
                sheet.alpha_composite(im, (px, py))
            except Exception as exc:
                draw.text((x0 + 10, y0 + 40), f"ERR:{exc}", fill=(220, 40, 40, 255), font=font)

            st = meta.get("status", "pending")
            badge_col = (22, 163, 74, 255) if st == "audited_pass" else (234, 88, 12, 255) if st == "needs_redo" else (202, 138, 4, 255)
            draw.rectangle([x0 + 3, y0 + img_box_h, x0 + cell_w - 4, y0 + cell_h - 3], fill=(44, 28, 20, 255))
            draw.rectangle([x0 + 5, y0 + img_box_h + 4, x0 + 11, y0 + cell_h - 7], fill=badge_col)
            label = aid if len(aid) <= 27 else aid[:24] + "..."
            draw.text((x0 + 16, y0 + img_box_h + 4), label, fill=(254, 243, 199, 255), font=font)

        suffix = "" if pages == 1 else f"_p{p + 1}"
        out_path = os.path.join(AUDIT_DIR, f"contact_sheet_lot_{lot}{suffix}.png")
        sheet.convert("RGB").save(out_path, "PNG", optimize=True)
        out_paths.append(out_path)
        print(f"[AUDIT] Saved {out_path} ({sheet_w}x{sheet_h}, {len(chunk)} sprites)")
    return out_paths


def mark_lot_status(lot: int, status: str, ids: list[str] | None = None, note: str = "") -> None:
    manifest = load_manifest()
    count = 0
    for aid, meta in manifest["assets"].items():
        if meta.get("lot") != lot:
            continue
        if ids is not None and aid not in ids:
            continue
        meta["status"] = status
        if note:
            meta["auditNote"] = note
        count += 1
    save_manifest(manifest)
    print(f"[MANIFEST] Marked {count} assets in Lot {lot} -> {status}")


def pack_dual_tier_webp_atlases(max_sheet_dim: int = 2048, webp_quality_high: int = 88, webp_quality_med: int = 84) -> None:
    """Pack all audited_pass sprites into 2x High and 1x Medium (Lanczos) WebP Sprite Atlases."""
    manifest = load_manifest()
    all_assets = list(manifest["assets"].items())
    not_passed = [aid for aid, m in all_assets if m.get("status") != "audited_pass"]
    if not_passed:
        raise RuntimeError(f"Cannot pack atlases: {len(not_passed)} assets not audited_pass! First 5: {not_passed[:5]}")

    high_dir = os.path.join(PUBLIC_V3_DIR, "high")
    med_dir = os.path.join(PUBLIC_V3_DIR, "medium")
    os.makedirs(high_dir, exist_ok=True)
    os.makedirs(med_dir, exist_ok=True)

    # Group sprites by semantic sheet group for lazy-loading & clean atlas budgets
    groups: dict[str, list[tuple[str, dict]]] = {}
    for aid, meta in sorted(all_assets, key=lambda kv: kv[0]):
        grp = meta.get("atlasGroup", f"lot{meta.get('lot', 0)}")
        groups.setdefault(grp, []).append((aid, meta))

    atlas_index: dict = {
        "version": "3.0.0",
        "sheets": {},
        "frames": {},
    }

    total_high_bytes = 0
    total_med_bytes = 0

    for grp, entries in groups.items():
        # Pre-load & tight-crop every 2x sprite so zero wasted alpha enters atlas
        prepared = []
        for aid, meta in entries:
            im = Image.open(meta["pngPath"]).convert("RGBA")
            bbox = im.getbbox()
            if bbox is None:
                bbox = (0, 0, min(16, im.width), min(16, im.height))
            pad = 2
            x0 = max(0, bbox[0] - pad)
            y0 = max(0, bbox[1] - pad)
            x1 = min(im.width, bbox[2] + pad)
            y1 = min(im.height, bbox[3] + pad)
            # Ensure even dimensions at 2x so 1x downscale is exact half!
            cw = x1 - x0
            ch = y1 - y0
            if cw % 2 == 1:
                if x1 < im.width:
                    x1 += 1
                elif x0 > 0:
                    x0 -= 1
                cw = x1 - x0
            if ch % 2 == 1:
                if y1 < im.height:
                    y1 += 1
                elif y0 > 0:
                    y0 -= 1
                ch = y1 - y0
            crop = im.crop((x0, y0, x1, y1))

            # Logical scale factor from render pixels to game logical px
            scale_x = meta["logicalW"] / im.width
            scale_y = meta["logicalH"] / im.height
            # Adjusted logical pivot relative to cropped top-left
            piv_x = meta["pivotX"] - x0 * scale_x
            piv_y = meta["pivotY"] - y0 * scale_y
            log_w = cw * scale_x
            log_h = ch * scale_y

            prepared.append({
                "id": aid,
                "img": crop,
                "w": cw,
                "h": ch,
                "lw": round(log_w, 2),
                "lh": round(log_h, 2),
                "px": round(piv_x, 2),
                "py": round(piv_y, 2),
            })

        # Shelf bin-pack sorted by height descending -> super dense packing!
        prepared.sort(key=lambda e: (-e["h"], -e["w"], e["id"]))
        pages: list[dict] = []
        cur_page = {"items": [], "x": 2, "y": 2, "row_h": 0, "used_w": 0, "used_h": 0}
        gap = 4  # even gap so 1x medium has clean 2px gap with zero bleeding

        for item in prepared:
            iw, ih = item["w"], item["h"]
            if cur_page["x"] + iw + gap > max_sheet_dim:
                cur_page["x"] = 2
                cur_page["y"] += cur_page["row_h"] + gap
                cur_page["row_h"] = 0
            if cur_page["y"] + ih + gap > max_sheet_dim:
                pages.append(cur_page)
                cur_page = {"items": [], "x": 2, "y": 2, "row_h": 0, "used_w": 0, "used_h": 0}
            item["ax"] = cur_page["x"]
            item["ay"] = cur_page["y"]
            cur_page["items"].append(item)
            cur_page["x"] += iw + gap
            cur_page["row_h"] = max(cur_page["row_h"], ih)
            cur_page["used_w"] = max(cur_page["used_w"], cur_page["x"])
            cur_page["used_h"] = max(cur_page["used_h"], cur_page["y"] + cur_page["row_h"] + 2)
        if cur_page["items"]:
            pages.append(cur_page)

        for p_idx, page in enumerate(pages):
            sheet_id = f"{grp}_{p_idx}"
            # Even sheet dims for exact 2:1 Medium Lanczos downscale
            sw = page["used_w"] + (page["used_w"] % 2)
            sh = page["used_h"] + (page["used_h"] % 2)
            sheet_high = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
            for item in page["items"]:
                sheet_high.paste(item["img"], (item["ax"], item["ay"]))
                atlas_index["frames"][item["id"]] = [
                    sheet_id,
                    item["ax"],
                    item["ay"],
                    item["w"],
                    item["h"],
                    item["lw"],
                    item["lh"],
                    item["px"],
                    item["py"],
                ]

            high_path = os.path.join(high_dir, f"{sheet_id}.webp")
            sheet_high.save(high_path, "WEBP", quality=webp_quality_high, method=5)
            hb = os.path.getsize(high_path)
            total_high_bytes += hb

            # Exact 1x Lanczos crisp downscale for Medium tier!
            sheet_med = sheet_high.resize((sw // 2, sh // 2), Image.Resampling.LANCZOS)
            med_path = os.path.join(med_dir, f"{sheet_id}.webp")
            sheet_med.save(med_path, "WEBP", quality=webp_quality_med, method=5)
            mb = os.path.getsize(med_path)
            total_med_bytes += mb

            atlas_index["sheets"][sheet_id] = {
                "group": grp,
                "w": sw,
                "h": sh,
                "highBytes": hb,
                "medBytes": mb,
            }
            print(f"[ATLAS] {sheet_id}: {sw}x{sh} ({len(page['items'])} sprites) | High={hb/1024:.1f}KB | Med={mb/1024:.1f}KB")

    idx_path = os.path.join(PUBLIC_V3_DIR, "atlases.json")
    with open(idx_path, "w", encoding="utf-8") as f:
        json.dump(atlas_index, f, separators=(",", ":"))
    print(
        f"[ATLAS PACK COMPLETE] {len(atlas_index['frames'])} sprites in {len(atlas_index['sheets'])} sheets | "
        f"High={total_high_bytes/1048576:.2f}MB | Medium={total_med_bytes/1048576:.2f}MB"
    )


def merge_meta_files(glob_dir: str, prefix: str) -> None:
    manifest = load_manifest()
    merged = 0
    for fn in sorted(os.listdir(glob_dir)):
        if fn.startswith(prefix) and fn.endswith(".json"):
            with open(os.path.join(glob_dir, fn), "r", encoding="utf-8") as f:
                data = json.load(f)
            for aid, meta in data.items():
                prev = manifest["assets"].get(aid)
                if prev and prev.get("status") == "audited_pass" and meta.get("status") == "rendered":
                    # Preserve audited_pass unless explicitly redone (newer mtime)
                    if os.path.getmtime(meta["pngPath"]) <= os.path.getmtime(prev["pngPath"]) + 0.5:
                        meta["status"] = "audited_pass"
                manifest["assets"][aid] = meta
                merged += 1
    save_manifest(manifest)
    print(f"[MANIFEST] Merged {merged} entries from {glob_dir}/{prefix}*.json (total={len(manifest['assets'])})")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("cmd", choices=["sheet", "mark", "pack", "summary", "merge"])
    parser.add_argument("--lot", type=int, default=1)
    parser.add_argument("--status", type=str, default="audited_pass")
    parser.add_argument("--note", type=str, default="")
    parser.add_argument("--ids", nargs="*", default=None)
    parser.add_argument("--max-per-page", type=int, default=48)
    parser.add_argument("--dir", type=str, default="")
    parser.add_argument("--prefix", type=str, default="")
    args = parser.parse_args()

    if args.cmd == "sheet":
        generate_contact_sheets(args.lot, max_per_page=args.max_per_page)
    elif args.cmd == "mark":
        mark_lot_status(args.lot, args.status, args.ids, args.note)
    elif args.cmd == "pack":
        pack_dual_tier_webp_atlases()
    elif args.cmd == "merge":
        merge_meta_files(args.dir, args.prefix)
    elif args.cmd == "summary":
        m = load_manifest()
        by_lot: dict[int, dict[str, int]] = {}
        for _, meta in m["assets"].items():
            lt = meta.get("lot", 0)
            st = meta.get("status", "pending")
            by_lot.setdefault(lt, {})[st] = by_lot.get(lt, {}).get(st, 0) + 1
        print(json.dumps({"total": len(m["assets"]), "byLot": by_lot}, indent=2))


if __name__ == "__main__":
    main()
