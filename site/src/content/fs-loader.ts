/**
 * Liest die Inhaltsdateien vom Dateisystem. Nur für Node: Next Hülle zur Buildzeit und Skripte.
 * Die Vorschau nutzt stattdessen import.meta.glob (src/shell/preview/content.ts).
 */
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { fileToSlug } from './routes';
import { PageSchema } from './schema';
import { toPage } from './page-index';
import type { Page } from './types';

/** Ordner der Inhalte. Für Tests lässt er sich über die Umgebungsvariable CONTENT_ROOT umlenken. */
export const CONTENT_ROOT = process.env.CONTENT_ROOT ? path.resolve(process.env.CONTENT_ROOT) : path.join(process.cwd(), 'content');
export const PAGES_DIR = path.join(CONTENT_ROOT, 'pages');

export interface RawPageFile {
  /** Pfad relativ zum Projekt, zum Beispiel content/pages/leistungen/pv-thermografie.json */
  file: string;
  slug: string;
  raw?: unknown;
  /** Gesetzt, wenn die Datei kein gültiges JSON ist. */
  parseError?: string;
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walk(full);
      return entry.isFile() && entry.name.endsWith('.json') ? [full] : [];
    })
    .sort();
}

/** Alle Inhaltsdateien roh, ohne Schemaprüfung. */
export function readRawPageFiles(): RawPageFile[] {
  return walk(PAGES_DIR).map((full) => {
    const file = path.relative(process.cwd(), full).replace(/\\/g, '/');
    const slug = fileToSlug(file);
    try {
      return { file, slug, raw: JSON.parse(fs.readFileSync(full, 'utf8')) as unknown };
    } catch (error) {
      return { file, slug, parseError: error instanceof Error ? error.message : String(error) };
    }
  });
}

let cache: Page[] | undefined;

/** Alle Seiten, gegen das Schema geprüft. Wirft einen lesbaren Fehler, damit der Build stoppt. */
export function loadPages(): Page[] {
  if (cache) return cache;
  const pages: Page[] = [];
  const problems: string[] = [];
  for (const item of readRawPageFiles()) {
    if (item.parseError) {
      problems.push(`${item.file}: kein gültiges JSON (${item.parseError})`);
      continue;
    }
    const result = PageSchema.safeParse(item.raw);
    if (result.success) pages.push(toPage(item.slug, result.data));
    else problems.push(`${item.file}:\n${z.prettifyError(result.error)}`);
  }
  if (problems.length > 0) {
    throw new Error(`Inhalte passen nicht zum Schema. Bitte "npm run validate" ausführen.\n\n${problems.join('\n\n')}`);
  }
  cache = pages;
  return pages;
}
