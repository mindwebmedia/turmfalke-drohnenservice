/**
 * Erzeugt die Vorschaubilder beim Teilen (Open Graph und Twitter): je indexierbarer Seite ein PNG mit 1200 × 630 px
 * unter public/og/<name>.png. Gestaltung je Seitentyp (Zeile über dem Titel, Akzent), Titel ist die H1 der Seite.
 *
 *   npm run gen     (läuft vor dev, build und build:preview, also auch beim Build auf Vercel)
 *
 * Warum eigene Bilder: Die Bilder im ersten Bildschirm sind WebP im Format 3 zu 2 und als Symbolbild gekennzeichnet.
 * Netzwerke schneiden auf 1,91 zu 1 zu, manche lesen kein WebP, und die Kennzeichnung fehlt dort. Die Karte zeigt nur
 * Marke, Seitentyp und Titel, keine Preise (netto oder brutto klärt erst Joel, OFFENE_PUNKTE 1.7).
 *
 * Werkzeug: next/og (satori und resvg, gehört zu Next). Schriften: statische TTF aus assets/og/fonts (scripts/og-fonts.py).
 * Liest nur Dateien in site/. Unveränderte Bilder werden übersprungen (Prüfsumme in public/og/.stand.json).
 * Die Vorschau (Vite) kopiert public/og nicht (scripts/gen-visuals.ts), sie zeigt keine Vorschaubilder.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createElement as h, type CSSProperties, type ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import { siteConfig } from '@config';
import { loadPages } from '@/content/fs-loader';
import { plainText } from '@/content/inline';
import { isNoindex, registryRef } from '@/content/page-index';
import { OG_SIZE, ogImageName } from '@/seo/og';
import type { Page } from '@/content/types';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public', 'og');
const ASSETS = path.join(ROOT, 'assets', 'og');
const STAMP = path.join(OUT, '.stand.json');
const VERSION = '1';

/** Farben aus src/styles/tokens.css (Nachtviolett, Ultraviolett, Flieder, Wärmebild Skala). */
const COLORS = { night: '#171234', violet: '#502FB0', lilac: '#D4C9FB', accent: '#AD99FB', white: '#FFFFFF', muted: '#B9B0DA' };
const THERMAL = ['#171234', '#5a2391', '#d0357d', '#ff9340', '#ffebd3'];

const font = (file: string) => fs.readFileSync(path.join(ASSETS, 'fonts', file));
const fonts = [
  { name: 'Sofia Sans', data: font('sofia-sans-500.ttf'), weight: 500 as const, style: 'normal' as const },
  { name: 'Sofia Sans', data: font('sofia-sans-700.ttf'), weight: 700 as const, style: 'normal' as const },
  { name: 'Sofia Sans Condensed', data: font('sofia-sans-condensed-700.ttf'), weight: 700 as const, style: 'normal' as const },
];
const logo = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ASSETS, 'logo-negativ.svg')).toString('base64')}`;
/** Bildmarke (Messring) groß und dunkel am rechten Rand, Pfad aus 05_logo/final/signet.svg. */
const SIGNET_PATH = 'm24 48a24 24 0 1 1 0-48a24 24 0 1 1 0 48zm0-42a18 18 0 1 0 18 18v-6h-6v-6h-6v-6h-6zm-9.5 21a6.5 6.5 0 1 1 13 0a6.5 6.5 0 1 1-13 0z';
const signet = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="480" height="480"><path fill="#241d47" d="${SIGNET_PATH}"/></svg>`).toString('base64')}`;
const sourceHash = crypto
  .createHash('sha256')
  .update(VERSION)
  .update(fs.readFileSync(new URL(import.meta.url)))
  .update(fonts.map((item) => item.data.length).join(','))
  .update(logo)
  .digest('hex');

/** Zeile über dem Titel je Seitentyp. */
function eyebrow(page: Page): string {
  const ref = registryRef(page.slug);
  if (ref?.kind === 'service') return 'Leistung';
  if (ref?.kind === 'industry') return 'Branche';
  if (ref?.kind === 'region') return 'Einsatzgebiet';
  switch (page.type) {
    case 'home':
      return 'Drohnendienstleistungen';
    case 'article':
      return 'Ratgeber';
    case 'pricing':
      return 'Preise';
    case 'funnel':
      return 'Anfrage';
    case 'projects':
      return 'Projekte';
    case 'tech':
      return 'Technik';
    case 'about':
      return 'Über uns';
    case 'partner':
      return 'Partnerprogramm';
    case 'contact':
      return 'Kontakt';
    case 'legal':
      return 'Rechtliches';
    case 'hub':
      return 'Überblick';
    default:
      return siteConfig.brand.shortName;
  }
}

/** Akzent je Seitentyp: Farbe des kurzen Balkens vor der Zeile (Stufen der Wärmebild Skala und Flieder). */
function accent(page: Page): string {
  const ref = registryRef(page.slug);
  if (ref?.kind === 'service') return THERMAL[3]!;
  if (ref?.kind === 'industry') return THERMAL[2]!;
  if (ref?.kind === 'region') return COLORS.accent;
  if (page.type === 'article') return THERMAL[4]!;
  return COLORS.lilac;
}

function title(page: Page): string {
  return page.type === 'home' ? plainText(siteConfig.brand.claim) : plainText(page.hero.h1);
}

function titleSize(text: string): number {
  if (text.length <= 34) return 84;
  if (text.length <= 52) return 72;
  if (text.length <= 72) return 62;
  return 54;
}

function card(page: Page): ReactNode {
  const text = title(page);
  const style = (value: CSSProperties) => value;
  return h(
    'div',
    {
      style: style({
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px 56px',
        backgroundColor: COLORS.night,
        fontFamily: 'Sofia Sans',
        color: COLORS.white,
        position: 'relative',
      }),
    },
    h('img', { src: signet, width: 520, height: 520, style: style({ position: 'absolute', right: -120, top: -60, width: 520, height: 520 }) }),
    h('div', {
      style: style({ position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, backgroundImage: `linear-gradient(90deg, ${THERMAL.slice(1).join(', ')})` }),
    }),
    h('img', { src: logo, width: 270, height: 80, style: style({ width: 270, height: 80 }) }),
    h(
      'div',
      { style: style({ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1000 }) },
      h(
        'div',
        { style: style({ display: 'flex', alignItems: 'center', gap: 16 }) },
        h('div', { style: style({ width: 56, height: 6, borderRadius: 3, backgroundColor: accent(page) }) }),
        h('div', { style: style({ fontSize: 30, fontWeight: 700, color: COLORS.lilac, letterSpacing: 0.5 }) }, eyebrow(page)),
      ),
      h(
        'div',
        { style: style({ fontFamily: 'Sofia Sans Condensed', fontWeight: 700, fontSize: titleSize(text), lineHeight: 1.04, letterSpacing: -0.5 }) },
        text,
      ),
    ),
    h(
      'div',
      { style: style({ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 28, fontWeight: 500, color: COLORS.muted }) },
      h('div', { style: style({ display: 'flex' }) }, siteConfig.domain),
      h('div', { style: style({ display: 'flex' }) }, siteConfig.area.summary),
    ),
  );
}

async function render(page: Page): Promise<Buffer> {
  const response = new ImageResponse(card(page) as never, { ...OG_SIZE, fonts });
  return Buffer.from(await response.arrayBuffer());
}

const pages = loadPages().filter((page) => !isNoindex(page));
fs.mkdirSync(OUT, { recursive: true });
const stamp: Record<string, string> = fs.existsSync(STAMP) ? (JSON.parse(fs.readFileSync(STAMP, 'utf8')) as Record<string, string>) : {};
const next: Record<string, string> = {};
let rendered = 0;
let kept = 0;
const started = Date.now();
for (const page of pages) {
  const name = ogImageName(page.slug);
  const file = path.join(OUT, name);
  const hash = crypto.createHash('sha256').update(sourceHash).update(JSON.stringify([page.type, page.slug, title(page), eyebrow(page)])).digest('hex');
  next[name] = hash;
  if (stamp[name] === hash && fs.existsSync(file)) {
    kept += 1;
    continue;
  }
  fs.writeFileSync(file, await render(page));
  rendered += 1;
}
/* Bilder von Seiten, die es nicht mehr gibt, entfernen. */
for (const entry of fs.readdirSync(OUT)) {
  if (entry.endsWith('.png') && !(entry in next)) fs.rmSync(path.join(OUT, entry));
}
fs.writeFileSync(STAMP, `${JSON.stringify(next, null, 1)}\n`);
console.log(['OG', `seiten=${pages.length}`, `neu=${rendered}`, `unverändert=${kept}`, `${Date.now() - started} ms`].join('\t'));
