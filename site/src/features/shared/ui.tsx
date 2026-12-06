"use client";

/**
 * Bedienteile für Rechner und Anfragestrecke: Auswahlkacheln, Mengeneingabe mit Regler, Feld für Ort oder Postleitzahl.
 *
 * Bauweise (Recherche: src/features/RESEARCH.md, A1, A2, F6):
 *   Kacheln sind Beschriftungen nativer Auswahlpunkte. Tastatur und Vorleseprogramm arbeiten wie gewohnt.
 *   Regler sind native range Felder. Daneben stehen immer ein Zahlenfeld und eine Schnellwahl (kein Ziehen nötig).
 *   Jede Bedienfläche ist mindestens 48 px hoch.
 *
 * Aussehen nur über Tokens. Haken für den UI Agenten: data-choice-group, data-tile, data-quantity, data-preset,
 * data-field, data-field-error, data-travel.
 */
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { CalcQuantity } from "@config";
import type { IconName } from "@/content/icon-map";
import { cn } from "@/lib/cn";
import type { PriceMode } from "@/lib/pricing";
import { Icon } from "@/components/ui/Icon";
import { keepUnits } from "@/components/ui/units";
import { FieldLabel, inputClass } from "@/components/forms/fields";
import {
  buildTicks,
  formatQuantity,
  nearestTickIndex,
  parseQuantity,
  quantityText,
} from "./quantity";
import { travelMessage, type TravelStatus } from "./travel";

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */

/** Fugen langer Wörter (Liste aus 02_design/design-system.md 4.4). Das Wort bricht nur dort und nur, wenn es sonst überliefe. */
const WORD_BREAKS: Readonly<Record<string, number>> = {
  Gebäudethermografie: 7,
  Industrieinspektion: 9,
  Drohnenvermessung: 7,
  Baudokumentation: 3,
  Dachinspektion: 4,
  Visualisierung: 7,
  Landwirtschaft: 4,
  Luftaufnahmen: 4,
  Mehrfamilienhaus: 12,
  Einfamilienhaus: 11,
  Wildschaden: 4,
  Gewerbedach: 7,
  Werksgelände: 5,
};

/** Text mit erlaubten Umbruchstellen in langen Wörtern. Der Text selbst bleibt unverändert (wichtig für Suche und Tests). */
export function Breakable({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, index) => {
        const at = WORD_BREAKS[word];
        return (
          <span key={index}>
            {index > 0 ? " " : null}
            {at ? (
              <>
                {word.slice(0, at)}
                <wbr />
                {word.slice(at)}
              </>
            ) : (
              word
            )}
          </span>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Meldung am Feld                                                     */
/* ------------------------------------------------------------------ */

/** Fehlermeldung direkt am Feld: Icon und Text, nie nur Farbe. Verknüpft über aria-describedby. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      data-field-error
      className="mt-2 flex items-start gap-2 text-sm leading-snug font-semibold text-danger"
    >
      <Icon name="alert" size={20} className="shrink-0" />
      <span>
        <span className="sr-only">Bitte prüfen: </span>
        {message}
      </span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Auswahlkacheln                                                      */
/* ------------------------------------------------------------------ */

export interface ChoiceOption {
  id: string;
  label: string;
  /** Eine kurze Zeile unter dem Namen. */
  hint?: string;
  icon?: IconName;
  /** Rechts in der Kachel, zum Beispiel der Preis. */
  trailing?: ReactNode;
}

interface ChoiceGroupProps {
  /** Frage oder Name der Gruppe. */
  legend: string;
  /** Name der nativen Auswahlpunkte. Je Gruppe eindeutig. */
  name: string;
  type: "radio" | "checkbox";
  options: readonly ChoiceOption[];
  /** Gewählte ids. */
  value: readonly string[];
  onChange: (id: string, checked: boolean) => void;
  hint?: string;
  error?: string;
  /** Schlüssel für die Fokusführung bei Fehlern (data-field). */
  field?: string;
  optional?: boolean;
  /** Spalten ab 640 px. Am Handy steht immer eine Spalte, außer bei compact. */
  columns?: 1 | 2 | 3;
  /** Kleine Kacheln mit Icon links, ab 400 px in zwei Spalten. Für die Wahl der Leistung im Rechner. */
  compact?: boolean;
  /** Kacheln mit Icon oben, immer mindestens zwei Spalten (ab 1024 px drei). Für die Wahl der Leistung in der Anfragestrecke. */
  tiles?: boolean;
  /**
   * Wird nach einer Wahl per Maus oder Finger aufgerufen, auch wenn die Antwort schon gewählt war.
   * Die Anfragestrecke geht damit automatisch weiter. Pfeiltasten und Leertaste lösen es nicht aus,
   * damit Tastatur und Vorleseprogramm die Wahl in Ruhe prüfen können.
   */
  onPick?: (id: string) => void;
  /** Größe der Frage: lg für die Hauptfrage eines Bildschirms. */
  legendSize?: "md" | "lg";
  /** true: Die Frage steht schon sichtbar darüber (zum Beispiel im Hilfetext des Schritts). Dann nur für Vorleseprogramme. */
  legendHidden?: boolean;
  className?: string;
}

/**
 * Auswahlkachel (design-system.md 8.7): Beschriftung eines versteckten nativen Auswahlpunkts.
 * Ruhe: Rand 1,5 px. Zeigen: Rand dunkel. Gewählt: Markenfläche, Rand 2 px Ultraviolett, Punkt gefüllt.
 * Der Rand ist ein innerer Schatten, damit beim Wählen nichts springt.
 */
const tileClass =
  "group relative flex cursor-pointer gap-3 rounded-md bg-surface text-ink shadow-[inset_0_0_0_1.5px_var(--ds-color-line-strong)] " +
  "transition-[box-shadow,background-color] duration-120 ease-ds hover:shadow-[inset_0_0_0_1.5px_var(--ds-color-ink)] " +
  "has-[:checked]:bg-brand-soft has-[:checked]:shadow-[inset_0_0_0_2px_var(--ds-color-brand)] " +
  "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";

/**
 * Gruppe von Auswahlkacheln. Jede Kachel ist die Beschriftung eines nativen Auswahlpunkts, der die ganze Kachel überdeckt.
 * Einfachwahl: Pfeiltasten wechseln, Tab führt hinein und hinaus. Mehrfachwahl: Leertaste schaltet um.
 */
export function ChoiceGroup({
  legend,
  name,
  type,
  options,
  value,
  onChange,
  hint,
  error,
  field,
  optional,
  columns = 1,
  compact = false,
  tiles = false,
  onPick,
  legendSize = "md",
  legendHidden = false,
  className,
}: ChoiceGroupProps) {
  const id = useId();
  const describedBy =
    [hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
      .filter(Boolean)
      .join(" ") || undefined;
  // In schmalen Kacheln (mehrere Spalten) steht der Preis unter dem Namen, damit der Name nicht zusammengedrückt wird.
  const stackTrailing = compact || tiles || columns > 1;
  // Merkt sich, welche Kachel gerade per Zeiger (Maus, Finger, Stift) gedrückt wurde.
  const pointer = useRef<string | null>(null);
  return (
    <fieldset
      role={type === "radio" ? "radiogroup" : "group"}
      aria-labelledby={`${id}-legend`}
      aria-describedby={describedBy}
      aria-invalid={type === "radio" && error ? true : undefined}
      aria-required={type === "radio" && !optional ? true : undefined}
      data-choice-group={type}
      data-field={field}
      className={cn("min-w-0", className)}
    >
      <legend
        id={`${id}-legend`}
        className={cn(
          "leading-snug font-semibold text-ink",
          legendSize === "lg" ? "text-xl" : "text-lg",
          legendHidden && "sr-only",
        )}
      >
        {legend}
        {optional ? (
          <span className="font-normal text-ink-subtle"> (freiwillig)</span>
        ) : null}
      </legend>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
      <div
        className={cn(
          "mt-3 grid gap-3",
          tiles
            ? "grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-3"
            : compact
            ? "grid-cols-1 min-[25rem]:grid-cols-2"
            : columns === 3
              ? "grid-cols-1 sm:grid-cols-3"
              : columns === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1",
        )}
      >
        {options.map((option) => {
          const checked = value.includes(option.id);
          return (
            <label
              key={option.id}
              data-tile={option.id}
              data-checked={checked}
              className={cn(
                tileClass,
                tiles
                  ? "min-h-16 flex-col items-start gap-1.5 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-2.5"
                  : compact
                  ? "min-h-14 items-center gap-2.5 px-3 py-2.5"
                  : "min-h-[4.5rem] items-center px-4 py-3",
              )}
            >
              <input
                type={type}
                name={name}
                value={option.id}
                checked={checked}
                onChange={(event) => onChange(option.id, event.target.checked)}
                onPointerDown={() => {
                  pointer.current = option.id;
                }}
                onPointerCancel={() => {
                  pointer.current = null;
                }}
                onClick={() => {
                  const picked = pointer.current === option.id;
                  pointer.current = null;
                  if (picked && onPick && type === "radio") onPick(option.id);
                }}
                className="absolute inset-0 z-10 size-full cursor-pointer opacity-0"
              />
              {option.icon ? (
                <Icon
                  name={option.icon}
                  size={compact ? 24 : tiles ? 22 : 28}
                  className="shrink-0 text-brand"
                />
              ) : null}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={cn("font-semibold", tiles ? "text-sm leading-tight sm:text-[0.9375rem]" : "text-base leading-snug")}>
                  <Breakable text={option.label} />
                </span>
                {option.hint ? (
                  <span className="mt-0.5 text-sm leading-snug text-ink-muted">
                    {keepUnits(option.hint)}
                  </span>
                ) : null}
                {option.trailing && stackTrailing ? (
                  <span className={cn("mt-0.5 leading-snug text-ink-muted", tiles ? "text-xs sm:text-sm" : "text-sm")}>
                    {option.trailing}
                  </span>
                ) : null}
              </span>
              {option.trailing && !stackTrailing ? (
                <span className="shrink-0 text-right text-sm text-ink-muted">
                  {option.trailing}
                </span>
              ) : null}
              {compact || tiles ? null : (
                <span
                  aria-hidden="true"
                  data-tile-mark={type}
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center bg-surface text-on-brand shadow-[inset_0_0_0_1.5px_var(--ds-color-line-strong)] transition-colors duration-120 group-has-[:checked]:shadow-[inset_0_0_0_1.5px_var(--ds-color-brand)]",
                    type === "radio"
                      ? "rounded-pill"
                      : "rounded-sm group-has-[:checked]:bg-brand",
                  )}
                >
                  {type === "radio" ? (
                    <span className="size-2.5 rounded-pill bg-brand opacity-0 transition-opacity duration-120 group-has-[:checked]:opacity-100" />
                  ) : (
                    <Icon
                      name="check"
                      size={18}
                      stroke={2.5}
                      className="opacity-0 group-has-[:checked]:opacity-100"
                    />
                  )}
                </span>
              )}
            </label>
          );
        })}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Menge: Schnellwahl, Regler, Zahlenfeld                               */
/* ------------------------------------------------------------------ */

const rangeClass = cn(
  "h-12 w-full min-w-0 cursor-pointer appearance-none bg-transparent",
  // Spur: links gefüllt bis zum Griff (--fill), rechts ruhig.
  "[&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-pill [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--ds-color-brand)_var(--fill),var(--ds-color-surface-strong)_var(--fill))]",
  "[&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-pill [&::-moz-range-track]:bg-strong",
  "[&::-moz-range-progress]:h-2 [&::-moz-range-progress]:rounded-pill [&::-moz-range-progress]:bg-brand",
  // Griff: 32 px sichtbar in einer 48 px hohen Fläche.
  "[&::-webkit-slider-thumb]:-mt-3 [&::-webkit-slider-thumb]:size-8 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-pill [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface [&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:shadow-sm",
  "[&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:rounded-pill [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface [&::-moz-range-thumb]:bg-brand [&::-moz-range-thumb]:shadow-sm",
);

interface QuantityInputProps {
  quantity: CalcQuantity;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  hint?: string;
  error?: string;
  field?: string;
  /** Nach einer Schnellwahl per Maus oder Finger. Die Anfragestrecke geht damit automatisch weiter. */
  onPreset?: (value: number) => void;
}

/**
 * Menge wählen auf drei Wegen: Schnellwahl in Alltagssprache, Regler, Zahl eintippen.
 * Der Regler läuft über „runde“ Stufen (buildTicks), weil die Bereiche sehr groß sind. Das Zahlenfeld nimmt jeden Wert.
 */
export function QuantityInput({
  quantity,
  value,
  onChange,
  hint,
  error,
  field,
  onPreset,
}: QuantityInputProps) {
  const id = useId();
  const ticks = useMemo(() => buildTicks(quantity), [quantity]);
  const index = nearestTickIndex(ticks, value ?? quantity.default);
  const [text, setText] = useState(
    value === undefined ? "" : formatQuantity(value),
  );
  const editing = useRef(false);

  // Wert von außen (Regler, Schnellwahl, Vorbelegung) ins Zahlenfeld übernehmen, solange dort niemand tippt.
  useEffect(() => {
    if (!editing.current)
      setText(value === undefined ? "" : formatQuantity(value));
  }, [value]);

  const fill = ticks.length > 1 ? (index / (ticks.length - 1)) * 100 : 0;
  const describedBy =
    [hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div
      data-quantity={quantity.id}
      data-field={field}
      className="@container flex flex-col gap-4"
    >
      {quantity.presets && quantity.presets.length > 0 ? (
        <div
          role="group"
          aria-label="Schnellwahl"
          className="grid grid-cols-2 gap-2 @2xl:grid-cols-4"
        >
          {quantity.presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              data-preset={preset.id}
              aria-pressed={value === preset.value}
              onClick={(event) => {
                onChange(preset.value);
                // detail ist 0, wenn die Tastatur den Klick auslöst. Dann bleibt die Strecke stehen.
                if (event.detail > 0) onPreset?.(preset.value);
              }}
              className="flex min-h-14 flex-col justify-center rounded-md bg-surface px-3 py-2 text-left text-ink shadow-[inset_0_0_0_1.5px_var(--ds-color-line-strong)] transition-[box-shadow,background-color] duration-120 ease-ds hover:shadow-[inset_0_0_0_1.5px_var(--ds-color-ink)] aria-pressed:bg-brand-soft aria-pressed:shadow-[inset_0_0_0_2px_var(--ds-color-brand)]"
            >
              <span className="text-base leading-snug font-semibold">
                <Breakable text={preset.label} />
              </span>
              <span className="text-sm text-ink-muted">
                etwa {quantityText(preset.value, quantity.unit)}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
        <div className="min-w-0 flex-1">
          <input
            type="range"
            aria-label={`${quantity.label} mit dem Regler einstellen`}
            aria-valuetext={quantityText(
              ticks[index] ?? quantity.default,
              quantity.unit,
            )}
            min={0}
            max={ticks.length - 1}
            step={1}
            value={index}
            onChange={(event) => onChange(ticks[Number(event.target.value)])}
            className={rangeClass}
            style={{ "--fill": `${fill}%` } as CSSProperties}
          />
          <div
            aria-hidden="true"
            className="flex justify-between text-xs text-ink-subtle"
          >
            <span>{quantityText(quantity.min, quantity.unit)}</span>
            <span>{quantityText(quantity.max, quantity.unit)}</span>
          </div>
        </div>
        <div className="sm:w-48">
          <FieldLabel htmlFor={`${id}-number`}>
            {quantity.label} in {quantity.unit}
          </FieldLabel>
          <div className="relative">
            <input
              id={`${id}-number`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              enterKeyHint="done"
              value={text}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              onFocus={() => {
                editing.current = true;
              }}
              onBlur={() => {
                editing.current = false;
                setText(value === undefined ? "" : formatQuantity(value));
              }}
              onChange={(event) => {
                setText(event.target.value);
                onChange(parseQuantity(event.target.value));
              }}
              className={cn(inputClass, "pr-16 tabular-nums")}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-4 flex items-center font-medium text-ink-subtle"
            >
              {quantity.unit}
            </span>
          </div>
        </div>
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Ort oder Postleitzahl                                               */
/* ------------------------------------------------------------------ */

interface PlaceFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Ergebnis aus useTravel(value). */
  travel: TravelStatus;
  mode: PriceMode;
  hint?: string;
  error?: string;
  field?: string;
  optional?: boolean;
  enterKeyHint?: "next" | "done";
}

/**
 * Feld für Ort oder Postleitzahl. Mit der fünften Ziffer steht die Anfahrtszone darunter („etwa 30 km“),
 * ohne dass je ein Fehler erscheint, solange noch getippt wird.
 */
export function PlaceField({
  label,
  value,
  onChange,
  travel,
  mode,
  hint,
  error,
  field,
  optional,
  enterKeyHint = "next",
}: PlaceFieldProps) {
  const id = useId();
  const message = travelMessage(travel, mode);
  const describedBy = [`${id}-status`, error ? `${id}-error` : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div data-field={field}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      <input
        id={id}
        type="text"
        inputMode="text"
        autoComplete="postal-code"
        enterKeyHint={enterKeyHint}
        maxLength={120}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
      <p
        id={`${id}-status`}
        role="status"
        data-travel={travel.status}
        className={cn(
          "mt-2 text-sm",
          message && travel.status !== "place" && travel.status !== "incomplete"
            ? "font-semibold text-ink"
            : "text-ink-muted",
        )}
      >
        {error && travel.status === "incomplete" ? "" : message || hint || ""}
      </p>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Textfeld mit Meldung am Feld                                         */
/* ------------------------------------------------------------------ */

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  name: string;
  type?: "text" | "email" | "tel" | "date";
  inputMode?: "text" | "email" | "tel" | "numeric";
  autoComplete?: string;
  enterKeyHint?: "next" | "done" | "send";
  hint?: string;
  error?: string;
  field?: string;
  optional?: boolean;
  multiline?: boolean;
  min?: string;
  maxLength?: number;
}

/**
 * Textfeld für Kontaktdaten und Datum. Beschriftung über dem Feld, Hinweis darunter, Meldung direkt am Feld
 * (Icon und Text, aria-invalid, aria-describedby). Recherche: RESEARCH.md V3 und V6.
 */
export function InputField({
  label,
  value,
  onChange,
  name,
  type = "text",
  inputMode,
  autoComplete,
  enterKeyHint,
  hint,
  error,
  field,
  optional,
  multiline,
  min,
  maxLength = 200,
}: InputFieldProps) {
  const id = useId();
  const describedBy =
    [hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
      .filter(Boolean)
      .join(" ") || undefined;
  const common = {
    id,
    name,
    value,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    autoComplete,
    maxLength,
    className: inputClass,
  } as const;
  return (
    <div data-field={field}>
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
      {hint ? (
        <p id={`${id}-hint`} className="-mt-0.5 mb-1.5 text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
      {multiline ? (
        <textarea
          {...common}
          rows={4}
          maxLength={2000}
          onChange={(event) => onChange(event.target.value)}
          className={cn(common.className, "min-h-28 resize-y")}
        />
      ) : (
        <input
          {...common}
          type={type}
          inputMode={inputMode}
          enterKeyHint={enterKeyHint}
          min={min}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
