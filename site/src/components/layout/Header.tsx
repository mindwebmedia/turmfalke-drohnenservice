'use client';

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { siteConfig, SERVICE_IDS, INDUSTRY_IDS, servicePath, industryPath } from '@config';
import { AppLink } from '@shell/link';
import { usePathname } from '@shell/navigation';
import { cn } from '@/lib/cn';
import { usePriceMode } from '@/lib/price-mode';
import { amountFor, formatEuro, getPrice } from '@/lib/pricing';
import { track } from '@/lib/track';
import { Logo } from '@/components/brand/Logo';
import { iconButtonClass, buttonClass } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { headerNav, isActive, mobileMainNav, mobileMoreNav, type NavItem } from './nav-data';

/**
 * Kopfzeile (design-system.md 8.10, Apple Fassung). Ruhig: Logo, wenige Navigationspunkte, Telefonsymbol. Kein Button.
 *
 * Regel: Kein Call to Action ist dauerhaft sichtbar. Die Kopfzeile bleibt oben stehen, trägt deshalb keinen
 * „Preis berechnen“ Button und keinen anderen auffälligen CTA. Hauptaktionen stehen nur im Inhalt, dort wo sie passen.
 *
 *   Desktop (ab 64rem, 56 px)  Logo, Leistungen (Menü auf Klick), Technik, Preise, Projekte, Über uns, Telefonsymbol.
 *   Handy (56 px)              Logo, Telefonsymbol (Name „Anrufen: …“), Menü. Das Menü ist ein ruhiges Vollbildmenü mit großen
 *                              Punkten, darunter kleine Punkte und die Telefonnummer. Fokus bleibt in der Kopfzeile, Esc schließt.
 * Fläche: Weiß, leicht durchscheinend mit Unschärfe dahinter. Nach dem Scrollen eine feine Linie unten.
 */
export function Header() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpenMenu(null);
      setMobileOpen(false);
      lastTrigger.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (headerRef.current && event.target instanceof Node && !headerRef.current.contains(event.target)) setOpenMenu(null);
    };
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Menü am Handy: Seite dahinter steht still.
  useEffect(() => {
    if (!mobileOpen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = before;
    };
  }, [mobileOpen]);

  /** Fokus bleibt bei offenem Menü in der Kopfzeile (Blatt plus Taste zum Schließen). */
  const trapFocus = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!mobileOpen || event.key !== 'Tab' || !headerRef.current) return;
    const items = Array.from(headerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), summary')).filter((element) => element.offsetParent !== null);
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const phone = (
    <a
      href={`tel:${siteConfig.contact.phoneE164}`}
      aria-label={`Anrufen: ${siteConfig.contact.phone}`}
      className={iconButtonClass()}
      onClick={() => track('phone_click', { location: 'header' })}
    >
      <Icon name="phone" size={20} className="text-ink-muted" />
    </a>
  );

  return (
    <header
      ref={headerRef}
      data-site-header
      onKeyDown={trapFocus}
      className={cn('tf-header sticky top-0 z-40 transition-shadow duration-200 ease-ds', (scrolled || mobileOpen) && 'shadow-[inset_0_-1px_0_var(--ds-color-line)]')}
    >
      {/* Sprunglink: erstes Ziel der Tastatur, sichtbar erst bei Fokus. */}
      <AppLink href="#inhalt" className="skip-link">
        Zum Inhalt springen
      </AppLink>

      <div className="mx-auto flex h-header max-w-page items-center gap-2 px-gutter">
        <AppLink href="/" className="-ml-1 inline-flex min-h-tap shrink-0 items-center rounded-md px-1">
          <Logo className="h-8! lg:h-9!" />
          <span className="sr-only">, zur Startseite</span>
        </AppLink>

        <nav aria-label="Hauptnavigation" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-3">
            {headerNav.map((item) => (
              <DesktopItem
                key={item.href}
                item={item}
                pathname={pathname}
                open={openMenu === item.href}
                onToggle={(button) => {
                  lastTrigger.current = button;
                  setOpenMenu((current) => (current === item.href ? null : item.href));
                }}
              />
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0">
          {phone}
          <button
            type="button"
            className={cn(iconButtonClass(), 'lg:hidden')}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label="Menü"
            onClick={(event) => {
              lastTrigger.current = event.currentTarget;
              setMobileOpen((current) => !current);
            }}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={24} />
          </button>
        </div>
      </div>

      <div id="mobile-nav" hidden={!mobileOpen} className="tf-sheet fixed inset-x-0 top-header bottom-0 z-40 flex flex-col overflow-hidden bg-surface lg:hidden">
        <nav aria-label="Hauptnavigation mobil" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <ul className="mx-auto flex max-w-page flex-col px-gutter pt-4 pb-2">
            {mobileMainNav.map((item) => (
              <li key={item.href}>
                {item.children ? (
                  <details className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-display text-[1.75rem] leading-tight font-bold text-ink [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <Icon name="chevron-down" size={22} className="text-ink-subtle transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <ul className="flex flex-col pt-1 pb-4">
                      {item.menu === 'services'
                        ? SERVICE_IDS.map((id) => (
                            <li key={id}>
                              <AppLink
                                href={servicePath(id)}
                                aria-current={pathname === servicePath(id) ? 'page' : undefined}
                                className="flex min-h-12 items-center gap-3 py-1 text-lg text-ink aria-[current=page]:font-semibold"
                              >
                                <span className="min-w-0 flex-1">{siteConfig.services[id].label}</span>
                                <FromPrice priceId={siteConfig.services[id].priceFrom} className="text-sm text-ink-muted" />
                              </AppLink>
                            </li>
                          ))
                        : INDUSTRY_IDS.map((id) => (
                            <li key={id}>
                              <AppLink
                                href={industryPath(id)}
                                aria-current={pathname === industryPath(id) ? 'page' : undefined}
                                className="flex min-h-12 items-center py-1 text-lg text-ink aria-[current=page]:font-semibold"
                              >
                                {siteConfig.industries[id].label}
                              </AppLink>
                            </li>
                          ))}
                      <li>
                        <AppLink href={item.href} className="inline-flex min-h-12 items-center gap-1 text-lg font-medium text-link">
                          {item.overviewLabel ?? item.label}
                          <Icon name="chevron-right" size={18} stroke={2.25} />
                        </AppLink>
                      </li>
                    </ul>
                  </details>
                ) : (
                  <AppLink
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                    className="flex min-h-14 items-center font-display text-[1.75rem] leading-tight font-bold text-ink aria-[current=page]:text-brand"
                  >
                    {item.label}
                  </AppLink>
                )}
              </li>
            ))}
          </ul>
          <ul className="mx-auto flex max-w-page flex-col px-gutter pt-4 pb-6">
            {mobileMoreNav.map((item) => (
              <li key={item.href}>
                <AppLink href={item.href} aria-current={isActive(pathname, item.href) ? 'page' : undefined} className="flex min-h-12 items-center text-lg text-ink-muted aria-[current=page]:text-ink">
                  {item.label}
                </AppLink>
              </li>
            ))}
            <li className="mt-4">
              <a
                href={`tel:${siteConfig.contact.phoneE164}`}
                className="inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-ink"
                onClick={() => track('phone_click', { location: 'mobile-nav' })}
              >
                <Icon name="phone" size={20} className="text-brand" />
                {siteConfig.contact.phone}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** „ab 690 €“ für Menüs. Folgt dem Umschalter netto und brutto. */
function FromPrice({ priceId, className }: { priceId: Parameters<typeof getPrice>[0]; className?: string }) {
  const { mode } = usePriceMode();
  const price = getPrice(priceId);
  if (price.amount === 0) return <span className={className}>kostenlos</span>;
  return (
    <span className={cn('whitespace-nowrap', className)}>
      ab <span className="font-semibold text-ink">{formatEuro(amountFor(price.amount, mode))}</span>
    </span>
  );
}

function DesktopItem({ item, pathname, open, onToggle }: { item: NavItem; pathname: string; open: boolean; onToggle: (button: HTMLButtonElement) => void }) {
  const active = isActive(pathname, item.href);
  const base =
    'relative inline-flex min-h-tap items-center gap-1 rounded-pill px-3 text-base whitespace-nowrap text-ink-muted transition-colors duration-120 ease-ds hover:text-ink';
  const current = 'text-ink font-semibold';
  if (!item.children) {
    return (
      <li>
        <AppLink href={item.href} aria-current={active ? 'page' : undefined} className={cn(base, active && current)}>
          {item.label}
        </AppLink>
      </li>
    );
  }
  const panelId = `menu-${item.href.replace(/\W+/g, '')}`;
  return (
    <li className="relative">
      <button type="button" aria-expanded={open} aria-controls={panelId} className={cn(base, (active || open) && current)} onClick={(event) => onToggle(event.currentTarget)}>
        {item.label}
        <Icon name="chevron-down" size={16} stroke={2} className={cn('transition-transform duration-200', open && 'rotate-180')} />
      </button>
      <div id={panelId} hidden={!open} className="tf-sheet absolute top-[calc(100%+0.75rem)] left-1/2 z-50 w-[46rem] -translate-x-1/2 rounded-xl bg-surface p-4 shadow-md">
        <ul className="grid grid-cols-2 gap-x-2">
          {SERVICE_IDS.map((id) => (
            <li key={id}>
              <AppLink
                href={servicePath(id)}
                aria-current={pathname === servicePath(id) ? 'page' : undefined}
                className="group flex min-h-12 items-center gap-3 rounded-md px-3 py-2 text-ink hover:bg-muted aria-[current=page]:bg-brand-soft"
              >
                <span className="min-w-0 flex-1 font-medium">{siteConfig.services[id].label}</span>
                <FromPrice priceId={siteConfig.services[id].priceFrom} className="text-sm text-ink-muted" />
              </AppLink>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-between gap-4 px-3 pt-2">
          <AppLink href={item.href} className={buttonClass({ variant: 'ghost' })}>
            {item.overviewLabel ?? item.label}
          </AppLink>
          <AppLink href="/preise" className={buttonClass({ variant: 'ghost' })}>
            Alle Preise ansehen
          </AppLink>
        </div>
      </div>
    </li>
  );
}
