#!/usr/bin/env python3
"""
Prüft und fotografiert die interaktiven Teile in der gebauten Vorschau (preview-dist):
Rechner, Anfragestrecke (auch Kitzrettung und Fehlermeldungen), Wärmebild Schieber, Punktwolke (WebGL über SwiftShader).

    npm run build:preview
    python3 scripts/qa-interaktiv.py            alles
    python3 scripts/qa-interaktiv.py rechner    nur ein Teil (rechner, strecke, kitz, schieber, punktwolke)

Screenshots: .qa/interaktiv/. Jede Prüfung eine Zeile (OK oder FAIL), am Ende eine Zeile QA mit den Zahlen.
Der lokale Server wird am Ende immer beendet. Nichts geht nach außen (fremde Hosts werden abgebrochen und gemeldet).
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
SHOTS = ROOT / ".qa" / "interaktiv"
CHROME = "/usr/bin/google-chrome"
ARGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
VIEWPORTS = [("mobil", 390, 844), ("desktop", 1440, 900)]
PREVIEW_NOTICE = "Vorschau: Die Anfrage wird hier nicht versendet."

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


def axe_scan(page: Page, name: str) -> None:
    """Barrierefreiheit mit axe-core im aktuellen Zustand (WCAG A und AA, dazu bewährte Regeln)."""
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


def go(page: Page, hash_name: str, slug: str) -> None:
    page.evaluate("name => { location.hash = name }", hash_name)
    page.wait_for_function("slug => document.querySelector('[data-page-slug]')?.getAttribute('data-page-slug') === slug", arg=slug, timeout=8000)
    page.wait_for_timeout(250)


def shot(page: Page, name: str, locator=None) -> None:
    path = str(SHOTS / f"{name}.png")
    if locator is not None:
        locator.scroll_into_view_if_needed()
        page.wait_for_timeout(150)
        locator.screenshot(path=path)
    else:
        page.screenshot(path=path, full_page=False)


def step_of(page: Page) -> str:
    return page.locator("[data-feature='funnel']").get_attribute("data-step") or ""


def answer_screen(page: Page) -> None:
    """Beantwortet die offenen Fragen des aktuellen Bildschirms mit einfachen Werten."""
    funnel = page.locator("[data-feature='funnel']")
    for group in funnel.locator("[data-choice-group='radio']").all():
        if group.locator("input:checked").count() == 0:
            group.locator("label").first.click()
    place = funnel.get_by_label("Ort oder Postleitzahl")
    if place.count() > 0 and place.input_value().strip() == "":
        place.fill("66564")


def advance(page: Page, target: int, label: str, shoot: bool = False, limit: int = 12) -> None:
    """Klickt „Weiter“, bis der gewünschte Schritt erreicht ist. Fotografiert auf Wunsch jeden Bildschirm."""
    funnel = page.locator("[data-feature='funnel']")
    for count in range(limit):
        if int(step_of(page)) >= target:
            return
        answer_screen(page)
        if shoot:
            shot(page, f"{label}-bildschirm-{count + 1:02d}-schritt-{step_of(page)}", funnel.locator("form"))
        funnel.locator("button[type='submit']").click()
        page.wait_for_timeout(120)


def run(browser, base: str, label: str, width: int, height: int, parts: set[str]) -> None:
    context = browser.new_context(viewport={"width": width, "height": height}, locale="de-DE", device_scale_factor=1)
    context.route(lambda url: not url.startswith((base, "data:", "blob:")), lambda route: route.abort())
    errors: list[str] = []
    external: list[str] = []
    page = context.new_page()
    # „GPU stall due to ReadPixels“ meldet SwiftShader, wenn Playwright ein WebGL Bild für den Screenshot ausliest. Das ist kein Fehler der Seite.
    page.on("console", lambda message: errors.append(f"{message.type}: {message.text}") if message.type in ("error", "warning") and "GPU stall due to ReadPixels" not in message.text else None)
    page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
    page.on("request", lambda request: external.append(request.url) if not request.url.startswith((base, "data:", "blob:")) else None)
    page.goto(f"{base}/index.html", wait_until="networkidle")
    page.wait_for_selector("h1")
    page.add_init_script("window.__tracked = []")

    if "rechner" in parts:
        run_calculator(page, label)
    if "strecke" in parts:
        run_funnel(page, label)
    if "kitz" in parts:
        run_kitz(page, label)
    if "schieber" in parts:
        run_slider(page, label)
    if "punktwolke" in parts:
        run_pointcloud(page, label)

    check(not errors, f"{label}/konsole/keine-fehler", " | ".join(errors[:3]))
    check(not external, f"{label}/netz/keine-fremden-hosts", " | ".join(external[:3]))
    context.close()


def run_calculator(page: Page, label: str) -> None:
    go(page, "preise", "preise")
    calc = page.locator("[data-feature='calculator']").first
    calc.wait_for(timeout=8000)
    calc.scroll_into_view_if_needed()
    result = calc.locator("[data-calculator-result]")
    check("690" in result.inner_text(), f"{label}/rechner/startwert-pv", result.inner_text().replace("\n", " ")[:80])
    shot(page, f"{label}-rechner-preise-start", calc)

    # PV Check Privat bis 30 kWp (Entscheidung von Joel vom 06.12.2026): Einfamilienhaus mit 10 kWp, 399 € brutto.
    calc.locator("[data-preset='einfamilienhaus']").click()
    page.wait_for_timeout(200)
    check("335,29" in result.inner_text(), f"{label}/rechner/pv-privat-netto", result.inner_text().replace("\n", " ")[:80])
    calc.get_by_role("button", name="Privat").click()
    page.wait_for_timeout(200)
    check("399" in result.inner_text() and "inkl. USt." in result.inner_text(), f"{label}/rechner/pv-privat-brutto", result.inner_text().replace("\n", " ")[:80])
    calc.get_by_role("button", name="Unternehmen").click()

    # Dachinspektion mit Schnellwahl, Wärmebild und Postleitzahl in Zone 2.
    calc.locator("label", has_text="Dachinspektion").click()
    calc.locator("[data-preset='halle']").click()
    calc.locator("label", has_text="Wärmebild dazu").click()
    calc.get_by_label("Ort oder Postleitzahl").fill("54290")
    page.wait_for_timeout(500)
    text = result.inner_text()
    # 590 + 1.000 m² * 0,40 € + 150 € Wärmebild + 60 € Anfahrt Zone 2 (Trier, etwa 70 km) = 1.200 €
    check("1.200" in text and "anfahrt" in text.lower(), f"{label}/rechner/dach-halle-waermebild-trier", text.replace("\n", " ")[:120])
    shot(page, f"{label}-rechner-dach-trier", calc)
    axe_scan(page, f"{label}/rechner/zustand-dach")

    # Brutto über den Umschalter.
    calc.get_by_role("button", name="Privat").click()
    page.wait_for_timeout(200)
    check("1.428" in result.inner_text() and "inkl. USt." in result.inner_text(), f"{label}/rechner/brutto", result.inner_text().replace("\n", " ")[:80])
    calc.get_by_role("button", name="Unternehmen").click()

    # Gebäudethermografie: Gebäudeart, große Objekte „auf Anfrage“.
    calc.locator("label", has_text="Gebäudethermografie").click()
    calc.locator("label", has_text="Halle, Wohnanlage").click()
    page.wait_for_timeout(200)
    text = result.inner_text()
    check("ab" in text and "auf Anfrage" in text, f"{label}/rechner/gebaeude-gross-auf-anfrage", text.replace("\n", " ")[:120])
    shot(page, f"{label}-rechner-gebaeude-gross", calc)

    # Kitzrettung: kostenlos.
    calc.locator("label", has_text="Wild und Landwirtschaft").click()
    calc.locator("label", has_text="Kitzrettung").click()
    page.wait_for_timeout(200)
    check("kostenlos" in result.inner_text(), f"{label}/rechner/kitz-kostenlos", "")

    # Mobil: Preiszeile bleibt sichtbar.
    if label == "mobil":
        calc.locator("label", has_text="PV Thermografie").click()
        calc.locator("[data-preset='halle']").scroll_into_view_if_needed()
        page.wait_for_timeout(200)
        bar = calc.locator("[data-calculator-bar]")
        box = bar.bounding_box()
        check(box is not None and box["y"] + box["height"] <= 845, f"{label}/rechner/preiszeile-sichtbar", str(box))
        shot(page, f"{label}-rechner-preiszeile")

    # Weiter in die Strecke mit allen Angaben.
    calc.locator("label", has_text="PV Thermografie").click()
    calc.locator("[data-preset='halle']").click()
    calc.get_by_label("Ort oder Postleitzahl").fill("66117")
    result.locator("button").first.click()
    page.wait_for_function("() => document.querySelector('[data-page-slug]')?.getAttribute('data-page-slug') === 'anfrage'", timeout=8000)
    page.wait_for_selector("[data-feature='funnel']")
    check(step_of(page) == "2", f"{label}/rechner/strecke-schritt-2", step_of(page))
    value = page.locator("[data-feature='funnel'] [data-quantity] input[type='text']").input_value()
    check(value == "500", f"{label}/rechner/menge-uebernommen", value)
    advance(page, 4, f"{label}-rechner-strecke")
    estimate = page.locator("[data-funnel-estimate]").inner_text()
    check("1.290" in estimate, f"{label}/rechner/strecke-richtpreis-gleich", estimate.replace("\n", " ")[:100])


def run_funnel(page: Page, label: str) -> None:
    page.evaluate("() => localStorage.clear()")
    go(page, "", "index")
    go(page, "anfrage", "anfrage")
    funnel = page.locator("[data-feature='funnel']")
    funnel.wait_for()
    check(step_of(page) == "1", f"{label}/strecke/start-schritt-1", step_of(page))
    shot(page, f"{label}-strecke-01-start")

    # Fehler ohne Auswahl: Meldung am Feld, Fokus in der Gruppe.
    funnel.locator("button[type='submit']").click()
    page.wait_for_timeout(150)
    error = funnel.locator("[data-field-error]").first
    check(error.count() > 0 and "Leistung" in error.inner_text(), f"{label}/strecke/fehler-am-feld", error.inner_text() if error.count() else "")
    focused = page.evaluate("document.activeElement?.closest('[data-field]')?.dataset.field")
    check(focused == "service", f"{label}/strecke/fokus-ins-feld", str(focused))
    shot(page, f"{label}-strecke-02-fehler", funnel.locator("form"))
    axe_scan(page, f"{label}/strecke/zustand-fehler")

    funnel.locator("label", has_text="Dachinspektion").click()
    check(funnel.locator("[data-field-error]").count() == 0, f"{label}/strecke/meldung-verschwindet", "")
    funnel.locator("button[type='submit']").click()
    page.wait_for_timeout(150)
    focused = page.evaluate("document.activeElement?.tagName")
    check(focused == "H2", f"{label}/strecke/fokus-auf-ueberschrift", str(focused))
    advance(page, 4, f"{label}-strecke", shoot=True)
    check(step_of(page) == "4", f"{label}/strecke/schritt-4", step_of(page))
    shot(page, f"{label}-strecke-09-richtpreis", funnel.locator("form"))
    shot(page, f"{label}-strecke-09-ganz")

    # Vom Richtpreis weiter zu den Kontaktdaten, dann absenden ohne Kontakt: Meldungen am Feld.
    funnel.get_by_role("button", name="Weiter zu den Kontaktdaten").click()
    page.wait_for_timeout(150)
    shot(page, f"{label}-strecke-09-kontakt", funnel.locator("form"))
    funnel.locator("button[type='submit']").click()
    page.wait_for_timeout(150)
    check(funnel.locator("[data-field-error]").count() >= 2, f"{label}/strecke/kontakt-fehlt", str(funnel.locator("[data-field-error]").count()))
    funnel.get_by_label("Name").fill("Test Person")
    funnel.get_by_label("E-Mail").fill("test@example")
    page.wait_for_timeout(100)
    check("Hinter dem @" in funnel.locator("[data-field-error]").first.inner_text(), f"{label}/strecke/email-meldung-passend", funnel.locator("[data-field-error]").first.inner_text())
    funnel.get_by_label("E-Mail").fill("test@example.com")
    page.wait_for_timeout(3200)
    funnel.locator("button[type='submit']").click()
    page.wait_for_selector("[data-lead-state]")
    state = funnel.locator("[data-lead-state]").get_attribute("data-lead-state")
    check(state == "preview" and funnel.locator("[data-lead-state]").inner_text().strip() == PREVIEW_NOTICE, f"{label}/strecke/kein-versand-behauptet", str(state))
    shot(page, f"{label}-strecke-10-vorschau-hinweis", funnel.locator("form"))

    # Ändern führt zur Frage und mit „Weiter zum Richtpreis“ zurück.
    funnel.get_by_role("button", name="Zurück").click()
    page.wait_for_timeout(150)
    funnel.locator("[data-funnel-summary] summary").click()
    funnel.locator("[data-funnel-summary] button", has_text="Ändern").nth(1).click()
    page.wait_for_timeout(150)
    check(step_of(page) == "2", f"{label}/strecke/aendern", step_of(page))
    funnel.get_by_role("button", name="Weiter zum Richtpreis").click()
    page.wait_for_timeout(150)
    check(step_of(page) == "4", f"{label}/strecke/zurueck-zum-richtpreis", step_of(page))

    # Entwurf: nach Neuladen wieder da, Kontaktdaten nicht.
    page.reload(wait_until="networkidle")
    page.wait_for_selector("[data-feature='funnel']")
    check(step_of(page) == "4", f"{label}/strecke/entwurf-nach-neuladen", step_of(page))
    page.locator("[data-feature='funnel']").get_by_role("button", name="Weiter zu den Kontaktdaten").click()
    page.wait_for_timeout(150)
    check(page.locator("[data-feature='funnel']").get_by_label("Name").input_value() == "", f"{label}/strecke/kontakt-nicht-gespeichert", "")
    stored = page.evaluate("() => localStorage.getItem('anfrage-entwurf') || ''")
    check("Test Person" not in stored and "example.com" not in stored, f"{label}/strecke/speicher-ohne-kontakt", stored[:80])


def run_kitz(page: Page, label: str) -> None:
    page.evaluate("() => localStorage.clear()")
    go(page, "leistungen--wild-und-landwirtschaft", "leistungen/wild-und-landwirtschaft")
    go(page, "anfrage", "anfrage")
    funnel = page.locator("[data-feature='funnel']")
    funnel.locator("label", has_text="Wild und Landwirtschaft").click()
    funnel.locator("button[type='submit']").click()
    funnel.locator("label", has_text="Kitzrettung").click()
    page.wait_for_timeout(100)
    shot(page, f"{label}-kitz-01-variante", funnel.locator("form"))
    advance(page, 4, f"{label}-kitz", shoot=True)
    text = funnel.locator("[data-funnel-estimate]").inner_text()
    check("kostenlos" in text, f"{label}/kitz/kostenlos", text.replace("\n", " ")[:80])
    check("Zeitraum" not in funnel.locator("[data-funnel-summary]").inner_text(), f"{label}/kitz/kurze-strecke", "")
    funnel.get_by_role("button", name="Weiter zu den Kontaktdaten").click()
    page.wait_for_timeout(150)
    check(funnel.locator("button[type='submit']").inner_text().strip() == "Kitzrettung anfragen", f"{label}/kitz/eigener-button", funnel.locator("button[type='submit']").inner_text())
    shot(page, f"{label}-kitz-09-kontakt", funnel.locator("form"))


def run_slider(page: Page, label: str) -> None:
    go(page, "", "index")
    viewer = page.locator("[data-feature='viewer'][data-mode='thermal-slider']").first
    viewer.scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    slider = viewer.locator("input[type='range']")
    check(slider.count() == 1, f"{label}/schieber/range-feld", "")
    shot(page, f"{label}-schieber-start", viewer)
    stage = viewer.locator("[data-thermal-stage]")
    box = stage.bounding_box()
    if box:
        page.mouse.click(box["x"] + box["width"] * 0.2, box["y"] + box["height"] * 0.5)
        page.wait_for_timeout(250)
        value = slider.input_value()
        check(abs(int(value) - 20) <= 2, f"{label}/schieber/tippen-setzt-kante", value)
    slider.focus()
    page.keyboard.press("End")
    check(slider.input_value() == "100", f"{label}/schieber/taste-ende", slider.input_value())
    viewer.get_by_role("button", name="Foto").click()
    check(slider.input_value() == "0", f"{label}/schieber/taste-foto", slider.input_value())
    viewer.get_by_role("button", name="Vergleich").click()
    marks = viewer.locator("[data-finding]").count()
    check(marks >= 1, f"{label}/schieber/befundmarken", str(marks))
    check("Beispieldarstellung" in viewer.inner_text(), f"{label}/schieber/kennzeichnung", "")
    shot(page, f"{label}-schieber-vergleich", viewer)
    axe_scan(page, f"{label}/schieber/zustand")


def run_pointcloud(page: Page, label: str) -> None:
    for slug, hash_name in [("leistungen/3d-modell", "leistungen--3d-modell"), ("leistungen/drohnenvermessung", "leistungen--drohnenvermessung"), ("leistungen/3d-visualisierung", "leistungen--3d-visualisierung"), ("leistungen/dachinspektion", "leistungen--dachinspektion"), ("projekte", "projekte")]:
        go(page, hash_name, slug)
        viewer = page.locator("[data-feature='viewer'][data-mode='pointcloud']").first
        if viewer.count() == 0:
            check(False, f"{label}/punktwolke/{slug}/vorhanden", "kein Block")
            continue
        viewer.scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        scene = viewer.locator("[data-pointcloud]").get_attribute("data-pointcloud")
        name = slug.replace("/", "-")
        shot(page, f"{label}-punktwolke-{name}-vorher", viewer)
        load = viewer.get_by_role("button", name="Punktwolke laden")
        if load.count() > 0:
            load.click()
        try:
            page.wait_for_selector("[data-pointcloud-ready]", timeout=15000)
            ready = viewer.locator("[data-pointcloud-ready]").get_attribute("data-pointcloud-ready")
        except Exception:
            ready = None
        page.wait_for_timeout(1800)
        check(ready == scene, f"{label}/punktwolke/{name}/szene-{scene}", str(ready))
        webgl = viewer.locator("canvas[data-webgl='true']").count()
        check(webgl == 1, f"{label}/punktwolke/{name}/webgl", str(webgl))
        shot(page, f"{label}-punktwolke-{name}-foto", viewer)
        for mode in ["Wärme", "Höhe"]:
            button = viewer.get_by_role("button", name=mode, exact=True)
            if button.count() > 0:
                button.click()
                page.wait_for_timeout(700)
                shot(page, f"{label}-punktwolke-{name}-{'waerme' if mode == 'Wärme' else 'hoehe'}", viewer)
        canvas = viewer.locator("canvas").first
        box = canvas.bounding_box()
        if box:
            page.mouse.move(box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5)
            page.mouse.down()
            page.mouse.move(box["x"] + box["width"] * 0.8, box["y"] + box["height"] * 0.45, steps=8)
            page.mouse.up()
            page.wait_for_timeout(500)
            shot(page, f"{label}-punktwolke-{name}-gedreht", viewer)
        check("Demo, berechnete Szene" in viewer.inner_text(), f"{label}/punktwolke/{name}/kennzeichnung", "")
        if scene == "dach":
            check(viewer.locator("[data-pointcloud-marker]").count() == 4, f"{label}/punktwolke/{name}/befundmarken", str(viewer.locator("[data-pointcloud-marker]").count()))
            # Strecke messen: zwei Klicks auf Punkte, dann steht ein Wert in Metern da.
            viewer.get_by_role("button", name="Zurücksetzen").click()
            page.wait_for_timeout(600)
            viewer.get_by_role("button", name="Strecke messen").click()
            # Gemessen wird zwischen den Befunden 1 und 2 (beide liegen auf dem Dach).
            for index in (0, 1):
                mark = viewer.locator("[data-pointcloud-marker]").nth(index).bounding_box()
                if mark:
                    page.mouse.click(mark["x"] + mark["width"] / 2, mark["y"] + mark["height"] / 2)
                    page.wait_for_timeout(300)
            help_text = viewer.inner_text()
            check(" m." in help_text and "Strecke im Beispiel" in help_text, f"{label}/punktwolke/{name}/strecke-messen", help_text.split("Strecke im Beispiel")[-1][:30] if "Strecke im Beispiel" in help_text else "")
            shot(page, f"{label}-punktwolke-{name}-messen", viewer)
            axe_scan(page, f"{label}/punktwolke/{name}/zustand-geladen")
            # Aufräumen beim Verlassen: Seite wechseln, keine Fehler, Canvas weg.
            go(page, "", "index")
            check(page.locator("canvas[data-webgl]").count() == 0, f"{label}/punktwolke/aufgeraeumt", "")
            go(page, hash_name, slug)


def run_special(playwright, base: str) -> None:
    """Weniger Bewegung: kein Aufbau. Ohne WebGL: Standbild derselben Szene mit Hinweis."""
    browser = playwright.chromium.launch(executable_path=CHROME, headless=True, args=ARGS)
    try:
        context = browser.new_context(viewport={"width": 1440, "height": 900}, locale="de-DE", reduced_motion="reduce")
        context.route(lambda url: not url.startswith((base, "data:", "blob:")), lambda route: route.abort())
        page = context.new_page()
        page.goto(f"{base}/index.html#leistungen--dachinspektion", wait_until="networkidle")
        viewer = page.locator("[data-feature='viewer'][data-mode='pointcloud']").first
        viewer.scroll_into_view_if_needed()
        viewer.get_by_role("button", name="Punktwolke laden").click()
        page.wait_for_selector("[data-pointcloud-ready]", timeout=15000)
        reveal = viewer.locator("[data-reveal]").get_attribute("data-reveal")
        check(reveal == "aus", "weniger-bewegung/kein-aufbau", str(reveal))
        page.wait_for_timeout(200)
        shot(page, "desktop-punktwolke-weniger-bewegung", viewer)
        context.close()
    finally:
        browser.close()
    browser = playwright.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox", "--disable-webgl", "--disable-3d-apis"])
    try:
        for label, width, height in VIEWPORTS:
            context = browser.new_context(viewport={"width": width, "height": height}, locale="de-DE")
            context.route(lambda url: not url.startswith((base, "data:", "blob:")), lambda route: route.abort())
            page = context.new_page()
            errors: list[str] = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(f"{base}/index.html#leistungen--3d-modell", wait_until="networkidle")
            viewer = page.locator("[data-feature='viewer'][data-mode='pointcloud']").first
            viewer.scroll_into_view_if_needed()
            page.wait_for_timeout(500)
            check(viewer.locator("[data-pointcloud-still='true']").count() == 1, f"{label}/ohne-webgl/standbild-vor-dem-laden", "")
            viewer.get_by_role("button", name="Punktwolke laden").click()
            page.wait_for_selector("[data-pointcloud-ready]", timeout=15000)
            text = viewer.inner_text()
            check("keine 3D Ansicht" in text and viewer.locator("canvas[data-webgl='true']").count() == 0, f"{label}/ohne-webgl/hinweis-und-standbild", "")
            viewer.get_by_role("button", name="Höhe", exact=True).click()
            page.wait_for_timeout(300)
            shot(page, f"{label}-punktwolke-ohne-webgl", viewer)
            check(not errors, f"{label}/ohne-webgl/keine-fehler", " | ".join(errors[:2]))
            context.close()
    finally:
        browser.close()


def main() -> int:
    if not (DIST / "index.html").exists():
        print("FAIL\tpreview-dist\tfehlt. Bitte zuerst: npm run build:preview")
        return 1
    parts = set(sys.argv[1:]) or {"rechner", "strecke", "kitz", "schieber", "punktwolke"}
    SHOTS.mkdir(parents=True, exist_ok=True)
    port = free_port()
    base = f"http://127.0.0.1:{port}"
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(DIST)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        wait_for_server(port)
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=CHROME, headless=True, args=ARGS)
            try:
                for label, width, height in VIEWPORTS:
                    run(browser, base, label, width, height, parts)
            finally:
                browser.close()
            if "punktwolke" in parts:
                run_special(playwright, base)
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
    failed = [item for item in results if not item[0]]
    print("\t".join(["QA", f"pruefungen={len(results)}", f"fehler={len(failed)}", f"screenshots={SHOTS.relative_to(ROOT)}/"]))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
