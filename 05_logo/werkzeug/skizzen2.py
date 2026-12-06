"""Runde 2: neue Eigenheiten für Punkt und Ring. Raster 48, 3 Einheiten = 1 px bei 16 px."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, ring, open_ring, poly, rect, f  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "r2")
os.makedirs(OUT, exist_ok=True)
UV = "#502FB0"
D = 1 / math.sqrt(2)


def svg(paths, w=48, h=48):
    body = "".join(f'<path fill="{UV}" d="{d}"/>' for d in paths)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'


def diag(cx, cy, s):
    return cx + s * D, cy + s * D


def cells_ring(cx, cy, ro, ri, cell, keep):
    """Ring als Raster: Zellen, deren Mitte im Ring liegt und keep(winkel) erfüllt."""
    out = []
    n = int(48 / cell)
    for i in range(n):
        for j in range(n):
            x, y = i * cell, j * cell
            mx, my = x + cell / 2, y + cell / 2
            r = math.hypot(mx - cx, my - cy)
            a = math.degrees(math.atan2(my - cy, mx - cx))
            if ri <= r <= ro and keep(a):
                out.append(rect(x, y, cell, cell))
    return "".join(out)


def sector_ring(cx, cy, ro, ri, a0, a1):
    """Ringstück von a0 bis a1 (Grad, im Uhrzeigersinn), Enden radial gerade."""
    def p(r, a):
        t = math.radians(a)
        return cx + r * math.cos(t), cy + r * math.sin(t)
    large = 1 if (a1 - a0) % 360 > 180 else 0
    o0, o1, i1, i0 = p(ro, a0), p(ro, a1), p(ri, a1), p(ri, a0)
    return (f"M{f(o0[0])} {f(o0[1])}A{f(ro)} {f(ro)} 0 {large} 1 {f(o1[0])} {f(o1[1])}"
            f"L{f(i1[0])} {f(i1[1])}A{f(ri)} {f(ri)} 0 {large} 0 {f(i0[0])} {f(i0[1])}Z")


S = {}
dot = diag(24, 24, -6)

# t01 Halb Sicht, halb Messbild: Ring links oben glatt, rechts unten gerastert.
S["t01-sicht-wird-messbild"] = [
    sector_ring(24, 24, 24, 18, 135, 315),
    cells_ring(24, 24, 24, 17.5, 6, lambda a: -45 < a < 135),
    circle(*dot, 6.5),
]

# t02 Ring ganz gerastert, nur der Punkt ist rund.
S["t02-pixelring"] = [
    cells_ring(24, 24, 24.5, 17, 6, lambda a: True),
    circle(*dot, 6.5),
]

# t03 Facettenring (Zwölfeck), Punkt rund.
def ngon(cx, cy, r, n, rot=0, ccw=False):
    pts = [(cx + r * math.cos(math.radians(rot + k * 360 / n)), cy + r * math.sin(math.radians(rot + k * 360 / n))) for k in range(n)]
    if ccw:
        pts = pts[::-1]
    return poly(pts)

S["t03-facettenring"] = [ngon(24, 24, 24, 12, 15) + ngon(24, 24, 18, 12, 15, ccw=True), circle(*dot, 6.5)]

# t04 Ring mit gerader Kante rechts unten (die Fläche schneidet den Ring).
def clipped_ring(cx, cy, ro, ri, dirdeg, dist):
    """Ring, außen von einer Geraden im Abstand dist von der Mitte (Richtung dirdeg) beschnitten."""
    th = math.radians(dirdeg)
    ux, uy = math.cos(th), math.sin(th)
    half = math.degrees(math.acos(dist / ro))
    a0, a1 = dirdeg + half, dirdeg - half + 360
    def p(r, a):
        t = math.radians(a)
        return cx + r * math.cos(t), cy + r * math.sin(t)
    p0, p1 = p(ro, a0), p(ro, a1)
    outer = (f"M{f(p0[0])} {f(p0[1])}A{f(ro)} {f(ro)} 0 1 1 {f(p1[0])} {f(p1[1])}Z")
    return outer + circle(cx, cy, ri, ccw=True)

S["t04-ring-mit-kante"] = [clipped_ring(25.5, 25.5, 24, 17, 45, 17.5), circle(*diag(25.5, 25.5, -6.5), 6.5)]

# t05 Turm von oben: Quadrat (Turmschaft), Kreis (Haube), Punkt (Spitze), schräg gesehen.
S["t05-turm-von-oben-quadrat"] = [
    rect(1, 1, 46, 46) + rect(5.5, 5.5, 37, 37)[:-1][::1] and (rect(1, 1, 46, 46) + poly([(5.5, 5.5), (5.5, 42.5), (42.5, 42.5), (42.5, 5.5)])),
    ring(24, 24, 16, 11.5),
    circle(*diag(24, 24, -2.5), 5.5),
]

# t06 Runder Ring mit quadratischem Loch, Punkt im Loch (Turmschaft im Kreis).
S["t06-ring-quadratisches-loch"] = [
    circle(24, 24, 24) + poly([(12, 12), (12, 36), (36, 36), (36, 12)]),
    circle(20.5, 20.5, 5.5),
]

# t07 Steilhang reduziert: ein Ring, innen eine Höhenlinie, die links oben mit ihm verschmilzt.
C1 = diag(24, 24, 3)
S["t07-steilhang-zwei-linien"] = [
    circle(24, 24, 24) + circle(*C1, 19.5, ccw=True),
    circle(*diag(*C1, 4), 15.5) + circle(*diag(*C1, 5.5), 10.5, ccw=True),
    circle(*diag(*C1, 4.2), 5),
]

# t08 Punkt über Turmspitze (Seitenansicht), Turm eckig.
S["t08-punkt-ueber-turmspitze"] = [
    poly([(17, 47), (17, 30), (24, 17.5), (31, 30), (31, 47)]),
    circle(24, 8, 5.5),
]

# t09 Ring auf einer Grundlinie, die nach rechts weiterläuft (Anschluss an die Maßlinie).
S["t09-ring-auf-grundlinie"] = [
    ring(20, 21, 18, 12.5),
    circle(*diag(20, 21, -3.5), 5.5),
    rect(0, 42, 48, 4.5) + rect(43.5, 36, 4.5, 12),
]

# t10 Zwei Hälften versetzt (Rüttelflug: Körper pendelt, Kopf bleibt).
S["t10-versetzte-haelften"] = [
    sector_ring(24, 22, 23, 17, 180, 360),
    sector_ring(24, 26, 23, 17, 0, 180),
    circle(24, 24, 6.5),
]

# t11 Offener Ring, Lücke senkrecht nach unten, gerade Schnitte (Blick nach unten).
S["t11-offen-nach-unten"] = [open_ring(24, 24, 24, 18, 90, 8), circle(24, 20.5, 6.5)]

# t12 Ring aus zwei Bögen mit versetzter Mitte (Isothermen Sprung).
S["t12-bogen-versatz"] = [
    sector_ring(24, 24, 24, 18, 135, 315),
    sector_ring(27, 27, 21, 15, 315, 495),
    circle(*diag(24, 24, -5.5), 6.5),
]

for name, paths in S.items():
    with open(os.path.join(OUT, name + ".svg"), "w") as fh:
        fh.write(svg(paths))
print(len(S))
