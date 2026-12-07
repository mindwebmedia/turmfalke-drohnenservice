/**
 * Erzeugt die Bildlisten für beide Hüllen aus content/visuals.json und den Dateien in public/images.
 *
 *   src/generated/visuals.next.json      alle vorhandenen Bilder
 *   src/generated/visuals.preview.json   Auswahl für die Vorschau (Dateigrenze, siehe unten)
 *   .cache/preview-public/               Dateien aus public/, die in die Vorschau kopiert werden
 *
 * Die Komponente Visual liest diese Listen. Steht ein Bild nicht in der Liste, zeigt sie das Marken Visual.
 * So gibt es nie eine Anfrage nach einer Datei, die fehlt.
 *
 * Regeln der Vorschau: höchstens rund 60 Dateien, keine Datei über 5 MB, kein AVIF.
 * Bilder in der Vorschau: höchstens PREVIEW_MAX_IMAGES (Standard 36), damit die Vorschau leicht bleibt und auch mit
 * vielen Fotos unter 60 Dateien. Reihenfolge der Auswahl: Startseite und Technik zuerst (dort stehen die Bilder der
 * Drohne), dann die Seiten in der Reihenfolge der Seitenstruktur, je Seite das Bild im ersten Bildschirm zuerst.
 * Alle anderen Bildplätze zeigen in der Vorschau ihr Marken Visual. Next bekommt immer alle Bilder.
 *
 *   npm run gen            (läuft automatisch vor dev, build, build:preview und typecheck)
 */
import fs from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';
import { EXPECTED_PAGES } from '@config';
import { readRawPageFiles } from '@/content/fs-loader';
import { collectVisuals } from '@/content/visuals';
import type { PageData } from '@/content/types';
import type { VisualEntry } from '@/shell/contract';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');
const GENERATED_DIR = path.join(ROOT, 'src/generated');
const PREVIEW_PUBLIC = path.join(ROOT, '.cache/preview-public');

/** Grenzen der Vorschau. */
const PREVIEW_MAX_FILES = Number(process.env.PREVIEW_MAX_FILES ?? 60);
/** Platz für index.html, Skripte, Styles und Schriften (gemessen am 04.12.2026: 1 HTML, 10 Skripte, 1 Style, 4 Schriften). */
const PREVIEW_RESERVED_FILES = Number(process.env.PREVIEW_RESERVED_FILES ?? 16);
/** Höchstzahl der Bilder in der Vorschau. */
const PREVIEW_MAX_IMAGES = Number(process.env.PREVIEW_MAX_IMAGES ?? 36);
/** Seiten, deren Bilder in der Vorschau zuerst kommen. */
const PREVIEW_FIRST_SLUGS = ['', 'technik'];
const MAX_BYTES = 5 * 1024 * 1024;
const WARN_BYTES = 600 * 1024;
const EXTENSIONS = ['.webp', '.jpg', '.jpeg', '.png', '.svg'];

interface Registry {
  visuals: Record<string, { ratio?: string; alt?: string; label?: string }>;
}

const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/visuals.json'), 'utf8')) as Registry;
const ratioCss = (ratio?: string) => (ratio ? ratio.replace(/[:x]/, ' / ') : undefined);

/* Dateien in public/images: je Name die erste passende Endung. */
const files = new Map<string, { file: string; bytes: number; width: number; height: number }>();
const notes: string[] = [];
if (fs.existsSync(IMAGES_DIR)) {
  const names = fs.readdirSync(IMAGES_DIR).sort();
  for (const extension of EXTENSIONS) {
    for (const fileName of names) {
      if (path.extname(fileName).toLowerCase() !== extension) continue;
      const name = path.basename(fileName, path.extname(fileName));
      if (files.has(name)) continue;
      const full = path.join(IMAGES_DIR, fileName);
      const bytes = fs.statSync(full).size;
      try {
        const size = imageSize(fs.readFileSync(full));
        if (!size.width || !size.height) throw new Error('keine Maße');
        files.set(name, { file: `images/${fileName}`, bytes, width: size.width, height: size.height });
        if (bytes > WARN_BYTES) notes.push(`GROSS\tpublic/images/${fileName}\t${Math.round(bytes / 1024)} KB, Empfehlung unter 600 KB`);
      } catch (error) {
        notes.push(`UNLESBAR\tpublic/images/${fileName}\t${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }
  for (const fileName of names) {
    if (/\.avif$/i.test(fileName)) notes.push(`AVIF\tpublic/images/${fileName}\twird ignoriert, bitte WebP liefern`);
  }
}

function entryFor(name: string, withFile: boolean): VisualEntry {
  const registered = registry.visuals[name];
  const file = withFile ? files.get(name) : undefined;
  const ratio = ratioCss(registered?.ratio) ?? (file ? `${file.width} / ${file.height}` : undefined);
  return {
    ...(ratio ? { ratio } : {}),
    ...(registered?.alt ? { alt: registered.alt } : {}),
    ...(registered?.label ? { label: registered.label } : {}),
    ...(file ? { src: file.file, width: file.width, height: file.height } : {}),
  };
}

const allNames = [...new Set([...Object.keys(registry.visuals), ...files.keys()])];

/* Reihenfolge für die Vorschau: Nutzung in den Seiten. */
const order: string[] = [];
const rawPages = readRawPageFiles().filter((item) => item.raw !== undefined);
const slugOrder = [...PREVIEW_FIRST_SLUGS, ...Object.keys(EXPECTED_PAGES).filter((slug) => !PREVIEW_FIRST_SLUGS.includes(slug))];
rawPages.sort((a, b) => slugOrder.indexOf(a.slug) - slugOrder.indexOf(b.slug));
for (const item of rawPages) {
  for (const name of collectVisuals(item.raw as PageData)) if (!order.includes(name)) order.push(name);
}

/* Übrige Dateien aus public/ (ohne images/ und og/) gehen immer in die Vorschau. og/ enthält nur Vorschaubilder für Netzwerke (Next). */
function listOther(dir: string, base = ''): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return rel === 'images' || rel === 'og' ? [] : listOther(path.join(dir, entry.name), rel);
    return entry.name.startsWith('.') || /\.avif$/i.test(entry.name) ? [] : [rel];
  });
}
const otherFiles = listOther(PUBLIC_DIR).filter((rel) => {
  const bytes = fs.statSync(path.join(PUBLIC_DIR, rel)).size;
  if (bytes > MAX_BYTES) notes.push(`ZU GROSS\tpublic/${rel}\tüber 5 MB, fehlt in der Vorschau`);
  return bytes <= MAX_BYTES;
});

const budget = Math.max(0, Math.min(PREVIEW_MAX_IMAGES, PREVIEW_MAX_FILES - PREVIEW_RESERVED_FILES - otherFiles.length));
const previewNames: string[] = [];
for (const name of order) {
  const file = files.get(name);
  if (!file) continue;
  if (file.bytes > MAX_BYTES) {
    notes.push(`ZU GROSS\tpublic/${file.file}\tüber 5 MB, fehlt in der Vorschau`);
    continue;
  }
  if (previewNames.length < budget) previewNames.push(name);
}
const leftOut = order.filter((name) => files.has(name) && !previewNames.includes(name)).length;

/* Schreiben. */
fs.mkdirSync(GENERATED_DIR, { recursive: true });
const write = (file: string, data: Record<string, VisualEntry>) => fs.writeFileSync(path.join(GENERATED_DIR, file), `${JSON.stringify(data, null, 2)}\n`);
write('visuals.next.json', Object.fromEntries(allNames.map((name) => [name, entryFor(name, true)])));
write('visuals.preview.json', Object.fromEntries(allNames.map((name) => [name, entryFor(name, previewNames.includes(name))])));

fs.rmSync(PREVIEW_PUBLIC, { recursive: true, force: true });
fs.mkdirSync(PREVIEW_PUBLIC, { recursive: true });
const copy = (rel: string) => {
  const target = path.join(PREVIEW_PUBLIC, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(PUBLIC_DIR, rel), target);
};
otherFiles.forEach(copy);
previewNames.forEach((name) => copy(files.get(name)!.file));

for (const line of notes) console.log(line);
console.log(
  ['VISUALS', `bildplaetze=${Object.keys(registry.visuals).length}`, `dateien=${files.size}`, `vorschau=${previewNames.length}`, `vorschau_ausgelassen=${leftOut}`, `weitere_dateien=${otherFiles.length}`].join('\t'),
);
