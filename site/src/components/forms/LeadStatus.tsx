import { PREVIEW_NOTICE, type LeadResult } from '@/lib/lead';
import { MailLink, PhoneLink } from '@/components/ui/PhoneLink';

export type LeadState = 'idle' | 'sending' | 'too-fast' | LeadResult['status'];

/**
 * Rückmeldung nach dem Absenden. In der Vorschau steht hier immer der vorgegebene Satz,
 * dass nichts versendet wird. Es wird nie ein Versand behauptet, der nicht stattgefunden hat.
 */
export function LeadStatus({ state, sentText }: { state: LeadState; sentText: string }) {
  if (state === 'idle' || state === 'sending') return <div role="status" aria-live="polite" />;
  const fallback = (
    <span className="mt-2 flex flex-wrap gap-x-5">
      <PhoneLink location="contact" />
      <MailLink />
    </span>
  );
  return (
    <div role="status" aria-live="polite" data-lead-state={state} className="rounded-lg bg-info-soft p-4 text-ink">
      {state === 'preview' ? <p className="font-semibold">{PREVIEW_NOTICE}</p> : null}
      {state === 'sent' ? <p className="font-semibold">{sentText}</p> : null}
      {state === 'too-fast' ? <p>Das ging sehr schnell. Bitte senden Sie das Formular noch einmal ab.</p> : null}
      {state === 'unconfigured' ? (
        <p>
          Der Versand ist noch nicht eingerichtet. Bitte rufen Sie an oder schreiben Sie eine E-Mail.
          {fallback}
        </p>
      ) : null}
      {state === 'error' ? (
        <p>
          Das hat nicht geklappt. Bitte rufen Sie an oder schreiben Sie eine E-Mail.
          {fallback}
        </p>
      ) : null}
    </div>
  );
}
