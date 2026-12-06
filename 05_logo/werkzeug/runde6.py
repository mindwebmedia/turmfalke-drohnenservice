import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, ring, poly, rect, f
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "r6")
UV = "#502FB0"
def svg(paths, vb="0 0 48 48"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="48" height="48">' + "".join(f'<path fill="{UV}" d="{d}"/>' for d in paths) + "</svg>"

def ring_piece(cx, cy, ro, ri, n_deg, c_lo, c_hi):
    """Teil des Rings zwischen zwei parallelen Geraden. Normale n_deg, Abstand von der Mitte c_lo..c_hi.
    Als Polygon mit vielen Punkten auf den Bögen (für Skizzen genügt das)."""
    nx, ny = math.cos(math.radians(n_deg)), math.sin(math.radians(n_deg))
    def inside(x, y):
        s = (x - cx) * nx + (y - cy) * ny
        return c_lo <= s <= c_hi
    # Rasterfreie Konstruktion: Bogen abtasten, an Geraden schneiden
    def arc(r):
        pts = []
        N = 720
        for i in range(N + 1):
            t = 2 * math.pi * i / N
            x, y = cx + r * math.cos(t), cy + r * math.sin(t)
            pts.append((x, y, inside(x, y)))
        return pts
    return arc

def clip_poly(poly_pts, nx, ny, c, keep_greater):
    out = []
    n = len(poly_pts)
    for i in range(n):
        p, q = poly_pts[i], poly_pts[(i + 1) % n]
        sp = p[0] * nx + p[1] * ny - c
        sq = q[0] * nx + q[1] * ny - c
        pin = sp >= 0 if keep_greater else sp <= 0
        qin = sq >= 0 if keep_greater else sq <= 0
        if pin:
            out.append(p)
        if pin != qin:
            t = sp / (sp - sq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out

def disc_pts(cx, cy, r, N=360):
    return [(cx + r * math.cos(2 * math.pi * i / N), cy + r * math.sin(2 * math.pi * i / N)) for i in range(N)]

def cut_ring(cx, cy, ro, ri, n_deg, c, keep_greater=False, shift=0.0):
    """Ring geschnitten an der Geraden n·(p - m) = c. Rückgabe Pfad (außen minus innen), optional verschoben."""
    nx, ny = math.cos(math.radians(n_deg)), math.sin(math.radians(n_deg))
    C = cx * nx + cy * ny + c
    o = clip_poly(disc_pts(cx, cy, ro), nx, ny, C, keep_greater)
    i = clip_poly(disc_pts(cx, cy, ri), nx, ny, C, keep_greater)
    sx, sy = nx * shift, ny * shift
    o = [(x + sx, y + sy) for x, y in o]
    i = [(x + sx, y + sy) for x, y in i][::-1]
    d = poly(o)
    if len(i) > 2:
        d += poly(i)
    return d

V = {}
dp = (24 - 5.5 / math.sqrt(2) * 1.4, 24 - 5.5 / math.sqrt(2) * 1.4)
V["c1-ring-schnitt-45-klein"] = [cut_ring(24, 24, 24, 18, 45, 15), circle(*dp, 6.5)]
V["c2-ring-schnitt-45-gross"] = [cut_ring(24, 24, 24, 18, 45, 10), circle(*dp, 6.5)]
# c3: Schnitt, Abschnitt nach außen versetzt (Ausschnitt, Zoom)
V["c3-abschnitt-versetzt"] = [cut_ring(22, 22, 22, 16.5, 45, 10.5), cut_ring(22, 22, 22, 16.5, 45, 14.5, keep_greater=True, shift=3), circle(17, 17, 6)]
# c4: Ring durch Lücke an einer Sehne geteilt, nicht versetzt
V["c4-sehne-luecke"] = [cut_ring(24, 24, 24, 18, 45, 9), cut_ring(24, 24, 24, 18, 45, 13.5, keep_greater=True), circle(*dp, 6.5)]
# c5: durch die Mitte geteilt, Hälften entlang der Schnittlinie versetzt
def half(shift_along, keep):
    d = cut_ring(24, 24, 22, 16.5, 135, 1.6 if keep else -1.6, keep_greater=keep)
    return d
nx, ny = math.cos(math.radians(45)), math.sin(math.radians(45))
V["c5-versatz-mitte"] = [cut_ring(22.5, 25.5, 22, 16.5, 135, 1.8, keep_greater=True), cut_ring(25.5, 22.5, 22, 16.5, 135, -1.8), circle(24, 24, 6)]
# c6: Schnitt waagrecht, Abschnitt unten versetzt nach unten (Fläche unter der Sicht)
V["c6-abschnitt-unten"] = [cut_ring(24, 21, 21, 15.5, 90, 9), cut_ring(24, 21, 21, 15.5, 90, 13, keep_greater=True, shift=4), circle(24, 17.5, 6)]
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write(svg(p))
print(len(V))
