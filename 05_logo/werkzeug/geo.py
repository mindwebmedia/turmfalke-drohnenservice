"""Geometrie für die Bildmarke: Punkt, Ring, offener Ring mit geraden Schnitten.

Alle Formen sind gefüllte Flächen (keine Linien mit Strichstärke), damit sie
schneidbar sind und in jeder Software gleich aussehen. Innere Konturen laufen
gegen den Uhrzeigersinn, so gilt die Füllregel nonzero und evenodd gleich.
"""
from __future__ import annotations

import math


def f(v: float) -> str:
    s = f"{v:.3f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def circle(cx, cy, r, ccw=False):
    """Kreis als Pfad aus zwei Bögen. ccw=True dreht die Richtung (für Löcher)."""
    sweep = 0 if ccw else 1
    return (f"M{f(cx - r)} {f(cy)}"
            f"A{f(r)} {f(r)} 0 1 {sweep} {f(cx + r)} {f(cy)}"
            f"A{f(r)} {f(r)} 0 1 {sweep} {f(cx - r)} {f(cy)}Z")


def ring(cx, cy, ro, ri, icx=None, icy=None):
    """Ring: äußerer Kreis um (cx, cy), innerer Kreis (Loch) optional mit eigener Mitte."""
    icx = cx if icx is None else icx
    icy = cy if icy is None else icy
    return circle(cx, cy, ro) + circle(icx, icy, ri, ccw=True)


def _line_circle(px, py, dx, dy, cx, cy, r):
    """Schnittpunkte der Geraden p + t*d mit dem Kreis. Rückgabe: Liste t (aufsteigend)."""
    fx, fy = px - cx, py - cy
    a = dx * dx + dy * dy
    b = 2 * (fx * dx + fy * dy)
    c = fx * fx + fy * fy - r * r
    disc = b * b - 4 * a * c
    if disc < 0:
        return []
    s = math.sqrt(disc)
    return sorted([(-b - s) / (2 * a), (-b + s) / (2 * a)])


def open_ring(cx, cy, ro, ri, gap_dir_deg, gap_w, icx=None, icy=None, mode="parallel", gap_center=None):
    """Ring mit einer Öffnung.

    gap_dir_deg: Richtung der Öffnung (0 = rechts, 90 = unten, SVG Koordinaten).
    gap_w: lichte Weite der Öffnung.
    mode "parallel": beide Schnittkanten parallel zur Richtung (gleich breite Lücke).
    mode "radial": Schnittkanten zeigen zur Mitte (Lücke als Winkel, gap_w in Grad).
    gap_center: Punkt, durch den die Mittellinie der Lücke läuft (Standard: Mitte des Rings).
    """
    icx = cx if icx is None else icx
    icy = cy if icy is None else icy
    th = math.radians(gap_dir_deg)
    ux, uy = math.cos(th), math.sin(th)          # Richtung der Lücke
    nx, ny = -uy, ux                              # quer dazu
    gx, gy = (cx, cy) if gap_center is None else gap_center

    if mode == "radial":
        half = math.radians(gap_w / 2)
        a1, a2 = th + half, th - half + 2 * math.pi
        po1 = (cx + ro * math.cos(a1), cy + ro * math.sin(a1))
        po2 = (cx + ro * math.cos(a2), cy + ro * math.sin(a2))
        # innere Punkte auf denselben Strahlen vom äußeren Mittelpunkt
        def inner_on_ray(a):
            ts = _line_circle(cx, cy, math.cos(a), math.sin(a), icx, icy, ri)
            t = max(ts)
            return (cx + t * math.cos(a), cy + t * math.sin(a))
        pi1, pi2 = inner_on_ray(a1), inner_on_ray(a2)
    else:
        def pts(sign):
            px, py = gx + sign * nx * gap_w / 2, gy + sign * ny * gap_w / 2
            to = max(_line_circle(px, py, ux, uy, cx, cy, ro))
            ti = max(_line_circle(px, py, ux, uy, icx, icy, ri))
            return (px + to * ux, py + to * uy), (px + ti * ux, py + ti * uy)
        po1, pi1 = pts(+1)
        po2, pi2 = pts(-1)

    # Bogen außen von po1 nach po2 im Uhrzeigersinn (weg von der Lücke), innen zurück.
    def large(p_from, p_to, ccx, ccy, cw=True):
        a_from = math.atan2(p_from[1] - ccy, p_from[0] - ccx)
        a_to = math.atan2(p_to[1] - ccy, p_to[0] - ccx)
        span = (a_to - a_from) % (2 * math.pi) if cw else (a_from - a_to) % (2 * math.pi)
        return 1 if span > math.pi else 0

    d = (f"M{f(po1[0])} {f(po1[1])}"
         f"A{f(ro)} {f(ro)} 0 {large(po1, po2, cx, cy)} 1 {f(po2[0])} {f(po2[1])}"
         f"L{f(pi2[0])} {f(pi2[1])}"
         f"A{f(ri)} {f(ri)} 0 {large(pi2, pi1, icx, icy, cw=False)} 0 {f(pi1[0])} {f(pi1[1])}Z")
    return d


def poly(points):
    return "M" + "L".join(f"{f(x)} {f(y)}" for x, y in points) + "Z"


def rect(x, y, w, h):
    return poly([(x, y), (x + w, y), (x + w, y + h), (x, y + h)])
