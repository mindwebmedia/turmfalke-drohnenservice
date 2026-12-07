#!/usr/bin/env python3
"""
Prüft die gebaute Vorschau (preview-dist) im echten Browser.

    npm run build:preview
    npm run qa:preview            (= python3 scripts/qa-preview.py)

Was geprüft wird, jeweils in 390x844 und 1440x900:
  * Startseite, eine Leistungsseite und /preise laden ohne Fehler in der Konsole
  * genau eine H1 je Seite, kein seitliches Überlaufen
  * kein Zugriff auf fremde Hosts, keine fehlgeschlagenen Anfragen
  * Hash Navigation: Klick im Menü, Zurück, Vor, Hash von Hand, unbekannter Hash, reservierter Hash
  * Parameter der Anfragestrecke gehen als App State mit (kein Query String in der Adresse)
  * Anker auf einer anderen Seite, Umschalter netto und brutto
  * kein dauerhaft sichtbarer CTA: nichts mit position fixed oder sticky trägt einen Button oder CTA Link, an keiner
    Scrollposition. Die Kopfzeile hat keinen CTA. Höchstens drei gelbe Buttons je Seite (Regel von Joel, 04.12.2026)
  * Anfragestrecke in vier Schritten, Formulare: abgefangen, Satz der Vorschau, kein behaupteter Versand
  * Barrierefreiheit mit axe-core auf 16 Seiten, dazu geöffnetes Menü, geöffnete Frage, letzter Schritt der Strecke

Die Prüfungen hängen nicht an Texten der Inhalte. Sie nutzen Merkmale der Komponenten
(data-page-slug, data-block, data-intent, data-feature ...). Fehlt ein Element, weil eine Seite es nicht nutzt,
wird die Prüfung als „übersprungen“ gemeldet.

Screenshots landen in .qa/. Der lokale Server wird am Ende immer beendet.
Ausgabe: eine Zeile je Prüfung (OK oder FAIL), am Ende eine Zeile QA mit den Zahlen. Ende mit Code 1 bei Fehlern.
"""
from __future__ import annotations

import os
import socket
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "preview-dist"
SHOTS = ROOT / ".qa"
CHROME = "/usr/bin/google-chrome"
PREVIEW_NOTICE = "Vorschau: Die Anfrage wird hier nicht versendet."
SERVICE = "leistungen/pv-thermografie"
SERVICE_HASH = "leistungen--pv-thermografie"

VIEWPORTS = [("mobil", 390, 844), ("desktop", 1440, 900)]
PAGES = [("startseite", "", "index"), ("leistung", SERVICE_HASH, SERVICE), ("preise", "preise", "preise")]
AXE_PAGES = [
    "",
    SERVICE_HASH,
    "preise",
    "anfrage",
    "kontakt",
    "ratgeber--pv-thermografie-kosten",
    "projekte",
    "technik",
    "ueber-uns",
    "impressum",
    "leistungen",
    "drohnenservice-saarbruecken",
    "branchen--solar",
    "partner",
    "anfrage--danke",
    "gibt-es-nicht",
]

results: list[tuple[bool, str, str]] = []
AXE_SOURCE = (ROOT / "node_modules" / "axe-core" / "axe.min.js").read_text(encoding="utf8")
AXE_RUN = """async () => {
  const result = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
  return result.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length, sample: v.nodes[0].html.slice(0, 120) }));
}"""
# Regel von Joel (04.12.2026): Kein Call to Action ist dauerhaft sichtbar. Gesucht werden CTA Links (data-intent) und gelbe
# Buttons, die im Bild stehen und in einem Element mit position fixed oder sticky liegen.
PINNED_CTAS = """() => {
  const pinned = (element) => {
    for (let node = element; node && node !== document.documentElement; node = node.parentElement) {
      const position = getComputedStyle(node).position;
      if (position === 'fixed' || position === 'sticky') return true;
    }
    return false;
  };
  const inView = (element) => { const r = element.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight; };
  return [...document.querySelectorAll('[data-intent], [data-variant="action"], [data-sticky-bar]')]
    .filter((element) => inView(element) && pinned(element))
    .map((element) => (element.textContent || element.tagName).trim().slice(0, 40));
}"""
HEADER_CTAS = "document.querySelectorAll('[data-site-header] [data-intent], [data-site-header] [data-variant=\"action\"], [data-sticky-bar]').length"
YELLOW_COUNT = "document.querySelectorAll('main [data-variant=\"action\"]').length"


def check(ok: bool, name: str, detail: str = "") -> bool:
    results.append((bool(ok), name, detail))
    print("\t".join(["OK" if ok else "FAIL", name, detail]))
    return bool(ok)


def skip(name: str, reason: str) -> None:
    check(True, name, f"übersprungen: {reason}")


def axe_scan(page: Page, name: str) -> None:
    """Barrierefreiheit mit axe-core (WCAG A und AA, dazu bewährte Regeln). Jeder Verstoß ist ein Fehler."""
    page.evaluate(AXE_SOURCE)
    violations = page.evaluate(AXE_RUN)
    detail = " | ".join(f"{v['id']} ({v['impact']}, {v['count']}x): {v['sample']}" for v in violations[:3])
    check(not violations, f"{name}/axe", detail)


def free_port() -> int:
    """Freier Port. QA_PORT_RANGE (zum Beispiel 9000-9099) begrenzt die Wahl, sonst wählt das System."""
    low, _, high = os.environ.get("QA_PORT_RANGE", "").partition("-")
    candidates = range(int(low), int(high) + 1) if low.isdigit() and high.isdigit() else [0]
    for candidate in candidates:
        with socket.socket() as sock:
            try:
                sock.bind(("127.0.0.1", candidate))
            except OSError:
                continue
            return sock.getsockname()[1]
    raise RuntimeError(f"kein freier Port in {os.environ.get('QA_PORT_RANGE')}")


def wait_for_server(port: int, timeout: float = 10.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=0.5):
                return
        except OSError:
            time.sleep(0.1)
    raise RuntimeError("Lokaler Server startet nicht")


def current_slug(page: Page) -> str:
    return page.evaluate("document.querySelector('[data-page-slug]')?.getAttribute('data-page-slug') ?? ''")


def wait_slug(page: Page, slug: str) -> bool:
    try:
        page.wait_for_function("slug => document.querySelector('[data-page-slug]')?.getAttribute('data-page-slug') === slug", arg=slug, timeout=5000)
        return True
    except Exception:
        return False


def go(page: Page, hash_name: str, slug: str) -> bool:
    page.evaluate("name => { location.hash = name }", hash_name)
    return wait_slug(page, slug)


def main() -> int:
    if not (DIST / "index.html").exists():
        print("FAIL\tpreview-dist\tfehlt. Bitte zuerst: npm run build:preview")
        return 1
    SHOTS.mkdir(exist_ok=True)
    port = free_port()
    base = f"http://127.0.0.1:{port}"
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(DIST)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_for_server(port)
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox"])
            try:
                for label, width, height in VIEWPORTS:
                    run_viewport(browser, base, label, width, height)
            finally:
                browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()

    failed = [item for item in results if not item[0]]
    print("\t".join(["QA", f"pruefungen={len(results)}", f"fehler={len(failed)}", f"screenshots={SHOTS.relative_to(ROOT)}/"]))
    return 1 if failed else 0


def run_viewport(browser, base: str, label: str, width: int, height: int) -> None:
    context = browser.new_context(viewport={"width": width, "height": height}, locale="de-DE")
    # Sicherheit: Der Test lässt nichts nach außen. Anfragen an fremde Hosts werden gemeldet und abgebrochen.
    context.route(lambda url: not url.startswith((base, "data:", "blob:")), lambda route: route.abort())
    console_errors: list[str] = []
    external: list[str] = []
    failed_requests: list[str] = []
    desktop = width >= 1024

    def attach(page: Page) -> None:
        page.on("console", lambda message: console_errors.append(f"{message.type}: {message.text}") if message.type in ("error", "warning") else None)
        page.on("pageerror", lambda error: console_errors.append(f"pageerror: {error}"))
        page.on("request", lambda request: external.append(request.url) if not request.url.startswith((base, "data:", "blob:")) else None)
        page.on("requestfailed", lambda request: failed_requests.append(f"{request.url} ({request.failure})"))
        page.on("response", lambda response: failed_requests.append(f"{response.url} ({response.status})") if response.status >= 400 else None)

    def open_page(hash_name: str = "") -> Page:
        page = context.new_page()
        attach(page)
        page.goto(f"{base}/index.html" + (f"#{hash_name}" if hash_name else ""), wait_until="networkidle")
        page.wait_for_selector("h1")
        return page

    # 1. Drei Seiten laden, prüfen, fotografieren.
    for name, hash_name, slug in PAGES:
        page = open_page(hash_name)
        check(current_slug(page) == slug, f"{label}/{name}/seite-geladen", current_slug(page))
        count = page.locator("h1").count()
        check(count == 1, f"{label}/{name}/h1", f"{count} H1: {page.locator('h1').first.inner_text().strip()[:60]}")
        overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(overflow <= 0, f"{label}/{name}/kein-ueberlauf", f"{overflow} px")
        check(page.title().strip() not in ("", "Vorschau"), f"{label}/{name}/titel", page.title())
        page.screenshot(path=str(SHOTS / f"preview-{label}-{name}-erster-bildschirm.png"), full_page=False)
        page.screenshot(path=str(SHOTS / f"preview-{label}-{name}.png"), full_page=True)
        page.close()

    # 2. Barrierefreiheit: alle Seitentypen, dazu geöffnete Zustände.
    page = open_page()
    for hash_name in AXE_PAGES:
        page.evaluate("name => { location.hash = name }", hash_name)
        page.wait_for_timeout(300)
        page.wait_for_selector("h1")
        axe_scan(page, f"{label}/{hash_name or 'startseite'}")
    go(page, SERVICE_HASH, SERVICE)
    question = page.locator("[data-block='faq'] summary").first
    if question.count() > 0:
        question.click()
        axe_scan(page, f"{label}/zustand-frage-offen")
    else:
        skip(f"{label}/zustand-frage-offen/axe", "Seite hat keinen Block faq")

    # 3. Anfragestrecke: vier Schritte bis zum Richtpreis, Zurück, kein Versand.
    go(page, "anfrage", "anfrage")
    funnel = page.locator("[data-feature='funnel']")
    funnel.wait_for()
    check(funnel.get_attribute("data-step") == "1", f"{label}/strecke/beginnt-bei-schritt-1", f"Schritt {funnel.get_attribute('data-step')}")
    funnel.locator("label", has_text="Dachinspektion").click()
    # Am Handy steht jede Frage auf einem eigenen Bildschirm. Offene Fragen bekommen einfache Antworten.
    for _ in range(10):
        if funnel.get_attribute("data-step") == "4":
            break
        for group in funnel.locator("[data-choice-group='radio']").all():
            if group.locator("input:checked").count() == 0:
                group.locator("label").first.click()
        place = funnel.get_by_label("Ort oder Postleitzahl")
        if place.count() > 0 and place.input_value().strip() == "":
            place.fill("66564")
        funnel.get_by_role("button", name="Weiter").click()
        page.wait_for_timeout(100)
    estimate = funnel.locator("[data-funnel-estimate]")
    check(funnel.get_attribute("data-step") == "4" and "590" in estimate.inner_text(), f"{label}/strecke/vier-schritte-bis-richtpreis", estimate.inner_text().replace("\n", " ")[:60])
    axe_scan(page, f"{label}/zustand-strecke-schritt-4")
    # Schritt 4 hat zwei Bildschirme: erst Richtpreis mit Angaben, dann Kontaktdaten.
    funnel.get_by_role("button", name="Weiter zu den Kontaktdaten").click()
    page.wait_for_timeout(150)
    axe_scan(page, f"{label}/zustand-strecke-kontakt")
    funnel.get_by_label("Name").fill("Test Person")
    funnel.get_by_label("E-Mail").fill("test@example.com")
    page.wait_for_timeout(3200)
    funnel.locator("button[type='submit']").click()
    page.wait_for_selector("[data-lead-state='preview']")
    check(funnel.locator("[data-lead-state]").inner_text().strip() == PREVIEW_NOTICE, f"{label}/strecke/vorschau-hinweis-statt-versand", funnel.locator("[data-lead-state]").inner_text().strip())
    check(current_slug(page) == "anfrage", f"{label}/strecke/bleibt-auf-der-seite", current_slug(page))
    funnel.get_by_role("button", name="Zurück").click()
    page.wait_for_timeout(100)
    check(funnel.locator("[data-funnel-estimate]").count() == 1, f"{label}/strecke/zurueck-zum-richtpreis", "")
    funnel.get_by_role("button", name="Zurück").click()
    page.wait_for_timeout(100)
    check(funnel.get_attribute("data-step") == "3", f"{label}/strecke/zurueck", f"Schritt {funnel.get_attribute('data-step')}")
    page.close()

    # 4. Hash Navigation über das Menü.
    page = open_page()
    if desktop:
        page.get_by_role("button", name="Leistungen").click()
        axe_scan(page, f"{label}/zustand-menue-offen")
        page.keyboard.press("Escape")
        check(page.locator("#menu-leistungen").is_hidden(), f"{label}/menue/escape-schliesst", "")
        page.get_by_role("button", name="Leistungen").click()
        page.locator("#menu-leistungen").get_by_role("link", name="PV Thermografie").click()
    else:
        page.get_by_role("button", name="Menü").click()
        mobile = page.locator("#mobile-nav")
        mobile.locator("summary", has_text="Leistungen").click()
        axe_scan(page, f"{label}/zustand-menue-offen")
        mobile.get_by_role("link", name="PV Thermografie").click()
    check(wait_slug(page, SERVICE), f"{label}/nav/klick-im-menue", current_slug(page))
    check(page.evaluate("location.hash") == f"#{SERVICE_HASH}", f"{label}/nav/hash-name", page.evaluate("location.hash"))
    check(page.evaluate("window.scrollY") == 0, f"{label}/nav/scrollt-nach-oben", str(page.evaluate("window.scrollY")))
    page.go_back()
    check(wait_slug(page, "index"), f"{label}/nav/zurueck", current_slug(page))
    page.go_forward()
    check(wait_slug(page, SERVICE), f"{label}/nav/vor", current_slug(page))

    # Hauptbutton im ersten Bildschirm einer Leistungsseite: Hash ohne Query String, Leistung vorbelegt.
    # (Die Kopfzeile trägt keinen CTA mehr.)
    page.locator("[data-hero] a[data-intent='calculator']").first.click()
    check(wait_slug(page, "anfrage"), f"{label}/strecke/seite", current_slug(page))
    url = page.evaluate("location.href")
    check(url.endswith("#anfrage") and "?" not in url, f"{label}/strecke/kein-query-string", url.replace(base, ""))
    page.wait_for_selector("[data-feature='funnel']")
    step = page.locator("[data-feature='funnel']").get_attribute("data-step")
    chosen = page.locator("[data-feature='funnel'] aside").inner_text()
    check(step == "2" and "PV Thermografie" in chosen, f"{label}/strecke/leistung-vorbelegt", f"Schritt {step}")

    check(go(page, "preise", "preise"), f"{label}/nav/hash-von-hand", current_slug(page))

    # Umschalter netto und brutto.
    prices = page.locator("[data-block='priceTable'], [data-block='pricing']").first
    if prices.count() > 0:
        before = prices.inner_text()
        prices.get_by_role("button", name="Privat").click()
        page.wait_for_timeout(150)
        after = prices.inner_text()
        check(before != after, f"{label}/preise/umschalter-brutto", "Beträge wechseln")
        prices.get_by_role("button", name="Unternehmen").click()
    else:
        skip(f"{label}/preise/umschalter-brutto", "Seite hat keinen Preisblock")

    # Rechner führt mit Parametern in die Strecke.
    calculator = page.locator("[data-feature='calculator']")
    try:
        calculator.first.wait_for(timeout=3000)
        has_calculator = True
    except Exception:
        has_calculator = False
    if has_calculator:
        page.locator("[data-calculator-result] button").first.click()
        check(wait_slug(page, "anfrage") and page.evaluate("location.href").endswith("#anfrage"), f"{label}/rechner/weiter-in-die-strecke", page.evaluate("location.hash"))
        page.wait_for_selector("[data-feature='funnel']")
        check(page.locator("[data-feature='funnel']").get_attribute("data-step") == "2", f"{label}/rechner/leistung-vorbelegt", "")
        go(page, "preise", "preise")
    else:
        skip(f"{label}/rechner/weiter-in-die-strecke", "Seite hat keinen Block calculator")

    # Reservierter Hash der Vorschau Umgebung: Seite bleibt stehen.
    page.evaluate("location.hash = 'settings'")
    page.wait_for_timeout(200)
    check(current_slug(page) == "preise", f"{label}/nav/reservierter-hash-bleibt", current_slug(page))
    page.evaluate("location.hash = 'comment-12'")
    page.wait_for_timeout(200)
    check(current_slug(page) == "preise", f"{label}/nav/kommentar-hash-bleibt", current_slug(page))

    page.evaluate("location.hash = 'gibt-es-nicht'")
    check(wait_slug(page, "404"), f"{label}/nav/unbekannter-hash-fehlerseite", current_slug(page))

    # Anker auf einer anderen Seite (erster Link mit Anker im Inhalt der Startseite).
    go(page, "", "index")
    anchor_link = page.locator("main a[data-anchor]").first
    if anchor_link.count() > 0:
        anchor = anchor_link.get_attribute("data-anchor")
        target_hash = anchor_link.get_attribute("href")
        anchor_link.click()
        page.wait_for_timeout(900)
        top = page.evaluate("id => document.getElementById(id)?.getBoundingClientRect().top ?? 9999", anchor)
        check(page.evaluate("location.hash") == target_hash and -5 <= top <= 260, f"{label}/nav/anker-auf-anderer-seite", f"{target_hash} #{anchor} oben={round(top)} px")
    else:
        skip(f"{label}/nav/anker-auf-anderer-seite", "Startseite hat keinen Link mit Anker")

    # Kein dauerhaft sichtbarer CTA: an keiner Scrollposition steht ein CTA in einem festen oder klebenden Element.
    for name, hash_name, slug in [("startseite", "", "index"), ("leistung", SERVICE_HASH, SERVICE), ("preise", "preise", "preise"), ("technik", "technik", "technik")]:
        go(page, hash_name, slug)
        page.wait_for_timeout(400)
        check(page.evaluate(HEADER_CTAS) == 0, f"{label}/{name}/kopfzeile-ohne-cta", "")
        yellow = page.evaluate(YELLOW_COUNT)
        check(yellow <= 3, f"{label}/{name}/hoechstens-drei-gelbe-buttons", f"{yellow} gelbe Buttons")
        height = page.evaluate("document.body.scrollHeight")
        found: list[str] = []
        for position in [0, 900, 1700, int(height * 0.25), int(height * 0.5), int(height * 0.75), height]:
            page.evaluate("y => window.scrollTo(0, y)", position)
            page.wait_for_timeout(200)
            found += [f"{position}px: {text}" for text in page.evaluate(PINNED_CTAS)]
        check(not found, f"{label}/{name}/kein-dauerhaft-sichtbarer-cta", " | ".join(found[:3]))
    page.evaluate("window.scrollTo(0, 1200)")
    page.wait_for_timeout(200)
    header_top = page.evaluate("document.querySelector('[data-site-header]').getBoundingClientRect().top")
    check(header_top == 0, f"{label}/kopfzeile/bleibt-stehen", f"oben={header_top}")

    # Formular auf /kontakt: abgefangen, kein Versand, vorgegebener Satz.
    go(page, "kontakt", "kontakt")
    form = page.locator("form[data-form]").first
    if form.count() > 0:
        for field in form.locator("input[required], textarea[required]").all():
            kind = field.get_attribute("type") or "text"
            field.fill("test@example.com" if kind == "email" else "0151 0000000" if kind == "tel" else "Test")
        page.wait_for_timeout(3200)
        form.locator("button[type='submit']").click()
        page.wait_for_selector("[data-lead-state]")
        status = page.locator("[data-lead-state]").inner_text().strip()
        check(status == PREVIEW_NOTICE, f"{label}/formular/vorschau-hinweis", status)
        check(page.evaluate("location.hash") == "#kontakt", f"{label}/formular/kein-seitenwechsel", page.evaluate("location.hash"))
        page.screenshot(path=str(SHOTS / f"preview-{label}-formular.png"), full_page=False)
    else:
        skip(f"{label}/formular", "Kontaktseite zeigt kein Formular")

    # Danke Seite sagt in der Vorschau, dass nichts versendet wird.
    go(page, "anfrage--danke", "anfrage/danke")
    check(PREVIEW_NOTICE in page.locator("[data-preview-notice]").inner_text(), f"{label}/danke/vorschau-hinweis", "")

    # Nach einem Seitenwechsel liegt der Fokus auf dem Inhalt.
    go(page, "", "index")
    page.wait_for_timeout(150)
    check(page.evaluate("document.activeElement?.id") == "inhalt", f"{label}/tastatur/fokus-nach-seitenwechsel", str(page.evaluate("document.activeElement?.id")))
    page.close()

    # Tastatur: Nach dem Laden ist der Sprunglink das erste Ziel und führt zum Inhalt.
    page = open_page()
    page.keyboard.press("Tab")
    focused = page.evaluate("document.activeElement?.textContent?.trim()")
    check(focused == "Zum Inhalt springen", f"{label}/tastatur/sprunglink-zuerst", str(focused))
    outline = page.evaluate("getComputedStyle(document.activeElement).outlineStyle")
    check(outline not in ("none", ""), f"{label}/tastatur/fokus-sichtbar", outline)
    page.keyboard.press("Enter")
    page.wait_for_timeout(150)
    check(page.evaluate("document.activeElement?.id") == "inhalt" and page.evaluate("location.hash") == "", f"{label}/tastatur/sprunglink-fuehrt-zum-inhalt", str(page.evaluate("document.activeElement?.id")))
    page.close()

    check(not console_errors, f"{label}/konsole/keine-fehler", " | ".join(console_errors[:3]))
    check(not external, f"{label}/netz/keine-fremden-hosts", " | ".join(external[:3]))
    check(not failed_requests, f"{label}/netz/keine-fehlgeschlagenen-anfragen", " | ".join(failed_requests[:3]))
    context.close()


if __name__ == "__main__":
    sys.exit(main())
