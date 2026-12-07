/**
 * Schnittstelle zwischen den gemeinsamen Komponenten und den beiden Hüllen.
 *
 * Gemeinsamer Code (src/components, src/features, src/lib, src/seo, src/content) importiert
 * NIE aus next/* und NIE aus vite. Alles, was je Hülle anders ist, kommt über den Alias @shell/*:
 *
 *   Alias               Next Hülle (src/shell/next)            Vorschau (src/shell/preview)
 *   @shell/link         AppLink als a Element (ohne next/link)  AppLink als Hash Link (#leistungen--pv-thermografie)
 *   @shell/navigation   Parameter als Query (?leistung=...)    Parameter als App State, kein pushState
 *   @shell/assets       assetUrl("images/x.webp") = /images/x  assetUrl(...) = ./images/x (relativ)
 *   @shell/image        ShellImage als <img> aus getImageProps  ShellImage als <img>
 *   @shell/visuals      Liste aller Bilder                     Liste der Bilder innerhalb der Dateigrenze
 *   @shell/lead         submitLead sendet an forms.endpoint    submitLead sendet nie, Ergebnis „preview“
 *   @shell/env          SHELL = "next"                         SHELL = "preview"
 *
 * Aufgelöst wird der Alias in tsconfig.json (Next), tsconfig.preview.json und vite.config.ts (Vorschau).
 * Beide Hüllen müssen genau diese Signaturen liefern.
 */
import type { AnchorHTMLAttributes, ReactElement, ReactNode } from 'react';
import type { LeadPayload, LeadResult } from '@/lib/lead';

/* ---------- @shell/link ---------- */

export interface AppLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Interner Pfad (/leistungen/pv-thermografie, auch mit ?leistung=... und #anker), #anker, tel:, mailto: oder https:// */
  href: string;
  children?: ReactNode;
}
export type AppLinkComponent = (props: AppLinkProps) => ReactElement;

/* ---------- @shell/navigation (nur in Client Komponenten) ---------- */

/** Parameter der aktuellen Seite, zum Beispiel { leistung: "pv-thermografie" }. */
export type RouteParams = Readonly<Record<string, string>>;

export interface NavigateOptions {
  params?: Record<string, string | undefined>;
  anchor?: string;
  /** Ersetzt den Eintrag im Verlauf, statt einen neuen anzulegen. */
  replace?: boolean;
}

export interface NavigationModule {
  /** Aktueller Pfad, zum Beispiel "/leistungen/pv-thermografie". */
  usePathname(): string;
  /** Parameter der Anfragestrecke. Next: Query. Vorschau: App State. In <Suspense> verwenden. */
  useRouteParams(): RouteParams;
  /** Wechselt die Seite, optional mit Parametern und Anker. */
  useNavigate(): (path: string, options?: NavigateOptions) => void;
  /** Setzt Parameter der aktuellen Seite, ohne die Seite zu wechseln. undefined entfernt einen Parameter. */
  useSetRouteParams(): (params: Record<string, string | undefined>) => void;
}

/* ---------- @shell/assets ---------- */

/** Adresse einer Datei aus public/, zum Beispiel assetUrl("images/hero-startseite.webp"). */
export type AssetUrl = (path: string) => string;

/* ---------- @shell/image ---------- */

export interface ShellImageProps {
  /** Pfad relativ zu public/, zum Beispiel "images/hero-startseite.webp". */
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  /** true für das größte Bild im ersten Bildschirm. */
  priority?: boolean;
  className?: string;
}
export type ShellImageComponent = (props: ShellImageProps) => ReactElement;

/* ---------- @shell/visuals ---------- */

export interface VisualEntry {
  /** Seitenverhältnis als CSS Wert, zum Beispiel "3 / 2". */
  ratio?: string;
  alt?: string;
  /** Kennzeichnung, die auf dem Bild steht, zum Beispiel „Symbolbild, mit KI erzeugt“ (Feld label in content/visuals.json). */
  label?: string;
  /** Nur gesetzt, wenn die Datei existiert (und in der Vorschau innerhalb der Dateigrenze liegt). */
  src?: string;
  width?: number;
  height?: number;
}
export type VisualManifest = Readonly<Record<string, VisualEntry>>;

/* ---------- @shell/lead ---------- */

export type SubmitLead = (payload: LeadPayload) => Promise<LeadResult>;

/* ---------- @shell/env ---------- */

export type ShellName = 'next' | 'preview';
