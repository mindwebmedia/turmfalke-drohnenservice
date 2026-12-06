import { siteConfig } from '@config';
import { AppLink } from '@shell/link';
import { Logo } from '@/components/brand/Logo';
import { Icon } from '@/components/ui/Icon';
import { MailLink, PhoneLink } from '@/components/ui/PhoneLink';
import { industryLinks, regionLinks, serviceLinks, type NavLink } from './nav-data';

const linkClass = 'inline-flex min-h-11 items-center text-ink-muted underline-offset-[0.2em] hover:text-ink hover:underline lg:min-h-9';

function Links({ links }: { links: readonly NavLink[] }) {
  return (
    <ul className="flex flex-col">
      {links.map((link) => (
        <li key={link.href}>
          <AppLink href={link.href} className={linkClass}>
            {link.label}
          </AppLink>
        </li>
      ))}
    </ul>
  );
}

/** Spalte: am Desktop offen, am Handy als aufklappbare Zeile (spart Höhe). */
function Column({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <div className="border-b border-line lg:border-0">
      <div className="hidden lg:block">
        <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal text-ink">{title}</h2>
        <Links links={links} />
      </div>
      <details className="group lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold text-ink [&::-webkit-details-marker]:hidden">
          {title}
          <Icon name="chevron-down" size={22} className="text-ink-muted transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="pb-4">
          <Links links={links} />
        </div>
      </details>
    </div>
  );
}

/** Die beiden Bundesländer führen weiter zu den Orten. Die Orte selbst stehen auf diesen Seiten und auf /einsatzgebiet. */
const areaLinks: NavLink[] = [{ label: 'Übersicht', href: '/einsatzgebiet' }, ...regionLinks.filter((link) => /saarland|rheinland-pfalz/.test(link.href))];

/**
 * Fußzeile (design-system.md 8.20, Apple Fassung): hell auf Papierviolett, klein und ruhig. Logo mit Kontakt, vier kurze
 * Linkspalten, darunter Rechtliches. 16 px, keine doppelten Hinweise, kein Button. Am Handy klappen die Spalten auf.
 */
export function Footer() {
  const { brand, address } = siteConfig;
  const place = [address.street, [address.postalCode, address.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return (
    <footer data-tone="muted" className="bg-bg text-sm text-ink">
      <div className="mx-auto grid max-w-page gap-x-10 gap-y-8 px-gutter pt-14 pb-8 lg:grid-cols-[1.5fr_1fr_1.2fr_0.8fr_0.8fr] lg:pt-20 lg:pb-12">
        <div className="flex flex-col gap-5">
          <AppLink href="/" className="inline-flex w-fit rounded-md">
            <Logo className="lg:h-10" />
            <span className="sr-only">, zur Startseite</span>
          </AppLink>
          <div className="flex flex-col">
            <h2 className="sr-only">Kontakt</h2>
            <PhoneLink location="footer" icon={false} className="min-h-10 text-base text-ink" />
            <MailLink icon={false} className="min-h-10 text-base font-medium! text-ink-muted" />
          </div>
          <p className="text-ink-subtle">
            Basis {place}, {address.district}
          </p>
        </div>
        <div className="flex flex-col lg:contents">
          <Column title="Leistungen" links={serviceLinks} />
          <Column title="Branchen" links={industryLinks} />
          <Column title="Einsatzgebiet" links={areaLinks} />
          <Column title="Unternehmen" links={siteConfig.nav.company} />
        </div>
      </div>
      <div className="mx-auto flex max-w-page flex-col gap-2 px-gutter pt-2 pb-8 text-ink-subtle sm:flex-row sm:items-center sm:justify-between lg:pb-10">
        <p>
          © {new Date().getFullYear()} {brand.name}. {brand.legalNote}.
        </p>
        <ul className="flex gap-6">
          {siteConfig.nav.legal.map((link) => (
            <li key={link.href}>
              <AppLink href={link.href} className="inline-flex min-h-tap items-center text-ink-subtle underline underline-offset-[0.2em] hover:text-ink">
                {link.label}
              </AppLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
