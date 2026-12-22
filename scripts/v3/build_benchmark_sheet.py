"""Builds assets/v3/audit/contact_sheet_v31_benchmark.png including live Lanczos+UnsharpMask + FoodSocket composite proof."""
import json
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT_DIR = r"D:\Projects\NhaHangVuiVe"
AUDIT_DIR = os.path.join(ROOT_DIR, "assets", "v3", "audit")
BENCH_DIR = os.path.join(AUDIT_DIR, "benchmark_v31")
META_PATH = os.path.join(BENCH_DIR, "benchmark_meta.json")
OUT_SHEET = os.path.join(AUDIT_DIR, "contact_sheet_v31_benchmark.png")


def sharpen_rgb(im: Image.Image, radius: float = 0.8, percent: int = 60, threshold: int = 2) -> Image.Image:
    r, g, b, a = im.split()
    rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))
    sr, sg, sb = rgb.split()
    return Image.merge("RGBA", (sr, sg, sb, a))


def make_checker(w: int, h: int, cell: int = 16) -> Image.Image:
    bg = Image.new("RGBA", (w, h), (244, 237, 224, 255))
    d = ImageDraw.Draw(bg)
    c2 = (232, 223, 206, 255)
    for y in range(0, h, cell):
        for x in range(0, w, cell):
            if ((x // cell) + (y // cell)) % 2 == 1:
                d.rectangle([x, y, min(w - 1, x + cell - 1), min(h - 1, y + cell - 1)], fill=c2)
    return bg


def main() -> None:
    with open(META_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)

    # Create Tile 10: Live 2x Retina FoodSocket Composite Test (Counter + Contact Shadow + Dish + Rim Badge)
    cnt = meta["03_counter_vitrine"]
    dsh = meta["06_dish_signature"]
    cnt_im = Image.open(cnt["png"]).convert("RGBA")
    dsh_im = Image.open(dsh["png"]).convert("RGBA")

    # Downsample both to exact 2x Retina (Lanczos + UnsharpMask)
    cw2, ch2 = int(round(cnt["logical"][0] * 2)), int(round(cnt["logical"][1] * 2))
    dw2, dh2 = int(round(dsh["logical"][0] * 2)), int(round(dsh["logical"][1] * 2))
    cnt_2x = sharpen_rgb(cnt_im.resize((cw2, ch2), Image.Resampling.LANCZOS), 0.8, 60, 2)
    dsh_2x = sharpen_rgb(dsh_im.resize((dw2, dh2), Image.Resampling.LANCZOS), 0.8, 60, 2)

    comp = Image.new("RGBA", (cw2, ch2), (0, 0, 0, 0))
    comp.alpha_composite(cnt_2x, (0, 0))

    # Exact projected FoodSocket coordinate in 2x space!
    fa = cnt["foodAnchor"] or [0.0, -30.0]
    sock_x = int(round((cnt["pivot"][0] + fa[0]) * 2.0))
    sock_y = int(round((cnt["pivot"][1] + fa[1]) * 2.0))

    # Draw soft dark elliptical contact shadow underneath dish at FoodSocket
    sh_layer = Image.new("RGBA", (cw2, ch2), (0, 0, 0, 0))
    sh_draw = ImageDraw.Draw(sh_layer)
    sh_draw.ellipse([sock_x - 32, sock_y - 12, sock_x + 32, sock_y + 14], fill=(42, 22, 12, 105))
    comp.alpha_composite(sh_layer, (0, 0))

    # Composite dish scaled cleanly onto FoodSocket (0.72x logical dish scale on counter)
    d_scale = 0.72
    d_draw = dsh_2x.resize((int(round(dw2 * d_scale)), int(round(dh2 * d_scale))), Image.Resampling.LANCZOS)
    dx = int(round(sock_x - dsh["pivot"][0] * 2.0 * d_scale))
    dy = int(round(sock_y - dsh["pivot"][1] * 2.0 * d_scale))
    comp.alpha_composite(d_draw, (dx, dy))

    # Neat bottom-edge stock count badge (zero overlap with food!)
    cd = ImageDraw.Draw(comp)
    bx, by = int(round(cnt["pivot"][0] * 2.0)), int(round(cnt["pivot"][1] * 2.0)) + 10
    cd.rounded_rectangle([bx - 28, by - 12, bx + 28, by + 12], radius=10, fill=(58, 34, 20, 230), outline=(250, 204, 21, 255), width=2)
    try:
        font_b = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 15)
        font_l = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 14)
        font_h = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 20)
    except Exception:
        font_b = font_l = font_h = ImageFont.load_default()
    cd.text((bx - 16, by - 9), "x45", fill=(254, 243, 199, 255), font=font_b)

    comp_path = os.path.join(BENCH_DIR, "09_foodsocket_composite.png")
    comp.save(comp_path, "PNG")

    tiles = [
        ("01_floor_wood", meta["01_floor_wood"]["label"], meta["01_floor_wood"]["png"]),
        ("02_floor_marble", meta["02_floor_marble"]["label"], meta["02_floor_marble"]["png"]),
        ("03_counter_vitrine", meta["03_counter_vitrine"]["label"], meta["03_counter_vitrine"]["png"]),
        ("09_foodsocket_composite", f"3b. LIVE FoodSocket Proof (dx={fa[0]}, dy={fa[1]})", comp_path),
        ("04_armchair_t4", meta["04_armchair_t4"]["label"], meta["04_armchair_t4"]["png"]),
        ("05_chibi_owner", meta["05_chibi_owner"]["label"], meta["05_chibi_owner"]["png"]),
        ("06_dish_signature", meta["06_dish_signature"]["label"], meta["06_dish_signature"]["png"]),
        ("07_gacha_booth", meta["07_gacha_booth"]["label"], meta["07_gacha_booth"]["png"]),
        ("08a_elev_riser", meta["08a_elev_riser"]["label"], meta["08a_elev_riser"]["png"]),
        ("08b_stairs_3step", meta["08b_stairs_3step"]["label"], meta["08b_stairs_3step"]["png"]),
    ]

    cols = 5
    rows = 2
    cell_w, cell_h = 330, 355
    hdr_h = 52
    sheet_w = cols * cell_w + 20
    sheet_h = hdr_h + rows * cell_h + 20
    sheet = Image.new("RGBA", (sheet_w, sheet_h), (42, 26, 18, 255))
    draw = ImageDraw.Draw(sheet)
    draw.text(
        (18, 13),
        "v3.1.0 MANDATORY 8-ASSET BENCHMARK GATE | AgX Medium High Contrast + Compositor Albedo/Normal Denoise + Lanczos/UnsharpMask",
        fill=(254, 243, 199, 255),
        font=font_h,
    )

    for idx, (key, label, path) in enumerate(tiles):
        r, c = idx // cols, idx % cols
        x0 = 10 + c * cell_w
        y0 = hdr_h + 10 + r * cell_h
        box_h = cell_h - 36
        sheet.paste(make_checker(cell_w - 8, box_h - 4, 16), (x0 + 4, y0 + 2))
        im = Image.open(path).convert("RGBA")
        # For raw high-res renders, apply Lanczos + UnsharpMask preview resize into cell
        max_w, max_h = cell_w - 20, box_h - 14
        sc = min(max_w / im.width, max_h / im.height, 1.35)
        nw, nh = max(1, int(round(im.width * sc))), max(1, int(round(im.height * sc)))
        if sc < 1.0:
            im = sharpen_rgb(im.resize((nw, nh), Image.Resampling.LANCZOS), 0.8, 60, 2)
        elif sc > 1.0:
            im = im.resize((nw, nh), Image.Resampling.LANCZOS)
        px = x0 + 4 + (cell_w - 8 - im.width) // 2
        py = y0 + 2 + (box_h - 4 - im.height) // 2
        sheet.alpha_composite(im, (px, py))
        draw.rectangle([x0 + 4, y0 + box_h, x0 + cell_w - 4, y0 + cell_h - 4], fill=(32, 20, 14, 255))
        draw.text((x0 + 12, y0 + box_h + 7), label[:42], fill=(254, 243, 199, 255), font=font_l)

    sheet.convert("RGB").save(OUT_SHEET, "PNG", optimize=True)
    print(f"[BENCHMARK SHEET SAVED] -> {OUT_SHEET} ({sheet_w}x{sheet_h})")


if __name__ == "__main__":
    main()
