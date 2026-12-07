#!/usr/bin/env bash
# Prüft die Einstellungen für den Livegang, ohne site.config.ts zu ändern (npm run seo:launch).
#
# Baut eine Kopie der Website mit SITE_LAUNCH=1 (Schalter launch in site.config.ts) in einem eigenen Ordner und prüft dort:
# Index frei auf allen indexierbaren Seiten, robots.txt erlaubt alles und nennt die Sitemap, keine X-Robots-Tag Kopfzeile.
# Mit --lighthouse misst es danach fünf Seiten am Handy (Standard und streng) und am Desktop (scripts/lighthouse.mjs).
# Port des Servers: LIGHTHOUSE_PORT (Standard 9001), Modi: LIGHTHOUSE_MODES (Standard „mobil streng desktop“).
#
#   bash scripts/seo-launch.sh [--lighthouse] [--keep]
#
# Ordner der Kopie: ${SEO_LAUNCH_DIR:-/tmp/turmfalke-launch}. --keep lässt ihn stehen (für weitere Messungen).
set -euo pipefail
SITE="$(cd "$(dirname "$0")/.." && pwd)"
COPY="${SEO_LAUNCH_DIR:-/tmp/turmfalke-launch}"
LIGHTHOUSE=0
KEEP=0
for arg in "$@"; do
  case "$arg" in
    --lighthouse) LIGHTHOUSE=1 ;;
    --keep) KEEP=1 ;;
  esac
done

rm -rf "$COPY"
mkdir -p "$COPY"
# Quelltext kopieren, node_modules nur verknüpfen. Build, Vorschau und Prüfbilder bleiben draußen.
tar -C "$SITE" --exclude=./node_modules --exclude=./.next --exclude=./preview-dist --exclude=./.qa --exclude=./.cache -cf - . | tar -C "$COPY" -xf -
ln -s "$SITE/node_modules" "$COPY/node_modules"

echo "LAUNCH	Build mit SITE_LAUNCH=1 in $COPY"
(cd "$COPY" && SITE_LAUNCH=1 npm run --silent build > "$COPY/build.log" 2>&1) || { tail -40 "$COPY/build.log"; exit 1; }

# Kopfzeile X-Robots-Tag darf mit launch nicht mehr gesetzt werden (next.config.ts liest denselben Schalter).
if (cd "$COPY" && SITE_LAUNCH=1 npx --no-install tsx -e "import c from './next.config.ts'; (async () => { const h = await c.headers?.(); process.exit(h && h.length ? 1 : 0); })()"); then
  echo "LAUNCH	X-Robots-Tag	aus"
else
  echo "ERROR	next.config.ts	X-Robots-Tag ist trotz launch gesetzt"
  exit 1
fi

SITE_LAUNCH=1 python3 "$SITE/scripts/seo-audit.py" --app-dir "$COPY/.next/server/app" --launch --quiet

if [ "$LIGHTHOUSE" = "1" ]; then
  STATUS=0
  # Modi: mobil (Lighthouse Standard), streng (CPU Drosselung nach Rechenleistung dieses Rechners), desktop.
  for MODE in ${LIGHTHOUSE_MODES:-mobil streng desktop}; do
    node "$SITE/scripts/lighthouse.mjs" --dir "$COPY" --mode "$MODE" --out "$SITE/.qa/lighthouse/summary-$MODE.json" --runs "${LIGHTHOUSE_RUNS:-3}" --port "${LIGHTHOUSE_PORT:-9001}" || STATUS=1
  done
fi

if [ "$KEEP" = "0" ]; then
  rm -rf "$COPY"
fi
exit "${STATUS:-0}"
