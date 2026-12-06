"""Kontaktbogen: jede SVG in groß, 32 px, 16 px (pixelgenau vergrößert), unscharf und negativ.

    python3 kontaktbogen.py <ordner mit svg> <ausgabe.png> [spalten]
"""
import glob
import io
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "fonts", "sofia-sans-latin-wght-normal.ttf")


def render(svg_path, w=None, h=None, bg=None):
    args = ["rsvg-convert"]
    if w:
        args += ["-w", str(w)]
    if h:
        args += ["-h", str(h)]
    if bg:
        args += ["-b", bg]
    args.append(svg_path)
    png = subprocess.run(args, check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def on(bg, im):
    base = Image.new("RGBA", im.size, bg)
    base.alpha_composite(im)
    return base


def tile(svg_path, label):
    W, H = 420, 300
    t = Image.new("RGB", (W, H), "#FFFFFF")
    d = ImageDraw.Draw(t)
    font = ImageFont.truetype(FONT, 17)
    big = render(svg_path, h=150)
    if big.width > 390:
        big = render(svg_path, w=390)
    t.paste(on("#FFFFFF", big), (15, 15), big)
    # Reihe unten: 32 px, 16 px x4, 64 px unscharf, negativ 32 px
    y = 185
    is_mark = big.width <= big.height * 1.3
    if is_mark:
        s32 = render(svg_path, w=32, h=32)
        t.paste(on("#FFFFFF", s32), (15, y + 16), s32)
        s16 = render(svg_path, w=16, h=16)
        s16w = on("#FFFFFF", s16).resize((64, 64), Image.NEAREST)
        t.paste(s16w, (60, y))
        s16n = on("#FFFFFF", s16)
        t.paste(s16n, (135, y + 24))
        s64 = on("#FFFFFF", render(svg_path, w=64, h=64)).filter(ImageFilter.GaussianBlur(2))
        t.paste(s64, (165, y))
        neg = render(svg_path, w=64, h=64)
        r, g, b, a = neg.split()
        white = Image.new("RGBA", neg.size, "#FFFFFF")
        white.putalpha(a)
        nb = Image.new("RGBA", (84, 84), "#171234")
        nb.alpha_composite(white, (10, 10))
        t.paste(nb, (240, y - 10))
        s24 = render(svg_path, w=24, h=24)
        t.paste(on("#FFFFFF", s24), (340, y + 20), s24)
    else:
        sm = render(svg_path, w=140)
        t.paste(on("#FFFFFF", sm), (15, y + 10), sm)
        sm2 = render(svg_path, w=96)
        t.paste(on("#FFFFFF", sm2), (180, y + 14), sm2)
    d.text((15, H - 26), label, fill="#171234", font=font)
    d.rectangle([0, 0, W - 1, H - 1], outline="#D9D6E9")
    return t


def sheet(files, out, cols=4, title=None):
    tiles = [tile(p, os.path.splitext(os.path.basename(p))[0]) for p in files]
    W, H = tiles[0].size
    rows = (len(tiles) + cols - 1) // cols
    top = 50 if title else 0
    img = Image.new("RGB", (cols * W, rows * H + top), "#F4F3FB")
    if title:
        ImageDraw.Draw(img).text((15, 12), title, fill="#171234", font=ImageFont.truetype(FONT, 24))
    for i, t in enumerate(tiles):
        img.paste(t, ((i % cols) * W, top + (i // cols) * H))
    img.save(out, optimize=True)
    return out


if __name__ == "__main__":
    folder, out = sys.argv[1], sys.argv[2]
    cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    title = sys.argv[4] if len(sys.argv) > 4 else None
    files = sorted(glob.glob(os.path.join(folder, "*.svg")))
    print(sheet(files, out, cols, title))
