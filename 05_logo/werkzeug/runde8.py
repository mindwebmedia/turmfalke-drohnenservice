import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from geo import circle, f
from stufen2 import contour
OUT = os.path.join(os.path.dirname(__file__), "..", "runden", "r8")
UV = "#502FB0"
def svg(paths):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">' + "".join(f'<path fill="{UV}" d="{d}"/>' for d in paths) + "</svg>"
D = 1 / math.sqrt(2)
V = {}
dot = circle(24 - 6.5*D, 24 - 6.5*D, 6.5)
# a: beide Kanten treppen nach innen (konstante Stärke, Ecke weicht zurück)
for st in (3, 4):
    V[f"a{st}-beide-innen-{st}"] = [contour(24, 24, 23.5, 0, 90, st) + contour(24, 24, 17.5, 0, 90, st, ccw=True), dot]
# b: außen rund, innen Treppe (Ring wird rechts unten in Stufen dicker)
for st in (3, 4):
    V[f"b{st}-innen-treppe-{st}"] = [circle(24, 24, 23.5) + contour(24, 24, 17.5, 0, 90, st, inside=True, ccw=True), dot]
# b': innen Treppe nach außen (Loch wächst in Stufen, Ring dünner) -> Kontrolle
V["c3-aussen-treppe-innen-rund"] = [contour(24, 24, 23.5, 0, 90, 3) + circle(24, 24, 17.5, ccw=True), dot]
# d: Stufen über einen größeren Abschnitt (die halbe Fläche wird Messbild), innen Treppe
V["d5-innen-treppe-halb"] = [circle(24, 24, 23.5) + contour(24, 24, 17.5, -45, 135, 5, inside=True, ccw=True), circle(24 - 6.5*D, 24 - 6.5*D, 6.5)]
for k, p in V.items():
    open(os.path.join(OUT, k + ".svg"), "w").write(svg(p))
print(len(V))
