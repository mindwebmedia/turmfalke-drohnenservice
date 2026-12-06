"""Schreibt site/src/components/brand/Logo.tsx aus den Pfaden der Fassung „quer kompakt“ (werkzeug/logo-tsx.json)."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HERE, "..", "..", "site"))
data = json.load(open(os.path.join(HERE, "logo-tsx.json")))
W = data["w"]

TSX = f"""import {{ siteConfig }} from '@config';
import {{ cn }} from '@/lib/cn';

/**
 * Logo Turmfalke Drohnenservice, Fassung „quer kompakt“ aus /home/claude/company/05_logo/final
 * (logo-horizontal-kompakt.svg). Bildmarke „Messring“ und Schriftzug als Pfade, ohne Abhängigkeit von Schriften.
 *
 * Farben aus den Tokens: Bildmarke in --ds-color-brand (Ultraviolett, in Blöcken mit tone contrast Flieder),
 * Schriftzug in currentColor (text-ink: Nachtviolett, auf dunklen Flächen Weiß).
 * Höhe 40 px am Handy, 44 px ab lg (05_logo/README.md). Die Breite folgt dem Seitenverhältnis: 136 x 40 px.
 *
 * Der Name kommt aus site.config.ts und ist der zugängliche Name des Bildes. Weicht er vom gezeichneten
 * Schriftzug ab (zum Beispiel neuer Name), zeigt die Komponente die Bildmarke mit dem Namen als Text.
 */
const DRAWN_NAME = 'Turmfalke Drohnenservice';
const VIEW_W = {W};
const VIEW_H = 48;

/** Bildmarke „Messring“ im Raster 48 x 48: Ring, drei Rasterstufen oben rechts, ruhiger Punkt. */
const MARK_PATH = '{data["mark"]}';

/** „Turmfalke“ (Sofia Sans Condensed 780) und „Drohnenservice“ (Sofia Sans 600, +2 %), in Pfade gewandelt. */
const TYPE_PATH =
  '{data["type"]}';

function Mark({{ className }}: {{ className?: string }}) {{
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false" className={{cn('shrink-0', className)}}>
      <path d={{MARK_PATH}} fill="var(--ds-color-brand)" />
    </svg>
  );
}}

export function Logo({{ className }}: {{ className?: string }}) {{
  // als string lesen: der Vergleich mit dem gezeichneten Namen bleibt so gültig, wenn sich der Name ändert
  const {{ name, shortName }}: {{ name: string; shortName: string }} = siteConfig.brand;

  if (name === DRAWN_NAME) {{
    return (
      <svg
        viewBox={{`0 0 ${{VIEW_W}} ${{VIEW_H}}`}}
        width="136"
        height="40"
        role="img"
        aria-label={{name}}
        focusable="false"
        className={{cn('block h-10 w-auto shrink-0 text-ink lg:h-11', className)}}
        style={{{{ aspectRatio: `${{VIEW_W}} / ${{VIEW_H}}` }}}}
      >
        <path d={{MARK_PATH}} fill="var(--ds-color-brand)" />
        <path d={{TYPE_PATH}} fill="currentColor" />
      </svg>
    );
  }}

  // Name weicht vom gezeichneten Schriftzug ab: Bildmarke und Name als Text, zweizeilig.
  const rest = name.startsWith(shortName) ? name.slice(shortName.length).trim() : '';
  return (
    <span className={{cn('inline-flex items-center gap-2.5 font-display text-lg font-heading tracking-tight text-ink', className)}}>
      <Mark className="h-10 w-10 lg:h-11 lg:w-11" />
      <span className="flex flex-col leading-none">
        <span>{{rest ? shortName : name}}</span>
        {{rest ? ' ' : null}}
        {{rest ? <span className="mt-1 font-sans text-xs font-semibold tracking-normal text-ink">{{rest}}</span> : null}}
      </span>
    </span>
  );
}}
"""

path = os.path.join(SITE, "src", "components", "brand", "Logo.tsx")
with open(path, "w", encoding="utf-8") as fh:
    fh.write(TSX)
print(path, len(TSX))
