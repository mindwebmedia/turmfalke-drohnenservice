import { siteConfig } from '@config';
import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { ContactForm } from '@/components/forms/ContactForm';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { MailLink, PhoneLink } from '@/components/ui/PhoneLink';

/** Kontakt: Telefon und E-Mail aus site.config.ts, dazu Formular für Nachricht oder Rückruf. */
export function ContactBlock({ block }: { block: BlockOf<'contact'> }) {
  const { address, area, brand } = siteConfig;
  const form = block.form ?? 'message';
  const place = [address.street, [address.postalCode, address.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="contact">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <div>
          <BlockHeader eyebrow={block.eyebrow} label="Kontakt" title={block.title} intro={block.intro} />
          <dl className="tf-ledger flex flex-col text-ink">
            <div className="border-b border-line py-3">
              <dt className="text-sm text-ink-subtle">Telefon</dt>
              <dd>
                <PhoneLink location="contact" className="font-display text-[2rem] font-heading tracking-tight lg:text-[2.5rem]" />
              </dd>
            </div>
            <div className="border-b border-line py-3">
              <dt className="text-sm text-ink-subtle">E-Mail</dt>
              <dd>
                <MailLink className="text-lg" />
              </dd>
            </div>
            {block.availability ? (
              <div className="border-b border-line py-3">
                <dt className="text-sm text-ink-subtle">Erreichbar</dt>
                <dd className="mt-1 flex items-start gap-2.5 text-ink-muted">
                  <Icon name="clock" size={20} className="mt-0.5 shrink-0 text-brand" />
                  <span>
                    <Inline text={block.availability} />
                  </span>
                </dd>
              </div>
            ) : null}
            {block.showAddress === false ? null : (
              <div className="border-b border-line py-3">
                <dt className="text-sm text-ink-subtle">Anbieter und Basis</dt>
                <dd className="mt-1 flex items-start gap-2.5 text-ink-muted">
                  <Icon name="pin" size={20} className="mt-0.5 shrink-0 text-brand" />
                  <span>
                    {brand.name}, {brand.legalNote}
                    <br />
                    {place}
                    <br />
                    Einsatzgebiet: {area.summary}
                  </span>
                </dd>
              </div>
            )}
          </dl>
        </div>
        {form === 'none' ? null : (
          <div className="tf-glow p-5 sm:p-8">
            {block.formTitle ? (
              <h3 className="mb-5 text-h3 text-ink">
                <Inline text={block.formTitle} hyphens />
              </h3>
            ) : null}
            <ContactForm kind={form} submitLabel={block.submitLabel} privacyNote={block.privacyNote} />
          </div>
        )}
      </div>
    </Section>
  );
}
