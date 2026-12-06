"""Fassungen mit Schriftzug: quer kompakt, quer bemaßt, gestapelt bemaßt, Wortmarke.

Alle Maße in Einheiten des Bildmarkenrasters: die Bildmarke ist 48 hoch.
Schrift: „Turmfalke“ Sofia Sans Condensed (wght T_WGHT), „Drohnenservice“ Sofia Sans 600, Laufweite +2 %.
Kerning aus der Schrift (HarfBuzz), Paare von Hand über PAIR_T.
"""
from __future__ import annotations

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import f, rect  # noqa: E402
from textpath import text_path  # noqa: E402

T_WGHT = 760
D_WGHT = 600
D_TRACK = 0.02
# Zusätzlicher Abstand je Paar in Turmfalke (Index des linken Buchstabens, Einheiten pro 1000 em)
# T u r m f a l k e  -> 0 T|u, 1 u|r, 2 r|m, 3 m|f, 4 f|a, 5 a|l, 6 l|k, 7 k|e
PAIR_T: dict[int, float] = {}
PAIR_D: dict[int, float] = {}


def word_T(size, x, y):
    return text_path("Turmfalke", "cond", T_WGHT, size, x, y, 0.0, PAIR_T)


def word_D(size, x, y):
    return text_path("Drohnenservice", "sans", D_WGHT, size, x, y, D_TRACK, PAIR_D)


def place_left(fn, size, left, baseline):
    """Text so setzen, dass die Tinte links genau bei `left` beginnt."""
    _, info = fn(size, 0, baseline)
    return fn(size, left - info["ink_left"], baseline)


def place_center(fn, size, center, baseline):
    _, info = fn(size, 0, baseline)
    w = info["ink_right"] - info["ink_left"]
    return fn(size, center - w / 2 - info["ink_left"], baseline)


def measure_line(left, right, y_mid, thick, tick_h, gap_l, gap_r):
    """Maßlinie von left bis right mit Endstrichen, Lücke von gap_l bis gap_r."""
    half = thick / 2
    d = rect(left, y_mid - tick_h / 2, thick, tick_h)                       # Endstrich links
    d += rect(right - thick, y_mid - tick_h / 2, thick, tick_h)             # Endstrich rechts
    d += rect(left + thick, y_mid - half, gap_l - left - thick, thick)      # Linie links
    d += rect(gap_r, y_mid - half, right - thick - gap_r, thick)            # Linie rechts
    return d


def horizontal_kompakt(mark_paths, gap=8.0, s1=30.0, ratio=0.48, lead_k=0.70):
    """Bildmarke links (48 hoch), rechts zwei Zeilen ohne Maßlinie. Für Kopfzeilen."""
    s2 = s1 * ratio
    asc1 = 0.691 * s1
    asc2 = 0.697 * s2
    lead = lead_k * 0.655 * s2
    block = asc1 + lead + asc2
    top = (48 - block) / 2
    b1 = top + asc1
    b2 = b1 + lead + asc2
    x0 = 48 + gap
    dT, iT = place_left(word_T, s1, x0, b1)
    dD, iD = place_left(word_D, s2, x0 + 0.04 * s2, b2)   # optisch: D hat mehr Vorbreite
    w = max(iT["ink_right"], iD["ink_right"])
    return {"mark": mark_paths, "type": [dT, dD], "line": "", "w": w, "h": 48.0,
            "info": {"s1": s1, "s2": s2, "b1": b1, "b2": b2, "x0": x0, "top": top, "block": block,
                     "T_right": iT["ink_right"], "D_right": iD["ink_right"]}}


def wordmark_bemasst(s1=100.0, ratio=0.33, x=0.0, y_top=0.0, line_k=0.035, lead_k=0.62):
    """„Turmfalke“, darunter Maßlinie über die Breite des Wortes, „Drohnenservice“ in der Lücke.
    Rückgabe: Pfade (Schrift, Linie) und Maße. y_top ist die Oberkante der Oberlängen."""
    s2 = s1 * ratio
    asc1 = 0.691 * s1
    b1 = y_top + asc1
    dT, iT = place_left(word_T, s1, x, b1)
    left, right = iT["ink_left"], iT["ink_right"]
    cap2 = 0.655 * s2
    lead = lead_k * cap2 + 0.18 * s1 * 0.655 * 0.5
    b2 = b1 + lead + cap2
    dD, iD = place_center(word_D, s2, (left + right) / 2, b2)
    thick = max(line_k * s1 * 0.12 / 0.12, 0.0)
    thick = line_k * s1
    y_mid = b2 - cap2 / 2
    gap = 0.5 * cap2
    tick_h = 0.488 * s2 * 1.0 + thick   # x Höhe des Zusatzes
    line = measure_line(left, right, y_mid, thick, tick_h, iD["ink_left"] - gap, iD["ink_right"] + gap)
    bottom = max(b2, y_mid + tick_h / 2)
    return {"type": [dT, dD], "line": line, "left": left, "right": right, "top": y_top, "bottom": bottom,
            "b1": b1, "b2": b2, "s2": s2, "thick": thick}


def horizontal_bemasst(mark_paths, gap=10.0, s1=None, ratio=0.33):
    """Bildmarke links (48 hoch), rechts die bemaßte Wortmarke, Block mittig zur Bildmarke."""
    # Blockhöhe bei s1=100 bestimmen, dann so skalieren, dass Block = 0.80 * 48
    probe = wordmark_bemasst(100, ratio)
    bh = probe["bottom"] - probe["top"]
    s1 = s1 or 100 * (0.80 * 48) / bh
    wm = wordmark_bemasst(s1, ratio)
    bh = wm["bottom"] - wm["top"]
    dy = (48 - bh) / 2 - wm["top"]
    x0 = 48 + gap
    wm = wordmark_bemasst(s1, ratio, x=x0, y_top=dy)
    return {"mark": mark_paths, "type": wm["type"], "line": wm["line"], "w": wm["right"], "h": 48.0,
            "info": {"s1": s1, "s2": wm["s2"], "thick": wm["thick"]}}


def stacked_bemasst(mark_paths, mark_size=48.0, s1=48.0, ratio=0.33, gap_k=0.32):
    """Bildmarke oben mittig, darunter die bemaßte Wortmarke."""
    wm = wordmark_bemasst(s1, ratio)
    w = wm["right"] - wm["left"]
    cx = w / 2
    gap = gap_k * mark_size
    wm = wordmark_bemasst(s1, ratio, x=0 - 0, y_top=mark_size + gap)
    # Wortmarke so verschieben, dass ihre Tinte bei 0 beginnt
    shift = -wm["left"]
    wm = wordmark_bemasst(s1, ratio, x=shift, y_top=mark_size + gap)
    w = wm["right"]
    mx = (w - mark_size) / 2
    sc = mark_size / 48
    tr = f'translate({f(mx)} 0) scale({f(sc)})'
    return {"mark": mark_paths, "mark_transform": tr, "type": wm["type"], "line": wm["line"],
            "w": w, "h": wm["bottom"], "info": {"s1": s1, "s2": wm["s2"], "thick": wm["thick"], "mark_x": mx}}


def to_svg(L, mark_color="#502FB0", type_color="#171234", pad=0.0, bg=None, title=None):
    w, h = L["w"] + 2 * pad, L["h"] + 2 * pad
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{f(-pad)} {f(-pad)} {f(w)} {f(h)}" '
           f'width="{f(w)}" height="{f(h)}">']
    if title:
        out.append(f"<title>{title}</title>")
    if bg:
        out.append(f'<rect x="{f(-pad)}" y="{f(-pad)}" width="{f(w)}" height="{f(h)}" fill="{bg}"/>')
    tr = L.get("mark_transform")
    g_attr = f' transform="{tr}"' if tr else ""
    out.append(f'<g fill="{mark_color}"{g_attr}>' + "".join(f'<path d="{d}"/>' for d in L["mark"]) + "</g>")
    type_d = "".join(L["type"]) + L.get("line", "")
    out.append(f'<path fill="{type_color}" d="{type_d}"/>')
    out.append("</svg>")
    return "".join(out)
