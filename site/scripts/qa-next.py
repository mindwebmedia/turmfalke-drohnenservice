#!/usr/bin/env python3
"""
Prüft die gebaute Next Hülle im echten Browser.

    npm run build
    npm run qa:next               (= python3 scripts/qa-next.py)

Was geprüft wird:
  * Statuscodes: Seiten 200, unbekannte Adresse 404 mit der Fehlerseite aus content/pages/404.json
  * robots.txt, sitemap.xml, Kopfzeile X-Robots-Tag solange launch false ist
  * Startseite, Leistungsseite und /preise in 390x844 und 1440x900: genau eine H1, kein Überlauf, keine Fehler
  * Navigation über echte Pfade, Parameter der Anfragestrecke als Query (?leistung=...)
  * Formular ohne eingerichteten Versandweg (keine LEAD_* Variablen): Route /api/anfrage antwortet 503 „unconfigured“,
    das Formular behauptet keinen Versand. Der erwartete 503 der Route zählt nicht als Fehler.
  * kein Zugriff auf fremde Hosts
  * Barrierefreiheit mit axe-core, Sprunglink als erstes Ziel der Tastatur

Die Prüfungen hängen nicht an Texten der Inhalte, sondern an Merkmalen der Komponenten (data-page-slug, data-block ...).
Screenshots landen in .qa/. Der Server wird am Ende immer beendet.
"""
from __future__ import annotations

import json
import os
import signal
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / ".qa"
CHROME = "/usr/bin/google-chrome"
SERVICE = "leistungen/pv-thermografie"
VIEWPORTS = [("mobil", 390, 844), ("desktop", 1440, 900)]
PAGES = [("startseite", "/", "index"), ("leistung", f"/{SERVICE}", SERVICE), ("preise", "/preise", "preise")]
AXE_PATHS = ["/", f"/{SERVICE}", "/preise", "/anfrage", "/kontakt", "/ratgeber/pv-thermografie-kosten", "/projekte", "/technik", "/impressum", "/gibt-es-nicht"]

results: list[tuple[bool, str, str]] = []
AXE_SOURCE = (ROOT / "node_modules" / "axe-core" / "axe.min.js").read_text(encoding="utf8")
AXE_RUN = """async () => {
  const result = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
  return result.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length, sample: v.nodes[0].html.slice(0, 120) }));
}"""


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


def fetch(url: str, data: bytes | None = None, headers: dict[str, str] | None = None) -> tuple[int, dict[str, str], str]:
    request = urllib.request.Request(url, data=data, headers={"User-Agent": "qa", **(headers or {})}, method="POST" if data is not None else "GET")
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(request, timeout=20) as response:
            return response.status, {key.lower(): value for key, value in response.headers.items()}, response.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as error:
        return error.code, {key.lower(): value for key, value in error.headers.items()}, error.read().decode("utf-8", "replace")


def wait_for_server(base: str, timeout: float = 40.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            fetch(f"{base}/robots.txt")
            return
        except Exception:
            time.sleep(0.3)
    raise RuntimeError("Next Server startet nicht")


def expected_api_error(message) -> bool:
    """Der Browser meldet den gewollten 503 der Route /api/anfrage (kein Versandweg im Test) als Fehler in der Konsole."""
    location = getattr(message, "location", None) or {}
    return "status of 503" in message.text and str(location.get("url", "")).endswith("/api/anfrage")


def current_slug(page: Page) -> str:
    return page.evaluate("document.querySelector('[data-page-slug]')?.getAttribute('data-page-slug') ?? ''")


def main() -> int:
    if not (ROOT / ".next" / "BUILD_ID").exists():
        print("FAIL\t.next\tfehlt. Bitte zuerst: npm run build")
        return 1
    SHOTS.mkdir(exist_ok=True)
    port = free_port()
    base = f"http://127.0.0.1:{port}"
    env = {**os.environ, "NEXT_TELEMETRY_DISABLED": "1", "PORT": str(port), "HOSTNAME": "127.0.0.1"}
    # Ohne Versandweg: Die Route soll ehrlich „unconfigured“ melden.
    for key in ("LEAD_WEBHOOK_URL", "LEAD_WEBHOOK_SECRET", "RESEND_API_KEY", "LEAD_TO_EMAIL", "LEAD_FROM_EMAIL"):
        env.pop(key, None)
    env["LEAD_RATE_LIMIT"] = "50"
    server = subprocess.Popen(
        ["node", "scripts/next.mjs", "start", "-p", str(port), "-H", "127.0.0.1"],
        cwd=str(ROOT),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        start_new_session=True,
    )
    try:
        wait_for_server(base)
        http_checks(base)
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox"])
            try:
                for label, width, height in VIEWPORTS:
                    run_viewport(browser, base, label, width, height)
            finally:
                browser.close()
    finally:
        try:
            os.killpg(os.getpgid(server.pid), signal.SIGTERM)
        except ProcessLookupError:
            pass
        try:
            server.wait(timeout=8)
        except subprocess.TimeoutExpired:
            os.killpg(os.getpgid(server.pid), signal.SIGKILL)

    failed = [item for item in results if not item[0]]
    print("\t".join(["QA", f"pruefungen={len(results)}", f"fehler={len(failed)}", f"screenshots={SHOTS.relative_to(ROOT)}/"]))
    return 1 if failed else 0


def http_checks(base: str) -> None:
    for path in ["/", f"/{SERVICE}", "/drohnenservice-saarbruecken", "/ratgeber/pv-thermografie-kosten", "/anfrage/danke", "/impressum"]:
        status, headers, body = fetch(base + path)
        check(status == 200, f"http{path}/status", str(status))
        if path == "/":
            check("noindex" in headers.get("x-robots-tag", ""), "http/x-robots-tag", headers.get("x-robots-tag", "fehlt"))
            check(body.count("<h1") == 1, "http/startseite/h1-im-html", str(body.count("<h1")))
            check('<html lang="de"' in body, "http/startseite/sprache", "")
    status, _, body = fetch(base + "/gibt-es-nicht")
    check(status == 404, "http/unbekannt/status-404", str(status))
    check('data-page-type="notFound"' in body and body.count("<h1") == 1, "http/unbekannt/fehlerseite-aus-inhalt", "")
    status, _, body = fetch(base + "/leistungen/gibt-es-nicht")
    check(status == 404, "http/unbekannt-tief/status-404", str(status))
    status, _, body = fetch(base + "/robots.txt")
    check(status == 200 and "Disallow: /" in body, "http/robots.txt", body.strip().replace("\n", " | ")[:80])
    status, _, body = fetch(base + "/sitemap.xml")
    check(status == 200 and body.count("<loc>") >= 40 and "/anfrage/danke" not in body, "http/sitemap.xml", f"{body.count('<loc>')} Adressen")
    # Route der Formulare: GET gibt es nicht, POST ohne Versandweg meldet „unconfigured“, nie einen Versand.
    status, _, _ = fetch(base + "/api/anfrage")
    check(status == 405, "http/api-anfrage/get-405", str(status))
    lead = json.dumps({"kind": "message", "fields": {"name": "Test Person", "email": "test@example.com", "nachricht": "Test"}, "meta": {"path": "/kontakt", "honeypot": "", "elapsedMs": 5000}}).encode()
    status, headers, body = fetch(base + "/api/anfrage", lead, {"Content-Type": "application/json", "Origin": base})
    check(status == 503 and '"unconfigured"' in body and headers.get("cache-control", "").startswith("no-store"), "http/api-anfrage/ohne-versandweg-503", f"{status} {body[:80]}")
    status, _, body = fetch(base + "/api/anfrage", b"{}", {"Content-Type": "application/json", "Origin": base})
    check(status == 400 and '"error"' in body, "http/api-anfrage/pruefung-400", f"{status} {body[:80]}")


def run_viewport(browser, base: str, label: str, width: int, height: int) -> None:
    context = browser.new_context(viewport={"width": width, "height": height}, locale="de-DE")
    # Sicherheit: Der Test lässt nichts nach außen. Anfragen an fremde Hosts werden gemeldet und abgebrochen.
    context.route(lambda url: not url.startswith((base, "data:", "blob:")), lambda route: route.abort())
    console_errors: list[str] = []
    external: list[str] = []
    failed_requests: list[str] = []
    desktop = width >= 1024

    def attach(page: Page) -> None:
        page.on("console", lambda message: console_errors.append(f"{message.type}: {message.text}") if message.type in ("error", "warning") and not expected_api_error(message) else None)
        page.on("pageerror", lambda error: console_errors.append(f"pageerror: {error}"))
        page.on("request", lambda request: external.append(request.url) if not request.url.startswith((base, "data:", "blob:")) else None)
        page.on("response", lambda response: failed_requests.append(f"{response.url} ({response.status})") if response.status >= 400 and not (response.url.endswith("/api/anfrage") and response.status == 503) else None)

    for name, path, slug in PAGES:
        page = context.new_page()
        attach(page)
        page.goto(base + path, wait_until="networkidle")
        check(current_slug(page) == slug, f"{label}/{name}/seite-geladen", current_slug(page))
        count = page.locator("h1").count()
        check(count == 1, f"{label}/{name}/h1", f"{count} H1: {page.locator('h1').first.inner_text().strip()[:60]}")
        overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(overflow <= 0, f"{label}/{name}/kein-ueberlauf", f"{overflow} px")
        page.screenshot(path=str(SHOTS / f"next-{label}-{name}.png"), full_page=True)
        page.close()

    # Barrierefreiheit und Tastatur. Die Fehlerseite liefert absichtlich 404, deshalb ohne Netzprüfung.
    page = context.new_page()
    page.on("pageerror", lambda error: console_errors.append(f"pageerror: {error}"))
    for path in AXE_PATHS:
        page.goto(base + path, wait_until="networkidle")
        axe_scan(page, f"{label}{path if path != '/' else '/startseite'}")
    page.goto(base + "/", wait_until="networkidle")
    page.keyboard.press("Tab")
    check(page.evaluate("document.activeElement?.textContent?.trim()") == "Zum Inhalt springen", f"{label}/tastatur/sprunglink-zuerst", "")
    page.keyboard.press("Enter")
    page.wait_for_timeout(150)
    check(page.evaluate("document.activeElement?.id") == "inhalt", f"{label}/tastatur/sprunglink-fuehrt-zum-inhalt", str(page.evaluate("document.activeElement?.id")))
    page.close()

    # Navigation über das Menü, dann Hauptbutton im ersten Bildschirm mit vorbelegter Leistung (die Kopfzeile hat keinen CTA).
    page = context.new_page()
    attach(page)
    page.goto(base + "/", wait_until="networkidle")
    if desktop:
        page.get_by_role("button", name="Leistungen").click()
        page.locator("#menu-leistungen").get_by_role("link", name="PV Thermografie").click()
    else:
        page.get_by_role("button", name="Menü").click()
        mobile = page.locator("#mobile-nav")
        mobile.locator("summary", has_text="Leistungen").click()
        mobile.get_by_role("link", name="PV Thermografie").click()
    page.wait_for_url(f"**/{SERVICE}")
    check(current_slug(page) == SERVICE, f"{label}/nav/klick-im-menue", page.url.replace(base, ""))

    check(page.locator("[data-site-header] [data-intent], [data-sticky-bar]").count() == 0, f"{label}/kopfzeile-ohne-cta", "")
    page.locator("[data-hero] a[data-intent='calculator']").first.click()
    page.wait_for_url("**/anfrage?leistung=pv-thermografie")
    page.wait_for_selector("[data-feature='funnel']")
    step = page.locator("[data-feature='funnel']").get_attribute("data-step")
    check(step == "2", f"{label}/strecke/leistung-als-query", page.url.replace(base, "") + f", Schritt {step}")

    page.goto(base + "/preise", wait_until="networkidle")
    prices = page.locator("[data-block='priceTable'], [data-block='pricing']").first
    if prices.count() > 0:
        before = prices.inner_text()
        prices.get_by_role("button", name="Privat").click()
        page.wait_for_timeout(150)
        check(before != prices.inner_text(), f"{label}/preise/umschalter-brutto", "Beträge wechseln")
        prices.get_by_role("button", name="Unternehmen").click()
    else:
        skip(f"{label}/preise/umschalter-brutto", "Seite hat keinen Preisblock")

    calculator = page.locator("[data-feature='calculator']")
    try:
        calculator.first.wait_for(timeout=3000)
        has_calculator = True
    except Exception:
        has_calculator = False
    if has_calculator:
        page.locator("[data-calculator-result] button").first.click()
        page.wait_for_url("**/anfrage?**")
        check("leistung=" in page.url and "kunde=unternehmen" in page.url, f"{label}/rechner/weiter-in-die-strecke", page.url.replace(base, ""))
    else:
        skip(f"{label}/rechner/weiter-in-die-strecke", "Seite hat keinen Block calculator")

    page.goto(base + "/kontakt", wait_until="networkidle")
    form = page.locator("form[data-form]").first
    if form.count() > 0:
        for field in form.locator("input[required], textarea[required]").all():
            kind = field.get_attribute("type") or "text"
            field.fill("test@example.com" if kind == "email" else "0151 0000000" if kind == "tel" else "Test")
        page.wait_for_timeout(3200)
        form.locator("button[type='submit']").click()
        page.wait_for_selector("[data-lead-state]")
        state = page.locator("[data-lead-state]").get_attribute("data-lead-state")
        check(state == "unconfigured", f"{label}/formular/ohne-versandweg-ehrlicher-hinweis", str(state))
        check(page.locator("[data-lead-state] a[href^='tel:']").count() == 1, f"{label}/formular/telefon-als-ausweg", "")
        check(page.url.endswith("/kontakt"), f"{label}/formular/kein-seitenwechsel", page.url.replace(base, ""))
    else:
        skip(f"{label}/formular", "Kontaktseite zeigt kein Formular")

    page.close()
    check(not console_errors, f"{label}/konsole/keine-fehler", " | ".join(console_errors[:3]))
    check(not external, f"{label}/netz/keine-fremden-hosts", " | ".join(external[:3]))
    check(not failed_requests, f"{label}/netz/keine-fehlgeschlagenen-anfragen", " | ".join(failed_requests[:3]))
    context.close()


if __name__ == "__main__":
    sys.exit(main())
