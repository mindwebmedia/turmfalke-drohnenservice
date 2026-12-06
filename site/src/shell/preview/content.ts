/**
 * Inhalte der Vorschau. Vite bündelt alle Dateien unter content/pages (import.meta.glob, eager),
 * damit es bei wenigen Chunks bleibt. Die Daten werden nicht noch einmal geprüft:
 * `npm run validate` und der Next Build prüfen gegen das Schema.
 */
import { buildPageIndex, toPage } from '@/content/page-index';
import { fileToSlug } from '@/content/routes';
import type { Page, PageData, PageIndex } from '@/content/types';

const files = import.meta.glob<PageData>('../../../content/pages/**/*.json', { eager: true, import: 'default' });

export const pages: Page[] = Object.entries(files).map(([file, data]) => toPage(fileToSlug(file), data));
export const pageIndex: PageIndex = buildPageIndex(pages);

const bySlug = new Map(pages.map((page) => [page.slug, page]));

export function getPage(slug: string): Page | undefined {
  return bySlug.get(slug);
}
