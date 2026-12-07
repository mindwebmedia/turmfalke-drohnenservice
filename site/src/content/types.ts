/** Typen der Inhalte, abgeleitet aus dem zod Schema. */
import type { z } from 'zod';
import type { BlockSchema, ContentNodeSchema, CtaSchema, HeroSchema, PageSchema, SeoSchema, PAGE_TYPES, BLOCK_TYPES } from './schema';

export type PageType = (typeof PAGE_TYPES)[number];
export type BlockType = (typeof BLOCK_TYPES)[number];

export type PageData = z.infer<typeof PageSchema>;
export type Seo = z.infer<typeof SeoSchema>;
export type Hero = z.infer<typeof HeroSchema>;
export type Cta = z.infer<typeof CtaSchema>;
export type CtaIntent = Cta['intent'];
export type Block = z.infer<typeof BlockSchema>;
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;
export type ContentNode = z.infer<typeof ContentNodeSchema>;
export type Tone = NonNullable<Block['tone']>;

/** Seite mit ihrem Slug. Slug = Dateipfad unter content/pages ohne .json, Startseite = "". */
export interface Page extends PageData {
  slug: string;
  path: string;
}

/** Kurzangaben einer Seite für Listen, Brotkrumen und Querverweise. */
export interface PageSummary {
  slug: string;
  path: string;
  type: PageType;
  /** Kurzname. */
  label: string;
  /** Kurztext für Karten. */
  teaser: string;
  /** Ergebnis für den Kunden in einer kurzen Zeile (nur Leistungen, aus site.config.ts). */
  benefit?: string;
  visual?: string;
  priceFrom?: string;
  icon?: string;
  noindex: boolean;
  placeholder: boolean;
}

/** Alle Seiten nach Slug. Wird von beiden Hüllen aus den Inhaltsdateien gebaut. */
export type PageIndex = Readonly<Record<string, PageSummary>>;

export interface Crumb {
  label: string;
  path: string;
}
