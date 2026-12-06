'use client';

/**
 * Preisrechner. Zeigt nach jeder Eingabe sofort einen Richtpreis mit Aufschlüsselung
 * (Grundpaket, Menge, Optionen, Anfahrt) und führt mit allen Angaben in die Anfragestrecke.
 *
 *   Daten      siteConfig.services[...].calc (Varianten, Menge mit Schnellwahl, Optionen)
 *   Fragen     shared/questions.ts (Alltagssprache), Zustand in model.ts
 *   Rechnung   shared/quote.ts (estimate() plus Anfahrt und ehrliche Hinweise)
 *   Anzeige    usePriceMode() für netto und brutto, shared/QuoteView.tsx
 *   Messung    track("calculator_start"), track("calculator_result"). Keine Telefonnummer im Rechner (Kopfzeile, Abschluss, Fußzeile)
 *   Weiter     useNavigate() nach /anfrage mit Parametern (Next: Query, Vorschau: App State)
 *
 * Haken für Tests und den UI Agenten: data-feature="calculator", data-calculator-result (erster Button führt in die Strecke),
 * data-calculator-service, data-calculator-bar (kleine Preiszeile am Handy).
 */
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { keepUnits } from '@/components/ui/units';
import { siteConfig, type ServiceId } from '@config';
import { useNavigate } from '@shell/navigation';
import type { IconName } from '@/content/icon-map';
import { usePriceMode } from '@/lib/price-mode';
import { amountFor, formatEuro, getCalcModel, getPrice, unitLabel } from '@/lib/pricing';
import { track } from '@/lib/track';
import { buttonClass } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { PriceModeToggle } from '@/components/ui/Price';
import { useDebounced } from '../shared/hooks';
import { PLACE_QUESTION, isKitz, questionsFor } from '../shared/questions';
import { quoteFor } from '../shared/quote';
import { PriceInline, QUOTE_LABEL, QuoteLines, QuoteNotes, QuoteTotal, quoteText } from '../shared/QuoteView';
import { ChoiceGroup, PlaceField, QuantityInput } from '../shared/ui';
import { useTravel } from '../shared/use-travel';
import { calculatorFields, funnelParamsFor, initialState, resultSubject, serviceChoices, startState, withCalcVariant, type CalculatorState } from './model';
import type { CalculatorProps } from './types';

const ASSUMED_TRAVEL = `Ohne Ort rechnen wir mit einer Anfahrt bis 50 km ab ${siteConfig.area.base}. Mit der Postleitzahl wird die Anfahrt genauer.`;

export function Calculator({ block }: CalculatorProps) {
  const id = useId();
  const choices = serviceChoices(block);
  const [state, setState] = useState<CalculatorState>(() => (block.service ? startState(block.service, block.start) : initialState(choices[0] ?? 'pv-thermografie')));
  const { mode } = usePriceMode();
  const navigate = useNavigate();
  const travel = useTravel(state.place);
  const quote = useMemo(() => quoteFor(state, travel), [state, travel]);
  const fields = calculatorFields(state);
  const questions = questionsFor(state.service);
  const model = getCalcModel(state.service);
  const kitz = isKitz(state);
  const started = useRef(false);
  const resultRef = useRef<HTMLElement>(null);

  const placeLabel = travel.status === 'zone' || travel.status === 'beyond' ? (travel.placeLabel ?? travel.postalCode) : undefined;
  const subject = resultSubject(state, placeLabel);
  const total = quoteText(quote, mode);
  const group = model.quantity?.entry?.group;
  const entryUpTo = model.quantity?.entry?.upTo;
  // Sammeltermin (Entscheidung Joel 06.12.2026): Hinweis nur im Bereich des Einstiegspakets, der Richtpreis bleibt je Objekt.
  const groupHint =
    group && entryUpTo !== undefined && state.quantity !== undefined && state.quantity <= entryUpTo
      ? `**Sammeltermin:** Ab ${group.from} Häusern im selben Ort am selben Termin kostet der Check {preis:${group.price}} je Haus. Nennen Sie die Nachbarn einfach in der Anfrage.`
      : undefined;

  // Ansage und Messpunkt erst, wenn die Eingaben eine Weile ruhen (Regler ziehen erzeugt viele Zwischenstufen).
  const settled = useDebounced(`${state.service}|${quote.net}|${quote.kind}|${total}`, 700);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    if (!started.current) return;
    track('calculator_result', { service: state.service, net: quote.net, kind: quote.kind });
    setAnnouncement(`Neuer Richtpreis: ${total}.`);
    // Nur der beruhigte Wert zählt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);

  const update = (next: CalculatorState) => {
    if (!started.current) {
      started.current = true;
      track('calculator_start', { service: next.service });
    }
    setState(next);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Enter im Zahlenfeld rechnet nur, es führt nicht weg.
    event.preventDefault();
  };

  const toFunnel = () => {
    navigate('/anfrage', { params: funnelParamsFor(state, mode) });
  };

  const showResult = () => {
    resultRef.current?.scrollIntoView({ block: 'start' });
    resultRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start lg:gap-8" data-feature="calculator" data-calculator-service={state.service}>
      <form noValidate onSubmit={onSubmit} aria-label="Angaben für den Richtpreis" className="relative flex flex-col gap-8 rounded-xl border border-line bg-surface p-5 sm:p-7">
        {choices.length > 1 ? (
          <ChoiceGroup
            legend="Welche Leistung brauchen Sie?"
            name={`${id}-leistung`}
            type="radio"
            compact
            options={choices.map((service) => ({
              id: service,
              label: siteConfig.services[service].label,
              icon: siteConfig.services[service].icon as IconName,
            }))}
            value={[state.service]}
            onChange={(service) => update(initialState(service as ServiceId, state.place))}
          />
        ) : (
          <p className="flex items-center gap-3 font-display text-h3 font-bold text-ink">
            <Icon name={siteConfig.services[state.service].icon as IconName} size={30} className="shrink-0 text-brand" />
            {siteConfig.services[state.service].label}
          </p>
        )}

        {fields.variant && model.variants ? (
          <ChoiceGroup
            legend={questions.variant.question}
            name={`${id}-variante`}
            type="radio"
            options={model.variants.map((variant) => ({
              id: variant.id,
              label: variant.label,
              ...(getPrice(variant.price).scope ? { hint: getPrice(variant.price).scope } : {}),
              trailing: <PriceInline priceId={variant.price} mode={mode} />,
            }))}
            value={state.variant ? [state.variant] : []}
            onChange={(variant) => update(withCalcVariant(state, variant))}
          />
        ) : null}

        {fields.quantity && model.quantity ? (
          <fieldset className="min-w-0">
            <legend className="text-lg leading-snug font-semibold text-ink">{questions.size.question}</legend>
            <div className="mt-3">
              <QuantityInput quantity={model.quantity} value={state.quantity} onChange={(quantity) => update({ ...state, quantity })} hint={questions.size.hint} />
            </div>
          </fieldset>
        ) : null}

        {fields.options && model.options ? (
          <ChoiceGroup
            legend={questions.options.question}
            name={`${id}-optionen`}
            type="checkbox"
            optional
            options={model.options.map((option) => ({ id: option.id, label: option.label, trailing: <PriceInline priceId={option.price} mode={mode} plus /> }))}
            value={state.options}
            onChange={(option, checked) => update({ ...state, options: checked ? [...state.options, option] : state.options.filter((entry) => entry !== option) })}
          />
        ) : null}

        {fields.kind ? (
          <ChoiceGroup
            legend={questions.kind.question}
            name={`${id}-objekt`}
            type="radio"
            columns={2}
            options={questions.kind.options.map((option) => ({ id: option.id, label: option.label, ...(option.beyondScope ? { hint: 'Preis nach kurzer Prüfung' } : {}) }))}
            value={state.kind ? [state.kind] : []}
            onChange={(kind) => update({ ...state, kind })}
          />
        ) : null}

        <PlaceField
          label={PLACE_QUESTION.label}
          optional
          value={state.place}
          onChange={(place) => update({ ...state, place })}
          travel={travel}
          mode={mode}
          hint={kitz ? 'Für die Kitzrettung fällt keine Anfahrt an.' : PLACE_QUESTION.hint}
          enterKeyHint="done"
        />

        {/* Am Handy: der Preis bleibt beim Ausfüllen sichtbar. */}
        <div data-calculator-bar className="sticky bottom-0 z-10 -mx-5 -mb-5 flex items-center justify-between gap-3 rounded-b-xl border-t border-line bg-surface px-5 py-3 shadow-up sm:-mx-7 sm:-mb-7 sm:px-7 lg:hidden">
          <p className="min-w-0 text-sm text-ink-muted">
            <span className="block">Richtpreis</span>
            <span className="font-display text-[1.625rem] leading-none font-bold text-ink">{quote.free ? 'kostenlos' : `${quote.from ? 'ab ' : ''}${formatEuro(amountFor(quote.net, mode))}`}</span>
            {quote.free ? null : <span className="ml-1">{[unitLabel(quote.unit), mode === 'brutto' ? 'inkl. USt.' : 'zzgl. USt.'].filter(Boolean).join(' ')}</span>}
          </p>
          <button type="button" onClick={showResult} className={buttonClass({ variant: 'secondary' })}>
            Aufschlüsselung
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-3 lg:sticky lg:top-[calc(var(--ds-header-h)+1.5rem)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-ink-muted">Preise anzeigen für</p>
          <PriceModeToggle />
        </div>
        <section
          ref={resultRef}
          tabIndex={-1}
          aria-labelledby={`${id}-result`}
          data-calculator-result
          className="flex scroll-mt-[calc(var(--ds-header-h)+1rem)] flex-col gap-4 rounded-xl bg-surface p-5 shadow-[inset_0_0_0_2px_var(--ds-color-brand)] outline-none sm:p-6"
        >
          <h3 id={`${id}-result`} className="font-sans text-base leading-snug font-semibold tracking-normal text-ink-muted">
            Ihr Richtpreis: <span className="text-ink">{keepUnits(subject)}</span>
          </h3>
          <div>
            <QuoteTotal quote={quote} mode={mode} />
            <p className="mt-1 text-sm text-ink-muted">{kitz ? 'Ehrenamt, nach Verfügbarkeit. Wir melden uns zum Mähtermin.' : QUOTE_LABEL}</p>
          </div>
          <QuoteLines quote={quote} mode={mode} />
          <QuoteNotes quote={quote} assumedText={ASSUMED_TRAVEL} />
          {groupHint ? (
            <p data-calculator-group className="rounded-md bg-brand-soft px-4 py-3 text-sm text-ink">
              <Inline text={groupHint} />
            </p>
          ) : null}
          {block.note ? (
            <p className="text-sm text-ink-subtle">
              <Inline text={block.note} />
            </p>
          ) : null}
          <button type="button" className={buttonClass({ size: 'lg', full: true })} onClick={toFunnel}>
            {kitz ? 'Kitzrettung anfragen' : 'Festpreis anfordern'}
          </button>
        </section>
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </div>
  );
}
