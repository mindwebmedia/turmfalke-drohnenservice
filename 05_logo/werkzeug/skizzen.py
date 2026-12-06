"""Runde 1: 14 Skizzen über die drei Richtungen und Mischformen.

Raster der Bildmarken: 48 x 48 Einheiten. 3 Einheiten = 1 Pixel bei 16 px.
Ausgabe: 05_logo/skizzen/sNN-*.svg
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, ring, open_ring, poly, rect, f  # noqa: E402
from textpath import text_path  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "skizzen")
os.makedirs(OUT, exist_ok=True)
UV = "#502FB0"
INK = "#171234"
D = 1 / math.sqrt(2)


def svg(paths, w=48, h=48, color=UV):
    body = "".join(f'<path fill="{c or color}" d="{d}"/>' for d, c in paths)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(w)} {f(h)}" '
            f'width="{f(w)}" height="{f(h)}">{body}</svg>')


def diag(cx, cy, s):
    """Punkt um s entlang der Diagonale nach rechts unten verschoben."""
    return cx + s * D, cy + s * D


S = {}

# S01 Richtung A wörtlich nach Briefing: Punkt, geschlossener Ring, zweiter Ring offen.
c2 = (24, 24)
c1 = diag(24, 24, -4.5)
dp = diag(*c1, -1)
S["s01-a-briefing-zwei-ringe"] = [
    (open_ring(*c2, 23.5, 20.5, 45, 60, mode="radial"), None),
    (ring(*c1, 13, 10), None),
    (circle(*dp, 6), None),
]

# S02 A: ein Ring, deutlich aus der Mitte, schwerer Punkt.
S["s02-a-ein-ring-exzentrisch"] = [
    (ring(24, 24, 23.5, 17.5), None),
    (circle(*diag(24, 24, -6), 6.5), None),
]

# S03 A: ein Ring, Öffnung mit parallelen Schnitten nach rechts unten.
S["s03-a-offener-ring-gerade-schnitte"] = [
    (open_ring(24, 24, 23.5, 17.5, 45, 9), None),
    (circle(*diag(24, 24, -5.5), 6.5), None),
]

# S04 A: Steilhang. Zwei Höhenlinien laufen links oben zusammen.
C0 = (24, 24)
C1 = diag(24, 24, 2.5)
C2 = diag(*C1, 18 - 13.5)
C3 = diag(*C2, 1.2)
S["s04-a-steilhang"] = [
    (circle(*C0, 23.5) + circle(*C1, 18, ccw=True), None),
    (circle(*C2, 13.5) + circle(*C3, 9, ccw=True), None),
    (circle(*diag(*C3, -1.2), 4.8), None),
]

# S05 A: Turm über Fläche. Ring links oben über einer Fläche rechts unten, freigestellt.
rc = (17, 17)
S["s05-a-turm-ueber-flaeche"] = [
    (rect(22, 22, 25, 25) + circle(*rc, 19, ccw=True), None),
    (ring(*rc, 15.5, 11), None),
    (circle(*diag(*rc, -1.2), 6), None),
]

# S06 A2: Haube mit Wichhäuschen (Zahl am Turm ungeprüft). Nur zum Prüfen.
wich = []
for a in (45, 135, 225, 315):
    r = math.radians(a)
    wich.append((circle(24 + 17 * math.cos(r), 24 + 17 * math.sin(r), 5), None))
S["s06-a2-haube-wichhaeuschen"] = [
    (ring(24, 24, 17, 12.5), None),
    (circle(24, 24, 6), None),
] + wich

# S07 Mischform: Punkt und Ring über einer Maßlinie.
S["s07-h-punkt-ueber-masslinie"] = [
    (ring(24, 17, 16, 11.5), None),
    (circle(22.5, 15.5, 5.5), None),
    (rect(3, 40.5, 42, 3) + rect(0, 36, 3, 12) + rect(45, 36, 3, 12), None),
]

# S08 Richtung B: Standflug von der Seite, eckig, Kopf als Punkt.
S["s08-b-standflug-seitlich"] = [
    (circle(34.5, 11.5, 4.8), None),
    (poly([(31, 17.5), (36.5, 19.5), (19.5, 39), (14, 37)]), None),            # Körper
    (poly([(14, 37), (19.5, 39), (16, 47), (5, 45)]), None),                 # Stoß, gefächert
    (poly([(27.5, 21), (3, 6.5), (20, 26.5)]), None),                        # Flügel nah
    (poly([(31, 21.5), (46, 4), (33, 25)]), None),                           # Flügel fern
]

# S09 B: gefächerter Stoß von unten, Kopf als Punkt darüber.
fan = []
for ang in (-24, 0, 24):
    a = math.radians(90 + ang)
    ux, uy = math.cos(a), math.sin(a)
    nx, ny = -uy, ux
    px, py = 24 + ux * 4, 19 + uy * 4
    l, w0, w1 = 24, 2.2, 4.4
    pts = [(px + nx * w0, py + ny * w0), (px + ux * l + nx * w1, py + uy * l + ny * w1),
           (px + ux * l - nx * w1, py + uy * l - ny * w1), (px - nx * w0, py - ny * w0)]
    fan.append((poly(pts), None))
S["s09-b-stoss-faecher"] = [(circle(24, 9, 6.5), None)] + fan

# S10 B: Standflug von unten, schräg gedreht, Schwingen spitz, Stoß als Fächer.
S["s10-b-von-unten-schraeg"] = [
    (circle(26.5, 15, 4.5), None),
    (poly([(1, 22), (22, 16.5), (31, 18.5), (47, 8), (31, 25), (29, 30),
           (33.5, 45), (19, 46), (23, 29), (19, 24.5)]), None),
]

# S11 Richtung C: bemaßte Wortmarke.
d_t, it = text_path("Turmfalke", "cond", 760, size=64, x=0, y=46)
w = it["advance"]
d_s, isub = text_path("Drohnenservice", "sans", 600, size=19, x=0, y=0, tracking=0.02)
ws = isub["advance"]
sx = (w - ws) / 2
d_s, _ = text_path("Drohnenservice", "sans", 600, size=19, x=sx, y=76, tracking=0.02)
gap = 7
line_y = 76 - 19 * 0.655 / 2 - 0.75
S["s11-c-bemasste-wortmarke"] = [
    (d_t, INK),
    (d_s, INK),
    (rect(it["ink_left"], line_y, sx - gap - it["ink_left"], 1.5), INK),
    (rect(sx + ws + gap, line_y, it["ink_right"] - (sx + ws + gap), 1.5), INK),
    (rect(it["ink_left"], line_y - 6, 1.5, 13.5), INK),
    (rect(it["ink_right"] - 1.5, line_y - 6, 1.5, 13.5), INK),
]
S11_W = it["ink_right"] + 2

# S12 C: Wortmarke, der ruhige Punkt steht über dem T.
d_t2, it2 = text_path("Turmfalke", "cond", 760, size=64, x=0, y=70)
tb = it2["ink_left"]
S["s12-c-punkt-ueber-dem-t"] = [
    (d_t2, INK),
    (ring(tb + 13.4, 12, 11, 7.5), None),
    (circle(tb + 12.4, 11, 3.6), None),
]
S12_W = it2["ink_right"] + 2

# S13 A: Isotherme. Ring mit verschobenem Loch, schwer rechts unten.
S["s13-a-isotherme-schwerer-ring"] = [
    (ring(24, 24, 23.5, 16, *diag(24, 24, -4)), None),
    (circle(*diag(24, 24, -8.5), 5.5), None),
]

# S14 A: Punkt sitzt auf dem Ring (Umlauf), freigestellt.
pc = diag(24, 24, -16.5)
S["s14-a-punkt-auf-dem-ring"] = [
    (ring(26, 26, 20.5, 15.5) + circle(*pc, 10, ccw=True), None),
    (circle(*pc, 6.5), None),
]

for name, paths in S.items():
    if name.startswith("s11"):
        txt = svg(paths, w=S11_W, h=84)
    elif name.startswith("s12"):
        txt = svg(paths, w=S12_W, h=74)
    else:
        txt = svg(paths)
    with open(os.path.join(OUT, name + ".svg"), "w") as fh:
        fh.write(txt)
print(len(S), "Skizzen")
