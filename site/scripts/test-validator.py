#!/usr/bin/env python3
"""
Testet den Validator: Jede Mutation einer gültigen Seite muss genau den erwarteten Befund auslösen.

    npm run test:validator

Der Test arbeitet auf einem eigenen, festen Satz von Seiten in einem temporären Ordner (Umgebungsvariable
CONTENT_ROOT): die eingefrorenen Beispielseiten aus content/examples plus die kurzen Platzhalter aus
scripts/seed-placeholders.ts. Er hängt damit nicht an den echten Texten unter content/pages, die die Copy Agenten
laufend ändern, und er fasst diese Dateien nie an.
Ausgabe: eine Zeile je Fall (OK oder FAIL), am Ende eine Zeile MUTATION. Ende mit Code 1 bei Fehlern.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Callable

ROOT = Path(__file__).resolve().parent.parent
TMP = Path(tempfile.mkdtemp(prefix="validator-test-"))
CONTENT = TMP / "content"
PAGES = CONTENT / "pages"


def tsx(script: str) -> tuple[int, str]:
    env = {**os.environ, "CONTENT_ROOT": str(CONTENT)}
    result = subprocess.run(["node", "node_modules/tsx/dist/cli.mjs", script], cwd=ROOT, env=env, capture_output=True, text=True)
    out = result.stdout
    if result.returncode not in (0, 1):
        out += result.stderr  # Absturz des Skripts: Meldung mitgeben
    return result.returncode, out


def run() -> tuple[int, str]:
    return tsx("scripts/validate.ts")


def build_fixture() -> tuple[bool, str]:
    """Legt den festen Seitensatz an: Bildplätze kopieren, dann alle Seiten aus Beispielen und Platzhaltern erzeugen."""
    PAGES.mkdir(parents=True)
    shutil.copy(ROOT / "content" / "visuals.json", CONTENT / "visuals.json")
    code, out = tsx("scripts/seed-placeholders.ts")
    summary = out.strip().splitlines()[-1] if out.strip() else ""
    count = sum(1 for _ in PAGES.rglob("*.json"))
    return code == 0 and "ohne Vorlage=0" in summary and count > 0, f"{summary}\tdateien={count}"


def set_sub(text: str) -> Callable[[dict], None]:
    def mutate(data: dict) -> None:
        data["hero"]["sub"] = text

    return mutate


def set_path(path: list, value) -> Callable[[dict], None]:
    def mutate(data: dict) -> None:
        node = data
        for key in path[:-1]:
            node = node[key]
        node[path[-1]] = value

    return mutate


def drop_h1(data: dict) -> None:
    del data["hero"]["h1"]


def duplicate_id(data: dict) -> None:
    data["sections"][1]["id"] = "faq"
    data["sections"][2]["id"] = "faq"


# Name, Datei, Mutation, Stufe, Text, der in der Meldung stehen muss
CASES: list[tuple[str, str, Callable[[dict], None], str, str]] = [
    ("gedankenstrich", "index.json", set_sub("Ein Flug – ein Befund."), "ERROR", "Gedankenstrich"),
    ("geviertstrich", "index.json", set_path(["sections", 1, "items", 0, "text"], "Wärmebild — sofort sichtbar."), "ERROR", "Gedankenstrich"),
    ("bindestrich-als-satzzeichen", "index.json", set_sub("Ein Flug - ein Befund."), "ERROR", "„ - “"),
    ("title-zu-lang", "index.json", set_path(["seo", "title"], "Dieser Titel ist ganz sicher deutlich länger als sechzig Zeichen | {marke}"), "ERROR", "höchstens 60"),
    ("description-zu-kurz", "index.json", set_path(["seo", "description"], "Zu kurz."), "ERROR", "120 bis 155"),
    ("description-zu-lang", "index.json", set_path(["seo", "description"], "x" * 160), "ERROR", "120 bis 155"),
    ("linkziel-fehlt", "index.json", set_path(["hero", "primaryCta", "href"], "/gibt-es-nicht"), "ERROR", "existiert nicht"),
    ("link-im-text-fehlt", "index.json", set_sub("Mehr auf [dieser Seite](/nirgendwo)."), "ERROR", "existiert nicht"),
    ("anker-fehlt", "index.json", set_path(["hero", "secondaryCta", "href"], "/projekte#gibt-es-nicht"), "ERROR", "Anker #gibt-es-nicht"),
    ("leistung-unbekannt", "index.json", set_path(["hero", "primaryCta", "href"], "/anfrage?leistung=unbekannt"), "ERROR", "Unbekannte Leistung"),
    ("parameter-unbekannt", "index.json", set_path(["hero", "primaryCta", "href"], "/anfrage?foo=bar"), "ERROR", "Unbekannter Parameter"),
    ("platzhalter-unbekannt", "index.json", set_sub("Rufen Sie {telefonnummer} an."), "ERROR", "Unbekannter Platzhalter"),
    ("preis-platzhalter-unbekannt", "index.json", set_sub("Ab {preis:gibt-es-nicht}."), "ERROR", "Unbekannter Platzhalter"),
    ("html", "index.json", set_sub("Ein <b>Flug</b>."), "ERROR", "HTML"),
    ("leeres-feld", "index.json", set_sub("   "), "ERROR", "leer"),
    ("h1-fehlt", "index.json", drop_h1, "ERROR", "Pflichtfeld fehlt"),
    ("zweite-h1", "index.json", set_path(["sections", 1, "h1"], "Zweite H1"), "ERROR", "Unbekannter Schlüssel"),
    ("unbekanntes-feld", "index.json", set_path(["hero", "headline"], "x"), "ERROR", "Unbekannter Schlüssel"),
    ("falscher-seitentyp", "index.json", set_path(["type"], "service"), "ERROR", "erwartet wird home"),
    ("hauptaktion-anders-benannt", "index.json", set_path(["hero", "primaryCta", "label"], "Jetzt Preis berechnen"), "ERROR", "Hauptaktion heißt"),
    ("kitzrettung-darf-eigenen-wortlaut", "index.json", set_path(["hero", "primaryCta"], {"label": "Kitzrettung anfragen", "href": "/anfrage?leistung=wild-und-landwirtschaft&variante=kitzrettung", "intent": "calculator"}), "NONE", "Hauptaktion heißt"),
    ("kitzrettung-wortlaut-nur-mit-kitz-link", "index.json", set_path(["hero", "primaryCta"], {"label": "Kitzrettung anfragen", "href": "/anfrage?leistung=wild-und-landwirtschaft", "intent": "calculator"}), "ERROR", "Hauptaktion heißt"),
    ("phone-ohne-tel", "index.json", set_path(["hero", "secondaryCta"], {"label": "Anrufen", "href": "/kontakt", "intent": "phone"}), "ERROR", "tel:"),
    ("icon-unbekannt", "index.json", set_path(["sections", 0, "items", 0, "icon"], "rocket"), "ERROR", "Abschnitt 7"),
    ("preis-id-unbekannt", "leistungen/pv-thermografie.json", set_path(["hero", "priceFrom"], "gibt-es-nicht"), "ERROR", "Abschnitt 6.1"),
    ("markdown-ueberschrift", "index.json", set_sub("# Überschrift"), "ERROR", "Markdown"),
    ("fett-nicht-geschlossen", "index.json", set_sub("Ein **Flug ohne Ende."), "ERROR", "nicht geschlossen"),
    ("anker-doppelt", "index.json", duplicate_id, "ERROR", "mehrfach"),
    ("pflichtblock-fehlt", "kontakt.json", set_path(["sections"], []), "ERROR", "braucht genau einen Block contact"),
    ("ratgeber-ohne-datum", "ratgeber/pv-thermografie-kosten.json", set_path(["meta"], {}), "ERROR", "Datum der Veröffentlichung"),
    ("gerade-anfuehrungszeichen", "index.json", set_sub('Wir sagen "Hallo" zu Ihnen und Ihrem Dach.'), "WARN", "Anführungszeichen"),
    ("ergaenzungsstrich", "index.json", set_sub("Dach- und Fassadenprüfung für Ihr Gebäude ohne Gerüst."), "WARN", "Ergänzungsstrich"),
    ("heikle-woerter", "index.json", set_sub("Wir sind zertifiziert und liefern jedes Gutachten."), "WARN", "zertifiziert"),
    ("verneinung-ist-erlaubt", "index.json", set_sub("Der Bericht ist kein Gutachten und wir sind nicht zertifiziert."), "NONE", "Bitte prüfen"),
    ("bildplatz-unbekannt", "index.json", set_path(["hero", "visual"], "hero-gibt-es-nicht"), "WARN", "Bildplatz"),
    # Kein dauerhaft sichtbarer CTA (Regel von Joel, 04.12.2026): die feste Leiste lässt sich nicht mehr einschalten.
    ("feste-leiste-gibt-es-nicht", "index.json", set_path(["options"], {"stickyBar": True}), "ERROR", "dauerhaft sichtbaren Button"),
    ("feste-leiste-auch-nicht-abschalten", "leistungen/pv-thermografie.json", set_path(["options"], {"stickyBar": False}), "ERROR", "dauerhaft sichtbaren Button"),
]


def main() -> int:
    failures = 0
    try:
        fixture_ok, detail = build_fixture()
        print("\t".join(["OK" if fixture_ok else "FAIL", "fester-seitensatz", detail]))
        if not fixture_ok:
            print("\t".join(["MUTATION", f"faelle={len(CASES) + 5}", "fehler=1"]))
            return 1

        code, out = run()
        baseline_ok = code == 0
        print("\t".join(["OK" if baseline_ok else "FAIL", "ausgangslage-ohne-fehler", out.splitlines()[-1] if out else ""]))
        failures += 0 if baseline_ok else 1

        for name, rel, mutate, level, text in CASES:
            file = PAGES / rel
            original = file.read_text(encoding="utf8")
            try:
                data = json.loads(original)
                mutate(data)
                file.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8")
                code, out = run()
                lines = [line for line in out.splitlines() if rel in line and text in line]
                if level == "NONE":
                    ok = not lines
                else:
                    lines = [line for line in lines if line.startswith(level)]
                    ok = bool(lines) and (code == 1 if level == "ERROR" else True)
                failures += 0 if ok else 1
                detail = lines[0].split("\t", 2)[2][:120] if lines else ""
                print("\t".join(["OK" if ok else "FAIL", name, detail]))
            finally:
                file.write_text(original, encoding="utf8")

        target = PAGES / "technik.json"
        original = target.read_text(encoding="utf8")
        target.unlink()
        code, out = run()
        ok = code == 1 and "Inhaltsdatei fehlt" in out and "Linkziel /technik existiert nicht" in out
        print("\t".join(["OK" if ok else "FAIL", "datei-fehlt", ""]))
        failures += 0 if ok else 1
        target.write_text("{ kaputt", encoding="utf8")
        code, out = run()
        ok = code == 1 and "Kein gültiges JSON" in out
        print("\t".join(["OK" if ok else "FAIL", "json-kaputt", ""]))
        failures += 0 if ok else 1
        target.write_text(original, encoding="utf8")

        reserved = PAGES / "settings.json"
        shutil.copy(PAGES / "kontakt.json", reserved)
        code, out = run()
        ok = code == 1 and "reserviert" in out
        print("\t".join(["OK" if ok else "FAIL", "reservierter-name", ""]))
        failures += 0 if ok else 1
        reserved.unlink()
    finally:
        shutil.rmtree(TMP, ignore_errors=True)

    print("\t".join(["MUTATION", f"faelle={len(CASES) + 5}", f"fehler={failures}"]))
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
