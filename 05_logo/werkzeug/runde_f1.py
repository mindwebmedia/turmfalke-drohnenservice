import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from messring import messring
import lockup as L
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "f1")
V = {
 "v1-absatz-g45": messring(t=6, g=4.5, dot_r=6.5, dot_off=6.5),
 "v2-pixelkreis-g45": messring(t=6, g=4.5, dot_r=6.5, dot_off=6.5, limit=19.5),
 "v3-drei-stufen-g6": messring(t=6, g=6, dot_r=6.5, dot_off=6.5, limit=19.5),
 "v4-fein-g3": messring(t=6, g=3, dot_r=6.5, dot_off=6.5, limit=19.5),
 "v5-g45-punkt-klein": messring(t=6, g=4.5, dot_r=6, dot_off=5, limit=19.5),
 "v6-g45-ring-175": messring(t=5.25, g=4.5, dot_r=6.5, dot_off=6.5, limit=19.5),
 "v7-g6-punkt-klein": messring(t=6, g=6, dot_r=6, dot_off=5, limit=19.5),
 "v8-g45-punkt-gross-mitte": messring(t=6, g=4.5, dot_r=7.5, dot_off=4, limit=19.5),
}
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><g fill="#502FB0">' + "".join(f'<path d="{d}"/>' for d in p) + "</g></svg>")
print(len(V))
