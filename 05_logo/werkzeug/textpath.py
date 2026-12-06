"""Text in SVG Pfade wandeln (Sofia Sans und Sofia Sans Condensed, variabel).

Formung mit HarfBuzz (Kerning aus GPOS), Umrisse mit fontTools an der gewünschten
Stelle der Gewichtsachse. Zusätzliche Abstände je Buchstabenpaar von Hand.

    from textpath import text_path
    d, info = text_path("Turmfalke", "cond", 760, size=100, x=0, y=0)

Rückgabe: Pfad (y nach unten, Grundlinie bei y) und Maße in Pixeln.
"""
from __future__ import annotations

import os
from functools import lru_cache

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = {
    "cond": os.path.join(HERE, "fonts", "sofia-sans-condensed-latin-wght-normal.ttf"),
    "sans": os.path.join(HERE, "fonts", "sofia-sans-latin-wght-normal.ttf"),
}


@lru_cache(maxsize=None)
def _tt(key: str) -> TTFont:
    return TTFont(FONTS[key])


@lru_cache(maxsize=None)
def _hb_face(key: str):
    with open(FONTS[key], "rb") as fh:
        return hb.Face(fh.read())


def _fmt(v: float) -> str:
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


class _RoundPen(SVGPathPen):
    """SVGPathPen mit gekürzten Zahlen."""

    def __init__(self, glyphSet):
        super().__init__(glyphSet, ntos=_fmt)


def shape(text: str, key: str, wght: float, features=None):
    face = _hb_face(key)
    font = hb.Font(face)
    font.set_variations({"wght": wght})
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, features or {"kern": True, "liga": False})
    tt = _tt(key)
    order = tt.getGlyphOrder()
    out = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        out.append((order[info.codepoint], pos.x_advance, pos.x_offset, pos.y_offset))
    return out


def text_path(text: str, key: str, wght: float, size: float, x: float = 0.0, y: float = 0.0,
              tracking: float = 0.0, pair_adjust: dict | None = None):
    """Pfad eines Textes.

    tracking: Laufweite in em (0.02 = +2 Prozent), gilt zwischen den Zeichen.
    pair_adjust: {Index des linken Zeichens: Einheiten in em/1000} zusätzlicher Abstand.
    """
    tt = _tt(key)
    upm = tt["head"].unitsPerEm
    gs = tt.getGlyphSet(location={"wght": wght})
    scale = size / upm
    glyphs = shape(text, key, wght)
    pen = _RoundPen(gs)
    bpen = BoundsPen(gs)
    cx = 0.0
    pair_adjust = pair_adjust or {}
    for i, (name, adv, xo, yo) in enumerate(glyphs):
        t = (scale, 0, 0, -scale, x + (cx + xo) * scale, y - yo * scale)
        gs[name].draw(TransformPen(pen, t))
        gs[name].draw(TransformPen(bpen, t))
        cx += adv
        if i < len(glyphs) - 1:
            cx += tracking * upm + pair_adjust.get(i, 0)
    xmin, ymin, xmax, ymax = bpen.bounds
    os2 = tt["OS/2"]
    info = {
        "advance": cx * scale,
        "ink_left": xmin, "ink_right": xmax, "ink_top": ymin, "ink_bottom": ymax,
        "cap": os2.sCapHeight * scale, "xheight": os2.sxHeight * scale,
        "size": size,
    }
    return pen.getCommands(), info


def glyph_metrics(key: str, wght: float, ch: str):
    tt = _tt(key)
    gs = tt.getGlyphSet(location={"wght": wght})
    name = tt.getBestCmap()[ord(ch)]
    b = BoundsPen(gs)
    gs[name].draw(b)
    return b.bounds, gs[name].width


if __name__ == "__main__":
    for w in (600, 700, 750, 800):
        for ch in "THxlkf":
            print(w, ch, glyph_metrics("cond", w, ch))
