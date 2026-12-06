"""Bildmarke „Messring“ (Richtung A): Ring, ruhiger Punkt, ein Viertel der Innenkante als Raster.

Raster 48 x 48 Einheiten, Mitte (24, 24). Bei 16 px sind 3 Einheiten ein Pixel.
Rasterzellen liegen auf einem Gitter, das an der Ringmitte ausgerichtet ist. Eine Zelle gehört
zum Loch, wenn sie ganz im Innenkreis liegt. So bleibt der Ring überall mindestens t stark.
"""
from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import circle, f  # noqa: E402

D = 1 / math.sqrt(2)


def raster_hole_quadrant(r: float, g: float, n_cells: int | None = None, limit: float | None = None):
    """Höhe jeder Spalte (in Zellen) im Viertel rechts unten.
    Eine Zelle gehört zum Loch, wenn ihre äußere Ecke höchstens `limit` von der Mitte entfernt ist
    (Standard: r, also ganz im Innenkreis)."""
    limit = r if limit is None else limit
    n = n_cells or int(math.ceil(limit / g)) + 1
    heights = []
    for i in range(n):
        xf = (i + 1) * g
        h = 0
        for j in range(n):
            yf = (j + 1) * g
            if math.hypot(xf, yf) <= limit + 1e-9:
                h = j + 1
        heights.append(h)
    return heights


def hole_path(cx, cy, r, g, quad_start=0, limit=None):
    """Loch: Kreis r, im Viertel 0..90 Grad (rechts unten) als Treppe aus Zellen. Gegen den Uhrzeigersinn."""
    hs = raster_hole_quadrant(r, g, limit=limit)
    # Treppe im lokalen System (x nach rechts, y nach unten), von der rechten Achse zur unteren Achse.
    # Spalte i reicht von x = i*g bis (i+1)*g, Höhe hs[i]*g.
    pts = []
    # Startpunkt: rechte Achse. Breite des Lochs auf der Achse (y = 0+): letzte Spalte mit Höhe > 0
    ncol = max([i + 1 for i, h in enumerate(hs) if h > 0] or [0])
    pts.append((ncol * g, 0.0))
    for i in range(ncol - 1, -1, -1):
        x1 = (i + 1) * g
        x0 = i * g
        y = hs[i] * g
        pts.append((x1, y))
        pts.append((x0, y))
    # pts endet bei (0, hs[0]*g); dann zur unteren Achse auf dem Kreis (0, r)
    # Treppenzug bereinigen (doppelte, kollineare Punkte)
    clean = []
    for p in pts:
        if not clean or (abs(clean[-1][0] - p[0]) > 1e-9 or abs(clean[-1][1] - p[1]) > 1e-9):
            clean.append(p)
    pts = clean
    # Kontur im Uhrzeigersinn des Bildschirms wäre: rechte Achse -> Treppe -> untere Achse -> Bogen über links/oben zurück.
    # Für ein Loch brauchen wir die Gegenrichtung: von der rechten Achse über oben/links zur unteren Achse (Bogen gegen den Uhrzeigersinn),
    # dann die Treppe von unten nach oben zurück.
    sx, sy = cx + r, cy          # Kreis auf der rechten Achse
    ex, ey = cx, cy + r          # Kreis auf der unteren Achse
    d = f"M{f(sx)} {f(sy)}"
    d += f"A{f(r)} {f(r)} 0 1 0 {f(ex)} {f(ey)}"  # 270 Grad gegen den Uhrzeigersinn: oben, links, unten
    # von (0, r) hoch zum Treppenende (0, hs0*g)
    for x, y in reversed(pts):
        d += f"L{f(cx + x)} {f(cy + y)}"
    d += "Z"
    return d


def messring(R=24.0, t=6.0, g=4.5, dot_r=6.5, dot_off=6.5, dot_dir=225.0, cx=24.0, cy=24.0, r_hole=None, limit=None):
    """Pfade der Bildmarke. Rückgabe: Liste von Pfad Strings (Ring, Punkt)."""
    r = R - t if r_hole is None else r_hole
    ring_d = circle(cx, cy, R) + hole_path(cx, cy, r, g, limit=limit)
    th = math.radians(dot_dir)
    dot_d = circle(cx + dot_off * math.cos(th), cy + dot_off * math.sin(th), dot_r)
    return [ring_d, dot_d]


def svg_mark(paths, color="#502FB0", size=48):
    body = "".join(f'<path d="{d}"/>' for d in paths)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="{size}" height="{size}">'
            f'<g fill="{color}">{body}</g></svg>')


if __name__ == "__main__":
    print(raster_hole_quadrant(18, 4.5))
    print(raster_hole_quadrant(18, 6))
    print(raster_hole_quadrant(19.5, 4.5))
