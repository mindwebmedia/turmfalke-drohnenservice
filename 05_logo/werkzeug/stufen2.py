"""Stufenring, Variante: Treppe liegt innerhalb des Kreises (keine Ausbuchtung)."""
import math
from geo import f, circle

def stairs_pts(cx, cy, r, a0, a1, steps, inside=True):
    """Treppe von Winkel a0 nach a1 (Uhrzeigersinn) auf Radius r. inside: Ecken nach innen."""
    def P(a):
        th = math.radians(a)
        return (cx + r * math.cos(th), cy + r * math.sin(th))
    ang = [a0 + (a1 - a0) * k / steps for k in range(steps + 1)]
    pts = [P(ang[0])]
    for k in range(steps):
        p, q = P(ang[k]), P(ang[k + 1])
        # Viertel rechts unten (0..90): innen = erst waagrecht (x von q), dann senkrecht
        corner = (q[0], p[1]) if inside else (p[0], q[1])
        pts += [corner, q]
    return pts

def contour(cx, cy, r, a0, a1, steps, inside=True, ccw=False):
    """Geschlossene Kontur: Treppe zwischen a0 und a1, sonst Kreisbogen."""
    st = stairs_pts(cx, cy, r, a0, a1, steps, inside)
    large = 1 if (360 - (a1 - a0)) > 180 else 0
    pts = st
    d = f"M{f(pts[0][0])} {f(pts[0][1])}" + "".join(f"L{f(x)} {f(y)}" for x, y in pts[1:])
    s = pts[0]
    d += f"A{f(r)} {f(r)} 0 {large} 1 {f(s[0])} {f(s[1])}Z"
    if ccw:
        # Richtung umkehren: Bogen zuerst rückwärts, dann Treppe rückwärts
        e = pts[-1]
        d = f"M{f(pts[0][0])} {f(pts[0][1])}A{f(r)} {f(r)} 0 {large} 0 {f(e[0])} {f(e[1])}"
        d += "".join(f"L{f(x)} {f(y)}" for x, y in reversed(pts[:-1])) + "Z"
    return d
