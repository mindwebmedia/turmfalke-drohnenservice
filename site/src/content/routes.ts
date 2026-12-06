/**
 * Pfade, Slugs und Hash Namen. Rein funktional, ohne Framework.
 *
 * Slug  = Dateipfad unter content/pages ohne .json ("" = index.json = Startseite)
 * Pfad  = "/" + Slug (Next Hülle)
 * Hash  = Slug mit "--" statt "/" (Vorschau), Startseite ohne Hash
 */

/** Ein Segment eines Slugs: Kleinbuchstaben, Ziffern, einzelne Bindestriche. */
export const SEGMENT_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Anker innerhalb einer Seite (Block id). */
export const ANCHOR_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/** Hash Namen, die die Vorschau Umgebung selbst belegt. Nie als Seitenname verwenden. */
export const RESERVED_HASHES: readonly string[] = ['settings', 'sidebar', 'customize', 'upgrade', 'downloads'];

export function isReservedHash(hash: string): boolean {
  const name = hash.replace(/^#/, '');
  return RESERVED_HASHES.includes(name) || name.startsWith('comment-');
}

export function isValidSlug(slug: string): boolean {
  return slug === '' || slug.split('/').every((segment) => SEGMENT_RE.test(segment));
}

export function slugToPath(slug: string): string {
  return slug === '' ? '/' : `/${slug}`;
}

export function pathToSlug(path: string): string {
  return path.replace(/^\/+|\/+$/g, '');
}

/** "content/pages/leistungen/pv-thermografie.json" oder "leistungen/pv-thermografie.json" wird "leistungen/pv-thermografie". */
export function fileToSlug(file: string): string {
  const rel = file.replace(/\\/g, '/').replace(/^.*content\/pages\//, '').replace(/\.json$/, '');
  return rel === 'index' ? '' : rel.replace(/\/index$/, '');
}

export function slugToFile(slug: string): string {
  return `content/pages/${slug === '' ? 'index' : slug}.json`;
}

/** "/leistungen/pv-thermografie" wird "leistungen--pv-thermografie", "/" wird "". */
export function pathToHash(path: string): string {
  return pathToSlug(path).split('/').join('--');
}

/** "#leistungen--pv-thermografie" wird "/leistungen/pv-thermografie", "" wird "/". */
export function hashToPath(hash: string): string {
  const name = hash.replace(/^#/, '');
  return name === '' ? '/' : `/${name.split('--').join('/')}`;
}

export type HrefTarget =
  | { kind: 'internal'; path: string; params: Record<string, string>; anchor?: string }
  | { kind: 'anchor'; anchor: string }
  | { kind: 'tel' | 'mailto' | 'external'; href: string }
  | { kind: 'invalid'; href: string };

/**
 * Zerlegt eine Linkadresse aus den Inhalten.
 * Erlaubt: "/pfad", "/pfad?leistung=x", "/pfad#anker", "#anker", "tel:...", "mailto:...", "https://...".
 */
export function parseHref(href: string): HrefTarget {
  const value = href.trim();
  if (value.startsWith('tel:')) return { kind: 'tel', href: value };
  if (value.startsWith('mailto:')) return { kind: 'mailto', href: value };
  if (/^https:\/\//.test(value)) return { kind: 'external', href: value };
  if (value.startsWith('#')) {
    const anchor = value.slice(1);
    return ANCHOR_RE.test(anchor) ? { kind: 'anchor', anchor } : { kind: 'invalid', href: value };
  }
  if (!value.startsWith('/') || value.startsWith('//')) return { kind: 'invalid', href: value };

  const [beforeHash, anchor] = splitOnce(value, '#');
  const [rawPath, query] = splitOnce(beforeHash, '?');
  const path = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '');
  if (!isValidSlug(pathToSlug(path))) return { kind: 'invalid', href: value };
  if (anchor !== undefined && !ANCHOR_RE.test(anchor)) return { kind: 'invalid', href: value };

  const params: Record<string, string> = {};
  if (query) {
    for (const pair of query.split('&')) {
      if (!pair) continue;
      const [key, raw = ''] = splitOnce(pair, '=');
      try {
        params[decodeURIComponent(key)] = decodeURIComponent(raw.replace(/\+/g, ' '));
      } catch {
        return { kind: 'invalid', href: value };
      }
    }
  }
  return anchor === undefined ? { kind: 'internal', path, params } : { kind: 'internal', path, params, anchor };
}

/** Baut eine interne Adresse im Format der Next Hülle: /pfad?a=b#anker */
export function buildHref(path: string, params?: Record<string, string | undefined>, anchor?: string): string {
  const query = Object.entries(params ?? {})
    .filter((entry): entry is [string, string] => entry[1] !== undefined && entry[1] !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  return `${path}${query ? `?${query}` : ''}${anchor ? `#${anchor}` : ''}`;
}

function splitOnce(value: string, separator: string): [string, string | undefined] {
  const index = value.indexOf(separator);
  return index === -1 ? [value, undefined] : [value.slice(0, index), value.slice(index + 1)];
}
