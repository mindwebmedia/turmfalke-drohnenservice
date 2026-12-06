import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Gemeinsame Formularbausteine. Große Tippflächen, sichtbare Beschriftung, kein Platzhalter als Ersatz für das Label. */

/**
 * Eingabefeld (design-system.md 8.6): 56 px hoch, Schrift 18 px, Rand 1,5 px, Beschriftung immer über dem Feld.
 * Zeigen: Rand dunkel. Fokus: Rand Ultraviolett und Ring. Fehler: Rand 2 px in der Fehlerfarbe (über aria-invalid).
 */
export const inputClass =
  'block min-h-input w-full appearance-none rounded-md border-[1.5px] border-line-strong bg-surface px-4 py-3 text-base leading-snug text-ink ' +
  'transition-[border-color] duration-120 ease-ds placeholder:text-ink-subtle hover:border-ink ' +
  'focus-visible:border-brand focus-visible:outline-offset-1 focus:border-brand ' +
  'aria-[invalid=true]:border-2 aria-[invalid=true]:border-danger aria-[invalid=true]:px-[calc(1rem-0.5px)] ' +
  'disabled:cursor-not-allowed disabled:border-line disabled:bg-muted disabled:text-ink-subtle';

export function FieldLabel({ htmlFor, children, optional }: { htmlFor: string; children: ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm leading-snug font-semibold text-ink">
      {children}
      {optional ? <span className="font-normal text-ink-subtle"> (freiwillig)</span> : null}
    </label>
  );
}

export function TextField({ label, id, optional, hint, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; optional?: boolean; hint?: string }) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      <input id={id} name={id} className={inputClass} aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextAreaField({ label, id, optional, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; id: string; optional?: boolean }) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      <textarea id={id} name={id} rows={4} className={cn(inputClass, 'min-h-30 resize-y')} {...rest} />
    </div>
  );
}

export function SelectField({ label, id, children, className, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; id: string }) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <select id={id} name={id} className={cn(inputClass, 'pr-12')} {...rest}>
          {children}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-ink">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </div>
    </div>
  );
}

/** Honeypot: verstecktes Feld, das Menschen nie sehen. Bots füllen es aus (Briefing 10: kein Captcha). */
export const HONEYPOT_NAME = 'website';

export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
      <label>
        Website
        <input type="text" name={HONEYPOT_NAME} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
