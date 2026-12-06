/** Bildplätze, die eine Seite verwendet, in der Reihenfolge ihres Auftretens. Rein funktional. */
import type { PageData } from './types';

const VISUAL_KEYS = new Set(['visual', 'visible', 'thermal', 'poster', 'ogImage', 'band']);

export function collectVisuals(page: PageData): string[] {
  const found: string[] = [];
  const visit = (value: unknown, key?: string): void => {
    if (typeof value === 'string') {
      if (key && VISUAL_KEYS.has(key) && !found.includes(value)) found.push(value);
    } else if (Array.isArray(value)) {
      value.forEach((item) => visit(item));
    } else if (value && typeof value === 'object') {
      for (const [childKey, child] of Object.entries(value)) visit(child, childKey);
    }
  };
  visit(page.hero);
  visit(page.sections);
  visit(page.seo);
  return found;
}
