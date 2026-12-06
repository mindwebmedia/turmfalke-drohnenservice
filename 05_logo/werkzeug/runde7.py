import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, ring, f
from stufenring import stepped_ring
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "r7")
UV = "#502FB0"
def svg(paths):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">' + "".join(f'<path fill="{UV}" d="{d}"/>' for d in paths) + "</svg>"
D = 1 / math.sqrt(2)
V = {}
for st in (2, 3, 4):
    V[f"r{st}-stufen-{st}"] = [stepped_ring(24, 24, 23.5, 6, 0, 90, st), circle(24 - 6*D, 24 - 6*D, 6.5)]
V["r3b-stufen-3-punkt-mitte"] = [stepped_ring(24, 24, 23.5, 6, 0, 90, 3), circle(22, 22, 6.5)]
V["r3c-stufen-3-duenn"] = [stepped_ring(24, 24, 23.5, 4.5, 0, 90, 3), circle(24 - 5*D, 24 - 5*D, 7)]
V["r2h-stufen-halb"] = [stepped_ring(24, 24, 23.5, 6, -45, 135, 4), circle(24 - 6*D, 24 - 6*D, 6.5)]
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write(svg(p))
print(len(V))
