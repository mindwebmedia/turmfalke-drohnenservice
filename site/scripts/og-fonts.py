#!/usr/bin/env python3
"""
Erzeugt die Schriften für die Vorschaubilder beim Teilen (scripts/gen-og.tsx) aus den Schriftpaketen der Website.

satori (next/og) liest nur TTF, OTF und WOFF, kein WOFF2 und keine variablen Achsen. Dieses Skript nimmt die latin
Dateien aus @fontsource-variable, setzt die Achse wght fest und schreibt statische TTF nach assets/og/fonts.
Die Dateien liegen im Repository, der Build braucht dafür kein Python.

  python3 scripts/og-fonts.py        (nur nach einem Wechsel der Schrift nötig, braucht fonttools und brotli)

Lizenz: Sofia Sans und Sofia Sans Condensed, SIL Open Font License 1.1 (siehe assets/og/fonts/OFL.txt).
"""
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og" / "fonts"
SOURCES = {
    "sofia-sans": ROOT / "node_modules/@fontsource-variable/sofia-sans/files/sofia-sans-latin-wght-normal.woff2",
    "sofia-sans-condensed": ROOT / "node_modules/@fontsource-variable/sofia-sans-condensed/files/sofia-sans-condensed-latin-wght-normal.woff2",
}
WEIGHTS = {"sofia-sans": [500, 700], "sofia-sans-condensed": [700]}

OUT.mkdir(parents=True, exist_ok=True)
for name, source in SOURCES.items():
    for weight in WEIGHTS[name]:
        font = TTFont(str(source))
        static = instantiateVariableFont(font, {"wght": weight}, updateFontNames=False)
        static.flavor = None
        target = OUT / f"{name}-{weight}.ttf"
        static.save(str(target))
        print(f"OGFONT\t{target.relative_to(ROOT)}\t{target.stat().st_size // 1024} KB")
license_file = ROOT / "node_modules/@fontsource-variable/sofia-sans/LICENSE"
if license_file.exists():
    (OUT / "OFL.txt").write_text(license_file.read_text(encoding="utf8"), encoding="utf8")
