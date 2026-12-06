"""Runde 4: Kartenausschnitt, Wert in der Lücke, Vogel sorgfältig."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, ring, open_ring, poly, rect, f
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "r4")
UV, W = "#502FB0", "#FFFFFF"
def svg(paths):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">' + "".join(f'<path fill="{c}" d="{d}"/>' for d, c in paths) + "</svg>"
def pol(cx, cy, r, deg):
    t = math.radians(deg); return cx + r*math.cos(t), cy + r*math.sin(t)
def rrect(cx, cy, w, h, deg):
    t = math.radians(deg); ux, uy = math.cos(t), math.sin(t); nx, ny = -uy, ux
    pts = [(cx + sx*ux*w/2 + sy*nx*h/2, cy + sx*uy*w/2 + sy*ny*h/2) for sx, sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
    return poly(pts)
V = {}
# u1 Feld mit Ring, den der Rand rechts unten beschneidet (Kartenausschnitt)
V["u1-feld-ring-beschnitten"] = [(rect(0,0,48,48), UV), (ring(27,27,26,20), W), (circle(19,19,6.5), W)]
# u2 Feld mit ganzem Ring (Vergleich)
V["u2-feld-ring-ganz"] = [(rect(0,0,48,48), UV), (ring(25,25,17,12.5), W), (circle(21.5,21.5,5), W)]
# u3 frei: Ring, rechts unten vom Quadrat beschnitten (rund wird eckig)
clip = "M0 0H44V44H0Z"
V["u3-ring-quadrat-ecke"] = [(f'M3 24A21 21 0 0 1 45 24V45H24A21 21 0 0 1 3 24Z' + circle(24,24,15,ccw=True), UV), (circle(20.5,20.5,6.5), UV)]
# u4 Ring mit gerader Unterkante (Fläche), Punkt oben
V["u4-ring-flache-unterkante"] = [(f'M2.5 34A22.5 22.5 0 1 1 45.5 34Z' + circle(24,24,16,ccw=True)[:0] + "M10 28A14.5 14.5 0 0 0 38 28L38 28Z", UV)]
V["u4-ring-flache-unterkante"] = [(open_ring(24, 22, 23, 16.5, 90, 0.01)[:0] + 'M4.6 34.5A22.5 22.5 0 1 1 43.4 34.5Z M11 28.5L37 28.5A16 16 0 1 0 11 28.5Z', UV), (circle(24,18.5,6.5), UV)]
# u5 Wert in der Lücke: Ring mit Lücke rechts unten, darin ein eckiger Wert
V["u5-wert-in-der-luecke-45"] = [(open_ring(24,24,23.5,18,45,15), UV), (rrect(*pol(24,24,20.75,45), 10, 6.5, 45+90), UV), (circle(*pol(24,24,6,225),6.5), UV)]
V["u5b-wert-in-der-luecke-0"] = [(open_ring(24,24,23.5,18,0,15), UV), (rrect(*pol(24,24,20.75,0), 9, 6.5, 90), UV), (circle(*pol(24,24,5.5,180),6.5), UV)]
V["u5c-wert-in-der-luecke-90"] = [(open_ring(24,24,23.5,18,90,15), UV), (rrect(*pol(24,24,20.75,90), 9, 6.5, 0), UV), (circle(*pol(24,24,5.5,270),6.5), UV)]
# u6 Punkt über dem Ring (getrennt)
V["u6-punkt-ueber-ring"] = [(ring(27,28,19.5,14), UV), (circle(9,9,7), UV)]
# u7 Vogel im Standflug, Seitenansicht, ruhig: Flügel als zwei Spitzen, Körper und Fächer, Kopf als Punkt
V["u7-standflug-ruhig"] = [
    (circle(31.5, 15.5, 5), UV),
    (poly([(27, 19), (31.5, 22.5), (22, 37), (17.5, 34)]), UV),
    (poly([(17.5, 34), (22, 37), (21, 47), (9.5, 42.5)]), UV),
    (poly([(26, 21.5), (6, 3), (21.5, 26)]), UV),
    (poly([(29, 22), (40, 1.5), (31.5, 25)]), UV),
]
# u8 Vogel von unten, schräg: lange spitze Schwingen, Fächer
V["u8-von-unten-faecher"] = [
    (circle(24.5, 13, 4.6), UV),
    (poly([(0.5, 24), (18, 17), (24.5, 19.5), (31, 17), (47.5, 18.5), (31.5, 25), (29, 30), (34, 45), (24.5, 47.5), (15, 45), (20, 30), (17.5, 25)]), UV),
]
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write(svg(p))
print(len(V))
