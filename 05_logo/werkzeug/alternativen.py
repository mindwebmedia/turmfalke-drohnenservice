"""Zwei Alternativen in anderen Richtungen: B Standflug, C Bemaßte Wortmarke."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import circle, poly, rect, f
from svgmin import minify
import lockup as L
from testbogen import sheet
L.T_WGHT = 780; L.PAIR_T.update({2: 8, 4: -8})
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
UV, INK, WHITE, FLIEDER = "#502FB0", "#171234", "#FFFFFF", "#D4C9FB"
TITLE = "Turmfalke Drohnenservice"

def doc(w, h, body, title=TITLE):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(w)} {f(h)}" width="{f(w*10)}" height="{f(h*10)}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n'

def lay(paths, c):
    return f'<path fill="{c}" d="{minify("".join(paths), 2)}"/>'

# B: Turmfalke im Standflug, Seitenansicht, Körper steil, Stoß gefächert nach unten, Kopf vorn als ruhiger Punkt.
B = [
    poly([(23.0, 23.5), (3.0, 3.0), (29.5, 18.0)]),                  # Flügel nah, lang und spitz
    poly([(30.5, 20.5), (45.0, 1.5), (34.0, 24.0)]),                 # Flügel fern
    poly([(27.5, 19.0), (35.5, 25.5), (21.0, 38.0), (15.5, 33.0)]),  # Körper
    poly([(15.5, 33.0), (21.0, 38.0), (17.5, 47.5), (3.5, 41.0)]),   # Stoß gefächert
    circle(38.5, 29.0, 4.8),                                         # Kopf: ruhiger Punkt, vorn
]
# C: Punkt im Maß
C = [rect(0, 15, 4.5, 18) + rect(43.5, 15, 4.5, 18), rect(4.5, 21.75, 9, 4.5) + rect(34.5, 21.75, 9, 4.5), circle(24, 24, 7.5)]

def write(folder, name, text):
    p = os.path.join(ROOT, "alternativen", folder, name)
    open(p, "w").write(text)
    return p

for folder, paths in (("b-standflug", B), ("c-bemasste-wortmarke", C)):
    write(folder, "signet.svg", doc(48, 48, lay(paths, UV), "Bildmarke"))
    k = L.horizontal_kompakt(paths, gap=8.0, s1=29.9, ratio=0.48)
    write(folder, "logo-horizontal-kompakt.svg", doc(k["w"], 48, lay(paths, UV) + lay(k["type"], INK)))
    q = L.horizontal_bemasst(paths, gap=10.0, ratio=0.33)
    write(folder, "logo-horizontal.svg", doc(q["w"], 48, lay(paths, UV) + lay(q["type"] + [q["line"]], INK)))
    neg = doc(q["w"], 48, lay(paths, FLIEDER) + lay(q["type"] + [q["line"]], WHITE))
    st = L.stacked_bemasst(paths, mark_size=48, s1=40)
    sheet(f"Alternative {folder}", paths, open(os.path.join(ROOT, "alternativen", folder, "logo-horizontal-kompakt.svg")).read(),
          open(os.path.join(ROOT, "alternativen", folder, "logo-horizontal.svg")).read(),
          os.path.join(ROOT, "alternativen", folder, "pruefbogen.png"), header_svgs=[neg])

# C ohne Bildmarke: Wortmarke bemaßt allein (zweizeilig) und einzeilig
wm = L.wordmark_bemasst(100, 0.33)
shift = -wm["left"]
wm = L.wordmark_bemasst(100, 0.33, x=shift)
write("c-bemasste-wortmarke", "wortmarke.svg", doc(wm["right"], wm["bottom"], lay(wm["type"] + [wm["line"]], INK)))
dT, iT = L.place_left(L.word_T, 100, 0, 69.1)
cap = 0.655 * 100
s2 = cap / 0.655 * 0.62
gapx = 0.28 * 100
dD, iD = L.place_left(L.word_D, 62, iT["ink_right"] + gapx, 69.1)
write("c-bemasste-wortmarke", "wortmarke-einzeilig.svg", doc(iD["ink_right"], 69.1, lay([dT, dD], INK)))
print("ok")
