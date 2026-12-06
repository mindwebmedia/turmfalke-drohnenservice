"""Unregelmäßige, geschlossene Höhenlinie als gefüllter Ring (abgetastet, dann als glatte Bezier Kurven)."""
import math
from geo import f

def radius_fn(R, harmonics):
    def r(th):
        return R * (1 + sum(a * math.cos(k * th - ph) for k, a, ph in harmonics))
    return r

def curve_points(cx, cy, rfn, n=96, offset=0.0):
    """Punkte der Kurve, optional nach innen versetzt (Normale numerisch)."""
    pts = []
    for i in range(n):
        th = 2 * math.pi * i / n
        r = rfn(th)
        pts.append((cx + r * math.cos(th), cy + r * math.sin(th)))
    if offset:
        out = []
        for i in range(n):
            p0, p1, p2 = pts[i - 1], pts[i], pts[(i + 1) % n]
            tx, ty = p2[0] - p0[0], p2[1] - p0[1]
            l = math.hypot(tx, ty)
            nx, ny = ty / l, -tx / l  # bei Uhrzeigersinn (SVG) zeigt das nach innen
            out.append((p1[0] + nx * offset, p1[1] + ny * offset))
        pts = out
    return pts

def smooth_path(pts, reverse=False):
    """Geschlossene Catmull Rom Kurve als kubische Bezier Kurven."""
    if reverse:
        pts = pts[::-1]
    n = len(pts)
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d + "Z"

def contour_ring(cx, cy, rfn, t, n=48):
    outer = curve_points(cx, cy, rfn, n)
    inner = curve_points(cx, cy, rfn, n, offset=t)
    return smooth_path(outer) + smooth_path(inner, reverse=True)
