import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from messring import messring
from geo import circle
from pfad import rot90
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "f1b")
def mk(k_rot, dot_dir, off, g=4.5, dot_r=6.5):
    ring, _ = messring(t=6, g=g, dot_r=dot_r, dot_off=0, limit=19.5)
    ring = rot90(ring, k_rot)
    th = math.radians(dot_dir)
    return [ring, circle(24 + off*math.cos(th), 24 + off*math.sin(th), dot_r)]
V = {
 "q1-raster-ru-punkt-mitte": mk(0, 0, 0),
 "q2-raster-ro-punkt-lu": mk(3, 135, 5),
 "q3-raster-lo-punkt-ru": mk(2, 45, 5),
 "q4-raster-lu-punkt-ro": mk(1, 315, 5),
 "q5-raster-ru-punkt-lo-leicht": mk(0, 225, 3),
 "q6-raster-ro-punkt-mitte": mk(3, 0, 0),
 "q7-raster-ru-punkt-oben": mk(0, 270, 5),
 "q8-raster-ro-g6-punkt-lu": mk(3, 135, 5, g=6),
}
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><g fill="#502FB0">' + "".join(f'<path d="{d}"/>' for d in p) + "</g></svg>")
