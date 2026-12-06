'use client';

import { useRef, useState, type FormEvent } from 'react';
import { submitLead } from '@shell/lead';
import { usePathname } from '@shell/navigation';
import { looksLikeBot, type LeadPayload } from '@/lib/lead';
import { track } from '@/lib/track';
import { buttonClass } from '@/components/ui/button';
import { Inline } from '@/components/ui/Inline';
import { HONEYPOT_NAME, Honeypot, SelectField, TextAreaField, TextField } from './fields';
import { LeadStatus, type LeadState } from './LeadStatus';

interface ContactFormProps {
  /** message = Nachricht, callback = Rückruf mit Wunschzeit. */
  kind: 'message' | 'callback';
  submitLabel?: string;
  privacyNote?: string;
}

/**
 * Formular für Nachricht oder Rückruf. Das Absenden wird per Skript abgefangen (preventDefault).
 * Versand über @shell/lead: Die Vorschau versendet nie, die Next Hülle nur mit eingerichtetem Ziel.
 */
export function ContactForm({ kind, submitLabel, privacyNote }: ContactFormProps) {
  const pathname = usePathname();
  const startedAt = useRef(Date.now());
  const [state, setState] = useState<LeadState>('idle');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fields: Record<string, string> = {};
    data.forEach((value, key) => {
      if (key !== HONEYPOT_NAME && typeof value === 'string') fields[key] = value;
    });
    const payload: LeadPayload = {
      kind,
      fields,
      meta: { path: pathname, honeypot: String(data.get(HONEYPOT_NAME) ?? ''), elapsedMs: Date.now() - startedAt.current },
    };
    if (looksLikeBot(payload)) {
      setState('too-fast');
      return;
    }
    setState('sending');
    const result = await submitLead(payload);
    track('lead_submit', { kind, status: result.status });
    setState(result.status);
  }

  return (
    <form onSubmit={onSubmit} className="relative flex flex-col gap-5" data-form={kind} noValidate={false}>
      <Honeypot />
      <TextField label="Name" id={`${kind}-name`} name="name" autoComplete="name" required />
      {kind === 'callback' ? (
        <>
          <TextField label="Telefon" id="callback-telefon" name="telefon" type="tel" inputMode="tel" autoComplete="tel" required />
          <SelectField label="Wann passt es Ihnen?" id="callback-zeit" name="zeit" defaultValue="bald">
            <option value="bald">So bald wie möglich</option>
            <option value="vormittags">Vormittags</option>
            <option value="nachmittags">Nachmittags</option>
          </SelectField>
          <TextAreaField label="Worum geht es?" id="callback-anliegen" name="anliegen" optional />
        </>
      ) : (
        <>
          <TextField label="E-Mail" id="message-email" name="email" type="email" inputMode="email" autoComplete="email" required />
          <TextField label="Telefon" id="message-telefon" name="telefon" type="tel" inputMode="tel" autoComplete="tel" optional />
          <TextAreaField label="Ihre Nachricht" id="message-nachricht" name="nachricht" required />
        </>
      )}
      {privacyNote ? (
        <p className="text-sm text-ink-subtle">
          <Inline text={privacyNote} />
        </p>
      ) : null}
      <button type="submit" className={buttonClass({ size: 'lg', full: true })} disabled={state === 'sending'}>
        {submitLabel ?? (kind === 'callback' ? 'Rückruf anfordern' : 'Nachricht senden')}
      </button>
      <LeadStatus state={state} sentText="Danke. Ihre Angaben sind angekommen. Wir melden uns bei Ihnen." />
    </form>
  );
}
