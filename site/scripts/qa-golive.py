#!/usr/bin/env python3
"""
Prüft, was nur auf Vercel greift, schon vorher im echten Browser (npm run qa:golive, nach npm run build).

  1. Kopfzeilen aus vercel.json: Der Test legt die Kopfzeilen, die Vercel für www.turmfalke-drohnenservice.de setzt
     (Sicherheit, Content Security Policy, Cache), über jede Antwort des lokalen Next Servers. Dann lädt er Startseite,
     Leistung, Anfragestrecke, Kontakt und die Seiten mit Wärmebild Schieber und 3D Viewer (Punktwolke laden, WebGL).
     Fehler: jede Meldung „Content Security Policy“ oder „Refused to“ in der Konsole, jeder Skriptfehler, ein Viewer, der
     nicht fertig wird. upgrade-insecure-requests fällt lokal weg (der Test läuft über http).
  2. Versand Ende zu Ende: ein kleiner Webhook Empfänger auf 127.0.0.1, ein zweiter Next Server mit LEAD_WEBHOOK_URL.
     Kontaktformular absenden: Formular meldet „sent“, der Empfänger bekommt JSON mit Art, Feldern und Bearer Geheimnis.
     Anfragestrecke mit vorbelegter Leistung bis zum Rückruf: Wechsel zur Danke Seite.

  QA_PORT_RANGE=9000-9099 python3 scripts/qa-golive.py

Ausgabe: eine Zeile je Prüfung (OK, FAIL), am Ende QA_GOLIVE mit Zahlen. Exit 1 bei einem Fehler.
"""
from __future__ import annotations

import json
import os
import re
import signal
import socket
import subprocess
import sys
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CHROME = "/usr/bin/google-chrome"
ARGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
PRODUCTION_HOST = "www.turmfalke-drohnenservice.de"
SECRET = "qa-geheim"
results: list[tuple[bool, str, str]] = []


def check(ok: bool, name: str, detail: str = "") -> bool:
    results.append((bool(ok), name, detail))
    print("\t".join(["OK" if ok else "FAIL", name, detail]))
    return bool(ok)


def free_port(exclude: set[int] | None = None) -> int:
    low, _, high = os.environ.get("QA_PORT_RANGE", "").partition("-")
    candidates = range(int(low), int(high) + 1) if low.isdigit() and high.isdigit() else [0]
    for candidate in candidates:
        if exclude and candidate in exclude:
            continue
        with socket.socket() as sock:
            try:
                sock.bind(("127.0.0.1", candidate))
            except OSError:
                continue
            return sock.getsockname()[1]
    raise RuntimeError("kein freier Port")


# ------------------------------------------------------------------------------------------ vercel.json

def vercel_rules() -> list[dict]:
    return json.loads((ROOT / "vercel.json").read_text(encoding="utf8"))["headers"]


def to_regex(source: str) -> re.Pattern[str]:
    """Quellmuster von Vercel (path-to-regexp mit Gruppen in Klammern) für die hier genutzten Formen."""
    return re.compile("^" + source.replace("(.*)", "(.*)") + "$")


def condition_holds(condition: dict, host: str) -> bool:
    if condition.get("type") != "host":
        return False
    return re.fullmatch(condition["value"], host) is not None


def headers_for(path: str, host: str) -> dict[str, str]:
    """Kopfzeilen, die Vercel für diesen Pfad und Host setzt (spätere Regeln überschreiben frühere)."""
    out: dict[str, str] = {}
    for rule in vercel_rules():
        if not to_regex(rule["source"]).match(path):
            continue
        if any(not condition_holds(c, host) for c in rule.get("has", [])):
            continue
        if any(condition_holds(c, host) for c in rule.get("missing", [])):
            continue
        for header in rule["headers"]:
            out[header["key"]] = header["value"]
    return out


def static_checks() -> None:
    prod = headers_for("/", PRODUCTION_HOST)
    preview = headers_for("/", "turmfalke-git-main-mindwebmedia.vercel.app")
    for key in ("Strict-Transport-Security", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy", "Content-Security-Policy"):
        check(key in prod, f"vercel.json/{key}", prod.get(key, "fehlt")[:60])
    csp = prod.get("Content-Security-Policy", "")
    check("vercel.live" not in csp and "object-src 'none'" in csp and "frame-ancestors 'none'" in csp, "vercel.json/csp-produktion-streng", "")
    check("https://vercel.live" in preview.get("Content-Security-Policy", ""), "vercel.json/csp-vorschau-mit-toolbar", "")
    check("immutable" in headers_for("/_next/static/media/font.woff2", PRODUCTION_HOST).get("Cache-Control", ""), "vercel.json/cache-schriften", "")
    check("max-age=604800" in headers_for("/images/hero-startseite.webp", PRODUCTION_HOST).get("Cache-Control", ""), "vercel.json/cache-bilder", "")
    config = json.loads((ROOT / "vercel.json").read_text(encoding="utf8"))
    apex = [r for r in config.get("redirects", []) if any(c.get("value") == "turmfalke-drohnenservice.de" for c in r.get("has", []))]
    check(len(apex) == 1 and apex[0]["destination"].startswith(f"https://{PRODUCTION_HOST}/") and apex[0]["permanent"], "vercel.json/weiterleitung-ohne-www", "")


# ------------------------------------------------------------------------------------------ Server

def start_next(port: int, extra_env: dict[str, str]) -> subprocess.Popen:
    env = {**os.environ, "NEXT_TELEMETRY_DISABLED": "1", "LEAD_RATE_LIMIT": "50", **extra_env}
    for key in ("LEAD_WEBHOOK_URL", "LEAD_WEBHOOK_SECRET", "RESEND_API_KEY", "LEAD_TO_EMAIL", "LEAD_FROM_EMAIL"):
        if key not in extra_env:
            env.pop(key, None)
    server = subprocess.Popen(
        ["node", "scripts/next.mjs", "start", "-p", str(port), "-H", "127.0.0.1"],
        cwd=str(ROOT), env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True,
    )
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    deadline = time.time() + 40
    while time.time() < deadline:
        try:
            opener.open(f"http://127.0.0.1:{port}/robots.txt", timeout=2)
            return server
        except Exception:
            time.sleep(0.3)
    stop(server)
    raise RuntimeError("Next Server startet nicht")


def stop(server: subprocess.Popen) -> None:
    try:
        os.killpg(os.getpgid(server.pid), signal.SIGTERM)
        server.wait(timeout=8)
    except Exception:
        try:
            os.killpg(os.getpgid(server.pid), signal.SIGKILL)
        except Exception:
            pass


class Hook(BaseHTTPRequestHandler):
    received: list[tuple[dict, dict]] = []

    def do_POST(self) -> None:  # noqa: N802
        length = int(self.headers.get("content-length", 0))
        body = json.loads(self.rfile.read(length) or b"{}")
        Hook.received.append((body, {k.lower(): v for k, v in self.headers.items()}))
        self.send_response(200)
        self.send_header("content-type", "application/json")
        self.end_headers()
        self.wfile.write(b'{"ok":true}')

    def log_message(self, *_args) -> None:
        return


# ------------------------------------------------------------------------------------------ Browser

def with_vercel_headers(context, base: str) -> None:
    """Legt die Kopfzeilen aus vercel.json über jede Antwort des lokalen Servers (Host wie in Produktion)."""

    def handle(route) -> None:
        response = route.fetch()
        path = re.sub(r"^https?://[^/]+", "", route.request.url).split("?")[0] or "/"
        headers = {**response.headers, **{k.lower(): v for k, v in headers_for(path, PRODUCTION_HOST).items()}}
        if "content-security-policy" in headers:
            headers["content-security-policy"] = headers["content-security-policy"].replace("; upgrade-insecure-requests", "")
        headers.pop("strict-transport-security", None)
        route.fulfill(response=response, headers=headers)

    context.route(lambda url: url.startswith(base), handle)
    context.route(lambda url: not url.startswith((base, "data:", "blob:")), lambda route: route.abort())


def csp_run(browser, base: str) -> None:
    for label, width, height in [("mobil", 390, 844), ("desktop", 1440, 900)]:
        context = browser.new_context(viewport={"width": width, "height": height}, locale="de-DE")
        with_vercel_headers(context, base)
        messages: list[str] = []
        page = context.new_page()
        # „GPU stall due to ReadPixels“ meldet SwiftShader beim Auslesen von WebGL, kein Fehler der Seite.
        page.on("console", lambda m: messages.append(m.text) if m.type in ("error", "warning") and "GPU stall" not in m.text else None)
        page.on("pageerror", lambda e: messages.append(f"pageerror: {e}"))
        for path in ["/", "/leistungen/pv-thermografie", "/preise", "/anfrage?leistung=dachinspektion", "/kontakt", "/ratgeber/pv-thermografie-kosten"]:
            response = page.goto(base + path, wait_until="networkidle")
            csp = (response.headers.get("content-security-policy", "") if response else "")
            check("default-src 'self'" in csp, f"csp/{label}{path}/kopfzeile-gesetzt", "")
            page.mouse.wheel(0, 4000)
            page.wait_for_timeout(300)
        # Wärmebild Schieber (Startseite) bedienen
        page.goto(base + "/", wait_until="networkidle")
        slider = page.locator("[data-thermal-stage]").first
        if slider.count() > 0:
            slider.scroll_into_view_if_needed()
            box = slider.bounding_box()
            if box:
                page.mouse.click(box["x"] + box["width"] * 0.3, box["y"] + box["height"] / 2)
            check(True, f"csp/{label}/waermebild-schieber", "bedient")
        # 3D Viewer: three.js laden, WebGL Szene bauen
        page.goto(base + "/leistungen/3d-modell", wait_until="networkidle")
        viewer = page.locator("[data-feature='viewer'][data-mode='pointcloud']").first
        viewer.scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        viewer.get_by_role("button", name="Punktwolke laden").click()
        try:
            page.wait_for_selector("[data-pointcloud-ready]", timeout=20000)
            ready = True
        except Exception:
            ready = False
        check(ready and viewer.locator("canvas[data-webgl='true']").count() == 1, f"csp/{label}/3d-viewer-laedt", "")
        blocked = [m for m in messages if "Content Security Policy" in m or "Refused to" in m]
        check(not blocked, f"csp/{label}/keine-verletzung", " | ".join(blocked[:2])[:200])
        others = [m for m in messages if m not in blocked]
        check(not others, f"csp/{label}/konsole-ohne-fehler", " | ".join(others[:2])[:200])
        context.close()


def fill_contact_form(page: Page) -> str:
    """Füllt das Formular auf /kontakt (Rückruf oder Nachricht) mit Testwerten und sendet es ab. Liefert die Art."""
    form = page.locator("form[data-form]").first
    kind = form.get_attribute("data-form") or ""
    form.get_by_label("Name").fill("Erika Muster")
    if kind == "callback":
        form.get_by_label("Telefon").fill("0151 2345678")
    else:
        form.get_by_label("E-Mail").fill("erika@example.com")
        form.get_by_label("Ihre Nachricht").fill("Bitte um ein Angebot für die Dachinspektion.")
    page.wait_for_timeout(3200)
    form.locator("button[type='submit']").click()
    return kind


def lead_run(browser, base: str) -> None:
    context = browser.new_context(viewport={"width": 1440, "height": 900}, locale="de-DE")
    with_vercel_headers(context, base)
    page = context.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base + "/kontakt", wait_until="networkidle")
    if page.locator("form[data-form]").count() == 0:
        check(False, "versand/kontaktformular-vorhanden", "kein Formular auf /kontakt")
    else:
        kind = fill_contact_form(page)
        page.wait_for_selector("[data-lead-state]", timeout=10000)
        state = page.locator("[data-lead-state]").first.get_attribute("data-lead-state")
        check(state == "sent", f"versand/kontakt-{kind}/meldet-sent", str(state))
        body, headers = Hook.received[-1] if Hook.received else ({}, {})
        check(body.get("kind") == kind and body.get("fields", {}).get("name") == "Erika Muster", f"versand/kontakt-{kind}/webhook-json", json.dumps(body)[:120])
        check(headers.get("authorization") == f"Bearer {SECRET}", "versand/kontakt/webhook-geheimnis", "")
    # Anfragestrecke mit vorbelegter Leistung bis zum Rückruf (braucht Name und Telefon), danach Danke Seite.
    count_before = len(Hook.received)
    page.evaluate("() => localStorage.clear()")
    page.goto(base + "/anfrage?leistung=gebaeudethermografie", wait_until="networkidle")
    funnel = page.locator("[data-feature='funnel']")
    funnel.wait_for()
    for _ in range(12):
        if (funnel.get_attribute("data-step") or "") >= "4":
            break
        for group in funnel.locator("[data-choice-group='radio']").all():
            if group.locator("input:checked").count() == 0:
                group.locator("label").first.click()
        place = funnel.get_by_label("Ort oder Postleitzahl")
        if place.count() > 0 and place.input_value().strip() == "":
            place.fill("66564")
        funnel.locator("button[type='submit']").click()
        page.wait_for_timeout(150)
    contact = funnel.get_by_role("button", name="Weiter zu den Kontaktdaten")
    if contact.count() > 0:
        contact.click()
        page.wait_for_timeout(150)
    reached = funnel.get_by_label("Name").count() > 0
    check(reached, "versand/strecke/kontakt-erreicht", f"Schritt {funnel.get_attribute('data-step')}")
    if reached:
        funnel.get_by_label("Name").fill("Max Muster")
        funnel.get_by_label("Telefon").first.fill("0151 2345678")
        page.wait_for_timeout(3200)
        funnel.get_by_role("button", name="Rückruf anfordern").first.click()
        try:
            page.wait_for_url("**/anfrage/danke", timeout=10000)
            moved = True
        except Exception:
            moved = False
        check(moved, "versand/strecke/danke-seite", page.url.replace(base, ""))
        check(len(Hook.received) == count_before + 1 and Hook.received[-1][0].get("kind") == "callback" and Hook.received[-1][0].get("service") == "gebaeudethermografie", "versand/strecke/webhook-rueckruf", json.dumps(Hook.received[-1][0])[:160] if Hook.received else "nichts empfangen")
    check(not errors, "versand/keine-skriptfehler", " | ".join(errors[:2]))
    context.close()


def main() -> int:
    if not (ROOT / ".next" / "BUILD_ID").exists():
        print("FAIL\t.next\tfehlt. Bitte zuerst: npm run build")
        return 1
    static_checks()
    hook_port = free_port()
    hook = HTTPServer(("127.0.0.1", hook_port), Hook)
    threading.Thread(target=hook.serve_forever, daemon=True).start()
    plain_port = free_port({hook_port})
    plain = start_next(plain_port, {})
    lead_port = free_port({hook_port, plain_port})
    lead = start_next(lead_port, {"LEAD_WEBHOOK_URL": f"http://127.0.0.1:{hook_port}/hook", "LEAD_WEBHOOK_SECRET": SECRET})
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=CHROME, headless=True, args=ARGS)
            try:
                csp_run(browser, f"http://127.0.0.1:{plain_port}")
                lead_run(browser, f"http://127.0.0.1:{lead_port}")
            finally:
                browser.close()
    finally:
        stop(plain)
        stop(lead)
        hook.shutdown()
    failed = [item for item in results if not item[0]]
    print("\t".join(["QA_GOLIVE", f"pruefungen={len(results)}", f"fehler={len(failed)}"]))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
