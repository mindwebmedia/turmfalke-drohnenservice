"""Prüfbogen für eine Bildmarke mit Schriftzug.

Zeile 1: Konstruktion auf dem Raster (48 Einheiten, kräftige Linien alle 3 = 1 px bei 16 px).
Zeile 2: 256, 64, 32, 24, 16 px (16 auch 4fach ohne Glättung), 64 px mit 2 px Weichzeichner.
Zeile 3: hell (Weiß, Papierviolett), dunkel (Nachtviolett, Flieder und Weiß), einfarbig Schwarz und Weiß.
Zeile 4: quer kompakt in 40 px Höhe (Kopfzeile Handy) neben Telefonnummer und Menü, bei 360 px Breite.
Zeile 5: quer bemaßt groß.
"""
import io
import os
import subprocess

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "fonts", "sofia-sans-latin-wght-normal.ttf")
UV, INK, PAPER, FLIEDER = "#502FB0", "#171234", "#F4F3FB", "#D4C9FB"


def rs(svg_text, w=None, h=None):
    args = ["rsvg-convert"]
    if w:
        args += ["-w", str(int(w))]
    if h:
        args += ["-h", str(int(h))]
    out = subprocess.run(args, input=svg_text.encode(), capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(out)).convert("RGBA")


def mark_svg(paths, color, viewbox="0 0 48 48", extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}" width="48" height="48">{extra}'
            f'<g fill="{color}">' + "".join(f'<path d="{d}"/>' for d in paths) + "</g></svg>")


def construction(paths, size=432):
    u = size / 48
    grid = []
    for i in range(49):
        sw = 0.06 if i % 3 else 0.14
        col = "#D9D6E9" if i % 3 else "#B8B3D6"
        grid.append(f'<line x1="{i}" y1="0" x2="{i}" y2="48" stroke="{col}" stroke-width="{sw}"/>')
        grid.append(f'<line x1="0" y1="{i}" x2="48" y2="{i}" stroke="{col}" stroke-width="{sw}"/>')
    guides = ('<circle cx="24" cy="24" r="24" fill="none" stroke="#7552DB" stroke-width="0.12" stroke-dasharray="0.6 0.6"/>'
              '<line x1="24" y1="0" x2="24" y2="48" stroke="#7552DB" stroke-width="0.1"/>'
              '<line x1="0" y1="24" x2="48" y2="24" stroke="#7552DB" stroke-width="0.1"/>'
              '<line x1="0" y1="0" x2="48" y2="48" stroke="#7552DB" stroke-width="0.08" stroke-dasharray="0.4 0.4"/>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 50 50" width="{size}" height="{size}">'
           f'<rect x="-1" y="-1" width="50" height="50" fill="#fff"/>'
           f'<g fill="{UV}" fill-opacity="0.82">' + "".join(f'<path d="{d}"/>' for d in paths) + "</g>"
           + "".join(grid) + guides + "</svg>")
    return rs(svg, size, size)


def paste(base, im, xy, bg):
    tile = Image.new("RGBA", im.size, bg)
    tile.alpha_composite(im)
    base.paste(tile.convert("RGB"), xy)


def sheet(name, mark_paths, lock_kompakt_svg, lock_gross_svg, out, header_svgs=None, note=""):
    W = 1500
    img = Image.new("RGB", (W, 1500), "#FFFFFF")
    d = ImageDraw.Draw(img)
    fnt = ImageFont.truetype(FONT, 20)
    small = ImageFont.truetype(FONT, 15)
    d.text((20, 14), name + ("  " + note if note else ""), fill=INK, font=fnt)
    # Zeile 1: Konstruktion
    img.paste(construction(mark_paths, 432).convert("RGB"), (20, 50))
    # Größen
    x = 480
    y = 50
    for s in (256,):
        im = rs(mark_svg(mark_paths, UV), s, s)
        paste(img, im, (x, y), "#FFFFFF")
        x += s + 30
    for s in (64, 32, 24, 16):
        im = rs(mark_svg(mark_paths, UV), s, s)
        paste(img, im, (x, y + 256 - s), "#FFFFFF")
        d.text((x, y + 262), f"{s}", fill=INK, font=small)
        x += s + 24
    im16 = rs(mark_svg(mark_paths, UV), 16, 16)
    t16 = Image.new("RGBA", (16, 16), "#FFFFFF")
    t16.alpha_composite(im16)
    img.paste(t16.convert("RGB").resize((96, 96), Image.NEAREST), (x, y + 160))
    d.text((x, y + 262), "16 x6", fill=INK, font=small)
    x += 120
    im64 = rs(mark_svg(mark_paths, UV), 64, 64)
    t64 = Image.new("RGBA", (64, 64), "#FFFFFF")
    t64.alpha_composite(im64)
    img.paste(t64.convert("RGB").filter(ImageFilter.GaussianBlur(2)), (x, y + 192))
    d.text((x, y + 262), "unscharf", fill=INK, font=small)
    # Zeile 3: Gründe
    y = 520
    x = 20
    combos = [("#FFFFFF", UV), (PAPER, UV), (INK, FLIEDER), (INK, "#FFFFFF"), ("#FFFFFF", "#000000"), ("#000000", "#FFFFFF"), (UV, "#FFFFFF")]
    for bg, fg in combos:
        box = Image.new("RGB", (150, 150), bg)
        im = rs(mark_svg(mark_paths, fg), 96, 96)
        t = Image.new("RGBA", (150, 150), bg)
        t.alpha_composite(im, (27, 27))
        img.paste(t.convert("RGB"), (x, y))
        for s, ox in ((32, 8), (16, 112)):
            ims = rs(mark_svg(mark_paths, fg), s, s)
            tt = Image.new("RGBA", (s, s), bg)
            tt.alpha_composite(ims)
            img.paste(tt.convert("RGB"), (x + ox, y + 150 - s - 6))
        x += 165
    d.rectangle([20, 520, 20 + 150, 670], outline="#D9D6E9")
    # Zeile 4: Kopfzeile Handy 360 px (2x)
    y = 700
    d.text((20, y), "Kopfzeile Handy, 360 px Breite, Darstellung 2fach", fill=INK, font=small)
    hdr = Image.new("RGB", (720, 128), "#FFFFFF")
    hd = ImageDraw.Draw(hdr)
    lk = rs(lock_kompakt_svg, h=80)
    t = Image.new("RGBA", lk.size, "#FFFFFF")
    t.alpha_composite(lk)
    hdr.paste(t.convert("RGB"), (32, 24))
    hd.text((32 + lk.width + 6, 20), "", fill=INK)
    phone_font = ImageFont.truetype(FONT, 32)
    hd.text((32 + 272 + 24 + 48, 44), "0151 44915708", fill=INK, font=phone_font)
    hd.rectangle([32 + 272 + 24, 44, 32 + 272 + 24 + 36, 80], outline=UV, width=3)
    for i in range(3):
        hd.rectangle([632, 46 + i * 14, 688, 49 + i * 14], fill=INK)
    hd.line([(0, 127), (720, 127)], fill="#D9D6E9", width=2)
    d.text((760, y + 40), f"Breite quer kompakt bei 40 px Höhe: {lk.width / 2:.0f} px (Grenze 136)", fill=INK, font=small)
    img.paste(hdr, (20, y + 24))
    # Zeile 5: quer bemaßt groß, hell und dunkel
    y = 880
    big = rs(lock_gross_svg, h=150)
    t = Image.new("RGBA", big.size, "#FFFFFF")
    t.alpha_composite(big)
    img.paste(t.convert("RGB"), (20, y))
    if header_svgs:
        y2 = y + 170
        dark = Image.new("RGB", (W - 40, 220), INK)
        dk = rs(header_svgs[0], h=150)
        dark.paste(Image.new("RGB", (1, 1), INK), (0, 0))
        tt = Image.new("RGBA", dk.size, INK)
        tt.alpha_composite(dk)
        dark.paste(tt.convert("RGB"), (20, 35))
        if len(header_svgs) > 1:
            st = rs(header_svgs[1], h=190)
            tt = Image.new("RGBA", st.size, INK)
            tt.alpha_composite(st)
            dark.paste(tt.convert("RGB"), (W - 80 - st.width, 15))
        img.paste(dark, (20, y2))
    img = img.crop((0, 0, W, 1290))
    img.save(out, optimize=True)
    return out
