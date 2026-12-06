/**
 * Regeln je Seitentyp. EINE Stelle für Validator, Darstellung und Doku (SCHEMA.md).
 * Rein funktional, ohne Framework.
 */
import type { BlockType, PageType } from './types';

export interface PageTypeInfo {
  /** Deutscher Name für die Doku. */
  name: string;
  /** Wofür der Seitentyp da ist. */
  purpose: string;
  /** Diese Blöcke müssen genau einmal vorkommen. Der Validator meldet sonst einen Fehler. */
  required: BlockType[];
  /** Mindestens einer dieser Blöcke muss vorkommen. Der Validator meldet sonst einen Fehler. */
  requiredAny?: BlockType[];
  /** Empfohlene Blöcke in sinnvoller Reihenfolge. Nur Empfehlung. */
  recommended: BlockType[];
  /** true: Seite soll verkaufen. Erster Bildschirm mit Hauptbutton, letzter Block ist cta (Validator warnt sonst). */
  marketing: boolean;
  /** true: schmaler erster Bildschirm ohne Bild. */
  compactHero: boolean;
  /** Slug der Beispielseite dieses Typs. Eine Kopie liegt in content/examples/<typ>.json. */
  example: string;
}

export const PAGE_TYPE_INFO: Record<PageType, PageTypeInfo> = {
  home: {
    name: 'Startseite',
    purpose: 'Einstieg mit Leitgedanke, Leistungen, Beispiel, Ablauf, Preisen und Abschluss.',
    required: [],
    recommended: ['trust', 'benefits', 'pageList', 'viewer', 'deliverables', 'process', 'pricing', 'promise', 'serviceArea', 'faq', 'cta'],
    marketing: true,
    compactHero: false,
    example: '',
  },
  hub: {
    name: 'Übersichtsseite',
    purpose: 'Übersicht mit Liste der Unterseiten: Leistungen, Branchen, Einsatzgebiet, Ratgeber.',
    required: [],
    requiredAny: ['pageList', 'useCases'],
    recommended: ['pageList', 'benefits', 'links', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'leistungen',
  },
  service: {
    name: 'Leistungsseite',
    purpose: 'Eine Leistung mit Hauptkeyword, Nutzen, Ergebnis, Ablauf, Preis, Fragen. Bekommt automatische Querverweise.',
    required: [],
    recommended: ['trust', 'problem', 'benefits', 'deliverables', 'viewer', 'process', 'pricing', 'calculator', 'compare', 'tech', 'faq', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'leistungen/pv-thermografie',
  },
  industry: {
    name: 'Branchenseite',
    purpose: 'Eine Zielgruppe mit ihren Problemen und den passenden Leistungen. Bekommt automatische Querverweise.',
    required: [],
    recommended: ['problem', 'useCases', 'benefits', 'process', 'promise', 'faq', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'branchen/solar',
  },
  region: {
    name: 'Regionsseite',
    purpose: 'Ein Ort oder Bundesland mit Leistungen vor Ort und Anfahrt. Bekommt automatische Querverweise.',
    required: [],
    recommended: ['trust', 'useCases', 'richText', 'serviceArea', 'faq', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'drohnenservice-saarbruecken',
  },
  pricing: {
    name: 'Preisseite',
    purpose: 'Vollständige Preistabelle mit Rechner und Umschalter netto und brutto.',
    required: [],
    requiredAny: ['priceTable', 'pricing'],
    recommended: ['calculator', 'priceTable', 'richText', 'promise', 'faq', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'preise',
  },
  funnel: {
    name: 'Anfragestrecke',
    purpose: 'Mehrstufige Anfrage in 4 Schritten. Wenig Ablenkung.',
    required: ['funnel'],
    recommended: ['funnel', 'trust'],
    marketing: false,
    compactHero: true,
    example: 'anfrage',
  },
  thanks: {
    name: 'Danke Seite',
    purpose: 'Bestätigung nach der Anfrage und die nächsten Schritte. Immer noindex.',
    required: [],
    recommended: ['process', 'links'],
    marketing: false,
    compactHero: true,
    example: 'anfrage/danke',
  },
  projects: {
    name: 'Projekte',
    purpose: 'Beispielergebnisse, klar als Beispiel gekennzeichnet. Später Referenzen.',
    required: [],
    recommended: ['deliverables', 'examples', 'viewer', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'projekte',
  },
  tech: {
    name: 'Technik',
    purpose: 'Drohne, Sensoren, Verfahren und Sicherheit. Werte mit Quelle.',
    required: [],
    recommended: ['stats', 'tech', 'richText', 'faq', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'technik',
  },
  article: {
    name: 'Ratgeber',
    purpose: 'Artikel mit Kurzantwort am Anfang, Abschnitten, Quellen. Erzeugt strukturierte Daten vom Typ Article.',
    required: ['articleBody'],
    recommended: ['articleBody', 'faq', 'links', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'ratgeber/pv-thermografie-kosten',
  },
  about: {
    name: 'Über uns',
    purpose: 'Wer dahinter steht. Ehrlich zur Gründungsphase, echte Ansprechpartner.',
    required: [],
    recommended: ['richText', 'team', 'benefits', 'promise', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'ueber-uns',
  },
  partner: {
    name: 'Partnerprogramm',
    purpose: 'Abos für Dachdecker, Solarteure und Verwalter.',
    required: [],
    recommended: ['problem', 'pricing', 'process', 'faq', 'cta'],
    marketing: true,
    compactHero: false,
    example: 'partner',
  },
  contact: {
    name: 'Kontakt',
    purpose: 'Telefon, E-Mail und Formular für Rückruf oder Nachricht.',
    required: ['contact'],
    recommended: ['contact', 'cta'],
    marketing: false,
    compactHero: true,
    example: 'kontakt',
  },
  legal: {
    name: 'Rechtstext',
    purpose: 'Impressum und Datenschutz. Keine Rechtsberatung, vor dem Livegang prüfen lassen.',
    required: ['legalText'],
    recommended: ['legalText'],
    marketing: false,
    compactHero: true,
    example: 'impressum',
  },
  notFound: {
    name: 'Fehlerseite',
    purpose: 'Seite für unbekannte Adressen (404). Immer noindex. Datei: content/pages/404.json.',
    required: [],
    recommended: ['links'],
    marketing: false,
    compactHero: true,
    example: '404',
  },
};
