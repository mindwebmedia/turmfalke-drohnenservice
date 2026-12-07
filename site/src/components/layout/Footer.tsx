import { siteConfig } from '@config';
import { AppLink } from '@shell/link';
import { Logo } from '@/components/brand/Logo';
import { Icon } from '@/components/ui/Icon';
import { MailLink, PhoneLink } from '@/components/ui/PhoneLink';
import { industryLinks, regionLinks, serviceLinks, type NavLink } from './nav-data';

const linkClass = 'group inline-flex min-h-11 items-center text-ink-muted transition-colors duration-200 hover:text-ink lg:min-h-9';

function Links({ links }: { links: readonly NavLink[] }) {
  return (
    <ul className="flex flex-col">
      {links.map((link) => (
        <li key={link.href}>
          <AppLink href={link.href} className={linkClass}>
            <span className="tf-ul">{link.label}</span>
          </AppLink>
        </li>
      ))}
    </ul>
  );
}

/** Spalte: am Desktop offen unter einer feinen Linie, am Handy als aufklappbare Zeile (spart Höhe). */
function Column({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <div className="border-b border-line lg:border-t lg:border-b-0 lg:pt-5">
      <div className="hidden lg:block">
        <h2 className="mb-4 font-sans text-sm font-semibold tracking-normal text-ink-subtle">{title}</h2>
        <Links links={links} />
      </div>
      <details className="group lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-display text-xl font-heading text-ink [&::-webkit-details-marker]:hidden">
          {title}
          <Icon name="chevron-down" size={22} className="text-signal transition-transform duration-200 group-open:rotate-180" />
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
 * Fußzeile (Fassung Flugmodus): Nachtgrund, groß. Oben Logo mit Kontakt und vier Linkspalten unter feinen Linien, darunter
 * der Schriftzug über die ganze Breite in den Farben der Wärmebild Skala (Schmuck, aria-hidden), zuletzt Rechtliches.
 * Kein Button. Am Handy klappen die Spalten auf.
 */
export function Footer() {
  const { brand, address } = siteConfig;
  const place = [address.street, [address.postalCode, address.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return (
    <footer data-tone="default" className="tf-footer relative overflow-hidden bg-bg text-sm text-ink">
      <div className="mx-auto grid max-w-wide gap-x-10 gap-y-8 px-gutter pt-16 pb-10 lg:grid-cols-[1.5fr_1fr_1.2fr_0.8fr_0.8fr] lg:pt-24 lg:pb-16">
        <div className="flex flex-col gap-6">
          <AppLink href="/" className="inline-flex w-fit rounded-md">
            <Logo className="lg:h-12" />
            <span className="sr-only">, zur Startseite</span>
          </AppLink>
          <div className="flex flex-col">
            <h2 className="sr-only">Kontakt</h2>
            <PhoneLink location="footer" icon={false} className="min-h-11 font-display text-[1.75rem] font-heading tracking-tight text-ink lg:text-[2rem]" />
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
      <p aria-hidden="true" className="tf-footer__giant">
        {brand.shortName}
      </p>
      <div className="relative mx-auto flex max-w-wide flex-col gap-2 border-t border-line px-gutter pt-5 pb-8 text-ink-subtle sm:flex-row sm:items-center sm:justify-between lg:pb-10">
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
