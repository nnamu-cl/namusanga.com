#!/usr/bin/env python3
"""Render the gpuprops Open Graph card (1200x630 PNG) to src/og.png.

Needs Pillow. Fonts: Lora (headings), Poppins (labels) and Open Sans (body), the site's
fonts, fetched from the google/fonts repo into FONT_DIR on first run (OFL, not vendored).
Run from anywhere:  python3 -I gpus/og.py   then  python3 -I gpus/build.py  copies it to dist/.
"""
import os
import sys
import urllib.request

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "src", "og.png")
FONT_DIR = os.environ.get("GPUPROPS_FONT_DIR", os.path.join(
    os.environ.get("TMPDIR", "/tmp"), "ogfonts"))
RAW = "https://raw.githubusercontent.com/google/fonts/main/"
FONTS = {
    "Lora.ttf": RAW + "ofl/lora/Lora%5Bwght%5D.ttf",
    "Poppins-Medium.ttf": RAW + "ofl/poppins/Poppins-Medium.ttf",
    "OpenSans.ttf": RAW + "ofl/opensans/OpenSans%5Bwdth,wght%5D.ttf",
}
BG, INK, MUTED, LINE, CARD, AMBER = "#EBE5DC", "#111111", "#5f5a54", "#d6cfc3", "#f6f2ea", "#8a5200"
W, H = 1200, 630


def font(name, size, variation=None):
    path = os.path.join(FONT_DIR, name)
    if not os.path.exists(path):
        os.makedirs(FONT_DIR, exist_ok=True)
        urllib.request.urlretrieve(FONTS[name], path)
    f = ImageFont.truetype(path, size)
    if variation:
        try:
            f.set_variation_by_name(variation)
        except Exception:
            pass
    return f


def main():
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    lora = font("Lora.ttf", 64, "SemiBold")
    lora_s = font("Lora.ttf", 34, "Medium")
    pop = font("Poppins-Medium.ttf", 26)
    osans = font("OpenSans.ttf", 28, "Regular")
    mono = ImageFont.truetype(os.path.join(FONT_DIR, "Poppins-Medium.ttf"), 40)

    # brand mark + name
    x, y = 80, 72
    d.rounded_rectangle((x, y, x + 84, y + 84), radius=16, fill=INK)
    d.text((x + 42, y + 44), "gp", font=mono, fill=BG, anchor="mm")
    d.text((x + 108, y + 42), "gpuprops", font=lora, fill=INK, anchor="lm")

    # tagline
    d.text((80, 230), "Any property of any GPU,", font=lora, fill=INK)
    d.text((80, 308), "or which GPUs have it, in seconds.", font=lora_s, fill=INK)
    d.text((80, 372), "16 GPUs x 37 sourced properties: SMs, shared memory, L2, bandwidth,",
           font=osans, fill=MUTED)
    d.text((80, 412), "dense tensor rates, TMA / wgmma / tcgen05, ridge points.", font=osans, fill=MUTED)

    # chips row, as on the page
    cx, cy = 80, 480
    for label, on in (("H100 SXM", True), ("B200", False), ("tcgen05", True), ("wgmma", False),
                      (">= 200 KB smem/SM", False)):
        tw = d.textlength(label, font=pop)
        d.rounded_rectangle((cx, cy, cx + tw + 36, cy + 46), radius=23,
                            fill=INK if on else CARD, outline=INK if on else LINE, width=2)
        d.text((cx + 18, cy + 23), label, font=pop, fill=BG if on else INK, anchor="lm")
        cx += tw + 36 + 14

    # footer line
    d.line((80, 560, W - 80, 560), fill=LINE, width=2)
    d.text((80, 578), "by Nicholas Namusanga", font=pop, fill=INK)
    d.text((W - 80, 578), "namusanga.com/gpus", font=pop, fill=MUTED, anchor="ra")

    im.save(OUT, optimize=True)
    print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
