'use client';

import { siteConfig } from '@config';
import { cn } from '@/lib/cn';
import { track, type TrackLocation } from '@/lib/track';
import { Icon } from './Icon';

/** Telefonnummer als Link. Die Nummer steht immer auch als Text da. Meldet phone_click. */
export function PhoneLink({ location, className, icon = true, prefix, underline = false }: { location: TrackLocation; className?: string; icon?: boolean; prefix?: string; underline?: boolean }) {
  return (
    <a
      href={`tel:${siteConfig.contact.phoneE164}`}
      className={cn('group/phone inline-flex min-h-tap items-center gap-2 font-semibold whitespace-nowrap', className)}
      onClick={() => track('phone_click', { location })}
    >
      {icon ? <Icon name="phone" size={20} className="shrink-0 text-brand" /> : null}
      {prefix ? <span className="font-normal">{prefix}</span> : null}
      <span className={cn('decoration-[1.5px] underline-offset-[0.2em] group-hover/phone:underline', underline && 'underline decoration-1')}>{siteConfig.contact.phone}</span>
    </a>
  );
}

/** E-Mail Adresse als Link. Die Adresse steht immer auch als Text da. */
export function MailLink({ className, icon = true }: { className?: string; icon?: boolean }) {
  return (
    <a href={`mailto:${siteConfig.contact.email}`} className={cn('group/mail inline-flex min-h-tap items-center gap-2 font-semibold wrap-anywhere', className)}>
      {icon ? <Icon name="mail" size={20} className="shrink-0 text-brand" /> : null}
      <span className="decoration-[1.5px] underline-offset-[0.2em] group-hover/mail:underline">{siteConfig.contact.email}</span>
    </a>
  );
}
