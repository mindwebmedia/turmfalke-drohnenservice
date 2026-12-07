#!/usr/bin/env node
/**
 * Lighthouse für Startseite, eine Leistung, eine Region, einen Ratgeber und die Preisseite.
 * Startet die gebaute Next Seite (next start) und Chrome ohne Fenster.
 *
 *   node scripts/lighthouse.mjs [--dir <Ordner mit .next>] [--out <Datei.json>] [--runs 1] [--mode mobil|streng|desktop] [--port 9001]
 *
 * --dir   Projektordner mit fertigem Build. Für SEO 100 den Build für den Livegang nehmen (npm run seo:launch baut ihn
 *         in einer Kopie), sonst meldet Lighthouse zu Recht „noindex“.
 * --out   Zusammenfassung als JSON (Werte, Messgrößen, nicht bestandene Prüfungen). Volle Berichte in .qa/lighthouse.
 * --runs  Läufe je Seite, gemeldet wird der Median der Performance.
 * --mode  mobil    Lighthouse Standard am Handy: Moto G Power, 4 fach CPU, gedrosseltes 4G (simuliert).
 *         streng   wie mobil, die CPU Drosselung folgt aber der Rechenleistung dieses Rechners: Faktor = 4 × benchmarkIndex
 *                  / 1500, mindestens 4. Lighthouse eicht 4 fach auf Rechner mit benchmarkIndex um 1500 (docs/throttling.md).
 *                  Auf schnelleren Rechnern misst der Standard zu milde. So bleiben Messungen auf verschiedenen Rechnern
 *                  vergleichbar und eher strenger als PageSpeed Insights.
 *         desktop  Lighthouse Desktop Voreinstellung (1350 x 940, kaum Drosselung).
 *         Alter Schalter --calibrate: wie streng, aber höchstens 4 fach (für schwache Rechner).
 * --port  Port des Next Servers (Standard 9001, eigene Agenten nutzen 9000 bis 9099).
 * --pages Kommagetrennte Pfade statt der fünf Standardseiten, zum Beispiel --pages /,/preise
 * Chrome: /usr/bin/google-chrome (oder CHROME_PATH), --headless --no-sandbox.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 && args[at + 1] ? args[at + 1] : fallback;
};
const ROOT = path.resolve(option('dir', process.cwd()));
const OUT = option('out', path.join(process.cwd(), '.qa', 'lighthouse', 'summary.json'));
const RUNS = Number(option('runs', '1'));
const PORT = Number(option('port', process.env.LIGHTHOUSE_PORT ?? '9001'));
const MODE = args.includes('--calibrate') ? 'geeicht' : option('mode', 'mobil');
if (!['mobil', 'streng', 'desktop', 'geeicht'].includes(MODE)) throw new Error(`Unbekannter Modus: ${MODE}`);
const ALL_PAGES = [
  { name: 'Startseite', path: '/' },
  { name: 'Leistung PV Thermografie', path: '/leistungen/pv-thermografie' },
  { name: 'Region Saarbrücken', path: '/drohnenservice-saarbruecken' },
  { name: 'Ratgeber PV Kosten', path: '/ratgeber/pv-thermografie-kosten' },
  { name: 'Preise', path: '/preise' },
];
/** --pages /,/preise misst nur diese Pfade. */
const ONLY = option('pages', '').split(',').filter(Boolean);
const PAGES = ONLY.length > 0 ? ONLY.map((p) => ALL_PAGES.find((page) => page.path === p) ?? { name: p, path: p }) : ALL_PAGES;
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const MOBILE_NET = { rttMs: 150, throughputKbps: 1638.4, requestLatencyMs: 562.5, downloadThroughputKbps: 1474.56, uploadThroughputKbps: 675 };
const DEVICE = {
  mobil: 'Handy (Lighthouse Standard: Moto G Power, 4 fach CPU, gedrosseltes 4G, simuliert)',
  streng: 'Handy streng: CPU Drosselung 4 × benchmarkIndex / 1500 (mindestens 4), Netz wie Standard',
  geeicht: 'Handy geeicht: CPU Drosselung 4 × benchmarkIndex / 1500 (höchstens 4), Netz wie Standard',
  desktop: 'Desktop (Lighthouse Voreinstellung desktop)',
};

async function waitFor(url, seconds = 60) {
  for (let i = 0; i < seconds * 4; i += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server startet noch.
    }
    await sleep(250);
  }
  throw new Error(`Server antwortet nicht: ${url}`);
}

/** CPU Faktor für streng und geeicht aus der Rechenleistung des Aufwärmlaufs. */
function multiplierFor(index) {
  const raw = Math.round(((4 * index) / 1500) * 10) / 10;
  if (MODE === 'streng') return Math.max(4, raw);
  if (MODE === 'geeicht') return Math.min(4, Math.max(1, raw));
  return 4;
}

const server = spawn(process.execPath, [path.join(ROOT, 'node_modules/next/dist/bin/next'), 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
  cwd: ROOT,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
server.stderr.on('data', (chunk) => process.stderr.write(chunk));

const base = `http://127.0.0.1:${PORT}`;
const reports = path.join(process.cwd(), '.qa', 'lighthouse');
fs.mkdirSync(reports, { recursive: true });
const summary = { date: new Date().toISOString(), lighthouse: '', mode: MODE, device: DEVICE[MODE], dir: ROOT, pages: [] };
let chrome;
try {
  await waitFor(`${base}/`);
  chrome = await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  for (const page of PAGES) {
    // Einmal ohne Messung laden: Next erzeugt Bildgrößen beim ersten Abruf und legt sie in den Zwischenspeicher.
    await fetch(`${base}${page.path}`);
    const runs = [];
    let multiplier = 4;
    for (let run = 0; run < Math.max(1, RUNS) + 1; run += 1) {
      const flags = { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] };
      const throttled = (MODE === 'streng' || MODE === 'geeicht') && run > 0 ? { throttling: { ...MOBILE_NET, cpuSlowdownMultiplier: multiplier } } : {};
      const result = MODE === 'desktop'
        ? await lighthouse(`${base}${page.path}`, flags, desktopConfig)
        : await lighthouse(`${base}${page.path}`, { ...flags, ...throttled });
      if (run === 0) {
        // Aufwärmlauf (Bildoptimierer, Zwischenspeicher). Liefert auch die Rechenleistung für streng und geeicht.
        multiplier = multiplierFor(result.lhr.environment.benchmarkIndex ?? 1500);
        continue;
      }
      runs.push(result);
    }
    runs.sort((a, b) => (a.lhr.categories.performance.score ?? 0) - (b.lhr.categories.performance.score ?? 0));
    const { lhr, report } = runs[Math.floor(runs.length / 2)];
    summary.lighthouse = lhr.lighthouseVersion;
    const file = path.join(reports, `${page.path === '/' ? 'startseite' : page.path.slice(1).replace(/\//g, '-')}-${MODE}.json`);
    fs.writeFileSync(file, typeof report === 'string' ? report : JSON.stringify(lhr));
    const score = (id) => Math.round((lhr.categories[id].score ?? 0) * 100);
    const metric = (id) => lhr.audits[id]?.displayValue ?? '';
    const failed = Object.values(lhr.categories)
      .flatMap((category) => category.auditRefs.filter((ref) => ref.weight > 0).map((ref) => ({ category: category.id, audit: lhr.audits[ref.id] })))
      .filter(({ audit }) => audit && audit.score !== null && audit.score < 0.9)
      .map(({ category, audit }) => ({ category, id: audit.id, title: audit.title, score: audit.score, value: audit.displayValue ?? '' }));
    const entry = {
      name: page.name,
      benchmarkIndex: lhr.environment.benchmarkIndex,
      cpuSlowdownMultiplier: lhr.configSettings.throttling.cpuSlowdownMultiplier,
      path: page.path,
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo'),
      lcp: metric('largest-contentful-paint'),
      fcp: metric('first-contentful-paint'),
      tbt: metric('total-blocking-time'),
      cls: metric('cumulative-layout-shift'),
      si: metric('speed-index'),
      lcpElement: lhr.audits['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? '',
      failed,
      report: path.relative(process.cwd(), file),
    };
    summary.pages.push(entry);
    console.log(['LIGHTHOUSE', MODE, page.path, `cpu=${entry.cpuSlowdownMultiplier}x`, `benchmark=${Math.round(entry.benchmarkIndex)}`, `performance=${entry.performance}`, `barrierefreiheit=${entry.accessibility}`, `best_practices=${entry.bestPractices}`, `seo=${entry.seo}`, `fcp=${entry.fcp}`, `lcp=${entry.lcp}`, `tbt=${entry.tbt}`, `cls=${entry.cls}`, `si=${entry.si}`].join('\t'));
    for (const item of failed) console.log(['  NICHT BESTANDEN', item.category, item.id, item.value].join('\t'));
  }
} finally {
  if (chrome) await chrome.kill();
  server.kill();
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(summary, null, 2)}\n`);
console.log(`ZUSAMMENFASSUNG\t${path.relative(process.cwd(), OUT)}`);
const limit = MODE === 'desktop' ? 95 : 90;
const weak = summary.pages.filter((p) => p.performance < limit || p.seo < 100 || p.accessibility < 95 || p.bestPractices < 100);
process.exit(weak.length > 0 ? 1 : 0);
