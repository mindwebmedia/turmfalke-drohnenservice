'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from '@shell/navigation';

/**
 * Bewegung der Seite (Flugmodus, 02_design/redesign-flugmodus.md). Eine kleine Insel für alle Seiten, ohne Bibliothek:
 *
 *   data-reveal            Einblendung beim Scrollen. Verborgen wird nur, was beim Start unterhalb des Bildschirms liegt
 *                          (data-rv="wait"), beim Eintritt wechselt es auf data-rv="in". Werte: leer (steigt auf),
 *                          lines (Überschrift zeilenweise hinter einer Maske hervor), img (Bild öffnet sich), stagger
 *                          (Kinder nacheinander). Die Stile stehen in flug.css, hier wird nur der Zustand gesetzt.
 *   data-fx="view|pin"     Scrollfortschritt als Zahl --p (0 bis 1) am Element. Browser mit animation-timeline setzen sie
 *                          ohne Skript (flug.css). Nur für alle anderen rechnet diese Insel sie beim Scrollen aus.
 *   data-count             Zahlen im Text zählen einmal hoch, wenn sie ins Bild kommen. Der Text im HTML ist der Endwert.
 *   Cursor Punkt           nur mit Maus (hover und feiner Zeiger), wächst über Links und Karten.
 *
 * Mit prefers-reduced-motion geschieht nichts davon: alles steht sofort an seinem Platz. Ohne Skript ebenso.
 * Die Insel ändert nur Attribute (data-rv, style --p) und bei Überschriften und Zahlen Textknoten, die React danach nicht
 * mehr anfasst. Sie wartet deshalb, bis ein Element hydriert ist, bevor sie Text umbaut.
 */

type Cleanup = () => void;
const noop: Cleanup = () => {};

/** true, sobald React das Element übernommen hat (danach darf sein Text umgebaut werden). */
function hydrated(element: Element): boolean {
  return Object.keys(element).some((key) => key.startsWith('__reactFiber') || key.startsWith('__reactProps'));
}

/** Zerlegt eine Überschrift in Wörter mit eigener Maske und merkt je Wort die Zeile (--l), damit Zeilen nacheinander kommen. */
function splitLines(element: HTMLElement): void {
  if (element.dataset.split || !hydrated(element)) return;
  const label = (element.textContent ?? '').replace(/\u00ad/g, '').trim();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.data.trim() !== '' && !node.parentElement?.closest('[data-price], [data-nosplit]')) texts.push(node);
  }
  const words: HTMLElement[] = [];
  for (const node of texts) {
    const fragment = document.createDocumentFragment();
    for (const part of node.data.split(/(\s+)/)) {
      if (part === '') continue;
      if (/^\s+$/.test(part)) {
        fragment.append(document.createTextNode(' '));
        continue;
      }
      const mask = document.createElement('span');
      mask.className = 'tf-w';
      const word = document.createElement('span');
      word.className = 'tf-wi';
      word.textContent = part;
      mask.append(word);
      fragment.append(mask);
      words.push(word);
    }
    node.replaceWith(fragment);
  }
  const tops = words.map((word) => word.parentElement?.offsetTop ?? 0);
  let line = -1;
  let top = Number.NEGATIVE_INFINITY;
  words.forEach((word, position) => {
    const offset = tops[position] ?? 0;
    if (Math.abs(offset - top) > 6) {
      line += 1;
      top = offset;
    }
    word.style.setProperty('--l', String(Math.min(line, 6)));
  });
  element.dataset.split = 'true';
  // Für Vorleseprogramme bleibt die Überschrift ein Stück Text.
  if (label && !element.hasAttribute('aria-label')) element.setAttribute('aria-label', label);
}

type Idle = (callback: (deadline?: { timeRemaining: () => number; didTimeout: boolean }) => void) => void;

/** Arbeit in kleinen Stücken, wenn der Browser Luft hat. So entsteht beim Laden keine lange Aufgabe. */
const whenIdle: Idle = (callback) => {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(callback, { timeout: 1200 });
  else window.setTimeout(() => callback(), 60);
};

function reveals(): Cleanup {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-rv])'));
  if (items.length === 0) return noop;
  const seen = new WeakSet<Element>();
  // Elemente unterhalb des Bildschirms warten hier, bis sie verborgen werden (in kleinen Stücken, siehe whenIdle).
  const queue: HTMLElement[] = [];
  let stopped = false;
  let pumping = false;
  const pump = (deadline?: { timeRemaining: () => number; didTimeout: boolean }) => {
    pumping = false;
    if (stopped) return;
    let budget = 3;
    while (queue.length > 0 && budget > 0 && (!deadline || deadline.didTimeout || deadline.timeRemaining() > 8)) {
      const element = queue.shift();
      if (!element || element.dataset.rv) continue;
      // Schon im Bild angekommen, bevor wir so weit waren: bleibt einfach stehen.
      if (element.getBoundingClientRect().top < window.innerHeight) {
        element.dataset.rv = 'done';
        continue;
      }
      if (element.dataset.reveal === 'lines') splitLines(element);
      element.dataset.rv = 'wait';
      budget -= 1;
    }
    if (queue.length > 0 && !pumping) {
      pumping = true;
      whenIdle(pump);
    }
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        const first = !seen.has(element);
        seen.add(element);
        const top = entry.boundingClientRect.top;
        if (first && top < window.innerHeight) {
          // Beim Start schon im Bild oder darüber: bleibt stehen, nichts blitzt.
          element.dataset.rv = 'done';
          observer.unobserve(element);
        } else if (first) {
          queue.push(element);
        } else if (entry.isIntersecting || top < 0) {
          // Nur was vorher verborgen wurde, blendet ein. Alles andere gilt als gezeigt.
          element.dataset.rv = element.dataset.rv === 'wait' ? 'in' : 'done';
          observer.unobserve(element);
        }
      }
      if (queue.length > 0 && !pumping) {
        pumping = true;
        whenIdle(pump);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((element) => observer.observe(element));
  return () => {
    stopped = true;
    observer.disconnect();
  };
}

function progress(): Cleanup {
  const root = document.documentElement;
  // html[data-fx='js'] erzwingt den Weg per Skript (nur zum Prüfen). Sonst entscheidet der Browser.
  const native = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()') && root.dataset.fx !== 'js';
  if (native) return noop;
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-fx]'));
  if (items.length === 0) return noop;
  const active = new Set<HTMLElement>();
  let frame = 0;
  const update = () => {
    frame = 0;
    const height = window.innerHeight;
    active.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const value = element.dataset.fx === 'pin' ? -rect.top / Math.max(1, rect.height - height) : (height - rect.top) / (height + rect.height);
      element.style.setProperty('--p', Math.min(1, Math.max(0, value)).toFixed(4));
    });
  };
  const request = () => {
    if (frame === 0) frame = window.requestAnimationFrame(update);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.add(entry.target as HTMLElement);
        else active.delete(entry.target as HTMLElement);
      }
      request();
    },
    { rootMargin: '15% 0px' },
  );
  items.forEach((element) => observer.observe(element));
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', request);
    window.removeEventListener('resize', request);
    if (frame !== 0) window.cancelAnimationFrame(frame);
  };
}

/** Zahl mit deutschem Tausenderpunkt und Komma. Gruppe 1: Zeichen davor (kein Buchstabe, keine Ziffer: „IP55“ zählt nicht). */
const NUMBER = /(^|[^A-Za-zÄÖÜäöüß\d.,])(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)/g;
const FIGURE_SPACE = ' ';

/** Zählt die Zahlen eines Textknotens von null auf ihren Wert. Bricht ab, sobald jemand anderes den Text ändert. */
function countUp(element: HTMLElement): void {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    NUMBER.lastIndex = 0;
    if (NUMBER.test(node.data)) nodes.push(node);
  }
  for (const node of nodes) {
    const source = node.data;
    const parts: { start: number; end: number; value: number; decimals: number; grouped: boolean; length: number }[] = [];
    NUMBER.lastIndex = 0;
    for (let match = NUMBER.exec(source); match; match = NUMBER.exec(source)) {
      const raw = match[2] ?? '';
      const start = match.index + (match[1] ?? '').length;
      const [whole = '', fraction = ''] = raw.split(',');
      const value = Number(`${whole.replace(/\./g, '')}.${fraction || '0'}`);
      if (!Number.isFinite(value) || value === 0) continue;
      parts.push({ start, end: start + raw.length, value, decimals: fraction.length, grouped: whole.includes('.'), length: raw.length });
    }
    if (parts.length === 0) continue;
    const format = (value: number, part: (typeof parts)[number]) => {
      const fixed = value.toFixed(part.decimals);
      const [whole = '0', fraction] = fixed.split('.');
      const head = part.grouped ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : whole;
      const text = fraction ? `${head},${fraction}` : head;
      // Gleiche Länge wie der Endwert: Ziffernbreite Leerzeichen davor, damit nichts springt.
      return text.padStart(part.length, FIGURE_SPACE);
    };
    const started = performance.now();
    const duration = 1300;
    let last = source;
    const step = (now: number) => {
      if (node.data !== last || !node.isConnected) return;
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      let text = '';
      let cursor = 0;
      for (const part of parts) {
        text += source.slice(cursor, part.start) + format(part.value * eased, part);
        cursor = part.end;
      }
      text += source.slice(cursor);
      last = t >= 1 ? source : text;
      node.data = last;
      if (t < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }
}

function counters(): Cleanup {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-count]:not([data-counted])'));
  if (items.length === 0) return noop;
  const seen = new WeakSet<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        const first = !seen.has(element);
        seen.add(element);
        if (first && entry.boundingClientRect.top < window.innerHeight) {
          element.dataset.counted = 'skip';
          observer.unobserve(element);
        } else if (entry.isIntersecting) {
          observer.unobserve(element);
          element.dataset.counted = 'true';
          if (hydrated(element)) countUp(element);
        }
      }
    },
    { threshold: 0.5 },
  );
  items.forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}

function cursor(dot: HTMLElement | null): Cleanup {
  if (!dot || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return noop;
  let x = 0;
  let y = 0;
  let frame = 0;
  const paint = () => {
    frame = 0;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    dot.dataset.on = 'true';
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    x = event.clientX;
    y = event.clientY;
    if (frame === 0) frame = window.requestAnimationFrame(paint);
  };
  const over = (event: PointerEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    const hit = target?.closest('a, button, summary, label, input, select, textarea, [role="button"], [data-cursor]');
    dot.dataset.state = !hit ? 'idle' : hit.closest('.tf-card, [data-cursor="card"]') ? 'card' : 'link';
    dot.dataset.tone = target?.closest('[data-tone]')?.getAttribute('data-tone') ?? 'default';
  };
  const leave = () => {
    dot.dataset.on = 'false';
  };
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerover', over, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return () => {
    window.removeEventListener('pointermove', move);
    document.removeEventListener('pointerover', over);
    document.documentElement.removeEventListener('pointerleave', leave);
    if (frame !== 0) window.cancelAnimationFrame(frame);
    dot.dataset.on = 'false';
  };
}

export function Motion() {
  const pathname = usePathname();
  const dot = useRef<HTMLDivElement>(null);

  // Cursor Punkt: einmal für die ganze Sitzung.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return cursor(dot.current);
  }, []);

  // Einblendungen, Fortschritt und Zahlen: je Seite neu, kurz nach dem Hydrieren (die Blöcke hydrieren einzeln).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return;
    const cleanups: Cleanup[] = [progress()];
    const timer = window.setTimeout(() => {
      cleanups.push(reveals(), counters());
    }, 350);
    return () => {
      window.clearTimeout(timer);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [pathname]);

  return <div ref={dot} aria-hidden="true" className="tf-cursor" data-cursor-dot />;
}
