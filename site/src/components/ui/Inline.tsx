import { Fragment, type ReactNode } from "react";
import { AppLink } from "@shell/link";
import { parseInline, resolveHref, type InlineNode } from "@/content/inline";
import { hyphenate } from "./hyphenate";
import { keepUnits } from "./units";
import { Price } from "./Price";

export { keepUnits };

/** Merkt sich, ob der Steuerhinweis in diesem Textfeld schon gezeigt wurde. */
interface RenderState {
  vatShown: boolean;
  /** true: weiche Trennstellen in langen Wörtern (Überschriften, Kartentitel). */
  hyphens: boolean;
}

function render(nodes: InlineNode[], state: RenderState): ReactNode {
  return nodes.map((node, index) => {
    switch (node.kind) {
      case "text":
        return (
          <Fragment key={index}>
            {state.hyphens
              ? hyphenate(keepUnits(node.value))
              : keepUnits(node.value)}
          </Fragment>
        );
      case "bold":
        return (
          <strong key={index} className="font-semibold">
            {render(node.children, state)}
          </strong>
        );
      case "link":
        return (
          <AppLink key={index} href={resolveHref(node.href)} className="link">
            {render(node.children, state)}
          </AppLink>
        );
      case "price": {
        const showVat = !state.vatShown;
        state.vatShown = true;
        return <Price key={index} priceId={node.priceId} showVat={showVat} />;
      }
      case "unknown-token":
        return <Fragment key={index}>{node.raw}</Fragment>;
    }
  });
}

/**
 * Setzt die leichte Auszeichnung um: **fett**, [Text](/slug), {marke}, {preis:...}. Kein HTML aus Inhalten.
 * Der erste Preis eines Textfelds bekommt automatisch den Steuerhinweis („zzgl. USt.“ oder „inkl. USt.“).
 * vat={false}: kein Hinweis, weil ihn ein Nachbar in derselben Liste oder Tabelle schon trägt.
 * Texte schreiben deshalb nie „netto“ oder „brutto“ hinter einen Preis Platzhalter.
 */
export function Inline({
  text,
  hyphens = false,
  vat = true,
}: {
  text: string;
  hyphens?: boolean;
  vat?: boolean;
}) {
  return <>{render(parseInline(text), { vatShown: !vat, hyphens })}</>;
}

/** Stelle des ersten Textes mit Preis Platzhalter, -1 ohne Preis. Listen und Tabellen zeigen den Steuerhinweis nur dort. */
export function firstPriceAt(texts: readonly string[]): number {
  return texts.findIndex((text) => text.includes("{preis:"));
}

/** Text mit Absätzen. Eine Leerzeile (\n\n) im Inhalt trennt Absätze. */
export function Paragraphs({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part, index) => (
          <p key={index} className={className}>
            <Inline text={part} />
          </p>
        ))}
    </>
  );
}
