/**
 * Leichte Auszeichnung in Inhaltstexten. Texte sind reiner Text, kein HTML.
 *
 * Erlaubt:
 *   **fett**
 *   [Linktext](/slug)            auch /slug#anker, /anfrage?leistung=..., tel:{telefon}, mailto:{email}, https://...
 *   {marke} {kurzmarke} {firma} {telefon} {email} {domain} {ort} {gebiet}
 *   {preis:<Preis ID>}           Betrag aus site.config.ts, zum Beispiel {preis:pv-check-gewerbe} wird „690 €“
 *   {brutto:<Preis ID>}          derselbe Betrag inklusive Umsatzsteuer als reiner Text, zum Beispiel {brutto:pv-check-privat} wird „399 €“.
 *                                Für Titel und Beschreibungen von Angeboten an Privatkunden. Folgt nicht dem Umschalter netto/brutto.
 *
 * Rein funktional, ohne React. Der Renderer steht in src/components/ui/Inline.tsx.
 */
import { siteConfig, type PriceId } from '@config';
import { formatEuro, getPrice, isPriceId, priceText, toGross } from '@/lib/pricing';

export const TEXT_TOKENS = ['marke', 'kurzmarke', 'firma', 'telefon', 'email', 'domain', 'ort', 'gebiet'] as const;
export type TextToken = (typeof TEXT_TOKENS)[number];

export type InlineNode =
  | { kind: 'text'; value: string }
  | { kind: 'bold'; children: InlineNode[] }
  | { kind: 'link'; href: string; children: InlineNode[] }
  | { kind: 'price'; priceId: PriceId }
  | { kind: 'unknown-token'; raw: string };

const TOKEN_RE = /\{([a-z]+)(?::([a-z0-9-]+))?\}/g;

export function isTextToken(name: string): name is TextToken {
  return (TEXT_TOKENS as readonly string[]).includes(name);
}

/** Wert eines Platzhalters. In Linkadressen liefert {telefon} die Nummer im Format +49... */
export function tokenValue(name: TextToken, context: 'text' | 'href' = 'text'): string {
  switch (name) {
    case 'marke':
      return siteConfig.brand.name;
    case 'kurzmarke':
      return siteConfig.brand.shortName;
    case 'firma':
      return siteConfig.brand.legalName;
    case 'telefon':
      return context === 'href' ? siteConfig.contact.phoneE164 : siteConfig.contact.phone;
    case 'email':
      return siteConfig.contact.email;
    case 'domain':
      return siteConfig.domain;
    case 'ort':
      return siteConfig.area.base;
    case 'gebiet':
      return siteConfig.area.summary;
  }
}

/** Betrag inklusive Umsatzsteuer als Text, zum Beispiel „399 €“. */
function grossText(id: PriceId): string {
  return formatEuro(toGross(getPrice(id).amount));
}

/** Liste aller Platzhalter in einem Text, auch unbekannte. Für den Validator. */
export function findTokens(text: string): { raw: string; name: string; arg?: string; known: boolean }[] {
  const found: { raw: string; name: string; arg?: string; known: boolean }[] = [];
  for (const match of text.matchAll(TOKEN_RE)) {
    const name = match[1] ?? '';
    const arg = match[2];
    const known = name === 'preis' || name === 'brutto' ? arg !== undefined && isPriceId(arg) : arg === undefined && isTextToken(name);
    found.push(arg === undefined ? { raw: match[0], name, known } : { raw: match[0], name, arg, known });
  }
  return found;
}

/** Ersetzt Platzhalter durch reinen Text. Preise immer netto. Unbekannte Platzhalter bleiben stehen. */
export function expandTokens(text: string, context: 'text' | 'href' = 'text'): string {
  return text.replace(TOKEN_RE, (raw, name: string, arg?: string) => {
    if (name === 'preis') return arg && isPriceId(arg) ? priceText(arg) : raw;
    if (name === 'brutto') return arg && isPriceId(arg) ? grossText(arg) : raw;
    return arg === undefined && isTextToken(name) ? tokenValue(name, context) : raw;
  });
}

/** Linkadresse aus den Inhalten: Platzhalter ersetzen, Leerzeichen in tel: Nummern entfernen. */
export function resolveHref(href: string): string {
  const expanded = expandTokens(href.trim(), 'href');
  return expanded.startsWith('tel:') ? `tel:${expanded.slice(4).replace(/[^+\d]/g, '')}` : expanded;
}

/** Zerlegt einen Text in Knoten. Verschachtelung: Links dürfen fett enthalten, fett darf Links enthalten. */
export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let buffer = '';
  let index = 0;

  const flush = () => {
    if (buffer) {
      nodes.push({ kind: 'text', value: buffer });
      buffer = '';
    }
  };

  while (index < text.length) {
    const rest = text.slice(index);

    if (rest.startsWith('**')) {
      const end = text.indexOf('**', index + 2);
      if (end > index + 2) {
        flush();
        nodes.push({ kind: 'bold', children: parseInline(text.slice(index + 2, end)) });
        index = end + 2;
        continue;
      }
    }

    if (rest.startsWith('[')) {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest);
      if (link) {
        flush();
        nodes.push({ kind: 'link', href: link[2] ?? '', children: parseInline(link[1] ?? '') });
        index += link[0].length;
        continue;
      }
    }

    if (rest.startsWith('{')) {
      const token = /^\{([a-z]+)(?::([a-z0-9-]+))?\}/.exec(rest);
      if (token) {
        const name = token[1] ?? '';
        const arg = token[2];
        if (name === 'preis' && arg && isPriceId(arg)) {
          flush();
          nodes.push({ kind: 'price', priceId: arg });
        } else if (name === 'brutto' && arg && isPriceId(arg)) {
          buffer += grossText(arg);
        } else if (arg === undefined && isTextToken(name)) {
          buffer += tokenValue(name);
        } else {
          flush();
          nodes.push({ kind: 'unknown-token', raw: token[0] });
        }
        index += token[0].length;
        continue;
      }
    }

    buffer += text[index];
    index += 1;
  }

  flush();
  return nodes;
}

/** Linkadressen aus [Text](adresse) in einem Text. Für den Validator. */
export function findLinks(text: string): string[] {
  return [...text.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)].map((match) => match[1] ?? '');
}

/**
 * Reiner Text wie auf der Seite in der Ansicht für Unternehmen: Hinter dem ersten Preis jedes Absatzes steht „zzgl. USt.“,
 * genau wie Inline und Paragraphs ihn zeigen. Für strukturierte Daten, die den sichtbaren Text wiedergeben (FAQPage).
 */
export function plainTextAsShown(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((part) => {
      let done = false;
      const withVat = part.replace(TOKEN_RE, (raw, name: string, arg?: string) => {
        if (done || name !== 'preis' || !arg || !isPriceId(arg) || getPrice(arg).amount <= 0) return raw;
        done = true;
        return `${priceText(arg)} zzgl. USt.`;
      });
      return plainText(withVat);
    })
    .filter(Boolean)
    .join(' ');
}

/** Reiner Text ohne Auszeichnung, Platzhalter ersetzt. Für Titel, Beschreibung, strukturierte Daten, Längenprüfung. */
export function plainText(text: string): string {
  return expandTokens(text)
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
