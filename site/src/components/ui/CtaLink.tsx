'use client';

import { siteConfig } from '@config';
import { AppLink } from '@shell/link';
import { plainText, resolveHref } from '@/content/inline';
import type { Cta } from '@/content/types';
import { cn } from '@/lib/cn';
import { track, type TrackLocation } from '@/lib/track';
import { buttonClass, type ButtonSize, type ButtonVariant } from './button';
import { useCtaEmphasis } from './cta-emphasis';
import { Icon } from './Icon';

interface CtaLinkProps {
  cta: Cta;
  /** Wo der Button steht. Geht an den Messpunkt cta_click. */
  location: TrackLocation;
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  className?: string;
}

/**
 * Art des Buttons zu einem CTA: Aktionsfarbe nur für die Hauptaktion „Preis berechnen“ (design-system.md 0.2, Go Live: Ultraviolett).
 * Eine Hauptaktion mit eigenem Wortlaut (Kitzrettung anfragen, kostenlos) wird Vollbutton in Ultraviolett.
 * Alles andere ist eine zweite Aktion: ruhiger Textlink mit Pfeil (Anruf als Rahmenbutton mit Telefon).
 */
export function ctaVariant(cta: Cta): ButtonVariant {
  if (cta.intent === 'phone') return 'secondary';
  if (cta.intent !== 'calculator') return 'link';
  return plainText(cta.label) === siteConfig.primaryCta.label ? 'action' : 'primary';
}

/**
 * Button für ein CTA Objekt aus den Inhalten. Meldet cta_click und bei Telefonlinks phone_click. Kein Pfeil am Hauptbutton.
 * In einem ruhigen Bereich (CtaEmphasisProvider „quiet“) wird die Hauptaktion zum Link mit Pfeil („Preis berechnen ›“).
 * Regel: Ein CTA steht nur im Inhalt, dort wo er passt. Nie dauerhaft sichtbar (keine feste Leiste, kein Button in der Kopfzeile).
 */
export function CtaLink({ cta, location, variant, size, full, className }: CtaLinkProps) {
  const emphasis = useCtaEmphasis();
  const href = resolveHref(cta.href);
  const label = plainText(cta.label);
  const base: ButtonVariant = variant ?? ctaVariant(cta);
  const resolved: ButtonVariant = variant === undefined && emphasis === 'quiet' && (base === 'action' || base === 'primary') ? 'link' : base;
  return (
    <AppLink
      href={href}
      className={cn(buttonClass({ variant: resolved, size, full: full && resolved !== 'link' }), className)}
      data-intent={cta.intent}
      data-variant={resolved}
      onClick={() => {
        track('cta_click', { intent: cta.intent, location, label, href });
        if (cta.intent === 'phone') track('phone_click', { location });
      }}
    >
      {cta.intent === 'phone' ? <Icon name="phone" size={20} /> : null}
      {label}
      {resolved === 'link' ? <Icon name="chevron-right" size={18} stroke={2.25} className="shrink-0" /> : null}
    </AppLink>
  );
}

/**
 * Zeile mit Hauptbutton und zweiter Aktion. Die zweite Aktion ist immer ein Link mit Pfeil, nie ein zweiter Button.
 * Ab 480 px nebeneinander. center: zentriert (erster Bildschirm, Abschluss, Blöcke mit zentriertem Kopf).
 */
export function CtaRow({ primary, secondary, location, size, className, center = false }: { primary?: Cta; secondary?: Cta; location: TrackLocation; size?: ButtonSize; className?: string; center?: boolean }) {
  if (!primary && !secondary) return null;
  return (
    <div
      className={cn(
        'flex flex-col gap-x-8 gap-y-3 min-[30rem]:flex-row min-[30rem]:flex-wrap min-[30rem]:items-center',
        center ? 'items-center min-[30rem]:justify-center' : 'items-start',
        className,
      )}
    >
      {primary ? <CtaLink cta={primary} location={location} size={size} /> : null}
      {secondary ? <CtaLink cta={secondary} location={location} size={size} variant={secondary.intent === 'phone' ? 'secondary' : 'link'} /> : null}
    </div>
  );
}
