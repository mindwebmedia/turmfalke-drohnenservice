'use client';

/**
 * Anfragestrecke in vier festen Schritten (Briefing Abschnitt 10):
 *   1 Leistung wählen   2 Objekt beschreiben   3 Ort und Zeitraum   4 Richtpreis und Kontakt
 *
 * Bauweise (Recherche: src/features/RESEARCH.md):
 *   Handy (unter 768 px)   eine Frage je Bildschirm (F1). Desktop: die Fragen eines Schritts zusammen.
 *   Fortschritt            springt früh (P1, progressFor in steps.ts), Text „Schritt 2 von 4“ bleibt exakt.
 *   Prüfung                erst beim Klick auf „Weiter“, danach bei jeder Eingabe neu (V1, V2). Meldung am Feld,
 *                          Fokus ins erste Feld mit Meldung (V3). Nach jedem Wechsel liegt der Fokus auf der Überschrift.
 *   Entwurf                Antworten der Schritte 1 bis 3 über src/lib/storage.ts (draft.ts), Kontaktdaten nur im Speicher.
 *   Kitzrettung            eigene kurze Strecke: kostenlos, gefragt werden Fläche, Ort und Mähtermin.
 *   Versand                nur über submitLead() aus @shell/lead. Bei „preview“ und „unconfigured“ wird nie ein Versand
 *                          behauptet und nicht zur Danke Seite gewechselt. Schutz: Honeypot und Zeitprüfung, kein Captcha.
 *   Messung                track("funnel_step") je erreichtem Schritt, track("lead_submit"). Keine Telefonnummer in der Strecke.
 *
 * Haken für Tests und den UI Agenten: data-feature="funnel", data-step (1 bis 4), data-screen, data-funnel-estimate,
 * data-funnel-summary, data-funnel-progress, data-lead-state (LeadStatus), aside mit der gewählten Leistung.
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { SERVICE_IDS, siteConfig, type ServiceId } from '@config';
import { submitLead } from '@shell/lead';
import { useNavigate, usePathname, useRouteParams } from '@shell/navigation';
import type { IconName } from '@/content/icon-map';
import { cn } from '@/lib/cn';
import { keepUnits } from '@/components/ui/units';
import { looksLikeBot, type LeadPayload } from '@/lib/lead';
import { usePriceMode } from '@/lib/price-mode';
import { getCalcModel, getPrice, type PriceMode } from '@/lib/pricing';
import { track } from '@/lib/track';
import { buttonClass } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { HONEYPOT_NAME, Honeypot } from '@/components/forms/fields';
import { LeadStatus, type LeadState } from '@/components/forms/LeadStatus';
import { useReducedMotion } from '../shared/hooks';
import { quantityText } from '../shared/quantity';
import { CUSTOMERS, CUSTOMER_QUESTION, KITZ_AREAS, KITZ_AREA_QUESTION, MOWING_QUESTION, PERIODS, PERIOD_QUESTION, PLACE_QUESTION, SERVICE_QUESTION, questionsFor } from '../shared/questions';
import { quoteFor, type Quote } from '../shared/quote';
import { PriceInline, QUOTE_LABEL, QuoteLines, QuoteNotes, QuoteTotal } from '../shared/QuoteView';
import { travelSummary } from '../shared/travel';
import { ChoiceGroup, InputField, PlaceField, QuantityInput } from '../shared/ui';
import { useTravel } from '../shared/use-travel';
import { clearDraft, loadDraft, recallContact, rememberContact, saveDraft, type DraftPosition } from './draft';
import { leadFields, summaryRows, withoutMowingDate } from './summary';
import { readPrefill } from './prefill';
import { buildScreens, isKitz, mergePrefill, nextLabel, progressFor, screenIndexFor, withService, withVariant } from './steps';
import { FUNNEL_STEPS, type ContactFields, type FieldErrors, type FieldKey, type FunnelAction, type FunnelAnswers, type FunnelProps, type FunnelStep, type QuestionId } from './types';
import { firstOpenIndex, todayIso, validateScreen } from './validate';

/** Titel der Schritte der Kitzrettung. Die Strecke ist kurz und kostenlos, „Richtpreis“ passt dort nicht. */
const KITZ_TITLES: Record<FunnelStep, string> = { 1: 'Leistung wählen', 2: 'Fläche beschreiben', 3: 'Ort und Mähtermin', 4: 'Kontakt' };
const KITZ_NOTE = 'Kitzrettung ist ein Ehrenamt und kostenlos. Wir fliegen nach Verfügbarkeit und melden uns zum Mähtermin.';
const ASSUMED_TRAVEL = `Ohne Postleitzahl rechnen wir mit einer Anfahrt bis 50 km ab ${siteConfig.area.base}.`;

export function Funnel({ block }: FunnelProps) {
  const id = useId();
  const params = useRouteParams();
  const pathname = usePathname();
  const navigate = useNavigate();
  const { mode, setMode } = usePriceMode();
  const reducedMotion = useReducedMotion();

  // Start: gespeicherter Entwurf, darüber die Vorbelegung aus Adresse oder Block. Mit vorbelegter Leistung geht es bei Schritt 2 los.
  const [initial] = useState(() => {
    const prefill = readPrefill(params, block.service);
    const draft = loadDraft();
    const answers = mergePrefill(draft?.answers, prefill);
    const position: DraftPosition = prefill.service ? { step: 2 } : draft && answers.service ? draft.position : { step: 1 };
    return { answers, position, customer: prefill.customer };
  });
  const [answers, setAnswers] = useState<FunnelAnswers>(initial.answers);
  const [position, setPosition] = useState<DraftPosition>(initial.position);
  const [contact, setContactState] = useState<ContactFields>(() => recallContact());
  const [attempted, setAttempted] = useState(false);
  const [returning, setReturning] = useState(false);
  const [action, setAction] = useState<FunnelAction>('festpreis');
  const [lead, setLead] = useState<LeadState>('idle');
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const focusError = useRef(false);
  // Automatisch weiter: Zähler je Wahl per Maus oder Finger, Zeitgeber wird bei jedem Wechsel gelöscht.
  const [pick, setPick] = useState(0);
  const autoTimer = useRef<number | undefined>(undefined);
  const [moreContact, setMoreContact] = useState(false);

  // Eine Frage je Bildschirm auf allen Geräten: Die Strecke bleibt im Fenster, ohne Scrollen beim Durchklicken.
  const screens = useMemo(() => buildScreens(answers, true), [answers]);
  // Nie hinter einen Bildschirm, auf dem noch etwas fehlt (zum Beispiel nach einem alten Entwurf).
  const wanted = screenIndexFor(screens, position.step, position.question);
  const open = firstOpenIndex(screens, answers, contact);
  const index = Math.max(0, Math.min(wanted, open ?? wanted));
  const screen = screens[index] ?? screens[0]!;
  const step = screen.step;
  const kitz = isKitz(answers);
  const travel = useTravel(answers.place);
  const quote = answers.service ? quoteFor({ ...answers, service: answers.service }, travel) : undefined;
  const errors: FieldErrors = attempted ? validateScreen(screen, answers, contact, action) : {};
  const titles = block.steps?.map((item) => item.title) ?? [...FUNNEL_STEPS];
  const stepTitle = kitz ? KITZ_TITLES[step] : (titles[step - 1] ?? FUNNEL_STEPS[step - 1]);
  const stepText = kitz ? undefined : block.steps?.[step - 1]?.text;

  // Preisanzeige aus der Adresse (kunde=privat) einmal übernehmen.
  useEffect(() => {
    if (initial.customer) setMode(initial.customer === 'privat' ? 'brutto' : 'netto');
  }, [initial.customer, setMode]);

  // Messpunkt je erreichtem Schritt.
  useEffect(() => {
    track('funnel_step', { step, ...(answers.service ? { service: answers.service } : {}) });
    // Gemessen wird der Wechsel des Schritts, nicht die Wahl der Leistung.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Entwurf speichern (ohne Kontaktdaten). Ein leerer Besuch hinterlässt nichts.
  useEffect(() => {
    if (!answers.service && answers.place.trim() === '') return;
    saveDraft({ answers, position: { step, ...(screen.questions[0] ? { question: screen.questions[0] } : {}) } });
  }, [answers, step, screen]);

  // Fokus: nach einem Wechsel auf die Überschrift, nach einem Fehlversuch ins erste Feld mit Meldung.
  useLayoutEffect(() => {
    if (focusError.current) {
      focusError.current = false;
      const form = formRef.current;
      const target = form ? firstErrorField(form, errors) : undefined;
      if (target) {
        target.focus();
        return;
      }
    }
    if (moved.current) {
      moved.current = false;
      headingRef.current?.focus({ preventScroll: true });
      // Die Strecke bleibt im Fenster: Ihr oberer Rand steht nach jedem Wechsel direkt unter der Kopfzeile.
      formRef.current?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  });

  // Nach einer Wahl per Maus oder Finger kurz zeigen, was gewählt ist, dann weiter.
  useEffect(() => {
    if (pick === 0) return;
    window.clearTimeout(autoTimer.current);
    autoTimer.current = window.setTimeout(() => next(), reducedMotion ? 0 : 260);
    // next ist bei jeder Darstellung neu und kennt hier schon die neue Antwort.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pick]);
  useEffect(() => () => window.clearTimeout(autoTimer.current), []);

  const picked = () => {
    if (step < 4) setPick((count) => count + 1);
  };

  const setContact = (next: ContactFields) => {
    setContactState(next);
    rememberContact(next);
  };

  const goTo = (target: number) => {
    window.clearTimeout(autoTimer.current);
    const next = screens[Math.max(0, Math.min(target, screens.length - 1))];
    if (!next) return;
    moved.current = true;
    setAttempted(false);
    setPosition({ step: next.step, ...(next.questions[0] ? { question: next.questions[0] } : {}) });
  };

  const fail = () => {
    setAttempted(true);
    focusError.current = true;
  };

  const next = () => {
    if (Object.keys(validateScreen(screen, answers, contact, action)).length > 0) {
      fail();
      return;
    }
    if (returning) {
      setReturning(false);
      const missing = firstOpenIndex(screens, answers, contact);
      goTo(missing ?? screenIndexFor(screens, 4, 'estimate'));
      return;
    }
    goTo(index + 1);
  };

  const back = () => {
    setReturning(false);
    goTo(index - 1);
  };

  /** „Ändern“ in der Zusammenfassung: zur Frage, danach mit „Weiter zum Richtpreis“ direkt zurück. */
  const edit = (question: QuestionId, questionStep: FunnelStep) => {
    window.clearTimeout(autoTimer.current);
    setReturning(true);
    moved.current = true;
    setAttempted(false);
    setPosition({ step: questionStep, question });
  };

  async function send(kind: FunnelAction) {
    setAction(kind);
    if (Object.keys(validateScreen(screen, answers, contact, kind)).length > 0) {
      fail();
      return;
    }
    const missing = firstOpenIndex(screens, answers, contact);
    if (missing !== undefined) {
      goTo(missing);
      return;
    }
    const honeypotField = formRef.current?.elements.namedItem(HONEYPOT_NAME);
    const honeypot = honeypotField instanceof HTMLInputElement ? honeypotField.value : '';
    const payload: LeadPayload = {
      kind: kind === 'rueckruf' ? 'callback' : 'funnel',
      ...(answers.service ? { service: answers.service } : {}),
      fields: leadFields(answers, contact, quote, travelSummary(answers.place, travel), mode, kind),
      ...(quote && !quote.free ? { estimateNet: quote.net } : {}),
      meta: { path: pathname, honeypot, elapsedMs: Date.now() - startedAt.current },
    };
    if (looksLikeBot(payload)) {
      setLead('too-fast');
      return;
    }
    setLead('sending');
    const outcome = await submitLead(payload);
    track('lead_submit', { kind: payload.kind, ...(answers.service ? { service: answers.service } : {}), status: outcome.status });
    setLead(outcome.status);
    // Nur nach echtem Versand: Entwurf löschen und zur Danke Seite. Vorschau und fehlendes Ziel bleiben hier.
    if (outcome.status === 'sent') {
      clearDraft();
      navigate('/anfrage/danke');
    }
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactScreen) next();
    else void send('festpreis');
  };

  const update = (nextAnswers: FunnelAnswers) => {
    setAnswers(nextAnswers);
    if (lead !== 'idle' && lead !== 'sending') setLead('idle');
  };

  const contactScreen = screen.questions.includes('contact');
  const progress = progressFor(screen);
  const single = screen.questions.length === 1;
  const legendSize = single ? 'lg' : 'md';
  const submitLabel = kitz ? 'Kitzrettung anfragen' : (block.submitLabel ?? 'Festpreis anfordern');

  const renderQuestion = (question: QuestionId): ReactNode => {
    const service = answers.service;
    switch (question) {
      case 'service':
        return (
          <ChoiceGroup
            key={question}
            legend={SERVICE_QUESTION}
            legendSize="lg"
            legendHidden={stepText?.includes(SERVICE_QUESTION) === true}
            name={`${id}-leistung`}
            type="radio"
            field="service"
            tiles
            onPick={picked}
            error={errors.service}
            options={SERVICE_IDS.map((item) => ({
              id: item,
              label: siteConfig.services[item].label,
              icon: siteConfig.services[item].icon as IconName,
              trailing: <PriceInline priceId={siteConfig.services[item].priceFrom} mode={mode} from />,
            }))}
            value={service ? [service] : []}
            onChange={(item) => update(withService(answers, item as ServiceId))}
          />
        );
      case 'variant': {
        const variants = service ? (getCalcModel(service).variants ?? []) : [];
        return service ? (
          <ChoiceGroup
            key={question}
            legend={questionsFor(service).variant.question}
            legendSize={legendSize}
            name={`${id}-variante`}
            type="radio"
            field="variant"
            onPick={picked}
            error={errors.variant}
            options={variants.map((variant) => ({
              id: variant.id,
              label: variant.label,
              ...(getPrice(variant.price).scope ? { hint: getPrice(variant.price).scope } : {}),
              trailing: <PriceInline priceId={variant.price} mode={mode} />,
            }))}
            value={answers.variant ? [answers.variant] : []}
            onChange={(variant) => update(withVariant(answers, variant))}
          />
        ) : null;
      }
      case 'size': {
        const quantity = service ? getCalcModel(service).quantity : undefined;
        return service && quantity ? (
          <fieldset key={question} className="min-w-0">
            <legend className={cn('leading-snug font-semibold text-ink', single ? 'text-xl' : 'text-lg')}>{questionsFor(service).size.question}</legend>
            <div className="mt-3">
              <QuantityInput quantity={quantity} value={answers.quantity} onChange={(value) => update({ ...answers, quantity: value })} hint={questionsFor(service).size.hint} error={errors.size} field="size" onPreset={picked} />
            </div>
          </fieldset>
        ) : null;
      }
      case 'options': {
        const options = service ? (getCalcModel(service).options ?? []) : [];
        return service ? (
          <ChoiceGroup
            key={question}
            legend={questionsFor(service).options.question}
            legendSize={legendSize}
            name={`${id}-optionen`}
            type="checkbox"
            optional
            field="options"
            options={options.map((option) => ({ id: option.id, label: option.label, trailing: <PriceInline priceId={option.price} mode={mode} plus /> }))}
            value={answers.options}
            onChange={(option, checked) => update({ ...answers, options: checked ? [...answers.options, option] : answers.options.filter((entry) => entry !== option) })}
          />
        ) : null;
      }
      case 'kind':
        return service ? (
          <ChoiceGroup
            key={question}
            legend={questionsFor(service).kind.question}
            legendSize={legendSize}
            name={`${id}-objekt`}
            type="radio"
            field="kind"
            onPick={picked}
            columns={2}
            error={errors.kind}
            options={questionsFor(service).kind.options.map((option) => ({ id: option.id, label: option.label, ...(option.beyondScope ? { hint: 'Preis nach kurzer Prüfung' } : {}) }))}
            value={answers.kind ? [answers.kind] : []}
            onChange={(kind) => update({ ...answers, kind })}
          />
        ) : null;
      case 'kitzArea':
        return (
          <ChoiceGroup
            key={question}
            legend={KITZ_AREA_QUESTION}
            legendSize={legendSize}
            name={`${id}-flaeche`}
            type="radio"
            field="kitzArea"
            onPick={picked}
            columns={2}
            error={errors.kitzArea}
            options={KITZ_AREAS}
            value={answers.kitzArea ? [answers.kitzArea] : []}
            onChange={(kitzArea) => update({ ...answers, kitzArea })}
          />
        );
      case 'place':
        return (
          <div key={question} className="flex flex-col gap-3">
            <p className={cn('leading-snug font-semibold text-ink', single ? 'text-xl' : 'text-lg')} aria-hidden="true">
              {kitz ? PLACE_QUESTION.kitz : PLACE_QUESTION.question}
            </p>
            <PlaceField label={PLACE_QUESTION.label} value={answers.place} onChange={(place) => update({ ...answers, place })} travel={travel} mode={mode} hint={kitz ? 'Postleitzahl oder Ort der Wiese genügt.' : PLACE_QUESTION.hint} error={errors.place} field="place" />
          </div>
        );
      case 'period':
        return (
          <ChoiceGroup
            key={question}
            legend={PERIOD_QUESTION}
            legendSize={legendSize}
            name={`${id}-zeitraum`}
            type="radio"
            field="period"
            onPick={picked}
            columns={2}
            error={errors.period}
            options={PERIODS}
            value={answers.period ? [answers.period] : []}
            onChange={(period) => update({ ...answers, period })}
          />
        );
      case 'mowingDate':
        return (
          <div key={question} className="flex flex-col gap-3">
            <p className={cn('leading-snug font-semibold text-ink', single ? 'text-xl' : 'text-lg')} aria-hidden="true">
              {MOWING_QUESTION.question}
            </p>
            <InputField label={MOWING_QUESTION.label} name="maehtermin" type="date" optional min={todayIso()} hint={MOWING_QUESTION.hint} value={answers.mowingDate ?? ''} onChange={(value) => update(value ? { ...answers, mowingDate: value } : withoutMowingDate(answers))} error={errors.mowingDate} field="mowingDate" />
          </div>
        );
      case 'customer':
        return (
          <ChoiceGroup
            key={question}
            legend={CUSTOMER_QUESTION}
            legendSize={legendSize}
            name={`${id}-kunde`}
            type="radio"
            field="customer"
            onPick={picked}
            columns={2}
            hint="Danach richtet sich die Preisanzeige."
            options={CUSTOMERS}
            value={[mode === 'brutto' ? 'privat' : 'unternehmen']}
            onChange={(customer) => setMode(customer === 'privat' ? 'brutto' : 'netto')}
          />
        );
      case 'estimate':
        return (
          <div key={question} className="flex flex-col gap-5">
            {quote ? <Estimate quote={quote} kitz={kitz} answers={answers} mode={mode} placeLabel={travel.status === 'zone' || travel.status === 'beyond' ? (travel.placeLabel ?? travel.postalCode) : undefined} /> : null}
            <Summary answers={answers} travelText={travelSummary(answers.place, travel)} mode={mode} onEdit={edit} />
          </div>
        );
      case 'contact':
        return (
          <div key={question} className="flex flex-col gap-6">
            <fieldset className="flex min-w-0 flex-col gap-4">
              <legend className="mb-1 text-lg leading-snug font-semibold text-ink sm:text-xl">{kitz ? 'Wie erreichen wir Sie?' : 'Wohin dürfen wir den Festpreis schicken?'}</legend>
              <Honeypot />
              <InputField label="Name" name="name" autoComplete="name" enterKeyHint="next" value={contact.name} onChange={(name) => setContact({ ...contact, name })} error={errors.name} field="name" />
              <div className="grid gap-4 sm:grid-cols-2">
                <p className="text-sm text-ink-muted sm:col-span-2">Eine von beiden Angaben genügt: E-Mail oder Telefon.</p>
                <InputField label="E-Mail" name="email" type="email" inputMode="email" autoComplete="email" enterKeyHint="next" value={contact.email} onChange={(email) => setContact({ ...contact, email })} error={errors.email} field="email" />
                <InputField label="Telefon" name="telefon" type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" value={contact.phone} onChange={(phone) => setContact({ ...contact, phone })} error={errors.phone} field="phone" />
              </div>
              {moreContact || contact.company !== '' || contact.message !== '' ? (
                <>
                  <InputField label="Firma" name="firma" optional autoComplete="organization" enterKeyHint="next" value={contact.company} onChange={(company) => setContact({ ...contact, company })} />
                  <InputField label="Nachricht" name="nachricht" optional multiline hint={answers.service === 'pv-thermografie' ? 'Zum Beispiel Zufahrt, Wunschtermin oder Nachbarn für einen Sammeltermin.' : 'Zum Beispiel Zufahrt, Ansprechpartner vor Ort oder Wunschtermin.'} value={contact.message} onChange={(message) => setContact({ ...contact, message })} />
                </>
              ) : (
                <button type="button" data-funnel-more onClick={() => setMoreContact(true)} className={cn(buttonClass({ variant: 'ghost' }), 'self-start text-sm')}>
                  Firma oder Nachricht ergänzen
                </button>
              )}
            </fieldset>
            {block.privacyNote ? (
              <p className="text-xs text-ink-muted sm:text-sm">
                <Inline text={block.privacyNote} />
              </p>
            ) : null}
          </div>
        );
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start lg:gap-8" data-feature="funnel" data-step={step} data-screen={index + 1}>
      <form ref={formRef} noValidate onSubmit={onSubmit} aria-labelledby={`${id}-heading`} className="relative flex min-h-[calc(100svh-var(--ds-header-h)-1.5rem)] min-w-0 flex-col gap-6 rounded-xl border border-line bg-surface p-5 sm:p-8 lg:min-h-[min(44rem,calc(100svh-var(--ds-header-h)-3rem))]">
        <Progress step={step} progress={progress} titles={kitz ? Object.values(KITZ_TITLES) : titles} />

        <div className="flex flex-col gap-1.5">
          {screen.parts > 1 ? (
            <p className="text-sm font-semibold text-ink-muted">
              Frage {screen.part + 1} von {screen.parts}
            </p>
          ) : null}
          <h2 ref={headingRef} id={`${id}-heading`} tabIndex={-1} className="scroll-mt-[calc(var(--ds-header-h)+1rem)] font-display text-h3 font-bold text-ink outline-none sm:text-h2">
            <span className="sr-only">
              Schritt {step} von 4{screen.parts > 1 ? `, Frage ${screen.part + 1} von ${screen.parts}` : ''}:{' '}
            </span>
            <Inline text={stepTitle} />
          </h2>
          {stepText && screen.part === 0 ? (
            <p className={cn('text-sm text-ink-muted sm:text-base', screen.questions[0] === 'service' && 'max-sm:hidden')}>
              <Inline text={stepText} />
            </p>
          ) : null}
        </div>

        {screen.questions.length === 0 ? <p className="text-ink-muted">Bitte wählen Sie zuerst eine Leistung.</p> : null}
        <div className="flex flex-col gap-8" key={`${step}-${screen.questions.join('-')}`}>
          {screen.questions.map(renderQuestion)}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-5">
          {index > 0 ? (
            <button type="button" className={cn(buttonClass({ variant: 'ghost' }), 'shrink-0')} onClick={back}>
              Zurück
            </button>
          ) : (
            <span aria-hidden="true" />
          )}
          {!contactScreen ? (
            <button type="submit" className={cn(buttonClass({ size: 'lg' }), 'max-sm:min-w-0 max-sm:flex-1 max-sm:px-4')}>
              {nextLabel(screens, index, returning)}
            </button>
          ) : (
            <button type="submit" className={cn(buttonClass({ size: 'lg' }), 'max-sm:min-w-0 max-sm:flex-1 max-sm:px-4')} disabled={lead === 'sending'} aria-busy={lead === 'sending' ? true : undefined}>
              {lead === 'sending' ? 'Wird gesendet' : submitLabel}
            </button>
          )}
        </div>

        {contactScreen && !kitz ? (
          <p className="-mt-3 flex flex-wrap items-center gap-x-1 text-sm text-ink-muted">
            Lieber erst sprechen?
            <button type="button" onClick={() => void send('rueckruf')} className={buttonClass({ variant: 'ghost' })}>
              Rückruf anfordern
            </button>
          </p>
        ) : null}
        {contactScreen ? <LeadStatus state={lead} sentText="Danke. Ihre Anfrage ist angekommen." /> : null}
      </form>

      <aside aria-label="Ihre Auswahl" className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--ds-header-h)+1.5rem)]">
        <div className="rounded-xl bg-surface p-5 shadow-[inset_0_0_0_2px_var(--ds-color-brand)] sm:p-6">
          <p className="text-sm font-semibold text-ink-muted">Ihre Auswahl</p>
          {answers.service ? (
            <>
              <p className="mt-2 flex items-center gap-3 font-display text-h3 font-bold text-ink">
                <Icon name={siteConfig.services[answers.service].icon as IconName} size={30} className="shrink-0 text-brand" />
                {siteConfig.services[answers.service].label}
              </p>
              {quote ? (
                <div className="mt-4 border-t border-line pt-4">
                  <p className="mb-1 text-sm text-ink-muted">{kitz ? 'Kosten' : 'Richtpreis nach Ihren Angaben'}</p>
                  <QuoteTotal quote={quote} mode={mode} size="md" />
                </div>
              ) : null}
            </>
          ) : (
            <p className="mt-2 text-ink-muted">Noch keine Leistung gewählt.</p>
          )}
        </div>
        {block.assurances && block.assurances.length > 0 ? (
          <ul className="flex flex-col gap-2 text-ink">
            {block.assurances.map((text, item) => (
              <li key={item} className="flex items-start gap-2.5 leading-snug">
                <span aria-hidden="true" className="tf-dot mt-[0.15rem]" />
                <Inline text={text} />
              </li>
            ))}
          </ul>
        ) : null}
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Teile                                                               */
/* ------------------------------------------------------------------ */

/**
 * Fortschritt (design-system.md 8.8): Maßlinie mit vier Abschnitten, Teilstriche an den Grenzen, erledigt in Ultraviolett,
 * am Stand der ruhige Punkt. Darüber exakt „Schritt 2 von 4“ und der Name des Schritts. Der Stand läuft früh (RESEARCH.md P1).
 */
function Progress({ step, progress, titles }: { step: FunnelStep; progress: number; titles: readonly string[] }) {
  const style = { '--tf-progress': `${Math.round(progress * 1000) / 10}%` } as CSSProperties;
  return (
    <div data-funnel-progress={step} className="flex flex-col gap-2.5">
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ink-muted">
        <span className="font-semibold text-ink">Schritt {step} von 4</span>
      </p>
      <div aria-hidden="true" className="tf-progress__bar" style={style}>
        {[1, 2, 3, 4].map((item) => (
          <span key={item} data-done={item < step ? 'true' : undefined} />
        ))}
        <span className="tf-progress__dot" />
      </div>
      <ol aria-hidden="true" className="hidden grid-cols-4 gap-2 text-xs lg:grid">
        {titles.map((title, item) => (
          <li key={item} className={cn(item + 1 === step ? 'font-semibold text-ink' : 'text-ink-subtle')}>
            <Inline text={title} />
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Richtpreis in Schritt 4. Haken data-funnel-estimate für die Browserprüfung. */
function Estimate({ quote, kitz, answers, mode, placeLabel }: { quote: Quote; kitz: boolean; answers: FunnelAnswers; mode: PriceMode; placeLabel?: string }) {
  const service = answers.service;
  const quantity = service ? getCalcModel(service).quantity : undefined;
  const subject = [service ? siteConfig.services[service].label : '', quantity && answers.quantity !== undefined ? quantityText(answers.quantity, quantity.unit) : '', placeLabel ? `in ${placeLabel}` : ''].filter(Boolean).join(', ');
  return (
    <section data-funnel-estimate aria-label={kitz ? 'Kosten' : 'Ihr Richtpreis'} className="flex flex-col gap-2 rounded-xl bg-muted p-4 sm:p-5">
      <p className="text-sm font-semibold text-ink-muted">
        {kitz ? 'Kosten' : 'Ihr Richtpreis'}
        {subject ? <span className="font-normal">: {keepUnits(subject)}</span> : null}
      </p>
      <QuoteTotal quote={quote} mode={mode} size="md" />
      <p className="text-sm text-ink-muted">{kitz ? KITZ_NOTE : QUOTE_LABEL}</p>
      {kitz ? null : (
        <details className="group">
          <summary className="cursor-pointer text-sm font-semibold text-ink underline-offset-4 hover:underline">Aufschlüsselung ansehen</summary>
          <div className="mt-3 flex flex-col gap-3">
            <QuoteLines quote={quote} mode={mode} />
            <QuoteNotes quote={quote} assumedText={ASSUMED_TRAVEL} />
          </div>
        </details>
      )}
    </section>
  );
}

/** „Ihre Angaben“ mit je einer Taste „Ändern“ (RESEARCH.md F5). */
function Summary({ answers, travelText, mode, onEdit }: { answers: FunnelAnswers; travelText: string; mode: PriceMode; onEdit: (question: QuestionId, step: FunnelStep) => void }) {
  const rows = summaryRows(answers, travelText, mode);
  return (
    <details data-funnel-summary aria-label="Ihre Angaben" className="group border-y border-line">
      <summary className="flex cursor-pointer items-center justify-between gap-3 py-3 text-base font-semibold text-ink">
        Ihre Angaben prüfen oder ändern
        <Icon name="chevron-down" size={20} className="shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <dl className="divide-y divide-line border-t border-line">
        {rows.map((row) => (
          <div key={row.question} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 py-2 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
            <dt className="text-sm text-ink-muted">{row.label}</dt>
            <dd className="col-start-1 min-w-0 font-semibold text-ink sm:col-start-2 sm:row-start-1">{row.value}</dd>
            <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">
              <button type="button" onClick={() => onEdit(row.question, row.step)} className={cn(buttonClass({ variant: 'ghost' }), 'text-sm')}>
                Ändern<span className="sr-only">: {row.label}</span>
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/** Erstes Eingabeelement eines Felds mit Meldung, in der Reihenfolge der Seite. */
function firstErrorField(form: HTMLFormElement, errors: FieldErrors): HTMLElement | undefined {
  const keys = Object.keys(errors) as FieldKey[];
  if (keys.length === 0) return undefined;
  for (const wrapper of Array.from(form.querySelectorAll<HTMLElement>('[data-field]'))) {
    if (!keys.includes(wrapper.dataset.field as FieldKey)) continue;
    const checked = wrapper.querySelector<HTMLElement>('input:checked');
    const input = checked ?? wrapper.querySelector<HTMLElement>('input:not([type="range"]):not([tabindex="-1"]), textarea, select');
    if (input) return input;
  }
  return undefined;
}

