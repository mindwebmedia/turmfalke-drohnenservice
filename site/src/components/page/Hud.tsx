'use client';

import { useEffect, useRef } from 'react';
import { siteConfig } from '@config';

/**
 * Anzeige im Sucher (Flugmodus): reiner Schmuck, für Vorleseprogramme verborgen (aria-hidden).
 * Vier Eckwinkel, dazu kleine Werte wie auf dem Bildschirm einer Fernsteuerung: Aufnahme mit laufender Zeit, Modus,
 * Lage der Basis, Höhe und Akku. Die Werte ticken leicht, solange der Sucher im Bild ist und Bewegung erwünscht ist.
 * Nichts davon ist eine Messung oder eine Zusage. Die Zahlen behaupten keinen laufenden Flug.
 *
 * scene: Variante der Startseite. Der Modus springt beim Scrollen von SICHT auf THERMO (gesteuert über --p in flug.css),
 * und das Wärmebild entsteht einmal im Browser aus dem Foto (Verlaufskarte mit den Tokens thermal-1 bis -5 auf einem
 * kleinen Canvas, kein zweites Bild, keine Anfrage).
 */

/** Lage von Ottweiler (Stadtmitte, gerundet). Schmuck in der Anzeige, keine Adresse. */
const LAT = 49.4014;
const LON = 7.1642;

const pad = (value: number, length = 2) => String(Math.max(0, Math.floor(value))).padStart(length, '0');

export function Hud({ scene = false }: { scene?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const alt = useRef<HTMLSpanElement>(null);
  const lat = useRef<HTMLSpanElement>(null);
  const lon = useRef<HTMLSpanElement>(null);
  const akku = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return;
    let visible = false;
    let started = 0;
    let offset = 0;
    let timer: number | undefined;
    const tick = () => {
      const elapsed = offset + (performance.now() - started);
      const frames = Math.floor(elapsed / 40);
      if (time.current) time.current.textContent = `${pad(frames / 90000)}:${pad((frames / 1500) % 60)}:${pad((frames / 25) % 60)}:${pad(frames % 25)}`;
      const slow = Math.floor(elapsed / 1100);
      // Ruhige Schwankung ohne Zufall: gleiche Zeit ergibt gleiche Werte.
      const wave = Math.sin(slow * 1.7) + Math.sin(slow * 0.6);
      if (alt.current) alt.current.textContent = pad(48 + Math.round(wave * 0.6), 3);
      if (lat.current) lat.current.textContent = (LAT + Math.round(wave * 1.4) / 10000).toFixed(4);
      if (lon.current) lon.current.textContent = (LON + Math.round(Math.cos(slow * 1.1) * 1.4) / 10000).toFixed(4);
      if (akku.current) akku.current.textContent = String(Math.max(61, 87 - Math.floor(elapsed / 48000)));
    };
    const run = (on: boolean) => {
      if (on === (timer !== undefined)) return;
      if (on) {
        started = performance.now();
        timer = window.setInterval(tick, 120);
      } else {
        offset += performance.now() - started;
        window.clearInterval(timer);
        timer = undefined;
      }
    };
    const sync = () => run(visible && document.visibilityState === 'visible');
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      sync();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      run(false);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="tf-hud" data-hud>
      <span className="tf-hud__corner" data-corner="tl">
        <span className="tf-hud__row">
          <span className="tf-hud__rec" />
          REC
          <span ref={time} className="tf-hud__num">
            00:00:00:00
          </span>
        </span>
      </span>
      <span className="tf-hud__corner" data-corner="tr">
        <span className="tf-hud__row">
          Modus
          <span className="tf-hud__mode">
            <span data-mode="sicht">Sicht</span>
            {scene ? <span data-mode="thermo">Thermo</span> : null}
          </span>
        </span>
        {scene ? <span className="tf-hud__row tf-hud__hint">Farbeffekt, keine Messung</span> : null}
      </span>
      <span className="tf-hud__corner" data-corner="bl">
        <span className="tf-hud__row">
          <span ref={lat} className="tf-hud__num">
            {LAT.toFixed(4)}
          </span>
          ° N
          <span ref={lon} className="tf-hud__num">
            {LON.toFixed(4)}
          </span>
          ° E
        </span>
        <span className="tf-hud__row tf-hud__dim">Basis {siteConfig.area.base}</span>
      </span>
      <span className="tf-hud__corner" data-corner="br">
        <span className="tf-hud__row">
          Alt
          <span ref={alt} className="tf-hud__num">
            048
          </span>
          m
        </span>
        <span className="tf-hud__row tf-hud__dim">
          Akku
          <span ref={akku} className="tf-hud__num">
            87
          </span>
          %
        </span>
      </span>
      <span className="tf-hud__cross" />
    </div>
  );
}

/** Mischt zwei Farbwerte (0 bis 255) linear. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Wärmebild Ebene der Scroll Szene: ein kleines Canvas über dem Foto. Beim ersten Scrollen (nicht schon beim Laden)
 * wird das Foto einmal verkleinert gezeichnet und Bildpunkt für Bildpunkt über seine Helligkeit auf die Wärmebild Skala gelegt
 * (Tokens --ds-color-thermal-1 bis -5). Dunkle Flächen wie Solarmodule erscheinen warm, helle kühl: ein Farbeffekt, keine
 * Messung. Die kleine Auflösung macht das Bild weich wie ein Wärmebild. Ohne Skript oder mit reduzierter Bewegung bleibt
 * die Ebene leer und unsichtbar.
 */
export function ThermalLayer() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    const photo = target?.parentElement?.querySelector('img');
    if (!target || !photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    const paint = (source: CanvasImageSource, width: number, height: number) => {
      if (cancelled) return;
      target.width = width;
      target.height = height;
      const context = target.getContext('2d', { willReadFrequently: true });
      if (!context) return;
      try {
        context.drawImage(source, 0, 0, width, height);
        const image = context.getImageData(0, 0, width, height);
        const style = getComputedStyle(document.documentElement);
        // Stützfarben aus den Tokens lesen: über eine 1×1 Fläche wird jedes Farbformat zu Zahlen.
        const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        if (!probe) return;
        const stops = [1, 2, 3, 4, 5].map((step) => {
          probe.clearRect(0, 0, 1, 1);
          probe.fillStyle = style.getPropertyValue(`--ds-color-thermal-${step}`).trim();
          probe.fillRect(0, 0, 1, 1);
          const data = probe.getImageData(0, 0, 1, 1).data;
          return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0] as const;
        });
        const table = new Uint8ClampedArray(256 * 3);
        for (let index = 0; index < 256; index += 1) {
          const position = (index / 255) * (stops.length - 1);
          const low = Math.min(stops.length - 2, Math.floor(position));
          const from = stops[low]!;
          const to = stops[low + 1]!;
          const t = position - low;
          table[index * 3] = mix(from[0], to[0], t);
          table[index * 3 + 1] = mix(from[1], to[1], t);
          table[index * 3 + 2] = mix(from[2], to[2], t);
        }
        // Helligkeit (0 bis 255) zu Stelle in der Farbtabelle. Umgekehrt und gestreckt: dunkle Flächen warm, helle kühl.
        const slots = new Uint16Array(256);
        for (let light = 0; light < 256; light += 1) {
          const heat = Math.min(1, Math.max(0, (1 - light / 255) * 1.2 - 0.08));
          slots[light] = Math.round(Math.pow(heat, 1.15) * 255) * 3;
        }
        const pixels = image.data;
        for (let index = 0; index < pixels.length; index += 4) {
          const slot = slots[(54 * pixels[index]! + 183 * pixels[index + 1]! + 19 * pixels[index + 2]!) >> 8]!;
          pixels[index] = table[slot]!;
          pixels[index + 1] = table[slot + 1]!;
          pixels[index + 2] = table[slot + 2]!;
        }
        context.putImageData(image, 0, 0);
        target.dataset.ready = 'true';
      } catch {
        // Ohne Zugriff auf die Bildpunkte bleibt die Ebene leer. Die Szene läuft ohne Wärmebild weiter.
      }
    };
    const draw = () => {
      if (cancelled || !photo.naturalWidth || target.dataset.ready) return;
      const width = 384;
      const height = Math.round((width * photo.naturalHeight) / photo.naturalWidth);
      // Verkleinern möglichst abseits des Hauptfadens (createImageBitmap), sonst direkt zeichnen.
      if (typeof window.createImageBitmap === 'function') {
        window
          .createImageBitmap(photo, { resizeWidth: width, resizeHeight: height, resizeQuality: 'medium' })
          .then((bitmap) => paint(bitmap, width, height))
          .catch(() => paint(photo, width, height));
      } else {
        paint(photo, width, height);
      }
    };
    // Erst beim ersten Scrollen, Tippen oder Tastendruck: beim Laden der Seite kostet das Wärmebild nichts.
    const events = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const;
    const start = () => {
      events.forEach((name) => window.removeEventListener(name, start));
      if (photo.complete && photo.naturalWidth) draw();
      else photo.addEventListener('load', draw, { once: true });
    };
    events.forEach((name) => window.addEventListener(name, start, { passive: true, once: true }));
    // Seite wurde schon gescrollt geladen (Zurück im Browser): sofort vorbereiten.
    if (window.scrollY > 0) start();
    return () => {
      cancelled = true;
      events.forEach((name) => window.removeEventListener(name, start));
      photo.removeEventListener('load', draw);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="tf-hero__thermal" width={3} height={2} />;
}
