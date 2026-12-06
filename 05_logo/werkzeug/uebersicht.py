"""logo-uebersicht.png: alle Fassungen, Konstruktion, Größen, Symbole, Kopfzeile, Vorschaubild, Farben, Alternativen."""
import io
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
from testbogen import construction  # noqa: E402
from messring import messring  # noqa: E402
from pfad import rot90  # noqa: E402
from geo import circle  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
FIN = os.path.join(ROOT, "final")
FONT = os.path.join(HERE, "fonts", "sofia-sans-latin-wght-normal.ttf")
FONTC = os.path.join(HERE, "fonts", "sofia-sans-condensed-latin-wght-normal.ttf")
UV, INK, PAPER, FLIEDER = "#502FB0", "#171234", "#F4F3FB", "#D4C9FB"


def font(path, size, wght):
    ft = ImageFont.truetype(path, size)
    try:
        ft.set_variation_by_axes([wght])
    except Exception:
        pass
    return ft


H1 = font(FONTC, 56, 760)
H2 = font(FONTC, 30, 700)
TX = font(FONT, 20, 450)
SM = font(FONT, 16, 450)


def rs(path, w=None, h=None):
    args = ["rsvg-convert"]
    if w:
        args += ["-w", str(int(w))]
    if h:
        args += ["-h", str(int(h))]
    args.append(path)
    return Image.open(io.BytesIO(subprocess.run(args, capture_output=True, check=True).stdout)).convert("RGBA")


def box(img, xy, wh, fill, outline=None):
    d = ImageDraw.Draw(img)
    d.rectangle([xy[0], xy[1], xy[0] + wh[0] - 1, xy[1] + wh[1] - 1], fill=fill, outline=outline)


def put(img, im, xy):
    img.paste(im, xy, im)


W = 2000
img = Image.new("RGB", (W, 3420), "#FFFFFF")
d = ImageDraw.Draw(img)
M = 80
d.text((M, 60), "Turmfalke Drohnenservice: Logo", fill=INK, font=H1)
d.text((M, 132), "Bildmarke „Messring“ mit bemaßtem Schriftzug. Entwurf vom 04.12.2026, Markenrecherche ausstehend.", fill="#474363", font=TX)

# 1 Hauptfassung
y = 210
box(img, (M, y), (W - 2 * M, 420), "#FFFFFF", outline="#D9D6E9")
lg = rs(os.path.join(FIN, "logo-horizontal.svg"), h=230)
put(img, lg, ((W - lg.width) // 2, y + 95))
d.text((M + 20, y + 16), "logo-horizontal.svg (Standard, ab 200 px Breite)", fill="#625F7E", font=SM)

# 2 Konstruktion und Größen
y = 670
d.text((M, y), "Konstruktion", fill=INK, font=H2)
MARK = [rot90(messring(R=24, t=6, g=6, dot_r=1, dot_off=0, limit=19.5)[0], 3), circle(21, 27, 6.5)]
con = construction(MARK, 480).convert("RGB")
img.paste(con, (M, y + 50))
tx = M + 520
lines = [
    "Raster 48 x 48. 3 Einheiten = 1 Pixel bei 16 px.",
    "Ring: Außenradius 24, Innenradius 18, Stärke 6.",
    "Raster: Viertel oben rechts, Zellen 6 x 6 an der Mitte",
    "ausgerichtet. Drei gleiche Stufen: aus der Sicht wird",
    "das Messbild. Zugleich die Treppe im Turm von oben.",
    "Punkt: Mitte (21 | 27), Radius 6,5. In 16 px Radius 6.",
    "Rund sind nur Ring und Punkt. Die Stufen sind eckig.",
    "",
    "Schutzraum: rundum die Versalhöhe des T in Turmfalke.",
    "Kleinste Größe Bildmarke: 16 px, 5 mm.",
]
for i, t in enumerate(lines):
    d.text((tx, y + 60 + i * 32), t, fill=INK, font=TX)
sx = 1180
for s in (256, 64, 32, 24, 16):
    im = rs(os.path.join(FIN, "signet.svg"), s, s)
    put(img, im, (sx, y + 50 + 256 - s))
    d.text((sx, y + 320), f"{s}", fill="#625F7E", font=SM)
    sx += s + 28
f16 = Image.open(os.path.join(FIN, "favicon-16.png")).convert("RGBA")
bg = Image.new("RGBA", (16, 16), "#FFFFFF")
bg.alpha_composite(f16)
img.paste(bg.convert("RGB").resize((128, 128), Image.NEAREST), (1180, y + 370))
d.text((1320, y + 420), "16 px Datei, 8fach ohne Glättung", fill="#625F7E", font=SM)

# 3 Farbfassungen
y = 1280
d.text((M, y), "Fassungen und Gründe", fill=INK, font=H2)
cells = [
    ("logo-horizontal-negativ.svg", INK, "Negativ auf Nachtviolett (Website, Vorschaubild)"),
    ("logo-horizontal-kompakt.svg", PAPER, "Quer kompakt, Kopfzeile 136 x 40 px"),
    ("logo-horizontal-einfarbig-dunkel.svg", "#FFFFFF", "Einfarbig dunkel (Druck, Stempel, Fax)"),
    ("logo-horizontal-einfarbig-hell.svg", UV, "Einfarbig hell (Folie, dunkle Flächen)"),
]
cw = (W - 2 * M - 30) // 2
for i, (fn, bgc, lab) in enumerate(cells):
    cx = M + (i % 2) * (cw + 30)
    cy = y + 50 + (i // 2) * 300
    box(img, (cx, cy), (cw, 270), bgc, outline="#D9D6E9")
    im = rs(os.path.join(FIN, fn), h=130)
    put(img, im, (cx + (cw - im.width) // 2, cy + 60))
    d.text((cx + 16, cy + 230), lab, fill="#FFFFFF" if bgc in (INK, UV) else "#625F7E", font=SM)

# 4 Gestapelt, Symbole
y = 1940
d.text((M, y), "Gestapelt, Symbole für Browser und Startbildschirm", fill=INK, font=H2)
box(img, (M, y + 50), (520, 470), "#FFFFFF", outline="#D9D6E9")
st = rs(os.path.join(FIN, "logo-gestapelt.svg"), h=360)
put(img, st, (M + (520 - st.width) // 2, y + 100))
box(img, (M + 550, y + 50), (520, 470), INK)
st2 = rs(os.path.join(FIN, "logo-gestapelt-einfarbig-hell.svg"), h=360)
put(img, st2, (M + 550 + (520 - st2.width) // 2, y + 100))
ix = M + 1110
for fn, s, lab in (("apple-touch-icon.png", 180, "180"), ("icon-192.png", 192, "192"), ("icon-maskable-512.png", 192, "maskierbar")):
    im = Image.open(os.path.join(FIN, fn)).convert("RGBA").resize((s, s), Image.LANCZOS)
    put(img, im, (ix, y + 60))
    if lab == "maskierbar":
        dd = ImageDraw.Draw(img)
        r = int(s * 0.4)
        dd.ellipse([ix + s // 2 - r, y + 60 + s // 2 - r, ix + s // 2 + r, y + 60 + s // 2 + r], outline="#FFD9F0", width=2)
    d.text((ix, y + 60 + s + 10), lab, fill="#625F7E", font=SM)
    ix += s + 24
fx = M + 1110
for fn in ("favicon-16.png", "favicon-32.png", "favicon-48.png"):
    im = Image.open(os.path.join(FIN, fn)).convert("RGBA")
    put(img, im, (fx, y + 380))
    fx += im.width + 30
d.text((M + 1110, y + 440), "Favicon 16, 32, 48 px. favicon.svg wechselt im dunklen Modus auf Flieder.", fill="#625F7E", font=SM)

# 5 Kopfzeile und Vorschaubild
y = 2520
d.text((M, y), "Kopfzeile Handy (360 px, 2fach) und Vorschaubild beim Teilen", fill=INK, font=H2)
hdr = Image.new("RGB", (720, 128), "#FFFFFF")
hd = ImageDraw.Draw(hdr)
lk = rs(os.path.join(FIN, "logo-horizontal-kompakt.svg"), h=80)
hdr.paste(Image.new("RGB", lk.size, "#FFFFFF"), (32, 24))
hdr.paste(lk, (32, 24), lk)
hd.text((32 + 272 + 72, 46), "0151 44915708", fill=INK, font=font(FONT, 32, 500))
hd.rectangle([32 + 272 + 24, 46, 32 + 272 + 60, 82], outline=UV, width=3)
for i in range(3):
    hd.rectangle([632, 48 + i * 14, 688, 51 + i * 14], fill=INK)
hd.line([(0, 127), (720, 127)], fill="#D9D6E9", width=2)
img.paste(hdr, (M, y + 60))
box(img, (M, y + 60), (720, 128), None, outline="#D9D6E9")
og = Image.open(os.path.join(FIN, "og-image.png")).convert("RGB").resize((1040, 546), Image.LANCZOS)
img.paste(og, (W - M - 1040, y + 60))
d.text((M, y + 210), "Breite 136 px bei 40 px Höhe.", fill="#625F7E", font=SM)
d.text((M, y + 236), "Daneben passen Telefonnummer und Menü.", fill="#625F7E", font=SM)

# 6 Farben
y = 3170
d.text((M, y), "Farben", fill=INK, font=H2)
sw = [("Ultraviolett", UV, "#502FB0  Bildmarke"), ("Nachtviolett", INK, "#171234  Schriftzug"),
      ("Flieder", FLIEDER, "#D4C9FB  Bildmarke auf Dunkel"), ("Weiß", "#FFFFFF", "#FFFFFF  Negativ")]
for i, (n, c, lab) in enumerate(sw):
    x = M + i * 450
    box(img, (x, y + 50), (80, 80), c, outline="#D9D6E9")
    d.text((x + 100, y + 60), n, fill=INK, font=TX)
    d.text((x + 100, y + 92), lab, fill="#625F7E", font=SM)
d.text((M, y + 160), "Kein Signalgelb im Logo. Keine Verläufe, Schatten oder Umrisse statt Flächen.", fill="#625F7E", font=SM)
img.save(os.path.join(ROOT, "logo-uebersicht.png"), optimize=True)
print(os.path.getsize(os.path.join(ROOT, "logo-uebersicht.png")))
