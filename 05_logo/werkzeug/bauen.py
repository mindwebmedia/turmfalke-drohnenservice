"""Baut alle Endfassungen des Logos nach 05_logo/final/ und die Übersicht.

    python3 werkzeug/bauen.py

Bildmarke „Messring“: Raster 48 x 48, Mitte (24, 24).
  Ring: Außenradius 24, Innenradius 18 (Stärke 6).
  Raster: Viertel oben rechts, Zellen 6 x 6 am Mittelpunkt ausgerichtet. Eine Zelle gehört zum Loch,
          wenn ihre äußere Ecke höchstens 19,5 von der Mitte entfernt ist. Ergibt drei gleiche Stufen.
  Punkt: Mitte (21, 27), Radius 6,5 (in 16 px: Radius 6, auf das Pixelraster gelegt).
"""
from __future__ import annotations

import io
import json
import math
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from geo import circle, rect, f  # noqa: E402
from messring import messring  # noqa: E402
from pfad import rot90, transform  # noqa: E402
from svgmin import minify  # noqa: E402
import lockup as L  # noqa: E402

from PIL import Image, ImageDraw, ImageFont  # noqa: E402

ROOT = os.path.normpath(os.path.join(HERE, ".."))
FINAL = os.path.join(ROOT, "final")
os.makedirs(FINAL, exist_ok=True)

UV = "#502FB0"        # Ultraviolett
INK = "#171234"       # Nachtviolett
WHITE = "#FFFFFF"
FLIEDER = "#D4C9FB"
PAPER = "#F4F3FB"

L.T_WGHT = 780
L.PAIR_T.update({2: 8, 4: -8})   # r|m etwas auf, f|a etwas zu

# ---------------------------------------------------------------- Bildmarke

def mark(dot_r=6.5):
    ring = rot90(messring(R=24, t=6, g=6, dot_r=1, dot_off=0, limit=19.5)[0], 3)
    return [ring, circle(21, 27, dot_r)]


MARK = mark()
MARK16 = mark(6.0)   # für 16 px: Punkt auf ganze Pixel


def write(name, text):
    p = os.path.join(FINAL, name)
    with open(p, "w", encoding="utf-8") as fh:
        fh.write(text)
    return p


def svg_doc(w, h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(w)} {f(h)}" width="{f(w * 10)}" height="{f(h * 10)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')


def layer(paths, color, transform_attr=None):
    d = minify("".join(paths), 2)
    t = f' transform="{transform_attr}"' if transform_attr else ""
    return f'<path fill="{color}"{t} d="{d}"/>'


# ---------------------------------------------------------------- Fassungen

def build_kompakt():
    # s1 so wählen, dass das Verhältnis Breite zu Höhe höchstens 3,4 ist (136 x 40 px)
    for s1 in [x / 10 for x in range(310, 250, -1)]:
        k = L.horizontal_kompakt(MARK, gap=8.0, s1=s1, ratio=0.48)
        if k["w"] <= 3.4 * 48 - 0.4:
            return k
    raise RuntimeError("passt nicht")


KOMPAKT = build_kompakt()
QUER = L.horizontal_bemasst(MARK, gap=10.0, ratio=0.33)
STAPEL_MARK = 54.0
STAPEL = L.stacked_bemasst(MARK, mark_size=STAPEL_MARK, s1=40.0, ratio=0.33, gap_k=0.30)

TITLE = "Turmfalke Drohnenservice"


def lockup_svg(Lk, mark_color, type_color):
    w, h = Lk["w"], Lk["h"]
    tr = Lk.get("mark_transform")
    if tr:  # Bildmarke skalieren und verschieben: in die Koordinaten einrechnen
        sc = STAPEL_MARK / 48
        mx = Lk["info"]["mark_x"]
        mpaths = [transform(p, lambda x, y: (x * sc + mx, y * sc)) for p in Lk["mark"]]
    else:
        mpaths = Lk["mark"]
    type_paths = Lk["type"] + ([Lk["line"]] if Lk.get("line") else [])
    if mark_color == type_color:
        body = layer(mpaths + type_paths, mark_color)
    else:
        body = layer(mpaths, mark_color) + layer(type_paths, type_color)
    return svg_doc(w, h, body, TITLE)


def signet_svg(color, paths=MARK):
    return svg_doc(48, 48, layer(paths, color), "Turmfalke, Bildmarke")


FILES = {}
for base, Lk in (("logo-horizontal", QUER), ("logo-horizontal-kompakt", KOMPAKT), ("logo-gestapelt", STAPEL)):
    FILES[base] = write(base + ".svg", lockup_svg(Lk, UV, INK))
    FILES[base + "-einfarbig-dunkel"] = write(base + "-einfarbig-dunkel.svg", lockup_svg(Lk, INK, INK))
    FILES[base + "-einfarbig-hell"] = write(base + "-einfarbig-hell.svg", lockup_svg(Lk, WHITE, WHITE))
    FILES[base + "-negativ"] = write(base + "-negativ.svg", lockup_svg(Lk, FLIEDER, WHITE))
FILES["signet"] = write("signet.svg", signet_svg(UV))
FILES["signet-einfarbig-dunkel"] = write("signet-einfarbig-dunkel.svg", signet_svg(INK))
FILES["signet-einfarbig-hell"] = write("signet-einfarbig-hell.svg", signet_svg(WHITE))

# Favicon mit Farbwechsel im dunklen Modus
fav_d = minify("".join(MARK), 2)
FAVICON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'
           '<style>path{fill:#502FB0}@media (prefers-color-scheme:dark){path{fill:#D4C9FB}}</style>'
           f'<path d="{fav_d}"/></svg>\n')
FILES["favicon"] = write("favicon.svg", FAVICON)

# ---------------------------------------------------------------- Raster

def rs(svg_text, w=None, h=None):
    args = ["rsvg-convert"]
    if w:
        args += ["-w", str(int(w))]
    if h:
        args += ["-h", str(int(h))]
    out = subprocess.run(args, input=svg_text.encode(), capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(out)).convert("RGBA")


def mark_svg_raw(paths, color, size=48, bg=None, scale=1.0, radius=0.0):
    """Bildmarke in einem Feld. scale: Anteil der Breite, den die Bildmarke einnimmt."""
    s = 48 / scale
    off = (s - 48) / 2
    bgs = ""
    if bg:
        bgs = f'<rect x="{f(-off)}" y="{f(-off)}" width="{f(s)}" height="{f(s)}" rx="{f(radius * s)}" fill="{bg}"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{f(-off)} {f(-off)} {f(s)} {f(s)}" width="{size}" height="{size}">'
            f'{bgs}<path fill="{color}" d="{minify("".join(paths), 3)}"/></svg>')


def save_png(img, name, colors=None):
    p = os.path.join(FINAL, name)
    img.save(p, optimize=True)
    return p


fav16 = rs(mark_svg_raw(MARK16, UV), 16, 16)
fav32 = rs(mark_svg_raw(MARK, UV), 32, 32)
fav48 = rs(mark_svg_raw(MARK, UV), 48, 48)
save_png(fav16, "favicon-16.png")
save_png(fav32, "favicon-32.png")
save_png(fav48, "favicon-48.png")
fav48.save(os.path.join(FINAL, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)], append_images=[fav16, fav32])

apple = rs(mark_svg_raw(MARK, WHITE, 180, bg=UV, scale=0.62), 180, 180)
save_png(apple.convert("RGB"), "apple-touch-icon.png")
for s in (192, 512):
    im = rs(mark_svg_raw(MARK, WHITE, s, bg=UV, scale=0.64, radius=0.2), s, s)
    save_png(im, f"icon-{s}.png")
mask = rs(mark_svg_raw(MARK, WHITE, 512, bg=UV, scale=0.56), 512, 512)
save_png(mask.convert("RGB"), "icon-maskable-512.png")

# ---------------------------------------------------------------- Vorschaubild 1200 x 630

def og_image():
    node = subprocess.run(
        ["node", "-e", "const V=require(process.argv[1]);process.stdout.write(V.hoehenlinien({seed:'og-standard',tone:'nacht',labels:false}))",
         os.path.join(ROOT, "..", "02_design", "visuals", "brand-visuals.js")],
        capture_output=True, check=True, text=True).stdout
    inner = node[node.index(">") + 1: node.rindex("</svg>")]
    from textpath import text_path
    # Logo weiß, 80 px vom Rand, rund 440 px breit
    lw = 440.0
    sc = lw / QUER["w"]
    logo_paths = QUER["mark"] + QUER["type"] + [QUER["line"]]
    logo_d = minify(transform("".join(logo_paths), lambda x, y: (80 + x * sc, 150 + y * sc)), 2)
    logo_h = 48 * sc
    # Claim: Sofia Sans Condensed 700, 56 px, zwei Zeilen
    y1 = 150 + logo_h + 92
    c1, i1 = text_path("Aus einem Flug wird", "cond", 700, 56, 0, y1)
    c1, i1 = text_path("Aus einem Flug wird", "cond", 700, 56, 80 - i1["ink_left"], y1)
    c2, i2 = text_path("eine Entscheidung.", "cond", 700, 56, 0, y1 + 62)
    c2, i2 = text_path("eine Entscheidung.", "cond", 700, 56, 80 - i2["ink_left"], y1 + 62)
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">'
           '<defs><linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">'
           '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.42" stop-color="#fff" stop-opacity="0.15"/>'
           '<stop offset="0.75" stop-color="#fff" stop-opacity="1"/></linearGradient>'
           '<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="630"><rect x="380" width="820" height="630" fill="url(#fade)"/></mask></defs>'
           f'<rect width="1200" height="630" fill="{INK}"/>'
           f'<g mask="url(#m)"><svg x="380" y="0" width="820" height="630" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">{inner}</svg></g>'
           f'<path fill="#fff" d="{logo_d}"/>'
           f'<path fill="#fff" d="{minify(c1 + c2, 2)}"/>'
           '</svg>')
    with open(os.path.join(HERE, "..", "runden", "og-image.svg"), "w") as fh:
        fh.write(svg)
    img = rs(svg, 1200, 630).convert("RGB")
    p = os.path.join(FINAL, "og-image.png")
    img.save(p, optimize=True)
    if os.path.getsize(p) > 290_000:
        img.quantize(colors=96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)
    return p


OG = og_image()

# ---------------------------------------------------------------- Maße für README und Logo.tsx

def info():
    k = KOMPAKT["info"]
    q = QUER["info"]
    st = STAPEL["info"]
    return {
        "bildmarke": {"raster": 48, "aussenradius": 24, "innenradius": 18, "ringstaerke": 6, "rasterzelle": 6,
                      "punkt_mitte": [21, 27], "punkt_radius": 6.5, "punkt_radius_16px": 6},
        "quer_kompakt": {"breite": round(KOMPAKT["w"], 2), "hoehe": 48, "turmfalke_groesse": k["s1"], "zusatz_groesse": round(k["s2"], 2),
                          "grundlinie_1": round(k["b1"], 2), "grundlinie_2": round(k["b2"], 2), "text_links": k["x0"]},
        "quer_bemasst": {"breite": round(QUER["w"], 2), "hoehe": 48, "turmfalke_groesse": round(q["s1"], 2), "zusatz_groesse": round(q["s2"], 2),
                          "linienstaerke": round(q["thick"], 3)},
        "gestapelt": {"breite": round(STAPEL["w"], 2), "hoehe": round(STAPEL["h"], 2), "bildmarke": STAPEL_MARK,
                       "turmfalke_groesse": st["s1"], "zusatz_groesse": round(st["s2"], 2), "linienstaerke": round(st["thick"], 3)},
        "schrift": {"turmfalke": f"Sofia Sans Condensed, wght {L.T_WGHT}, Paare r|m +8, f|a -8 (1/1000 em)",
                     "zusatz": "Sofia Sans, wght 600, Laufweite +2 %"},
    }


INFO = info()
with open(os.path.join(HERE, "masse.json"), "w") as fh:
    json.dump(INFO, fh, indent=2, ensure_ascii=False)

# Pfade für Logo.tsx (kompakt): Bildmarke und Schrift getrennt
tsx = {
    "w": round(KOMPAKT["w"], 2),
    "mark": minify("".join(KOMPAKT["mark"]), 2),
    "type": minify("".join(KOMPAKT["type"]), 2),
}
with open(os.path.join(HERE, "logo-tsx.json"), "w") as fh:
    json.dump(tsx, fh)

sizes = {os.path.basename(p): os.path.getsize(p) for p in FILES.values()}
print(json.dumps(INFO, indent=1, ensure_ascii=False))
print(json.dumps(sizes, indent=1))
print("og", os.path.getsize(OG))
