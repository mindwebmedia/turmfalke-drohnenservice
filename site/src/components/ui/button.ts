import { cn } from '@/lib/cn';

/**
 * Alle Buttons an einer Stelle (Fassung Flugmodus, 07.12.2026, 02_design/redesign-flugmodus.md).
 *
 *   action     Hauptbutton: Pille in Signalgelb mit Schrift in Nachtviolett, rechts ein Pfeil im dunklen Kreis, der sich beim
 *              Zeigen bewegt (CtaLink setzt den Kreis). NUR „Preis berechnen“ (CTA mit intent calculator). Höchstens drei je
 *              Seite, nur im Inhalt. Nie dauerhaft sichtbar: keine feste Leiste, kein Button in der Kopfzeile, nichts mit
 *              position fixed oder sticky. Auf einem gelben Abschnitt kehrt sich die Pille um (Nachtviolett, weiße Schrift).
 *   primary    dieselbe Pille ohne Pfeil: Schritte und Absenden in Formularen („Weiter zu …“, „Festpreis anfordern“).
 *   secondary  Pille mit feiner Linie: zweite Aktion im ersten Bildschirm und in Formularen („Rückruf anfordern“), Anruf.
 *   ghost      Textbutton: „Zurück“, „Ändern“, „Alle Preise ansehen“. Linie wächst beim Zeigen von links.
 *   link       Link mit Pfeil wie „Mehr erfahren“: zweite Aktionen und jede weitere „Preis berechnen“ Stelle, sobald auf
 *              der Seite schon drei Hauptbuttons stehen. Linie wächst beim Zeigen von links.
 *
 * Größen: md 52 px (Karten, Formulare), lg 60 px (erster Bildschirm, Blockende).
 * Zustände: Ruhe, Zeigen, Fokus (Ring aus base.css, folgt der Pille), Gedrückt (leicht kleiner), Gesperrt (auch aria-disabled).
 * Die Farben wechseln je Ton des Blocks über die Tokens von selbst.
 */
export type ButtonVariant = 'action' | 'primary' | 'secondary' | 'ghost' | 'link';
export type ButtonSize = 'md' | 'lg';

const BASE =
  'tf-btn relative inline-flex items-center justify-center gap-3 rounded-pill text-center font-sans font-semibold leading-[1.1] tracking-normal select-none ' +
  'transition-[background-color,box-shadow,color,transform] duration-200 ease-ds active:scale-[0.98] ' +
  'disabled:cursor-not-allowed disabled:scale-100 disabled:bg-strong disabled:text-ink-subtle disabled:shadow-none ' +
  'aria-disabled:cursor-not-allowed aria-disabled:scale-100 aria-disabled:bg-strong aria-disabled:text-ink-subtle aria-disabled:shadow-none ' +
  'sm:whitespace-nowrap [&>svg]:shrink-0';

const SIZES: Record<ButtonSize, string> = {
  md: 'min-h-btn-md px-6 py-2 text-base',
  lg: 'min-h-btn-lg px-8 py-2.5 text-[1.1875rem]',
};

const TEXT_LINK =
  'tf-ul min-h-tap! px-0! py-0! rounded-none! font-sans font-semibold text-ink no-underline ' +
  'active:scale-100 disabled:bg-transparent aria-disabled:bg-transparent';

const FILLED = 'bg-action text-on-action hover:bg-action-hover active:bg-action-active';

const VARIANTS: Record<ButtonVariant, string> = {
  action: FILLED,
  primary: FILLED,
  secondary: 'bg-transparent text-ink shadow-[inset_0_0_0_1.5px_var(--ds-color-line-strong)] hover:shadow-[inset_0_0_0_1.5px_var(--ds-color-ink)] hover:bg-accent-soft',
  ghost: `${TEXT_LINK} text-base!`,
  link: `${TEXT_LINK} justify-start! gap-1.5! text-left! text-[1.125rem]! [&>svg]:transition-transform [&>svg]:duration-200 hover:[&>svg]:translate-x-1`,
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
    options.framed ? 'shadow-[inset_0_0_0_1.5px_var(--ds-color-line-strong)] hover:shadow-[inset_0_0_0_1.5px_var(--ds-color-ink)]' : 'hover:bg-accent-soft',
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
    'aria-pressed:bg-action aria-pressed:text-on-action aria-pressed:shadow-none',
    'disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:shrink-0',
  );
}
