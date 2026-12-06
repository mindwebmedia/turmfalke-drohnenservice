/** Navigation aus site.config.ts: Einträge der Kopfzeile mit ihren Untermenüs. */
import { siteConfig, SERVICE_IDS, INDUSTRY_IDS, REGION_IDS, servicePath, industryPath, regionPath } from '@config';

export interface NavLink {
  label: string;
  href: string;
}

export interface NavItem extends NavLink {
  children?: NavLink[];
  /** Linktext für die Übersichtsseite im Untermenü. */
  overviewLabel?: string;
  /** Art des Untermenüs: Leistungsverzeichnis mit Preisen oder Branchen. */
  menu?: 'services' | 'industries';
}

export const serviceLinks: NavLink[] = SERVICE_IDS.map((id) => ({ label: siteConfig.services[id].label, href: servicePath(id) }));
export const industryLinks: NavLink[] = INDUSTRY_IDS.map((id) => ({ label: siteConfig.industries[id].label, href: industryPath(id) }));
export const regionLinks: NavLink[] = REGION_IDS.map((id) => ({ label: siteConfig.regions[id].label, href: regionPath(id) }));

export const mainNav: NavItem[] = siteConfig.nav.main.map((item) => {
  if (item.menu === 'services') return { label: item.label, href: item.href, children: serviceLinks, overviewLabel: 'Alle Leistungen', menu: 'services' };
  if (item.menu === 'industries') return { label: item.label, href: item.href, children: industryLinks, overviewLabel: 'Alle Branchen', menu: 'industries' };
  return { label: item.label, href: item.href };
});

/**
 * Kopfzeile am Desktop (Apple Fassung): wenige Punkte. Leistungen mit Menü, dazu Technik, Preise, Projekte, Über uns.
 * Branchen, Ratgeber, Einsatzgebiet und Kontakt stehen im Menü am Handy und in der Fußzeile.
 */
const HEADER_HREFS = ['/leistungen', '/technik', '/preise', '/projekte', '/ueber-uns'];
const technik: NavItem = { label: 'Technik', href: '/technik' };
const allItems: NavItem[] = [...mainNav, technik];
export const headerNav: NavItem[] = HEADER_HREFS.map((href) => allItems.find((item) => item.href === href)).filter((item): item is NavItem => item !== undefined);

/** Menü am Handy: große Punkte zuerst, kleine Punkte darunter. */
const MOBILE_MAIN = ['/leistungen', '/branchen', '/technik', '/preise', '/projekte', '/ratgeber', '/ueber-uns'];
export const mobileMainNav: NavItem[] = MOBILE_MAIN.map((href) => allItems.find((item) => item.href === href)).filter((item): item is NavItem => item !== undefined);
export const mobileMoreNav: NavLink[] = [
  { label: 'Einsatzgebiet', href: '/einsatzgebiet' },
  { label: 'Partnerprogramm', href: '/partner' },
  { label: 'Kontakt', href: '/kontakt' },
  { label: 'Anfrage', href: '/anfrage' },
];

/** true, wenn der Pfad zum Navigationspunkt gehört (für aria-current). */
export function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
