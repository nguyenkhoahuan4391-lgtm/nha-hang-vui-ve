"""Checkpoint Manifest Manager, Contact Sheet Generator & Dual-Tier WebP Atlas Packer (v3.1.2).

Upgrades in v3.1.2:
- Crystal-clear front showcase glass (`alpha <= 0.055` center panes + crisp beveled glass edge +
  delicate diagonal specular gleams + 100% opaque bright chrome/gold frame rails) -> zero milky veil!
- REMOVES heavy bilateral blur on opaque textures -> restores 100% razor-sharp wood grain, marble veins,
  Chibi eyes & food details straight from 512/768px Cycles renders (keeps velvety soft-shadow alpha only)
- Keeps Bright Cozy Daylight color grading (warm shadow lift, luminous gamma 1.16, +10% brightness, +16% vibrance)
- Increases High Atlas density (up to 256px for 1x1/Chibi/dishes, 384px for large furniture/booths) at WebP Q=94
- Exports version 3.1.2 + exact 3D foodAnchors into public/assets/v3/atlases.json
"""
import argparse
import json
import math
import os
from datetime import datetime
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = r"D:\Projects\NhaHangVuiVe"
V3_DIR = os.path.join(ROOT_DIR, "assets", "v3")
DEFAULT_MANIFEST = os.path.join(V3_DIR, "v31_asset_manifest.json")
AUDIT_DIR = os.path.join(V3_DIR, "audit")
PUBLIC_V3_DIR = os.path.join(ROOT_DIR, "public", "assets", "v3")


def load_manifest(manifest_path: str = DEFAULT_MANIFEST) -> dict:
    if os.path.exists(manifest_path):
        with open(manifest_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "version": "3.1.0",
        "style": "AgX Medium High Contrast + PBR Wood/Marble/Glass + Compositor Albedo/Normal Denoise + Crisp #2E1C14 LineArt",
        "updatedAt": datetime.now().isoformat(),
        "assets": {},
    }


def save_manifest(manifest: dict, manifest_path: str = DEFAULT_MANIFEST) -> None:
    os.makedirs(os.path.dirname(manifest_path), exist_ok=True)
    manifest["updatedAt"] = datetime.now().isoformat()
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)


def _bilateral_3x3_rgb(rgb: np.ndarray, alpha_mask: np.ndarray, sigma_c: float = 0.085) -> np.ndarray:
    """Fast vectorized 3x3 edge-preserving bilateral filter on RGB [0..1] to remove speckle grain cleanly."""
    h, w, _ = rgb.shape
    pad_rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0)), mode="edge")
    pad_a = np.pad(alpha_mask, ((1, 1), (1, 1)), mode="constant", constant_values=0.0)
    acc = np.zeros_like(rgb)
    wsum = np.zeros((h, w, 1), dtype=np.float32)
    inv_2sc2 = 1.0 / (2.0 * sigma_c * sigma_c)
    spatial = ((0.55, 0.80, 0.55), (0.80, 1.00, 0.80), (0.55, 0.80, 0.55))
    for dy in range(3):
        for dx in range(3):
            nbr = pad_rgb[dy : dy + h, dx : dx + w]
            na = pad_a[dy : dy + h, dx : dx + w, None]
            diff = nbr - rgb
            dist2 = np.sum(diff * diff, axis=2, keepdims=True)
            wt = spatial[dy][dx] * np.exp(-dist2 * inv_2sc2) * na
            acc += nbr * wt
            wsum += wt
    return np.where(wsum > 1e-4, acc / np.maximum(wsum, 1e-4), rgb)


def _smooth_soft_alpha(alpha: np.ndarray, low: float = 0.02, high: float = 0.45) -> np.ndarray:
    """Smooth Cycles shadow-catcher / semi-transparent glass noise without blurring crisp solid edges."""
    h, w = alpha.shape
    pad = np.pad(alpha, ((1, 1), (1, 1)), mode="edge")
    # 3x3 Gaussian blur on alpha
    blur = (
        pad[0:h, 0:w] + 2.0 * pad[0:h, 1 : w + 1] + pad[0:h, 2 : w + 2]
        + 2.0 * pad[1 : h + 1, 0:w] + 4.0 * pad[1 : h + 1, 1 : w + 1] + 2.0 * pad[1 : h + 1, 2 : w + 2]
        + pad[2 : h + 2, 0:w] + 2.0 * pad[2 : h + 2, 1 : w + 1] + pad[2 : h + 2, 2 : w + 2]
    ) * (1.0 / 16.0)
    soft_mask = (alpha > low) & (alpha < high)
    return np.where(soft_mask, alpha * 0.25 + blur * 0.75, alpha)


def _process_crystal_glass_overlay(arr: np.ndarray) -> Image.Image:
    """Transform front vitrine glass into ultra-clear crystal (alpha ~0.055 center + crisp rails + gleams)."""
    rgb = arr[:, :, :3].copy()
    alpha = arr[:, :, 3].copy()
    h, w = alpha.shape

    rail_mask = alpha >= 0.72
    pane_mask = (alpha > 0.04) & (alpha < 0.72)

    # Detect crisp 2px glass perimeter bevel edge where pane meets empty air
    pad_p = np.pad(pane_mask.astype(np.uint8), ((2, 2), (2, 2)), mode="constant", constant_values=0)
    nbr_sum = (
        pad_p[0:h, 2 : w + 2] + pad_p[4 : h + 4, 2 : w + 2]
        + pad_p[2 : h + 2, 0:w] + pad_p[2 : h + 2, 4 : w + 4]
        + pad_p[1 : h + 1, 1 : w + 1] + pad_p[1 : h + 1, 3 : w + 3]
        + pad_p[3 : h + 3, 1 : w + 1] + pad_p[3 : h + 3, 3 : w + 3]
    )
    bevel_edge = pane_mask & (nbr_sum < 8)

    # Synthesize 2 crisp, subtle diagonal specular gleam bands strictly inside the glass silhouette
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    diag = (xx / max(1.0, float(w))) + (yy / max(1.0, float(h))) * 0.62
    gleam1 = np.exp(-((diag - 0.68) / 0.022) ** 2)
    gleam2 = np.exp(-((diag - 0.77) / 0.011) ** 2) * 0.85
    orig_gleam = np.clip((alpha - 0.53) / 0.14, 0.0, 1.0)
    gleam_strength = np.clip(np.maximum(orig_gleam * 0.65, np.maximum(gleam1, gleam2)), 0.0, 1.0)

    # Center pane ultra-clear (alpha = 0.055) so dish colors stay 100% rich & appetizing!
    out_rgb = rgb.copy()
    out_alpha = alpha.copy()

    crystal_tint = np.array([0.96, 0.99, 1.0], dtype=np.float32)[None, None, :]
    pane_rgb = np.clip(crystal_tint * (0.85 + 0.15 * gleam_strength[:, :, None]), 0.0, 1.0)
    pane_alpha = np.where(
        bevel_edge,
        0.30,
        0.055 + gleam_strength * 0.21,
    )

    # Luminous crisp metal rails & corner posts (100% opaque, bright metallic sheen)
    rail_rgb = np.clip(np.power(np.clip(rgb, 0.0, 1.0), 1.0 / 1.12) * 1.10, 0.0, 1.0)

    out_rgb = np.where(pane_mask[:, :, None], pane_rgb, out_rgb)
    out_alpha = np.where(pane_mask, pane_alpha, out_alpha)
    out_rgb = np.where(rail_mask[:, :, None], rail_rgb, out_rgb)
    out_alpha = np.where(rail_mask, np.clip(alpha * 1.04, 0.0, 1.0), out_alpha)

    out = np.dstack((out_rgb, np.clip(out_alpha, 0.0, 1.0)))
    return Image.fromarray(np.clip(out * 255.0 + 0.5, 0, 255).astype(np.uint8))


def grade_bright_cozy_daylight_rgba(im: Image.Image, is_glass_overlay: bool = False) -> Image.Image:
    """Razor-sharp Bright Cozy Daylight color grading (NO heavy bilateral blur, NO UnsharpMask!)."""
    arr = np.asarray(im, dtype=np.float32) / 255.0
    if is_glass_overlay:
        return _process_crystal_glass_overlay(arr)

    rgb = arr[:, :, :3].copy()
    alpha = arr[:, :, 3].copy()

    # 1. Smooth ONLY ground shadow-catcher alpha noise (keep 100% crisp edges on wood/marble/Chibi/food!)
    alpha = _smooth_soft_alpha(alpha, 0.015, 0.38)
    shadow_zone = (alpha > 0.02) & (alpha < 0.38) & ((0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]) < 0.28)
    alpha = np.where(shadow_zone, alpha * 0.62, alpha)

    # 2. Lift heavy dark shadows -> warm sunlit cocoa while keeping dark outlines crisp and legible
    luma_raw = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    shadow_weight = np.clip((0.34 - luma_raw) / 0.34, 0.0, 1.0)[:, :, None]
    warm_floor = np.array([0.22, 0.15, 0.11], dtype=np.float32)[None, None, :]
    rgb = rgb + shadow_weight * (warm_floor * 0.48 + rgb * 0.12)

    # 3. Luminous daylight Gamma (1.16) + soft-shoulder Brightness (+10%) preventing white blowout
    rgb = np.power(np.clip(rgb, 0.0, 1.0), 1.0 / 1.16)
    rgb = (rgb * 1.10) / (1.0 + 0.09 * rgb)

    # 4. Warm Cozy Vibrance (+16% luma-preserving boost: cream stays clean, wood/grass/food pop!)
    luma = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2])[:, :, None]
    sat = (np.max(rgb, axis=2) - np.min(rgb, axis=2))[:, :, None]
    vib_scale = 1.0 + 0.16 * (1.0 - sat * 0.42)
    rgb = luma + (rgb - luma) * vib_scale
    rgb[:, :, 0] *= 1.018
    rgb[:, :, 1] *= 1.008
    rgb = np.clip(rgb, 0.0, 1.0)

    out = np.dstack((rgb, alpha))
    return Image.fromarray(np.clip(out * 255.0 + 0.5, 0, 255).astype(np.uint8))


def make_checker_tile(w: int, h: int, cell: int = 16) -> Image.Image:
    bg = Image.new("RGBA", (w, h), (244, 237, 224, 255))
    draw = ImageDraw.Draw(bg)
    c_alt = (231, 222, 205, 255)
    for y in range(0, h, cell):
        for x in range(0, w, cell):
            if ((x // cell) + (y // cell)) % 2 == 1:
                draw.rectangle([x, y, min(w - 1, x + cell - 1), min(h - 1, y + cell - 1)], fill=c_alt)
    return bg


def generate_contact_sheets(
    lot: int,
    manifest_path: str = DEFAULT_MANIFEST,
    max_per_page: int = 48,
    cols: int = 8,
    cell_w: int = 216,
    cell_h: int = 238,
) -> list[str]:
    manifest = load_manifest(manifest_path)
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
        sheet = Image.new("RGBA", (sheet_w, sheet_h), (48, 31, 22, 255))
        draw = ImageDraw.Draw(sheet)
        title = f"LOT {lot} CONTACT SHEET (Page {p + 1}/{pages} — {len(chunk)}/{len(items)} sprites) | Blender Cycles AgX v3.1.0"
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
                max_w = cell_w - 14
                max_h = img_box_h - 10
                scale = min(max_w / im.width, max_h / im.height, 1.0)
                if scale < 1.0:
                    im = im.resize(
                        (max(1, int(im.width * scale)), max(1, int(im.height * scale))),
                        Image.Resampling.LANCZOS,
                    )
                px = x0 + 3 + (cell_w - 6 - im.width) // 2
                py = y0 + 2 + (img_box_h - 4 - im.height) // 2
                sheet.alpha_composite(im, (px, py))
            except Exception as exc:
                draw.text((x0 + 10, y0 + 40), f"ERR:{exc}", fill=(220, 40, 40, 255), font=font)

            st = meta.get("status", "pending")
            badge_col = (22, 163, 74, 255) if st == "audited_pass" else (234, 88, 12, 255) if st == "needs_redo" else (202, 138, 4, 255)
            draw.rectangle([x0 + 3, y0 + img_box_h, x0 + cell_w - 4, y0 + cell_h - 3], fill=(38, 24, 17, 255))
            draw.rectangle([x0 + 5, y0 + img_box_h + 4, x0 + 11, y0 + cell_h - 7], fill=badge_col)
            label = aid if len(aid) <= 27 else aid[:24] + "..."
            draw.text((x0 + 16, y0 + img_box_h + 4), label, fill=(254, 243, 199, 255), font=font)

        suffix = "" if pages == 1 else f"_p{p + 1}"
        out_path = os.path.join(AUDIT_DIR, f"contact_sheet_v31_lot_{lot}{suffix}.png")
        sheet.convert("RGB").save(out_path, "PNG", optimize=True)
        out_paths.append(out_path)
        print(f"[AUDIT] Saved {out_path} ({sheet_w}x{sheet_h}, {len(chunk)} sprites)")
    return out_paths


def mark_lot_status(
    lot: int,
    status: str,
    ids: list[str] | None = None,
    note: str = "",
    manifest_path: str = DEFAULT_MANIFEST,
) -> None:
    manifest = load_manifest(manifest_path)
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
    save_manifest(manifest, manifest_path)
    print(f"[MANIFEST] Marked {count} assets in Lot {lot} -> {status}")


def pack_dual_tier_webp_atlases(
    manifest_path: str = DEFAULT_MANIFEST,
    max_sheet_dim: int = 2048,
    webp_quality_high: int = 95,
    webp_quality_med: int = 86,
) -> None:
    """Pack crisp Full HD High (256px-384px cells, Q=94) & Medium 1x WebP Atlases straight from Cycles PNGs."""
    manifest = load_manifest(manifest_path)
    all_assets = list(manifest["assets"].items())
    not_passed = [aid for aid, m in all_assets if m.get("status") != "audited_pass"]
    if not_passed:
        raise RuntimeError(f"Cannot pack atlases: {len(not_passed)} assets not audited_pass! First 5: {not_passed[:5]}")

    high_dir = os.path.join(PUBLIC_V3_DIR, "high")
    med_dir = os.path.join(PUBLIC_V3_DIR, "medium")
    os.makedirs(high_dir, exist_ok=True)
    os.makedirs(med_dir, exist_ok=True)

    # Clean stale webp sheets from previous versions before writing fresh sheets
    for d in (high_dir, med_dir):
        for fn in os.listdir(d):
            if fn.endswith(".webp"):
                os.remove(os.path.join(d, fn))

    groups: dict[str, list[tuple[str, dict]]] = {}
    for aid, meta in sorted(all_assets, key=lambda kv: kv[0]):
        grp = meta.get("atlasGroup", f"lot{meta.get('lot', 0)}")
        groups.setdefault(grp, []).append((aid, meta))

    atlas_index: dict = {
        "version": "3.1.5",
        "sheets": {},
        "frames": {},
        "foodAnchors": {},
    }

    total_high_bytes = 0
    total_med_bytes = 0

    for grp, entries in groups.items():
        prepared = []
        for aid, meta in entries:
            im = Image.open(meta["pngPath"]).convert("RGBA")
            # v3.1.2: Crystal glass overlay + razor-sharp Bright Cozy Daylight (NO heavy bilateral blur!)
            im = grade_bright_cozy_daylight_rgba(im, is_glass_overlay=bool(meta.get("isGlassOverlay", False)))
            src_w, src_h = im.width, im.height

            # v3.1.5: Restore FULL raw texel density matching food across floor_tiles (4.6x), characters (4.0x) & furniture (3.6x)!
            is_large = max(meta["logicalW"], meta["logicalH"]) >= 132.0
            if grp == "lot1_arch":
                max_cell = 512
                hi_mul = 4.6
            elif grp in ("lot2_staff", "lot2_guests"):
                max_cell = 384
                hi_mul = 4.0
            elif grp in ("lot3_kitchen", "lot3_dining", "lot3_decor", "lot5_platinum"):
                max_cell = 512 if is_large else 448
                hi_mul = 3.6
            else:
                max_cell = 384 if is_large else 256
                hi_mul = 2.5 if not is_large else 2.4
            target_full_w = min(src_w, max_cell, max(8, int(round(meta["logicalW"] * hi_mul))))
            target_full_h = min(src_h, max_cell, max(8, int(round(meta["logicalH"] * hi_mul))))
            # Maintain exact aspect ratio of source render so pivot & proportions stay mathematically locked
            aspect_scale = min(target_full_w / max(1, src_w), target_full_h / max(1, src_h))
            target_full_w = max(8, int(round(src_w * aspect_scale)))
            target_full_h = max(8, int(round(src_h * aspect_scale)))
            if target_full_w % 2 == 1:
                target_full_w = min(src_w, target_full_w + 1)
            if target_full_h % 2 == 1:
                target_full_h = min(src_h, target_full_h + 1)

            if src_w != target_full_w or src_h != target_full_h:
                im = im.resize((target_full_w, target_full_h), Image.Resampling.LANCZOS)

            bbox = im.getbbox()
            if bbox is None:
                bbox = (0, 0, min(16, im.width), min(16, im.height))
            pad = 2
            x0 = max(0, bbox[0] - pad)
            y0 = max(0, bbox[1] - pad)
            x1 = min(im.width, bbox[2] + pad)
            y1 = min(im.height, bbox[3] + pad)

            # Guarantee even dimensions at 2x so 1x Medium downscale is exact half!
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

            scale_x = meta["logicalW"] / im.width
            scale_y = meta["logicalH"] / im.height
            piv_x = meta["pivotX"] - x0 * scale_x
            piv_y = meta["pivotY"] - y0 * scale_y
            log_w = cw * scale_x
            log_h = ch * scale_y

            if "foodAnchor" in meta and meta["foodAnchor"] is not None:
                atlas_index["foodAnchors"][aid] = meta["foodAnchor"]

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

        prepared.sort(key=lambda e: (-e["h"], -e["w"], e["id"]))
        pages: list[dict] = []
        cur_page = {"items": [], "x": 2, "y": 2, "row_h": 0, "used_w": 0, "used_h": 0}
        gap = 4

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
            print(f"[ATLAS v3.1.3] {sheet_id}: {sw}x{sh} ({len(page['items'])} sprites) | High={hb/1024:.1f}KB | Med={mb/1024:.1f}KB")

    idx_path = os.path.join(PUBLIC_V3_DIR, "atlases.json")
    with open(idx_path, "w", encoding="utf-8") as f:
        json.dump(atlas_index, f, separators=(",", ":"))
    print(
        f"[ATLAS PACK v3.1.3 COMPLETE] {len(atlas_index['frames'])} sprites ({len(atlas_index['foodAnchors'])} foodAnchors) "
        f"in {len(atlas_index['sheets'])} sheets | High={total_high_bytes/1048576:.2f}MB | Medium={total_med_bytes/1048576:.2f}MB"
    )


def merge_meta_files(glob_dir: str, prefix: str, manifest_path: str = DEFAULT_MANIFEST) -> None:
    manifest = load_manifest(manifest_path)
    merged = 0
    for fn in sorted(os.listdir(glob_dir)):
        if fn.startswith(prefix) and fn.endswith(".json"):
            with open(os.path.join(glob_dir, fn), "r", encoding="utf-8") as f:
                data = json.load(f)
            for aid, meta in data.items():
                prev = manifest["assets"].get(aid)
                if prev and prev.get("status") == "audited_pass" and meta.get("status") == "rendered":
                    if os.path.exists(meta["pngPath"]) and os.path.exists(prev["pngPath"]):
                        if os.path.getmtime(meta["pngPath"]) <= os.path.getmtime(prev["pngPath"]) + 0.5:
                            meta["status"] = "audited_pass"
                manifest["assets"][aid] = meta
                merged += 1
    save_manifest(manifest, manifest_path)
    print(f"[MANIFEST] Merged {merged} entries from {glob_dir}/{prefix}*.json (total={len(manifest['assets'])})")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("cmd", choices=["sheet", "mark", "pack", "summary", "merge"])
    parser.add_argument("--manifest", type=str, default=DEFAULT_MANIFEST)
    parser.add_argument("--lot", type=int, default=1)
    parser.add_argument("--status", type=str, default="audited_pass")
    parser.add_argument("--note", type=str, default="")
    parser.add_argument("--ids", nargs="*", default=None)
    parser.add_argument("--max-per-page", type=int, default=48)
    parser.add_argument("--dir", type=str, default="")
    parser.add_argument("--prefix", type=str, default="")
    args = parser.parse_args()

    if args.cmd == "sheet":
        generate_contact_sheets(args.lot, manifest_path=args.manifest, max_per_page=args.max_per_page)
    elif args.cmd == "mark":
        mark_lot_status(args.lot, args.status, args.ids, args.note, manifest_path=args.manifest)
    elif args.cmd == "pack":
        pack_dual_tier_webp_atlases(manifest_path=args.manifest)
    elif args.cmd == "merge":
        merge_meta_files(args.dir, args.prefix, manifest_path=args.manifest)
    elif args.cmd == "summary":
        m = load_manifest(args.manifest)
        by_lot: dict[int, dict[str, int]] = {}
        for _, meta in m["assets"].items():
            lt = meta.get("lot", 0)
            st = meta.get("status", "pending")
            by_lot.setdefault(lt, {})[st] = by_lot.get(lt, {}).get(st, 0) + 1
        print(json.dumps({"version": m.get("version"), "total": len(m["assets"]), "byLot": by_lot}, indent=2))


if __name__ == "__main__":
    main()
