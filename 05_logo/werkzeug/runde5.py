import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, ring, open_ring, poly, rect, f
from kontur import radius_fn, contour_ring
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "r5")
UV = "#502FB0"
def svg(paths):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">' + "".join(f'<path fill="{UV}" d="{d}"/>' for d in paths) + "</svg>"
V = {}
r1 = radius_fn(21, [(2, 0.06, 0.6), (3, 0.035, 2.2)])
V["k1-kontur-eine"] = [contour_ring(24.5, 24.5, r1, 6), circle(20, 21, 6.5)]
r2 = radius_fn(21.5, [(1, 0.05, 3.9), (2, 0.08, 0.9), (3, 0.03, 0.2)])
V["k2-kontur-buckel"] = [contour_ring(24, 24.5, r2, 6), circle(19.5, 21.5, 6.5)]
ro = radius_fn(22, [(2, 0.05, 0.7), (3, 0.03, 2.0)])
ri = radius_fn(12.5, [(2, 0.07, 0.9), (3, 0.04, 2.6)])
V["k3-kontur-zwei"] = [contour_ring(24.5, 24.5, ro, 4.5), contour_ring(21.5, 21.5, ri, 4.5), circle(20.5, 20.5, 4.2)]
r4 = radius_fn(20, [(2, 0.11, 0.8)])
V["k4-kontur-oval-schraeg"] = [contour_ring(24, 24, r4, 6), circle(19.5, 19.5, 6.5)]
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write(svg(p))
print(len(V))
