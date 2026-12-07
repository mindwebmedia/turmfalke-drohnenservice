#!/usr/bin/env python3
"""
SEO Prüfung des ERZEUGTEN HTML der Next Hülle (npm run seo, Abnahme).

Liest .next/server/app/**/*.html nach `npm run build` und prüft jede Seite so, wie Google und Antwortsysteme sie
im ersten HTML sehen (ohne JavaScript). Regeln und Quellen: 03_content/research-seo-2026.md, Abschnitt Validator.

  Kopf        lang="de", viewport, genau ein Title (30 bis 60 Zeichen, eindeutig), genau eine Description
              (120 bis 155, eindeutig), canonical absolut und gleich og:url, Open Graph und Twitter vollständig,
              robots passend zum Schalter launch (vorher noindex, danach index)
  Gliederung  genau eine H1 im main mit allen Wörtern des Hauptkeywords, keine Sprünge (H2 zu H4), keine Überschrift
              außerhalb der Bereiche, keine leeren oder allgemeinen H2 („Fragen“, „Ablauf“, „Passend dazu“),
              Kartentitel (H3) nur unter einer H2 im selben Abschnitt, keine Zusätze wie „PDF“ in der Überschrift
  Bereiche    ein header, ein main, ein footer, nav mit Namen, Sprunglink zum Inhalt, jede section im main mit
              aria-labelledby auf ihre Überschrift
  Bilder      alt an jedem img (dekorativ: alt=""), ohne Kennzeichnung wie „Symbolbild“ oder „Rendering“, nicht der
              Dateiname, höchstens 180 Zeichen, width und height, srcset und sizes bei Rasterbildern, höchstens ein
              Bild mit Vorrang (fetchpriority high, im ersten Bildschirm), alle anderen lazy, Bildunterschriften als
              figure mit figcaption, SVG mit Namen oder aria-hidden, Bilddatei vorhanden
  Links       sprechender Ankertext (kein „hier“, „mehr“, „weiter“), keine kaputten internen Links und Anker,
              jede indexierbare Seite hat mindestens 3 eingehende Links aus dem Inhalt anderer Seiten
  Daten       JSON-LD parst, alle Typen und Eigenschaften gibt es bei schema.org (Version in scripts/data),
              Eigenschaft passt zum Typ, Pflichtangaben je Typ, keine Bewertungen, FAQ und Brotkrumen gleich dem
              sichtbaren Text, Preise im Angebot stehen sichtbar auf der Seite
  Inhalt      Text im ersten HTML, FAQ als details und summary mit Antworttext, Tabellen mit caption und th,
              Leistungsseiten nennen den Preis im ersten Bildschirm und fragen „Was kostet“ in der ersten Hälfte,
              Ratgeber und Leistungsseiten tragen Stand (time datetime) und Autor, keine Gedankenstriche,
              höchstens drei gelbe Buttons, kein Button in der Kopfzeile
  Dateien     sitemap.xml mit allen indexierbaren Seiten, lastmod und ihren Bildern (image:image), robots.txt passend zu
              launch, manifest.webmanifest mit Icons
  Livegang    (ergänzt 07.12.2026) Title mit Marke und Hauptkeyword vorn, Vorschaubild 1200 × 630 als PNG oder JPEG mit
              passenden Maßen, Twitter Karte groß, Favicons und Manifest im Kopf, Schrift und Bild mit Vorrang vorgeladen,
              Zoom nicht gesperrt, interne Links ohne Schrägstrich am Ende, keine erfundene Anschrift und keine fremden
              Adressen in den Daten, vercel.json mit Sicherheits Kopfzeilen und Weiterleitung auf www, next.config ohne
              statischen Export (sonst fehlt /api/anfrage), Node Version als Hauptversion für Vercel

Aufruf:  python3 scripts/seo-audit.py [--app-dir .next/server/app] [--launch] [--json] [--quiet]
Ausgabe: eine Zeile je Befund (ERROR oder WARN, Seite, Regel, Text), am Ende eine Zeile SEO mit Zahlen.
Exit 1 bei mindestens einem ERROR.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from collections import defaultdict
from datetime import date
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

try:
    from bs4 import BeautifulSoup, Tag
except ImportError:  # pragma: no cover
    print("ERROR\tsetup\tbs4\tPython Paket beautifulsoup4 fehlt: pip install beautifulsoup4")
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
PAGES_DIR = ROOT / "content" / "pages"
PUBLIC = ROOT / "public"
CONFIG = ROOT / "site.config.ts"
VOCAB_FILE = ROOT / "scripts" / "data" / "schemaorg-vocab.json"

PARSER = "lxml"
try:
    import lxml  # noqa: F401
except ImportError:  # pragma: no cover
    PARSER = "html.parser"

# --------------------------------------------------------------------------------------------- Regeln (Zahlen)

TITLE_MIN, TITLE_MAX = 30, 60
DESC_MIN, DESC_MAX = 120, 155
ALT_MAX = 180
MIN_INBOUND = 3
MIN_MAIN_WORDS = 120
MAX_ACTION_BUTTONS = 3

GENERIC_ANCHORS = {
    "hier", "hier klicken", "klicken", "klick", "mehr", "mehr erfahren", "mehr lesen", "weiter", "weiterlesen", "link",
    "details", "lesen", "jetzt", "zum artikel", "zur seite", "read more", "click here", "learn more", "more",
}
# „Leistungen“ steht bewusst nicht in der Liste: Joel will über der Leistungsübersicht den direkten Begriff (07.12.2026).
GENERIC_HEADINGS = {
    "fragen", "häufige fragen", "faq", "ablauf", "passend dazu", "kontakt", "preise", "vorteile", "mehr",
    "übersicht", "weitere leistungen", "details", "informationen", "info", "einleitung", "fazit", "unser angebot",
    "warum wir", "über uns", "so geht's", "so gehts", "service", "angebot", "galerie", "bilder",
}
LABEL_WORDS_IN_ALT = re.compile(r"symbolbild|rendering|mit ki erzeugt|ki bild|ki-bild|beispielbild|platzhalter", re.I)
DASHES = re.compile(r"[–—]| - ")
SOFT = "­"

# ---------------------------------------------------------------------------------------------- Hilfen

findings: list[tuple[str, str, str, str]] = []


def report(level: str, page: str, rule: str, text: str) -> None:
    findings.append((level, page, rule, text))


def norm(text: str | None) -> str:
    """Text ohne weiche Trennstellen, mit einfachen Leerzeichen."""
    if not text:
        return ""
    text = text.replace(SOFT, "").replace("​", "").replace("\xa0", " ").replace(" ", " ")
    return re.sub(r"\s+", " ", text).strip()


def text_of(node: Tag | None) -> str:
    if node is None:
        return ""
    return norm(node.get_text("", strip=False))


def fold(text: str) -> str:
    """Für Vergleiche: klein, Umlaute als Grundbuchstaben."""
    text = norm(text).casefold()
    text = text.replace("ß", "ss")
    return "".join(c for c in unicodedata.normalize("NFKD", text) if not unicodedata.combining(c))


def read_launch() -> bool:
    env = os.environ.get("SITE_LAUNCH")
    if env in ("1", "true"):
        return True
    match = re.search(r"const LAUNCH_DEFAULT\s*=\s*(true|false)", CONFIG.read_text(encoding="utf8"))
    if not match:
        match = re.search(r"const LAUNCH\s*=\s*(true|false)", CONFIG.read_text(encoding="utf8"))
    return bool(match and match.group(1) == "true")


def read_brand() -> str:
    match = re.search(r"const BRAND_NAME\s*=\s*'([^']+)'", CONFIG.read_text(encoding="utf8"))
    return match.group(1) if match else ""


def read_address_confirmed() -> dict[str, bool]:
    """Welche Teile der Anschrift site.config.ts bestätigt (nicht null)."""
    config = CONFIG.read_text(encoding="utf8")
    out = {}
    for key in ("street", "postalCode"):
        match = re.search(rf"\b{key}:\s*(null|'[^']*')", config)
        out[key] = bool(match and match.group(1) != "null")
    return out


def image_size(file: Path) -> tuple[int, int] | None:
    """Breite und Höhe aus dem Kopf einer PNG oder JPEG Datei, ohne Zusatzpakete."""
    data = file.read_bytes()
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")
    if data[:2] == b"\xff\xd8":
        index = 2
        while index < len(data) - 9:
            if data[index] != 0xFF:
                index += 1
                continue
            marker = data[index + 1]
            if marker in (0xC0, 0xC1, 0xC2):
                return int.from_bytes(data[index + 7:index + 9], "big"), int.from_bytes(data[index + 5:index + 7], "big")
            index += 2 + int.from_bytes(data[index + 2:index + 4], "big")
    return None


def read_site_url() -> str:
    config = CONFIG.read_text(encoding="utf8")
    domain = re.search(r"const DOMAIN\s*=\s*'([^']+)'", config)
    if not domain:
        raise SystemExit("ERROR\tsite.config.ts\tDOMAIN\tnicht gefunden")
    return f"https://www.{domain.group(1)}"


def load_pages() -> dict[str, dict]:
    pages: dict[str, dict] = {}
    for file in sorted(PAGES_DIR.rglob("*.json")):
        rel = file.relative_to(PAGES_DIR).with_suffix("").as_posix()
        slug = "" if rel == "index" else rel
        data = json.loads(file.read_text(encoding="utf8"))
        pages[slug] = data
    return pages


def page_path(slug: str) -> str:
    return "/" if slug == "" else f"/{slug}"


def html_file(app_dir: Path, slug: str, data: dict) -> Path:
    if data.get("type") == "notFound":
        return app_dir / "_not-found.html"
    return app_dir / ("index.html" if slug == "" else f"{slug}.html")


def is_noindex(data: dict) -> bool:
    return data.get("type") in ("thanks", "notFound") or bool(data.get("seo", {}).get("noindex"))


def resolve_streaming(soup: BeautifulSoup) -> int:
    """
    React streamt nachgeladene Teile (React.lazy in Suspense) beim statischen Erzeugen ans Ende von body:
    <template id="B:0"></template>Platzhalter<!--/$--> im Inhalt und <div hidden id="S:0">Inhalt</div> am Ende.
    Ein Inline Skript tauscht beides beim Laden. Der Inhalt steht also im ersten HTML. Für die Prüfung wird der Tausch
    hier nachgestellt, damit Gliederung und Bereiche so geprüft werden, wie Browser und Google die Seite sehen.
    """
    from bs4 import Comment
    moved = 0
    for hidden in soup.select('div[hidden][id^="S:"]'):
        number = hidden["id"][2:]
        template = soup.find("template", id=f"B:{number}")
        if template is None:
            continue
        node = template.next_sibling
        while node is not None and not (isinstance(node, Comment) and str(node).strip() == "/$"):
            following = node.next_sibling
            node.extract()
            node = following
        for child in list(hidden.children):
            template.insert_before(child.extract())
        template.decompose()
        hidden.decompose()
        moved += 1
    return moved


# -------------------------------------------------------------------------------------------- schema.org

class Vocab:
    def __init__(self, path: Path) -> None:
        data = json.loads(path.read_text(encoding="utf8"))
        self.version = data.get("version", "?")
        self.types: dict[str, list[str]] = data["types"]
        self.props: dict[str, dict[str, list[str]]] = data["properties"]
        self._anc: dict[str, set[str]] = {}

    def ancestors(self, name: str) -> set[str]:
        if name in self._anc:
            return self._anc[name]
        seen: set[str] = {name}
        stack = [name]
        while stack:
            for parent in self.types.get(stack.pop(), []):
                if parent not in seen:
                    seen.add(parent)
                    stack.append(parent)
        self._anc[name] = seen
        return seen

    def is_type(self, name: str) -> bool:
        return name in self.types

    def prop_fits(self, prop: str, types: list[str]) -> bool:
        domains = set(self.props.get(prop, {}).get("d", []))
        return any(domains & self.ancestors(t) for t in types)

    def range_fits(self, prop: str, value_types: list[str]) -> bool:
        ranges = set(self.props.get(prop, {}).get("r", []))
        if not ranges:
            return True
        return any(ranges & self.ancestors(t) for t in value_types)


def as_list(value) -> list:
    if value is None:
        return []
    return value if isinstance(value, list) else [value]


def walk_schema(node, vocab: Vocab, where: str, page: str, ids: set[str], refs: list[str]) -> None:
    """Prüft Typen und Eigenschaften rekursiv gegen das Vokabular von schema.org."""
    if isinstance(node, list):
        for item in node:
            walk_schema(item, vocab, where, page, ids, refs)
        return
    if not isinstance(node, dict):
        return
    if "@id" in node and len(node) == 1:
        refs.append(node["@id"])
        return
    if "@id" in node:
        ids.add(node["@id"])
    types = [t for t in as_list(node.get("@type")) if isinstance(t, str)]
    for t in types:
        if not vocab.is_type(t):
            report("ERROR", page, "jsonld-typ", f"{where}: Typ „{t}“ gibt es bei schema.org nicht")
    for key, value in node.items():
        if key.startswith("@"):
            continue
        if key not in vocab.props:
            report("ERROR", page, "jsonld-eigenschaft", f"{where}: Eigenschaft „{key}“ gibt es bei schema.org nicht")
            continue
        if types and not vocab.prop_fits(key, types):
            report("ERROR", page, "jsonld-eigenschaft", f"{where}: „{key}“ passt nicht zu {'/'.join(types)}")
        for item in as_list(value):
            if isinstance(item, dict) and item.get("@type"):
                value_types = [t for t in as_list(item.get("@type")) if isinstance(t, str)]
                if not vocab.range_fits(key, value_types):
                    report("ERROR", page, "jsonld-wertetyp", f"{where}: „{key}“ erwartet {vocab.props[key]['r']}, steht {value_types}")
        walk_schema(value, vocab, f"{where}.{key}", page, ids, refs)


def find_nodes(graph: list[dict], type_name: str, vocab: Vocab) -> list[dict]:
    return [n for n in graph if any(type_name in vocab.ancestors(t) for t in as_list(n.get("@type")) if isinstance(t, str))]


def contains_key(node, keys: set[str]) -> bool:
    if isinstance(node, dict):
        return any(k in keys for k in node) or any(contains_key(v, keys) for v in node.values())
    if isinstance(node, list):
        return any(contains_key(v, keys) for v in node)
    return False


# ------------------------------------------------------------------------------------------------- Prüfung


class Audit:
    def __init__(self, app_dir: Path, launch: bool) -> None:
        self.app_dir = app_dir
        self.launch = launch
        self.site_url = read_site_url()
        self.brand = read_brand()
        self.address = read_address_confirmed()
        self.pages = load_pages()
        self.vocab = Vocab(VOCAB_FILE)
        self.soups: dict[str, BeautifulSoup] = {}
        self.ids_by_path: dict[str, set[str]] = {}
        self.titles: dict[str, list[str]] = defaultdict(list)
        self.descriptions: dict[str, list[str]] = defaultdict(list)
        self.h1s: dict[str, list[str]] = defaultdict(list)
        self.inbound_main: dict[str, set[str]] = defaultdict(set)
        self.inbound_all: dict[str, set[str]] = defaultdict(set)
        self.page_images: dict[str, list[str]] = defaultdict(list)
        self.checked = 0
        self.paths = {page_path(slug): slug for slug, data in self.pages.items() if data.get("type") != "notFound"}

    # ---------------------------------------------------------------- Laden
    def load(self) -> None:
        for slug, data in self.pages.items():
            file = html_file(self.app_dir, slug, data)
            if not file.exists():
                report("ERROR", page_path(slug), "statisch", f"keine HTML Datei {file.relative_to(ROOT)}")
                continue
            soup = BeautifulSoup(file.read_text(encoding="utf8"), PARSER)
            resolve_streaming(soup)
            self.soups[slug] = soup
            self.ids_by_path[page_path(slug)] = {el["id"] for el in soup.find_all(id=True)}

    # ---------------------------------------------------------------- je Seite
    def check_page(self, slug: str, data: dict, soup: BeautifulSoup) -> None:
        p = page_path(slug)
        ptype = data.get("type", "")
        noindex = is_noindex(data)
        self.checked += 1
        html = soup.find("html")
        head = soup.head
        body = soup.body
        if html is None or head is None or body is None:
            report("ERROR", p, "html", "html, head oder body fehlt")
            return
        main = body.find("main")

        # Kopf
        if html.get("lang") != "de":
            report("ERROR", p, "lang", f"html lang ist „{html.get('lang')}“, erwartet de")
        if not head.find("meta", attrs={"name": "viewport"}):
            report("ERROR", p, "viewport", "meta viewport fehlt")
        titles = head.find_all("title")
        title = norm(titles[0].get_text()) if titles else ""
        if len(titles) != 1:
            report("ERROR", p, "title", f"{len(titles)} title Elemente")
        if not (TITLE_MIN <= len(title) <= TITLE_MAX):
            report("ERROR", p, "title-laenge", f"{len(title)} Zeichen (erlaubt {TITLE_MIN} bis {TITLE_MAX}): „{title}“")
        self.titles[title].append(p)
        descs = head.find_all("meta", attrs={"name": "description"})
        desc = norm(descs[0].get("content", "")) if descs else ""
        if ptype != "notFound":
            if len(descs) != 1:
                report("ERROR", p, "description", f"{len(descs)} meta description")
            if not (DESC_MIN <= len(desc) <= DESC_MAX):
                report("ERROR", p, "description-laenge", f"{len(desc)} Zeichen (erlaubt {DESC_MIN} bis {DESC_MAX})")
            self.descriptions[desc].append(p)
        for label, value in (("title", title), ("description", desc)):
            if DASHES.search(value):
                report("ERROR", p, "gedankenstrich", f"{label} enthält einen Gedankenstrich")

        viewport = (head.find("meta", attrs={"name": "viewport"}) or {}).get("content", "") if head.find("meta", attrs={"name": "viewport"}) else ""
        if re.search(r"user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b", viewport):
            report("ERROR", p, "viewport", f"Zoom gesperrt: „{viewport}“")
        if not head.find("meta", attrs={"name": "theme-color"}):
            report("ERROR", p, "theme-color", "meta theme-color fehlt")
        if self.brand and self.brand not in title:
            report("ERROR", p, "title-marke", f"Marke „{self.brand}“ fehlt im Title")
        keyword = data.get("seo", {}).get("primaryKeyword", "")
        if keyword and not noindex and ptype not in ("legal", "notFound", "thanks", "home"):
            front = fold(title.split(" | ")[0])
            if not any(word in front for word in fold(keyword).split()):
                report("ERROR", p, "title-keyword-vorn", f"kein Wort aus dem Hauptkeyword „{keyword}“ vor der Marke: „{title}“")
        icons = [link for link in head.find_all("link") if "icon" in (link.get("rel") or [])]
        if not any((link.get("href") or "").endswith(".svg") for link in icons) or not any((link.get("href") or "").endswith(".ico") for link in icons):
            report("ERROR", p, "favicon", "Favicon als SVG und ICO fehlt im Kopf")
        if not head.find("link", rel="apple-touch-icon"):
            report("ERROR", p, "favicon", "apple-touch-icon fehlt")
        if not head.find("link", rel="manifest"):
            report("ERROR", p, "manifest", "Verweis auf das Web App Manifest fehlt")
        for link in icons + head.find_all("link", rel="apple-touch-icon"):
            href = link.get("href", "")
            if href.startswith("/") and not (PUBLIC / href.lstrip("/").split("?")[0]).exists():
                report("ERROR", p, "favicon", f"Datei fehlt: {href}")
        if not any("font" == (link.get("as") or "") for link in head.find_all("link", rel="preload")):
            report("ERROR", p, "schrift-vorladen", "keine Schrift mit rel=preload")
        hero_img = body.select_one("[data-hero] img[fetchpriority='high']")
        if hero_img is not None and not any((link.get("as") == "image") and (link.get("fetchpriority") or link.get("fetchPriority") or "").lower() == "high" for link in head.find_all("link", rel="preload")):
            report("ERROR", p, "bild-vorladen", "Bild mit Vorrang ohne preload im Kopf")

        robots = [m.get("content", "") for m in head.find_all("meta", attrs={"name": "robots"})]
        has_noindex = any("noindex" in r for r in robots)
        if len(robots) > 1 and not (ptype == "notFound" and all("noindex" in r for r in robots)):
            report("ERROR", p, "robots", f"{len(robots)} meta robots")
        if (not self.launch or noindex) and not has_noindex:
            report("ERROR", p, "robots", "noindex fehlt (launch ist false oder Seite ist nicht für den Index)")
        if self.launch and not noindex and (has_noindex or not any("index" in r for r in robots)):
            report("ERROR", p, "robots", f"launch ist true, robots ist „{', '.join(robots)}“")

        if ptype == "notFound":
            self.check_headings(p, data, soup, main)
            return

        canonicals = head.find_all("link", rel="canonical")
        expected = self.site_url + ("/" if p == "/" else p)
        canonical = canonicals[0].get("href") if canonicals else None
        if len(canonicals) != 1:
            report("ERROR", p, "canonical", f"{len(canonicals)} canonical Links")
        elif canonical.rstrip("/") != expected.rstrip("/") or not canonical.startswith("https://"):
            report("ERROR", p, "canonical", f"„{canonical}“, erwartet {expected}")
        meta = {m.get("property") or m.get("name"): m.get("content", "") for m in head.find_all("meta") if m.get("property") or m.get("name")}
        for key in ("og:title", "og:description", "og:url", "og:type", "og:site_name", "og:locale", "og:image", "og:image:alt",
                    "og:image:width", "og:image:height", "twitter:card", "twitter:title", "twitter:description", "twitter:image"):
            if not meta.get(key):
                report("ERROR", p, "social", f"{key} fehlt")
        if meta.get("og:url") and canonical and meta["og:url"].rstrip("/") != canonical.rstrip("/"):
            report("ERROR", p, "social", "og:url weicht vom canonical ab")
        if meta.get("og:locale") and meta["og:locale"] != "de_DE":
            report("ERROR", p, "social", f"og:locale ist {meta['og:locale']}")
        if meta.get("og:title") and norm(meta["og:title"]) != title:
            report("WARN", p, "social", "og:title weicht vom Title ab")
        og_image = meta.get("og:image", "")
        if og_image:
            local = urlsplit(og_image).path
            if not og_image.startswith(self.site_url + "/"):
                report("ERROR", p, "social", f"og:image ist keine absolute Adresse der Website: {og_image}")
            if not (PUBLIC / local.lstrip("/")).exists():
                report("ERROR", p, "social", f"og:image Datei fehlt: {local}")
            elif not noindex:
                if not re.search(r"\.(png|jpe?g)$", local, re.I):
                    report("ERROR", p, "social-bild", f"og:image als {Path(local).suffix}, Netzwerke lesen sicher nur PNG und JPEG")
                size = image_size(PUBLIC / local.lstrip("/"))
                if (meta.get("og:image:width"), meta.get("og:image:height")) != ("1200", "630"):
                    report("ERROR", p, "social-bild", f"og:image {meta.get('og:image:width')} × {meta.get('og:image:height')}, erwartet 1200 × 630")
                elif size and size != (1200, 630):
                    report("ERROR", p, "social-bild", f"Datei {local} hat {size[0]} × {size[1]} px, Kopf sagt 1200 × 630")
            if not noindex and meta.get("twitter:card") != "summary_large_image":
                report("ERROR", p, "social", f"twitter:card ist „{meta.get('twitter:card')}“, erwartet summary_large_image")
            if meta.get("twitter:image") and meta["twitter:image"] != og_image:
                report("ERROR", p, "social", "twitter:image weicht von og:image ab")
        if ptype == "article" and meta.get("og:type") != "article":
            report("ERROR", p, "social", "Ratgeber ohne og:type article")

        self.check_headings(p, data, soup, main)
        self.check_landmarks(p, soup, body, main)
        self.check_images(p, soup, body, main)
        self.check_links(p, soup, body, main)
        self.check_content(p, data, soup, body, main)
        self.check_jsonld(p, slug, data, soup, main, noindex)

    # ---------------------------------------------------------------- Überschriften
    def check_headings(self, p: str, data: dict, soup: BeautifulSoup, main: Tag | None) -> None:
        body = soup.body
        heads = body.find_all(re.compile(r"^h[1-6]$"))
        h1 = [h for h in heads if h.name == "h1"]
        if len(h1) != 1:
            report("ERROR", p, "h1", f"{len(h1)} H1 statt genau einer")
        elif main is None or h1[0].find_parent("main") is None:
            report("ERROR", p, "h1", "H1 steht nicht im main")
        if h1:
            h1_text = text_of(h1[0])
            self.h1s[h1_text].append(p)
            keyword = data.get("seo", {}).get("primaryKeyword")
            if keyword and data.get("type") not in ("notFound", "thanks", "legal"):
                folded = fold(h1_text)
                missing = [w for w in fold(keyword).split() if w not in folded]
                if missing:
                    report("ERROR", p, "h1-keyword", f"H1 „{h1_text}“ ohne {', '.join(missing)} aus Hauptkeyword „{keyword}“")
        previous = 0
        for h in heads:
            level = int(h.name[1])
            text = text_of(h)
            if not text:
                report("ERROR", p, "ueberschrift-leer", f"leere {h.name.upper()}")
            if previous and level > previous + 1:
                report("ERROR", p, "ueberschrift-sprung", f"{h.name.upper()} „{text[:60]}“ folgt auf H{previous}")
            previous = level
            if not h.find_parent(["main", "header", "footer", "nav", "aside"]):
                report("ERROR", p, "ueberschrift-bereich", f"{h.name.upper()} „{text[:60]}“ steht außerhalb von header, main, footer, nav, aside")
            words = norm(h.get_text(" ")).split()
            if len(words) >= 2 and words[-1].casefold() == words[-2].casefold():
                report("ERROR", p, "ueberschrift-zusatz", f"{h.name.upper()} „{text[:60]}“ wiederholt ein Wort (Zusatz in der Überschrift)")
            if text and not re.search(r"[A-Za-zÄÖÜäöüß]{2}", text):
                report("ERROR", p, "ueberschrift-optik", f"{h.name.upper()} „{text}“ hat keinen Text, nur Zeichen oder Zahlen")
            if h.find_parent("a") or h.find_parent("button"):
                report("ERROR", p, "ueberschrift-optik", f"{h.name.upper()} „{text[:60]}“ steht in einem Link oder Button")
            if level == 2 and h.find_parent("main") and data.get("type") != "legal" and fold(text) in {fold(g) for g in GENERIC_HEADINGS}:
                report("ERROR", p, "ueberschrift-allgemein", f"H2 „{text}“ ist zu allgemein, bitte Thema oder Keyword nennen")
            if DASHES.search(text):
                report("ERROR", p, "gedankenstrich", f"Überschrift „{text[:60]}“")
        # Kartentitel: H3 im Abschnitt nur nach einer H2 desselben Abschnitts. Ein Abschnitt im Abschnitt (zum Beispiel das
        # Ergebnis im Rechner) beginnt eine Stufe tiefer als die Überschrift des umgebenden Abschnitts.
        if main is not None:
            def own_heads(section: Tag) -> list[Tag]:
                return [h for h in section.find_all(re.compile(r"^h[1-6]$")) if h.find_parent("section") is section]

            for section in main.find_all("section"):
                own = own_heads(section)
                if not own:
                    continue
                first = int(own[0].name[1])
                parent = section.find_parent("section")
                parent_heads = own_heads(parent) if parent is not None else []
                limit = int(parent_heads[0].name[1]) + 1 if parent_heads else 2
                if first > limit:
                    report("ERROR", p, "ueberschrift-abschnitt", f"Abschnitt {section.get('data-block') or ''} beginnt mit {own[0].name.upper()} „{text_of(own[0])[:50]}“ statt H{limit}")

    # ---------------------------------------------------------------- Bereiche
    def check_landmarks(self, p: str, soup: BeautifulSoup, body: Tag, main: Tag | None) -> None:
        mains = body.find_all("main")
        if len(mains) != 1:
            report("ERROR", p, "bereich-main", f"{len(mains)} main Elemente")
        banners = [h for h in body.find_all("header") if not h.find_parent(["article", "aside", "main", "nav", "section"])]
        footers = [f for f in body.find_all("footer") if not f.find_parent(["article", "aside", "main", "nav", "section"])]
        if len(banners) != 1:
            report("ERROR", p, "bereich-header", f"{len(banners)} Kopfzeilen (header auf oberster Ebene)")
        if len(footers) != 1:
            report("ERROR", p, "bereich-footer", f"{len(footers)} Fußzeilen (footer auf oberster Ebene)")
        navs = body.find_all("nav")
        if not navs:
            report("ERROR", p, "bereich-nav", "keine nav")
        for nav in navs:
            if not (nav.get("aria-label") or nav.get("aria-labelledby")):
                report("ERROR", p, "bereich-nav", "nav ohne aria-label")
        if main is not None and main.get("id") and not body.find("a", href=f"#{main['id']}"):
            report("ERROR", p, "sprunglink", "Sprunglink zum Inhalt fehlt")
        if main is None:
            return
        for section in main.find_all("section"):
            block = section.get("data-block") or "section"
            labelled = section.get("aria-labelledby")
            own = [h for h in section.find_all(re.compile(r"^h[1-6]$")) if h.find_parent("section") is section]
            if labelled:
                target = soup.find(id=labelled)
                if target is None:
                    report("ERROR", p, "section-name", f"{block}: aria-labelledby „{labelled}“ zeigt ins Leere")
                elif not re.match(r"^h[1-6]$", target.name):
                    report("ERROR", p, "section-name", f"{block}: aria-labelledby zeigt auf {target.name}, nicht auf eine Überschrift")
                elif own and target is not own[0]:
                    report("ERROR", p, "section-name", f"{block}: aria-labelledby zeigt nicht auf die erste Überschrift des Abschnitts")
            elif own:
                report("ERROR", p, "section-name", f"{block}: section ohne aria-labelledby (Überschrift „{text_of(own[0])[:40]}“)")
            elif not section.get("aria-label"):
                report("ERROR", p, "section-name", f"{block}: section ohne Überschrift und ohne aria-label")
        ids = [el["id"] for el in soup.find_all(id=True)]
        dupes = {i for i in ids if ids.count(i) > 1}
        for dupe in sorted(dupes):
            report("ERROR", p, "id-doppelt", f"id „{dupe}“ mehrfach")

    # ---------------------------------------------------------------- Bilder
    def check_images(self, p: str, soup: BeautifulSoup, body: Tag, main: Tag | None) -> None:
        eager = []
        hero = main.find(attrs={"data-hero": True}) if main is not None else None
        for img in body.find_all("img"):
            src = img.get("src", "")
            alt = img.get("alt")
            label = src.split("url=")[-1][:60]
            file_name = ""
            if "/_next/image" in src:
                url = parse_qs(urlsplit(src).query).get("url", [""])[0]
                file_name = unquote(url)
            elif src.startswith("/"):
                file_name = src
            if file_name and file_name.startswith("/") and not (PUBLIC / file_name.lstrip("/")).exists():
                report("ERROR", p, "bild-datei", f"Bilddatei fehlt: {file_name}")
            if file_name and img.find_parent("main") is not None and alt:
                self.page_images[p].append(file_name)
            decorative = alt == "" or img.get("aria-hidden") == "true" or img.get("role") in ("presentation", "none")
            if alt is None:
                report("ERROR", p, "bild-alt", f"img ohne alt: {label}")
            elif not decorative:
                if len(norm(alt)) < 5:
                    report("ERROR", p, "bild-alt", f"alt zu kurz: „{alt}“")
                if len(norm(alt)) > ALT_MAX:
                    report("ERROR", p, "bild-alt", f"alt {len(norm(alt))} Zeichen (höchstens {ALT_MAX}): {label}")
                if LABEL_WORDS_IN_ALT.search(alt):
                    report("ERROR", p, "bild-alt", f"Kennzeichnung gehört in die Bildunterschrift, nicht in alt: „{alt[:70]}“")
                stem = Path(file_name).stem if file_name else ""
                if stem and fold(alt).replace(" ", "-") == fold(stem):
                    report("ERROR", p, "bild-alt", f"alt ist der Dateiname: „{alt}“")
                if DASHES.search(alt):
                    report("ERROR", p, "gedankenstrich", f"alt „{alt[:60]}“")
            elif img.find_parent(attrs={"data-hero": True}) is not None:
                report("ERROR", p, "bild-alt", "Bild im ersten Bildschirm ist als dekorativ markiert")
            for attr in ("width", "height"):
                if not (img.get(attr) or "").isdigit():
                    report("ERROR", p, "bild-masse", f"img ohne {attr}: {label}")
            raster = not src.endswith(".svg") and not src.startswith("data:")
            if raster and not (img.get("srcset") and img.get("sizes")):
                report("ERROR", p, "bild-srcset", f"Rasterbild ohne srcset und sizes: {label}")
            if img.get("loading") != "lazy":
                eager.append(img)
        if len(eager) > 1:
            report("ERROR", p, "bild-vorrang", f"{len(eager)} Bilder ohne loading=lazy, erlaubt ist eines (LCP)")
        for img in eager:
            if hero is None or img.find_parent(attrs={"data-hero": True}) is None:
                report("ERROR", p, "bild-vorrang", "Bild mit Vorrang steht nicht im ersten Bildschirm")
            if (img.get("fetchpriority") or "").lower() != "high":
                report("ERROR", p, "bild-vorrang", "LCP Bild ohne fetchpriority=high")
        # Bildunterschriften
        for cap in body.select("[data-plankopf]"):
            if cap.name != "figcaption":
                report("ERROR", p, "bild-figure", f"Bildunterschrift „{text_of(cap)[:50]}“ ist {cap.name}, nicht figcaption")
            elif cap.parent is None or cap.parent.name != "figure":
                report("ERROR", p, "bild-figure", f"figcaption „{text_of(cap)[:50]}“ steht nicht direkt in figure")
        for fig in body.find_all("figure"):
            caps = fig.find_all("figcaption", recursive=False)
            if len(caps) > 1:
                report("ERROR", p, "bild-figure", "figure mit mehr als einer figcaption")
            if not caps:
                report("WARN", p, "bild-figure", "figure ohne figcaption")
            if not fig.find(["img", "svg", "canvas", "table", "video", "picture"]):
                report("WARN", p, "bild-figure", "figure ohne Bild")
        # SVG
        for svg in body.find_all("svg"):
            if svg.find_parent("svg"):
                continue
            hidden = svg.get("aria-hidden") == "true" or svg.find_parent(attrs={"aria-hidden": "true"}) is not None
            named = svg.get("aria-label") or svg.get("aria-labelledby") or svg.find("title")
            if svg.get("role") == "img":
                if not named:
                    report("ERROR", p, "svg-name", "svg role=img ohne Namen")
                elif svg.get("aria-label") and LABEL_WORDS_IN_ALT.search(svg["aria-label"]):
                    report("ERROR", p, "bild-alt", f"Kennzeichnung im Namen der Grafik: „{svg['aria-label'][:60]}“")
            elif not hidden:
                report("ERROR", p, "svg-name", "svg ohne role=img und ohne aria-hidden")

    # ---------------------------------------------------------------- Links
    def check_links(self, p: str, soup: BeautifulSoup, body: Tag, main: Tag | None) -> None:
        for a in body.find_all("a"):
            href = a.get("href")
            if href is None:
                report("ERROR", p, "link-href", f"a ohne href: „{text_of(a)[:40]}“")
                continue
            visible = text_of(a)
            name = norm(a.get("aria-label") or "") or visible or " ".join(norm(i.get("alt", "")) for i in a.find_all("img")).strip()
            if not name:
                report("ERROR", p, "link-text", f"Link ohne Text: {href}")
            elif fold(visible.rstrip(" ›>→")) in GENERIC_ANCHORS or fold(name) in GENERIC_ANCHORS:
                report("ERROR", p, "link-text", f"Ankertext „{visible or name}“ sagt nichts über das Ziel ({href})")
            if href.startswith(("http://", "https://")):
                host = urlsplit(href).netloc
                if host.endswith(urlsplit(self.site_url).netloc.replace("www.", "")):
                    report("ERROR", p, "link-absolut", f"interner Link absolut: {href}")
                elif a.get("target") == "_blank" and "noopener" not in (a.get("rel") or []):
                    report("WARN", p, "link-extern", f"target _blank ohne noopener: {href}")
                continue
            if href.startswith(("tel:", "mailto:")):
                continue
            if href.startswith("#"):
                anchor = href[1:]
                if anchor and anchor not in self.ids_by_path.get(p, set()):
                    report("ERROR", p, "link-anker", f"Anker {href} fehlt auf der Seite")
                continue
            if not href.startswith("/") or href.startswith("//"):
                report("WARN", p, "link-href", f"ungewöhnlicher Link: {href}")
                continue
            parts = urlsplit(href)
            if parts.path != "/" and parts.path.endswith("/"):
                report("ERROR", p, "link-schraegstrich", f"interner Link mit Schrägstrich am Ende (Umleitung): {href}")
            target = parts.path.rstrip("/") or "/"
            if target.startswith(("/_next/", "/images/")) or "." in target.rsplit("/", 1)[-1]:
                if not (PUBLIC / target.lstrip("/")).exists() and not target.startswith("/_next/"):
                    report("ERROR", p, "link-kaputt", f"Datei fehlt: {href}")
                continue
            if target not in self.paths:
                report("ERROR", p, "link-kaputt", f"Ziel gibt es nicht: {href}")
                continue
            if parts.fragment and parts.fragment not in self.ids_by_path.get(target, set()):
                report("ERROR", p, "link-anker", f"Anker #{parts.fragment} fehlt auf {target}")
            if target != p:
                self.inbound_all[target].add(p)
                if main is not None and a.find_parent("main") is main or (a.find_parent("main") is not None):
                    self.inbound_main[target].add(p)

    # ---------------------------------------------------------------- Inhalt
    def check_content(self, p: str, data: dict, soup: BeautifulSoup, body: Tag, main: Tag | None) -> None:
        ptype = data.get("type", "")
        if main is None:
            return
        words = len(text_of(main).split())
        minimum = 60 if ptype in ("contact", "funnel") else MIN_MAIN_WORDS
        if ptype not in ("thanks", "notFound") and words < minimum:
            report("ERROR", p, "inhalt-html", f"nur {words} Wörter Text im main des ersten HTML (mindestens {minimum})")
        # Teile, die nur im Browser entstehen (React bricht das statische Erzeugen ab, zum Beispiel wegen Parametern der Adresse)
        for bailout in main.find_all("template", attrs={"data-dgst": "BAILOUT_TO_CLIENT_SIDE_RENDERING"}):
            block = bailout.find_parent("section")
            report("WARN", p, "inhalt-html", f"Teil im Block {block.get('data-block') if block else '?'} entsteht erst im Browser (interaktiv, kein Text für die Suche)")
        # Gedankenstriche im sichtbaren Text
        for node in body.find_all(string=DASHES):
            if node.find_parent(["script", "style", "noscript", "template", "code", "pre"]):
                continue
            report("ERROR", p, "gedankenstrich", f"„{norm(str(node))[:70]}“")
        # FAQ
        for faq in main.select('[data-block="faq"]'):
            items = faq.find_all("details")
            if not items:
                report("ERROR", p, "faq", "FAQ ohne details und summary")
            for item in items:
                summary = item.find("summary")
                answer = norm(item.get_text(" ")).replace(text_of(summary), "", 1) if summary else ""
                if summary is None or not text_of(summary):
                    report("ERROR", p, "faq", "details ohne summary Text")
                if len(answer.split()) < 8:
                    report("ERROR", p, "faq", f"Antwort fehlt im HTML: „{text_of(summary)[:50]}“")
        # Tabellen
        for table in body.find_all("table"):
            caption = table.find("caption")
            if caption is None or not text_of(caption):
                report("ERROR", p, "tabelle", "Tabelle ohne caption")
            ths = table.find_all("th")
            if not ths:
                report("ERROR", p, "tabelle", "Tabelle ohne th")
            for th in ths:
                if not th.get("scope") and th.find_parent("thead") is None:
                    report("ERROR", p, "tabelle", f"th „{text_of(th)[:30]}“ ohne scope")
        # Buttons
        actions = body.select('[data-variant="action"]')
        if len(actions) > MAX_ACTION_BUTTONS:
            report("ERROR", p, "conversion", f"{len(actions)} gelbe Buttons, höchstens {MAX_ACTION_BUTTONS}")
        header = body.find(attrs={"data-site-header": True})
        if header is not None and header.select('[data-intent], [data-variant="action"]'):
            report("ERROR", p, "conversion", "Button oder CTA in der Kopfzeile")
        # Preis früh und Kostenfrage auf Leistungsseiten
        hero = main.find(attrs={"data-hero": True})
        if ptype == "service":
            if hero is None or "€" not in text_of(hero):
                report("ERROR", p, "kosten-frueh", "kein Preis im ersten Bildschirm")
            h2s = [text_of(h) for h in main.find_all("h2")]
            cost = [i for i, t in enumerate(h2s) if re.search(r"kostet|kosten|preis", t, re.I)]
            if not cost:
                report("ERROR", p, "kosten-frage", "keine H2 zur Kostenfrage („Was kostet …“)")
            elif cost[0] > len(h2s) / 2:
                report("ERROR", p, "kosten-frage", f"Kostenfrage erst als H2 Nummer {cost[0] + 1} von {len(h2s)}")
        if ptype in ("service", "article"):
            stamp = main.find("time", attrs={"datetime": True})
            if stamp is None:
                report("ERROR", p, "stand", "kein Stand (time datetime) im Inhalt")
            elif not re.match(r"^\d{4}-\d{2}-\d{2}", stamp["datetime"]):
                report("ERROR", p, "stand", f"time datetime „{stamp['datetime']}“ ist kein Datum")
            if not main.find(attrs={"data-author": True}):
                report("ERROR", p, "autor", "kein Autor oder Verantwortlicher (data-author) im Inhalt")
        # Brotkrumen
        if p != "/" and ptype not in ("notFound",):
            crumbs = body.find("nav", attrs={"aria-label": "Brotkrumen"})
            if crumbs is None:
                report("ERROR", p, "brotkrumen", "Brotkrumen fehlen")
            else:
                if crumbs.find("ol") is None:
                    report("ERROR", p, "brotkrumen", "Brotkrumen ohne ol")
                if crumbs.find(attrs={"aria-current": "page"}) is None:
                    report("ERROR", p, "brotkrumen", "letzter Eintrag ohne aria-current=page")

    # ---------------------------------------------------------------- JSON-LD
    def check_jsonld(self, p: str, slug: str, data: dict, soup: BeautifulSoup, main: Tag | None, noindex: bool) -> None:
        ptype = data.get("type", "")
        scripts = soup.find_all("script", attrs={"type": "application/ld+json"})
        if noindex:
            if scripts:
                report("WARN", p, "jsonld", "strukturierte Daten auf einer Seite ohne Index")
            return
        if len(scripts) != 1:
            report("ERROR", p, "jsonld", f"{len(scripts)} JSON-LD Blöcke statt einem @graph")
            return
        try:
            doc = json.loads(scripts[0].string or "")
        except json.JSONDecodeError as error:
            report("ERROR", p, "jsonld", f"kein gültiges JSON: {error}")
            return
        if doc.get("@context") not in ("https://schema.org", "https://schema.org/"):
            report("ERROR", p, "jsonld", f"@context ist {doc.get('@context')}")
        graph = doc.get("@graph") or []
        ids: set[str] = set()
        refs: list[str] = []
        walk_schema(graph, self.vocab, "@graph", p, ids, refs)
        for ref in refs:
            if ref not in ids:
                report("ERROR", p, "jsonld-verweis", f"@id „{ref}“ ist im @graph nicht definiert")
        if contains_key(graph, {"aggregateRating", "review", "reviews", "award"}):
            report("ERROR", p, "jsonld-bewertung", "Bewertungen oder Auszeichnungen in den strukturierten Daten (Briefing: keine)")
        visible = fold(text_of(main)) if main is not None else ""
        # Adressen in den Daten: nur die eigene Domain (keine Testserver, keine Vorschau Adressen von Vercel)
        def urls(node):
            if isinstance(node, dict):
                for value in node.values():
                    yield from urls(value)
            elif isinstance(node, list):
                for value in node:
                    yield from urls(value)
            elif isinstance(node, str) and node.startswith(("http://", "https://")):
                yield node
        for url in urls(graph):
            host = urlsplit(url).netloc
            if any(bad in host for bad in ("localhost", "127.0.0.1", "vercel.app")) or (self.site_url.split("//")[1].replace("www.", "") in host and not url.startswith(self.site_url)):
                report("ERROR", p, "jsonld-adresse", f"Adresse gehört nicht in die Daten: {url}")
            if url.startswith(self.site_url + "/") and re.search(r"\.(png|jpe?g|webp|svg)$", url) and not (PUBLIC / urlsplit(url).path.lstrip("/")).exists():
                report("ERROR", p, "jsonld-bild", f"Bilddatei fehlt: {url}")
        websites_all = find_nodes(graph, "WebSite", self.vocab)
        if len(websites_all) != 1:
            report("ERROR", p, "jsonld-website", f"{len(websites_all)} WebSite Knoten statt einem")
        if len(find_nodes(graph, "FAQPage", self.vocab)) > 1:
            report("ERROR", p, "jsonld-faq", "mehr als eine FAQPage")

        business = find_nodes(graph, "LocalBusiness", self.vocab)
        if len(business) != 1:
            report("ERROR", p, "jsonld-unternehmen", f"{len(business)} LocalBusiness Knoten statt einem")
        for node in business:
            for key in ("name", "address", "telephone", "url", "areaServed", "@id"):
                if not node.get(key):
                    report("ERROR", p, "jsonld-unternehmen", f"ProfessionalService ohne {key}")
            address = node.get("address") or {}
            for key in ("addressLocality", "addressCountry"):
                if not address.get(key):
                    report("ERROR", p, "jsonld-unternehmen", f"PostalAddress ohne {key}")
            if address.get("streetAddress") and not self.address.get("street"):
                report("ERROR", p, "jsonld-unternehmen", "streetAddress in den Daten, site.config.ts bestätigt keine Straße")
            if address.get("postalCode") and not self.address.get("postalCode"):
                report("ERROR", p, "jsonld-unternehmen", "postalCode in den Daten, site.config.ts bestätigt keine Postleitzahl")
            if node.get("geo") and not self.address.get("street"):
                report("ERROR", p, "jsonld-unternehmen", "geo ohne bestätigte Anschrift")
        orgs = [n for n in graph if "Organization" in as_list(n.get("@type"))]
        if p == "/" and not orgs:
            report("ERROR", p, "jsonld-organisation", "Startseite ohne Organization")
        for org in orgs:
            for key in ("name", "url", "logo"):
                if not org.get(key):
                    report("ERROR", p, "jsonld-organisation", f"Organization ohne {key}")
        websites = find_nodes(graph, "WebSite", self.vocab)
        if p == "/" and len(websites) != 1:
            report("ERROR", p, "jsonld-website", "Startseite ohne WebSite")

        services = find_nodes(graph, "Service", self.vocab)
        if ptype == "service":
            if len(services) != 1:
                report("ERROR", p, "jsonld-service", f"{len(services)} Service Knoten statt einem")
            for node in services:
                for key in ("name", "provider", "areaServed", "url", "description"):
                    if not node.get(key):
                        report("ERROR", p, "jsonld-service", f"Service ohne {key}")
                offers = as_list(node.get("offers"))
                if not offers and "kitzrettung" not in slug:
                    report("ERROR", p, "jsonld-service", "Service ohne offers")
                for offer in offers:
                    for key in ("price", "priceCurrency"):
                        if offer.get(key) in (None, ""):
                            report("ERROR", p, "jsonld-angebot", f"Offer ohne {key}")
                    if offer.get("priceCurrency") not in (None, "", "EUR"):
                        report("ERROR", p, "jsonld-angebot", f"priceCurrency {offer.get('priceCurrency')}, erwartet EUR")
                    spec = offer.get("priceSpecification") or {}
                    if spec.get("valueAddedTaxIncluded") is not False:
                        report("ERROR", p, "jsonld-angebot", "priceSpecification ohne valueAddedTaxIncluded false (Nettopreise)")
                    price = offer.get("price")
                    if price not in (None, ""):
                        shown = f"{float(price):,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
                        shown = shown[:-3] if shown.endswith(",00") else shown
                        if fold(shown + " €") not in visible.replace(" ", " ") and fold(shown) not in visible:
                            report("ERROR", p, "jsonld-angebot", f"Preis {shown} € aus offers steht nicht sichtbar auf der Seite")
        elif services and ptype != "service":
            report("WARN", p, "jsonld-service", "Service Knoten auf einer Seite, die keine Leistungsseite ist")

        crumbs = find_nodes(graph, "BreadcrumbList", self.vocab)
        if p != "/":
            if len(crumbs) != 1:
                report("ERROR", p, "jsonld-brotkrumen", f"{len(crumbs)} BreadcrumbList statt einer")
            for node in crumbs:
                items = as_list(node.get("itemListElement"))
                positions = [i.get("position") for i in items]
                if positions != list(range(1, len(items) + 1)):
                    report("ERROR", p, "jsonld-brotkrumen", f"Positionen {positions}")
                for item in items:
                    url = item.get("item", "")
                    if not url.startswith(self.site_url):
                        report("ERROR", p, "jsonld-brotkrumen", f"item ist keine absolute Adresse: {url}")
                    elif (urlsplit(url).path.rstrip("/") or "/") not in self.paths:
                        report("ERROR", p, "jsonld-brotkrumen", f"item zeigt auf keine Seite: {url}")
                if items and items[-1].get("item", "").rstrip("/") != (self.site_url + p).rstrip("/"):
                    report("ERROR", p, "jsonld-brotkrumen", "letzter Eintrag ist nicht die Seite selbst")
                nav = soup.body.find("nav", attrs={"aria-label": "Brotkrumen"})
                if nav is not None:
                    shown = [text_of(li).lstrip("/ ").strip() for li in nav.find_all("li")]
                    names = [norm(i.get("name", "")) for i in items]
                    if shown != names:
                        report("ERROR", p, "jsonld-brotkrumen", f"Namen {names} weichen von den sichtbaren Brotkrumen {shown} ab")

        articles = find_nodes(graph, "Article", self.vocab)
        if ptype == "article":
            if len(articles) != 1:
                report("ERROR", p, "jsonld-artikel", f"{len(articles)} Article statt einem")
            for node in articles:
                for key in ("headline", "author", "datePublished", "dateModified", "image", "publisher", "mainEntityOfPage"):
                    if not node.get(key):
                        report("ERROR", p, "jsonld-artikel", f"Article ohne {key}")
                if len(node.get("headline", "")) > 110:
                    report("ERROR", p, "jsonld-artikel", "headline über 110 Zeichen")
                for key in ("datePublished", "dateModified"):
                    if node.get(key) and not re.match(r"^\d{4}-\d{2}-\d{2}", node[key]):
                        report("ERROR", p, "jsonld-artikel", f"{key} „{node[key]}“ ist kein ISO Datum")
                if node.get("datePublished") and node.get("dateModified") and node["dateModified"][:10] < node["datePublished"][:10]:
                    report("ERROR", p, "jsonld-artikel", "dateModified liegt vor datePublished")
                for author in as_list(node.get("author")):
                    if isinstance(author, dict) and not (author.get("name") or author.get("@id")):
                        report("ERROR", p, "jsonld-artikel", "author ohne name")
                for image in as_list(node.get("image")):
                    url = image.get("url") if isinstance(image, dict) else image
                    if isinstance(url, str) and not (PUBLIC / urlsplit(url).path.lstrip("/")).exists():
                        report("ERROR", p, "jsonld-artikel", f"image Datei fehlt: {url}")

        faqs = find_nodes(graph, "FAQPage", self.vocab)
        visible_faq = [fold(text_of(s)) for s in (main.select('[data-block="faq"] summary') if main is not None else [])]
        if visible_faq and not faqs:
            report("WARN", p, "jsonld-faq", "sichtbare Fragen ohne FAQPage")
        for node in faqs:
            for question in as_list(node.get("mainEntity")):
                name = fold(question.get("name", ""))
                if not any(name in v for v in visible_faq):
                    report("ERROR", p, "jsonld-faq", f"Frage „{question.get('name', '')[:50]}“ steht nicht sichtbar auf der Seite")
                answer = fold((question.get("acceptedAnswer") or {}).get("text", ""))
                if answer and answer[:60] not in visible:
                    report("ERROR", p, "jsonld-faq", f"Antwort zu „{question.get('name', '')[:40]}“ weicht vom sichtbaren Text ab")

    # ---------------------------------------------------------------- Seitenübergreifend
    def check_site(self) -> None:
        for title, where in self.titles.items():
            if len(where) > 1:
                report("ERROR", ", ".join(where), "title-doppelt", f"„{title}“")
        for desc, where in self.descriptions.items():
            if len(where) > 1:
                report("ERROR", ", ".join(where), "description-doppelt", desc[:60])
        for h1, where in self.h1s.items():
            if len(where) > 1:
                report("ERROR", ", ".join(where), "h1-doppelt", f"„{h1}“")
        for slug, data in self.pages.items():
            p = page_path(slug)
            if is_noindex(data) or p == "/" or data.get("type") in ("legal",):
                continue
            count = len(self.inbound_main.get(p, set()))
            if count < MIN_INBOUND:
                total = len(self.inbound_all.get(p, set()))
                report("ERROR", p, "verwaist", f"nur {count} Seiten verlinken im Inhalt hierher (mit Kopf und Fuß {total}), mindestens {MIN_INBOUND}")
        self.check_sitemap()
        self.check_robots()
        self.check_manifest()
        self.check_deploy()

    def check_sitemap(self) -> None:
        file = self.app_dir / "sitemap.xml.body"
        if not file.exists():
            report("ERROR", "/sitemap.xml", "sitemap", "fehlt")
            return
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "image": "http://www.google.com/schemas/sitemap-image/1.1"}
        try:
            tree = ET.fromstring(file.read_text(encoding="utf8"))
        except ET.ParseError as error:
            report("ERROR", "/sitemap.xml", "sitemap", f"kein gültiges XML: {error}")
            return
        listed: dict[str, list[str]] = {}
        for url in tree.findall("s:url", ns):
            loc = (url.findtext("s:loc", default="", namespaces=ns) or "").strip()
            listed[loc.rstrip("/")] = [i.text or "" for i in url.findall("image:image/image:loc", ns)]
            lastmod = url.findtext("s:lastmod", default=None, namespaces=ns)
            if not lastmod:
                report("ERROR", "/sitemap.xml", "sitemap-lastmod", f"{loc}: lastmod fehlt")
            elif not re.match(r"^\d{4}-\d{2}-\d{2}", lastmod):
                report("ERROR", "/sitemap.xml", "sitemap", f"lastmod „{lastmod}“ ist kein Datum")
            elif lastmod[:10] > date.today().isoformat():
                report("ERROR", "/sitemap.xml", "sitemap-lastmod", f"{loc}: lastmod {lastmod} liegt in der Zukunft")
        expected = {(self.site_url + page_path(slug)).rstrip("/") for slug, data in self.pages.items() if not is_noindex(data)}
        for missing in sorted(expected - set(listed)):
            report("ERROR", "/sitemap.xml", "sitemap", f"fehlt: {missing}")
        for extra in sorted(set(listed) - expected):
            report("ERROR", "/sitemap.xml", "sitemap", f"gehört nicht hinein: {extra}")
        images_total = 0
        for loc, images in listed.items():
            p = urlsplit(loc).path or "/"
            images_total += len(images)
            for image in images:
                if not image.startswith(self.site_url):
                    report("ERROR", "/sitemap.xml", "sitemap-bild", f"Bildadresse nicht absolut: {image}")
                elif not (PUBLIC / urlsplit(image).path.lstrip("/")).exists():
                    report("ERROR", "/sitemap.xml", "sitemap-bild", f"Bilddatei fehlt: {image}")
            shown = set(self.page_images.get(p, []))
            if shown and not images:
                report("ERROR", "/sitemap.xml", "sitemap-bild", f"{p}: {len(shown)} Bilder auf der Seite, keines in image:image")
        if images_total == 0:
            report("ERROR", "/sitemap.xml", "sitemap-bild", "keine image:image Einträge")

    def check_robots(self) -> None:
        file = self.app_dir / "robots.txt.body"
        if not file.exists():
            report("ERROR", "/robots.txt", "robots", "fehlt")
            return
        text = file.read_text(encoding="utf8")
        if self.launch:
            if re.search(r"^Disallow:\s*/\s*$", text, re.M):
                report("ERROR", "/robots.txt", "robots", "launch ist true, robots.txt sperrt alles")
            if f"Sitemap: {self.site_url}/sitemap.xml" not in text:
                report("ERROR", "/robots.txt", "robots", "Sitemap Zeile fehlt")
        elif not re.search(r"^Disallow:\s*/\s*$", text, re.M):
            report("ERROR", "/robots.txt", "robots", "launch ist false, robots.txt muss alles sperren")
        config = (ROOT / "next.config.ts").read_text(encoding="utf8")
        if "X-Robots-Tag" not in config:
            report("ERROR", "next.config.ts", "robots", "X-Robots-Tag vor dem Livegang fehlt")

    def check_manifest(self) -> None:
        file = self.app_dir / "manifest.webmanifest.body"
        if not file.exists():
            report("ERROR", "/manifest.webmanifest", "manifest", "fehlt")
            return
        try:
            manifest = json.loads(file.read_text(encoding="utf8"))
        except json.JSONDecodeError as error:
            report("ERROR", "/manifest.webmanifest", "manifest", f"kein gültiges JSON: {error}")
            return
        for key in ("name", "short_name", "start_url", "icons", "theme_color", "background_color", "lang"):
            if not manifest.get(key):
                report("ERROR", "/manifest.webmanifest", "manifest", f"{key} fehlt")
        sizes = set()
        for icon in manifest.get("icons", []):
            file_icon = PUBLIC / icon.get("src", "").lstrip("/")
            if not file_icon.exists():
                report("ERROR", "/manifest.webmanifest", "manifest", f"Icon fehlt: {icon.get('src')}")
                continue
            real = image_size(file_icon)
            if real and f"{real[0]}x{real[1]}" != icon.get("sizes"):
                report("ERROR", "/manifest.webmanifest", "manifest", f"{icon.get('src')} ist {real[0]}x{real[1]}, angegeben {icon.get('sizes')}")
            sizes.add(icon.get("sizes"))
        for needed in ("192x192", "512x512"):
            if needed not in sizes:
                report("ERROR", "/manifest.webmanifest", "manifest", f"Icon {needed} fehlt")

    def check_deploy(self) -> None:
        """Einstellungen für Vercel: vercel.json, next.config.ts, Node Version, Route der Formulare."""
        vercel = ROOT / "vercel.json"
        if not vercel.exists():
            report("ERROR", "vercel.json", "vercel", "fehlt")
        else:
            try:
                config = json.loads(vercel.read_text(encoding="utf8"))
            except json.JSONDecodeError as error:
                report("ERROR", "vercel.json", "vercel", f"kein gültiges JSON: {error}")
                config = {}
            if config.get("framework") not in (None, "nextjs"):
                report("ERROR", "vercel.json", "vercel", f"framework ist {config.get('framework')}")
            keys = {h["key"].lower() for rule in config.get("headers", []) if rule.get("source") == "/(.*)" for h in rule.get("headers", [])}
            for needed in ("strict-transport-security", "x-content-type-options", "referrer-policy", "permissions-policy", "content-security-policy"):
                if needed not in keys:
                    report("ERROR", "vercel.json", "vercel-kopfzeilen", f"{needed} fehlt für /(.*)")
            for rule in config.get("headers", []):
                for header in rule.get("headers", []):
                    if header["key"].lower() == "content-security-policy":
                        csp = header["value"]
                        for directive in ("default-src 'self'", "object-src 'none'", "base-uri 'self'", "frame-ancestors"):
                            if directive not in csp:
                                report("ERROR", "vercel.json", "vercel-csp", f"„{directive}“ fehlt in der Content Security Policy")
                        if "'unsafe-eval'" in csp:
                            report("ERROR", "vercel.json", "vercel-csp", "unsafe-eval ist nicht nötig")
            host = urlsplit(self.site_url).netloc
            apex = host.replace("www.", "", 1)
            redirect = [r for r in config.get("redirects", []) if any(c.get("type") == "host" and c.get("value") == apex for c in r.get("has", []))]
            if not redirect or not redirect[0].get("destination", "").startswith(self.site_url + "/") or not redirect[0].get("permanent"):
                report("ERROR", "vercel.json", "vercel-weiterleitung", f"dauerhafte Weiterleitung {apex} auf {self.site_url} fehlt")
        next_config = (ROOT / "next.config.ts").read_text(encoding="utf8")
        if re.search(r"output\s*:\s*['\"]export['\"]", next_config):
            report("ERROR", "next.config.ts", "next-export", "output: 'export' baut keine Route /api/anfrage")
        if re.search(r"trailingSlash\s*:\s*true", next_config):
            report("ERROR", "next.config.ts", "next-schraegstrich", "trailingSlash true passt nicht zu canonical ohne Schrägstrich")
        package = json.loads((ROOT / "package.json").read_text(encoding="utf8"))
        node = package.get("engines", {}).get("node", "")
        if not re.fullmatch(r"\d{2}\.x", node):
            report("ERROR", "package.json", "node-version", f"engines.node „{node}“: Vercel wählt nur Hauptversionen, bitte zum Beispiel 22.x")
        if not (ROOT / "src" / "app" / "api" / "anfrage" / "route.ts").exists():
            report("ERROR", "src/app/api/anfrage", "formular", "Route der Formulare fehlt")
        if not (self.app_dir / "api" / "anfrage").exists() and not (self.app_dir / "api" / "anfrage.body").exists():
            report("WARN", "/api/anfrage", "formular", "Route nicht im Build gefunden (dynamisch, kein HTML)")

    # ---------------------------------------------------------------- Ablauf
    def run(self) -> int:
        self.load()
        for slug, data in self.pages.items():
            if slug in self.soups:
                self.check_page(slug, data, self.soups[slug])
        self.check_site()
        return self.checked


def main() -> int:
    parser = argparse.ArgumentParser(description="SEO Prüfung des erzeugten HTML")
    parser.add_argument("--app-dir", default=str(ROOT / ".next" / "server" / "app"))
    parser.add_argument("--launch", action="store_true", help="Prüft die Einstellungen für den Livegang (index, robots offen)")
    parser.add_argument("--json", action="store_true", help="Befunde als JSON")
    parser.add_argument("--quiet", action="store_true", help="nur Fehler und die Zusammenfassung")
    args = parser.parse_args()
    app_dir = Path(args.app_dir)
    if not app_dir.exists():
        print(f"ERROR\t.next\tbuild\t{app_dir} fehlt. Bitte zuerst bauen: npm run build")
        return 1
    launch = args.launch or read_launch()
    audit = Audit(app_dir, launch)
    checked = audit.run()
    errors = [f for f in findings if f[0] == "ERROR"]
    warnings = [f for f in findings if f[0] == "WARN"]
    if args.json:
        print(json.dumps([dict(zip(("level", "page", "rule", "text"), f)) for f in findings], ensure_ascii=False, indent=1))
    else:
        for level, page, rule, text in findings:
            if args.quiet and level != "ERROR":
                continue
            print(f"{level}\t{page}\t{rule}\t{text}")
    rules = defaultdict(int)
    for f in errors:
        rules[f[2]] += 1
    summary = " ".join(f"{k}={v}" for k, v in sorted(rules.items(), key=lambda kv: -kv[1]))
    print(f"SEO\tseiten={checked}\tlaunch={'true' if launch else 'false'}\tschema.org={audit.vocab.version}\tfehler={len(errors)}\twarnungen={len(warnings)}" + (f"\t{summary}" if summary else ""))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
