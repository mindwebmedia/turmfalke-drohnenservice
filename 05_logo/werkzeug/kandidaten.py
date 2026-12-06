"""Drei Kandidaten auf dem Raster ausgearbeitet: A Messring, B Standflug, C Bemaßte Wortmarke.
Ausgabe: 05_logo/runden/kandidaten/*.svg und je ein Prüfbogen."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import circle, poly, rect, f  # noqa: E402
from messring import messring  # noqa: E402
import lockup as L  # noqa: E402
from testbogen import sheet  # noqa: E402

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "runden", "kandidaten")
os.makedirs(OUT, exist_ok=True)
UV, INK = "#502FB0", "#171234"

# A: Messring
A = messring(R=24, t=6, g=4.5, dot_r=6.5, dot_off=6.5, dot_dir=225)

# B: Standflug, ruhig. Seitenansicht nach rechts, Kopf vorn unter den Flügeln, Stoß gefächert.
B = [
    poly([(23.0, 23.5), (3.0, 3.0), (29.5, 18.0)]),                 # Flügel nah, lang und spitz
    poly([(30.5, 20.5), (45.0, 1.5), (34.0, 24.0)]),                # Flügel fern
    poly([(27.5, 19.0), (35.5, 25.5), (21.0, 38.0), (15.5, 33.0)]),  # Körper
    poly([(15.5, 33.0), (21.0, 38.0), (17.5, 47.5), (3.5, 41.0)]),   # Stoß gefächert
    circle(38.5, 29.0, 4.8),                                        # Kopf: ruhiger Punkt, vorn
]

# C: Punkt im Maß (kleine Fassung der bemaßten Wortmarke)
C = [
    rect(0, 15, 4.5, 18) + rect(43.5, 15, 4.5, 18),     # Endstriche
    rect(4.5, 21.75, 9, 4.5) + rect(34.5, 21.75, 9, 4.5),  # Linie
    circle(24, 24, 7.5),
]

for key, paths, note in (("A-messring", A, "Richtung A"), ("B-standflug", B, "Richtung B"), ("C-punkt-im-mass", C, "Richtung C")):
    with open(os.path.join(OUT, key + ".svg"), "w") as fh:
        fh.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><g fill="#502FB0">'
                 + "".join(f'<path d="{d}"/>' for d in paths) + "</g></svg>")
    k = L.horizontal_kompakt(paths)
    g = L.horizontal_bemasst(paths)
    st = L.stacked_bemasst(paths, mark_size=48, s1=40)
    svg_k = L.to_svg(k)
    svg_g = L.to_svg(g)
    neg_g = L.to_svg(g, mark_color="#D4C9FB", type_color="#FFFFFF")
    neg_s = L.to_svg(st, mark_color="#FFFFFF", type_color="#FFFFFF")
    for nm, s in (("quer-kompakt", svg_k), ("quer-bemasst", svg_g)):
        with open(os.path.join(OUT, f"{key}-{nm}.svg"), "w") as fh:
            fh.write(s)
    sheet(f"Kandidat {key}", paths, svg_k, svg_g, os.path.join(OUT, f"pruefbogen-{key}.png"), header_svgs=[neg_g, neg_s], note=note)
    print(key, "kompakt w", round(k["w"], 1), "ratio", round(k["w"] / 48, 2), k["info"])
