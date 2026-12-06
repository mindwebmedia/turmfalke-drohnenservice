import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from messring import messring, raster_hole_quadrant
from geo import circle
from pfad import rot90
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "f2")
def mk(t=6, g=6, dot=(21, 27), dot_r=6.5, limit=19.5):
    ring, _ = messring(t=t, g=g, dot_r=dot_r, dot_off=0, limit=limit)
    return [rot90(ring, 3), circle(dot[0], dot[1], dot_r)]
print(raster_hole_quadrant(18.75, 6, limit=19.5), raster_hole_quadrant(18, 6, limit=19.5))
V = {
 "w1-basis-punkt-5": [rot90(messring(t=6, g=6, dot_r=6.5, dot_off=0, limit=19.5)[0], 3), circle(24 - 5/math.sqrt(2), 24 + 5/math.sqrt(2), 6.5)],
 "w2-punkt-r6-raster": mk(dot_r=6),
 "w3-punkt-r65-raster": mk(dot_r=6.5),
 "w4-punkt-r7-raster": mk(dot_r=7),
 "w5-ring-525": mk(t=5.25, dot_r=6.5),
 "w6-punkt-r6-18-30": mk(dot_r=6, dot=(18, 30)),
}
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><g fill="#502FB0">' + "".join(f'<path d="{d}"/>' for d in p) + "</g></svg>")
