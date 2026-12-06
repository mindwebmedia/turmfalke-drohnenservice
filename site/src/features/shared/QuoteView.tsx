"use client";

/**
 * Anzeige des Richtpreises: Betrag, Aufschlüsselung in Zeilen (Grundpaket, Menge, Optionen, Anfahrt), Hinweise.
 * Gemeinsam für Rechner, Anfragestrecke und Rechenbeispiel. Folgt dem Umschalter netto und brutto.
 *
 * Haken für den UI Agenten: data-quote, data-quote-total, data-quote-lines, data-quote-line, data-quote-notes.
 */
import type { PriceId, PriceUnit } from "@config";
import { cn } from "@/lib/cn";
import { keepUnits } from "@/components/ui/units";
import {
  amountFor,
  formatEuro,
  getPrice,
  unitLabel,
  vatLabel,
  type PriceMode,
} from "@/lib/pricing";
import { QUOTE_LINE_LABELS, type Quote, type QuoteLine } from "./quote";

/** Fester Wortlaut über jedem Richtpreis. */
export const QUOTE_LABEL =
  "Richtpreis, verbindlich nach kurzer Prüfung vor dem Flug";

/** „ab 915 € im Monat zzgl. USt.“ als reiner Text, für Ansagen, Messpunkte und die Anfrage. */
export function quoteText(
  quote: Pick<Quote, "net" | "unit" | "from" | "free">,
  mode: PriceMode,
): string {
  if (quote.free) return "kostenlos";
  const unit = unitLabel(quote.unit);
  return [
    quote.from ? "ab" : "",
    formatEuro(amountFor(quote.net, mode)),
    unit,
    vatLabel(mode),
  ]
    .filter(Boolean)
    .join(" ");
}

/** Betrag einer Zeile als Text: „690 €“, „inklusive“, „60 € je Flug“. */
function lineAmount(line: QuoteLine, mode: PriceMode): string {
  if (line.perFlight !== undefined)
    return `${formatEuro(amountFor(line.perFlight, mode))} ${line.text ?? ""}`.trim();
  if (line.amount === null) return line.text ?? "";
  return formatEuro(amountFor(line.amount, mode));
}

/** Großer Betrag mit „ab“, Einheit und Steuerhinweis. */
export function QuoteTotal({
  quote,
  mode,
  size = "lg",
  className,
}: {
  quote: Quote;
  mode: PriceMode;
  size?: "md" | "lg";
  className?: string;
}) {
  const amountClass = cn(
    "font-display leading-none font-bold whitespace-nowrap",
    size === "lg" ? "text-price" : "text-[2.25rem]",
  );
  const unit = unitLabel(quote.unit);
  return (
    <p
      data-quote-total
      className={cn(
        "flex flex-wrap items-baseline gap-x-2 gap-y-1 text-ink",
        className,
      )}
    >
      {quote.free ? (
        <span className={amountClass}>kostenlos</span>
      ) : (
        <>
          {quote.from ? (
            <span className="text-base text-ink-muted">ab</span>
          ) : null}
          <span className={amountClass}>
            {formatEuro(amountFor(quote.net, mode))}
          </span>
          {unit ? (
            <span className="text-base font-semibold text-ink">{unit}</span>
          ) : null}
          <span className="text-sm text-ink-subtle">{vatLabel(mode)}</span>
        </>
      )}
    </p>
  );
}

/** Aufschlüsselung als Tabelle: links Art und Bezeichnung, rechts der Betrag in Tabellenziffern. */
export function QuoteLines({
  quote,
  mode,
  caption = "Aufschlüsselung des Richtpreises",
}: {
  quote: Quote;
  mode: PriceMode;
  caption?: string;
}) {
  return (
    <table
      data-quote-lines
      className="w-full border-collapse text-left text-base"
    >
      <caption className="sr-only">{caption}</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Posten</th>
          <th scope="col">Betrag</th>
        </tr>
      </thead>
      <tbody>
        {quote.lines.map((line, index) => (
          <tr
            key={index}
            data-quote-line={line.kind}
            className="border-b border-line align-baseline first:border-t"
          >
            <th
              scope="row"
              className="py-2.5 pr-4 font-normal leading-snug text-ink"
            >
              <span className="block text-sm text-ink-subtle">
                {QUOTE_LINE_LABELS[line.kind]}
              </span>
              {keepUnits(line.label)}
            </th>
            <td className="tf-num py-2.5 text-right font-semibold whitespace-nowrap text-ink">
              {lineAmount(line, mode)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Hinweise unter der Aufschlüsselung. assumedText erscheint, solange die Anfahrtszone nur angenommen ist. */
export function QuoteNotes({
  quote,
  assumedText,
}: {
  quote: Quote;
  assumedText?: string;
}) {
  const notes = [
    ...quote.notes,
    ...(quote.travelAssumed && !quote.free && assumedText ? [assumedText] : []),
  ];
  if (notes.length === 0) return null;
  return (
    <ul
      data-quote-notes
      className="flex flex-col gap-1.5 text-sm text-ink-muted"
    >
      {notes.map((note, index) => (
        <li key={index} className="flex gap-2.5">
          <span
            aria-hidden="true"
            className="mt-[0.55em] size-1.5 shrink-0 rounded-pill bg-brand"
          />
          <span>{keepUnits(note)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Preis in einer Kachel oder Zeile: „ab 390 €“, „490 € im Monat“, „kostenlos“, „plus 150 €“. Folgt dem Umschalter. */
export function PriceInline({
  priceId,
  mode,
  plus = false,
  from = false,
}: {
  priceId: PriceId;
  mode: PriceMode;
  plus?: boolean;
  from?: boolean;
}) {
  const price = getPrice(priceId);
  if (price.amount === 0)
    return <span className="whitespace-nowrap">kostenlos</span>;
  const unit = unitLabel(price.unit as PriceUnit);
  return (
    <span className="whitespace-nowrap">
      {plus ? "plus " : price.from || from ? "ab " : ""}
      <span className="font-semibold text-ink">
        {formatEuro(amountFor(price.amount, mode))}
      </span>
      {unit ? ` ${unit}` : ""}
    </span>
  );
}
