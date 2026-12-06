/**
 * Prüft preview-dist nach dem Build gegen die Regeln der Vorschau. Läuft automatisch in `npm run build:preview`.
 *
 *   genau eine index.html, alle Pfade relativ
 *   höchstens PREVIEW_MAX_FILES Dateien (Standard 60), keine Datei über 5 MB, kein AVIF
 *   keine Adressen fremder Hosts für Skripte, Styles, Schriften, Bilder
 *   kein alert, confirm, prompt, window.open, pushState, replaceState, viewport-fit=cover
 *
 * Ausgabe: eine Zeile je Problem (ERROR, Datei, Problem), am Ende eine Zeile PREVIEW mit den Zahlen.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.join(process.cwd(), 'preview-dist');
const MAX_FILES = Number(process.env.PREVIEW_MAX_FILES ?? 60);
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(['.html', '.js', '.css', '.woff2', '.woff', '.webp', '.jpg', '.jpeg', '.png', '.svg', '.json', '.ico', '.txt', '.glb', '.bin', '.ply']);

const problems: string[] = [];
const fail = (file: string, problem: string) => problems.push(['ERROR', file, problem].join('\t'));

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.log(['ERROR', 'preview-dist/index.html', 'fehlt. Bitte zuerst bauen: npm run build:preview'].join('\t'));
  process.exit(1);
}

const files = walk(DIST);
const rel = (file: string) => path.relative(process.cwd(), file).replace(/\\/g, '/');
let largest = { file: '', bytes: 0 };
let total = 0;

if (files.length > MAX_FILES) fail('preview-dist', `${files.length} Dateien, erlaubt sind höchstens ${MAX_FILES}`);
if (files.filter((file) => file.endsWith('.html')).length !== 1) fail('preview-dist', 'Es darf genau eine HTML Datei geben (index.html)');

/** Muster, die in der Vorschau nicht vorkommen dürfen. */
const FORBIDDEN: { pattern: RegExp; problem: string }[] = [
  { pattern: /(?:src|href)\s*=\s*["']https?:\/\//i, problem: 'lädt etwas von einem fremden Host (src oder href in HTML)' },
  { pattern: /url\(\s*["']?(?:https?:)?\/\//i, problem: 'lädt etwas von einem fremden Host (url() in CSS)' },
  { pattern: /@import\s+(?:url\()?["']?https?:\/\//i, problem: 'importiert CSS von einem fremden Host' },
  { pattern: /fonts\.(?:googleapis|gstatic)\.com/i, problem: 'Google Fonts Aufruf' },
  { pattern: /viewport-fit\s*=\s*cover/i, problem: 'viewport-fit=cover ist nicht erlaubt' },
  { pattern: /\.avif\b/i, problem: 'AVIF ist nicht erlaubt' },
];
/** Aufrufe im eigenen Code. Bibliotheken (vendor Chunk) werden hier nicht geprüft. */
const FORBIDDEN_CALLS: { pattern: RegExp; problem: string }[] = [
  { pattern: /(?<![\w$.])(?:window\.)?alert\s*\(/, problem: 'alert() ist nicht erlaubt' },
  { pattern: /(?<![\w$.])(?:window\.)?confirm\s*\(/, problem: 'confirm() ist nicht erlaubt' },
  { pattern: /(?<![\w$.])(?:window\.)?prompt\s*\(/, problem: 'prompt() ist nicht erlaubt' },
  { pattern: /window\.open\s*\(/, problem: 'window.open() ist nicht erlaubt' },
  { pattern: /\.(?:pushState|replaceState)\s*\(/, problem: 'pushState und replaceState sind nicht erlaubt' },
  { pattern: /(?<![\w$.])fetch\s*\(/, problem: 'fetch() gefunden. Die Vorschau lädt nichts nach außen' },
  { pattern: /XMLHttpRequest|navigator\.sendBeacon|new\s+WebSocket/, problem: 'Netzwerkzugriff gefunden' },
  { pattern: /\.download\s*=/, problem: 'Download per Skript ist nicht erlaubt' },
];

for (const file of files) {
  const name = rel(file);
  const bytes = fs.statSync(file).size;
  total += bytes;
  if (bytes > largest.bytes) largest = { file: name, bytes };
  if (bytes > MAX_BYTES) fail(name, `${(bytes / 1024 / 1024).toFixed(1)} MB, erlaubt sind höchstens 5 MB`);
  const extension = path.extname(file).toLowerCase();
  if (!ALLOWED.has(extension)) fail(name, `Dateityp ${extension || '(ohne Endung)'} ist nicht vorgesehen`);
  if (!['.html', '.js', '.css'].includes(extension)) continue;

  const text = fs.readFileSync(file, 'utf8');
  for (const { pattern, problem } of FORBIDDEN) if (pattern.test(text)) fail(name, problem);
  if (extension === '.js' && !/\/vendor-/.test(name)) {
    for (const { pattern, problem } of FORBIDDEN_CALLS) if (pattern.test(text)) fail(name, problem);
  }
  if (extension === '.html') {
    for (const match of text.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g)) {
      const value = match[1] ?? '';
      if (value.startsWith('/') || /^[a-z]+:/i.test(value)) fail(name, `Pfad ist nicht relativ: ${value}`);
    }
  }
  if (extension === '.css') {
    for (const match of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      const value = match[1] ?? '';
      if (value.startsWith('/') && !value.startsWith('//')) fail(name, `Pfad in url() ist nicht relativ: ${value}`);
    }
  }
}

for (const line of problems) console.log(line);
const byType = new Map<string, number>();
for (const file of files) byType.set(path.extname(file).toLowerCase(), (byType.get(path.extname(file).toLowerCase()) ?? 0) + 1);
console.log(
  [
    'PREVIEW',
    `dateien=${files.length}/${MAX_FILES}`,
    `gesamt=${(total / 1024).toFixed(0)} KB`,
    `groesste=${largest.file} (${(largest.bytes / 1024).toFixed(0)} KB)`,
    `typen=${[...byType.entries()].map(([type, count]) => `${type.slice(1)}:${count}`).join(',')}`,
    `fehler=${problems.length}`,
  ].join('\t'),
);
process.exit(problems.length > 0 ? 1 : 0);
