import { cn } from '@/lib/cn';

/**
 * Alle Buttons an einer Stelle (design-system.md 8.1, Apple Fassung vom 04.12.2026).
 *
 *   action     Hauptbutton, Pille in Ultraviolett (Go Live, vorher Signalgelb). NUR „Preis berechnen“ (CTA mit intent calculator). Höchstens drei je Seite,
 *              nur im Inhalt (erster Bildschirm, ein Block in der Mitte, Abschluss). Nie dauerhaft sichtbar: keine feste
 *              Leiste, kein Button in der Kopfzeile, nichts mit position fixed oder sticky.
 *   primary    Pille in Ultraviolett: Schritte und Absenden in Formularen („Weiter zu …“, „Festpreis anfordern“).
 *   secondary  Pille mit Rand in Ultraviolett: zweite Aktion in Formularen („Rückruf anfordern“), Anruf.
 *   ghost      Textbutton: „Zurück“, „Ändern“, „Alle Preise ansehen“. Ohne Unterstreichung, beim Zeigen unterstrichen.
 *   link       Link mit Pfeil wie „Mehr erfahren ›“ (CtaLink hängt das Zeichen als Icon an): zweite Aktionen und jede
 *              weitere „Preis berechnen“ Stelle, sobald auf der Seite schon drei Hauptbuttons stehen.
 *
 * Größen: md 48 px (Karten, Formulare), lg 52 px (erster Bildschirm, Blockende).
 * Zustände: Ruhe, Zeigen, Fokus (Ring aus base.css, folgt der Pille), Gedrückt (leicht kleiner), Gesperrt (auch aria-disabled).
 * Auf dunklen Blöcken wechseln die Farben über die Tokens von selbst (Flieder, Hauptbutton Helles Ultraviolett).
 */
export type ButtonVariant = 'action' | 'primary' | 'secondary' | 'ghost' | 'link';
export type ButtonSize = 'md' | 'lg';

const BASE =
  'relative inline-flex items-center justify-center gap-2 rounded-pill text-center font-sans font-semibold leading-[1.15] tracking-normal select-none ' +
  'transition-[background-color,box-shadow,color,transform] duration-120 ease-ds active:scale-[0.985] ' +
  'disabled:cursor-not-allowed disabled:scale-100 disabled:bg-strong disabled:text-ink-subtle disabled:shadow-none ' +
  'aria-disabled:cursor-not-allowed aria-disabled:scale-100 aria-disabled:bg-strong aria-disabled:text-ink-subtle aria-disabled:shadow-none ' +
  'sm:whitespace-nowrap [&>svg]:shrink-0';

const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-btn-md px-6 py-2 text-base',
  lg: 'min-h-btn-lg px-8 py-2.5 text-[1.1875rem]',
};

const TEXT_LINK =
  'min-h-tap! px-0! py-0! rounded-sm! font-sans font-medium text-brand no-underline decoration-[1.5px] underline-offset-[0.22em] hover:underline ' +
  'active:scale-100 active:text-brand-active disabled:bg-transparent disabled:no-underline aria-disabled:bg-transparent';

const VARIANTS: Record<ButtonVariant, string> = {
  action: 'bg-action text-on-action hover:bg-action-hover active:bg-action-active',
  primary: 'bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-active',
  secondary: 'bg-transparent text-brand shadow-[inset_0_0_0_1.5px_var(--ds-color-brand)] hover:bg-brand-soft active:bg-brand-soft',
  ghost: `${TEXT_LINK} text-base!`,
  link: `${TEXT_LINK} justify-start! gap-1! text-left! text-[1.1875rem]! [&>svg]:transition-transform [&>svg]:duration-120 hover:[&>svg]:translate-x-0.5`,
};

/** Klassen für Buttons und Links im Buttonstil. */
export function buttonClass(options: { variant?: ButtonVariant; size?: ButtonSize; full?: boolean } = {}): string {
  const { variant = 'primary', size = 'md', full = false } = options;
  return cn(BASE, SIZES[size], VARIANTS[variant], full && 'w-full');
}

/** Symbolbutton 48 x 48 (Anruf, Menü, Schließen). framed: Rand 1,5 px, sonst ohne Rand. */
export function iconButtonClass(options: { framed?: boolean } = {}): string {
  return cn(
    'inline-flex size-tap shrink-0 items-center justify-center rounded-pill text-ink transition-[box-shadow,background-color] duration-120 ease-ds',
    options.framed ? 'shadow-[inset_0_0_0_1.5px_var(--ds-color-line-strong)] hover:shadow-[inset_0_0_0_1.5px_var(--ds-color-ink)]' : 'hover:bg-muted',
  );
}

/**
 * Werkzeugtaste der Viewer (Ansicht, Drehen, Zoom, Messen): 48 px, Rand 1,5 px, gedrückt mit Markenfläche und Rand 2 px.
 * Für Gruppen von Tasten mit aria-pressed. Keine Signalfarbe.
 */
export function toolButtonClass(): string {
  return cn(
    'inline-flex min-h-tap min-w-12 items-center justify-center gap-1.5 rounded-pill bg-surface px-4 text-base font-semibold text-ink',
    'shadow-[inset_0_0_0_1.5px_var(--ds-color-line-strong)] transition-[box-shadow,background-color] duration-120 ease-ds',
    'hover:shadow-[inset_0_0_0_1.5px_var(--ds-color-ink)] active:translate-y-px',
    'aria-pressed:bg-brand-soft aria-pressed:text-brand aria-pressed:shadow-[inset_0_0_0_2px_var(--ds-color-brand)]',
    'disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:shrink-0',
  );
}
