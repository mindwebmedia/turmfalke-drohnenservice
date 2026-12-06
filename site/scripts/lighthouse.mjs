#!/usr/bin/env node
/**
 * Lighthouse am Handy (Standard von Lighthouse: Moto G Power, gedrosseltes 4G, Simulation) für Startseite,
 * eine Leistung und eine Region. Startet die gebaute Next Seite (next start) und Chrome ohne Fenster.
 *
 *   node scripts/lighthouse.mjs [--dir <Ordner mit .next>] [--out <Datei.json>] [--runs 1]
 *
 * --dir   Projektordner mit fertigem Build. Für SEO 100 den Build für den Livegang nehmen (npm run seo:launch baut ihn
 *         in einer Kopie), sonst meldet Lighthouse zu Recht „noindex“.
 * --out   Zusammenfassung als JSON (Werte, Messgrößen, nicht bestandene Prüfungen). Volle Berichte in .qa/lighthouse.
 * --runs  Läufe je Seite, gemeldet wird der Median der Performance.
 * --calibrate  CPU Drosselung nach der Rechenleistung dieses Rechners (benchmarkIndex) statt fest 4 fach.
 *         Lighthouse eicht 4 fach auf schnelle Desktop Rechner (benchmarkIndex 1500 bis 2000, docs/throttling.md).
 *         Auf schwächeren Rechnern misst 4 fach zu langsam. Faktor = 4 × benchmarkIndex / 1500, höchstens 4.
 *         Beide Messungen gehören in den Bericht: Standard (streng) und geeicht (vergleichbar mit PageSpeed Insights).
 * Chrome: /usr/bin/google-chrome (oder CHROME_PATH), --headless --no-sandbox.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 && args[at + 1] ? args[at + 1] : fallback;
};
const ROOT = path.resolve(option('dir', process.cwd()));
const OUT = option('out', path.join(process.cwd(), '.qa', 'lighthouse', 'summary.json'));
const RUNS = Number(option('runs', '1'));
const PORT = Number(option('port', '3123'));
const CALIBRATE = args.includes('--calibrate');
const PAGES = [
  { name: 'Startseite', path: '/' },
  { name: 'Leistung PV Thermografie', path: '/leistungen/pv-thermografie' },
  { name: 'Region Saarbrücken', path: '/drohnenservice-saarbruecken' },
];
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';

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

const server = spawn(process.execPath, [path.join(ROOT, 'node_modules/next/dist/bin/next'), 'start', '-p', String(PORT)], {
  cwd: ROOT,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
server.stderr.on('data', (chunk) => process.stderr.write(chunk));

const base = `http://localhost:${PORT}`;
const reports = path.join(process.cwd(), '.qa', 'lighthouse');
fs.mkdirSync(reports, { recursive: true });
const summary = {
  date: new Date().toISOString(),
  lighthouse: '',
  device: CALIBRATE ? 'Handy, geeicht: CPU Drosselung 4 × benchmarkIndex / 1500 (höchstens 4), Netz wie Standard' : 'Handy (Lighthouse Standard: Moto G Power, 4 fach CPU, gedrosseltes 4G, simuliert)',
  dir: ROOT,
  pages: [],
};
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
      const result = await lighthouse(`${base}${page.path}`, {
        port: chrome.port,
        output: 'json',
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        ...(CALIBRATE && run > 0 ? { throttling: { rttMs: 150, throughputKbps: 1638.4, requestLatencyMs: 562.5, downloadThroughputKbps: 1474.56, uploadThroughputKbps: 675, cpuSlowdownMultiplier: multiplier } } : {}),
      });
      if (run === 0) {
        // Aufwärmlauf (Bildoptimierer, Zwischenspeicher). Liefert auch die Rechenleistung für --calibrate.
        const index = result.lhr.environment.benchmarkIndex ?? 1500;
        multiplier = Math.min(4, Math.max(1, Math.round((4 * index) / 1500 * 10) / 10));
        continue;
      }
      runs.push(result);
    }
    runs.sort((a, b) => (a.lhr.categories.performance.score ?? 0) - (b.lhr.categories.performance.score ?? 0));
    const { lhr, report } = runs[Math.floor(runs.length / 2)];
    summary.lighthouse = lhr.lighthouseVersion;
    const file = path.join(reports, `${page.path === '/' ? 'startseite' : page.path.slice(1).replace(/\//g, '-')}${CALIBRATE ? '-geeicht' : ''}.json`);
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
    console.log(['LIGHTHOUSE', page.path, `cpu=${entry.cpuSlowdownMultiplier}x`, `benchmark=${Math.round(entry.benchmarkIndex)}`, `performance=${entry.performance}`, `barrierefreiheit=${entry.accessibility}`, `best_practices=${entry.bestPractices}`, `seo=${entry.seo}`, `lcp=${entry.lcp}`, `tbt=${entry.tbt}`, `cls=${entry.cls}`].join('\t'));
    for (const item of failed) console.log(['  NICHT BESTANDEN', item.category, item.id, item.value].join('\t'));
  }
} finally {
  if (chrome) await chrome.kill();
  server.kill();
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(summary, null, 2)}\n`);
console.log(`ZUSAMMENFASSUNG\t${path.relative(process.cwd(), OUT)}`);
const weak = summary.pages.filter((p) => p.performance < 95 || p.seo < 100 || p.accessibility < 95 || p.bestPractices < 100);
process.exit(weak.length > 0 ? 1 : 0);
