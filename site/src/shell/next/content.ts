/**
 * Inhalte der Next Hülle. Liest content/pages zur Buildzeit vom Dateisystem und prüft sie gegen das Schema.
 * Nur in Server Komponenten und Route Dateien verwenden.
 */
import { loadPages } from '@/content/fs-loader';
import { buildPageIndex } from '@/content/page-index';
import type { Page, PageIndex } from '@/content/types';

let index: PageIndex | undefined;

export function getPages(): Page[] {
  return loadPages();
}

export function getPage(slug: string): Page | undefined {
  return loadPages().find((page) => page.slug === slug);
}

export function getPageIndex(): PageIndex {
  index ??= buildPageIndex(loadPages());
  return index;
}

/** Slugs aller Seiten mit eigener Adresse. Die Fehlerseite (404) gehört nicht dazu. */
export function getRouteSlugs(): string[] {
  return loadPages()
    .filter((page) => page.type !== 'notFound')
    .map((page) => page.slug);
}
