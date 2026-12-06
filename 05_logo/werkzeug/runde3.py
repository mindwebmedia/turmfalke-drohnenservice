"""Runde 3: Höhenlinie mit Lücke. Varianten von Lage der Lücke, Punkt, Stärke."""
import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, ring, open_ring, f
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "r3")
UV = "#502FB0"
def svg(paths):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">' + "".join(f'<path fill="{UV}" d="{d}"/>' for d in paths) + "</svg>"
def pol(cx, cy, r, deg):
    t = math.radians(deg); return cx + r*math.cos(t), cy + r*math.sin(t)
V = {}
# Lage der Lücke (Grad, 0 = rechts, 90 = unten), Punkt gegenüber der Lücke verschoben
for i, gdir in enumerate([0, 45, 90, 135, 180, 225, 270, 315]):
    V[f"g{i}-luecke-{gdir}"] = [open_ring(24, 24, 24, 18, gdir, 7.5), circle(*pol(24, 24, 5.5, gdir + 180), 6.5)]
# Punkt quer zur Lücke
V["q1-luecke-45-punkt-quer"] = [open_ring(24, 24, 24, 18, 45, 7.5), circle(*pol(24, 24, 5.5, 135), 6.5)]
V["q2-luecke-315-punkt-quer"] = [open_ring(24, 24, 24, 18, 315, 7.5), circle(*pol(24, 24, 5.5, 225), 6.5)]
# dünner Ring, großer Punkt
V["d1-duenn-luecke-45"] = [open_ring(24, 24, 24, 19.5, 45, 7.5), circle(*pol(24, 24, 4, 225), 8)]
V["d2-duenn-luecke-315"] = [open_ring(24, 24, 24, 19.5, 315, 7.5), circle(*pol(24, 24, 4, 135), 8)]
# Ring mit exzentrischem Loch und Lücke an der dicken Stelle
V["e1-exz-luecke-dick-45"] = [open_ring(24, 24, 24, 17, 45, 7.5, icx=21.5, icy=21.5), circle(*pol(21.5, 21.5, 4.5, 225), 6.5)]
# zwei Ringe, äußerer offen, innerer geschlossen, Lücke klein, Punkt im inneren
V["z1-zwei-ringe-klein"] = [open_ring(24, 24, 24, 19.5, 45, 6), ring(22, 22, 15, 10.5), circle(20.5, 20.5, 5.5)]
V["z2-zwei-ringe-lucke-oben-rechts"] = [open_ring(24, 24, 24, 19.5, 315, 6), ring(22, 26, 15, 10.5), circle(20.5, 27.5, 5.5)]
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write(svg(p))
print(len(V))
