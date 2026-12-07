import { plainText } from "@/content/inline";
import type { ContentNode } from "@/content/types";
import { cn } from "@/lib/cn";
import type { IconName } from "@/content/icon-map";
import { Icon } from "./Icon";
import { firstPriceAt, Inline } from "./Inline";
import { Visual } from "./Visual";

const CALLOUT: Record<
  Extract<ContentNode, { type: "callout" }>["variant"],
  { icon: IconName; className: string; iconClass: string; label: string }
> = {
  info: {
    icon: "info",
    className: "bg-info-soft",
    iconClass: "text-info",
    label: "Gut zu wissen",
  },
  tip: {
    icon: "idea",
    className: "bg-success-soft",
    iconClass: "text-success",
    label: "Tipp",
  },
  warning: {
    icon: "alert",
    className: "bg-warning-soft",
    iconClass: "text-warning",
    label: "Achtung",
  },
  example: {
    icon: "image",
    className: "bg-muted shadow-[inset_0_0_0_1px_var(--ds-color-line)]",
    iconClass: "text-ink-muted",
    label: "Beispiel",
  },
};

/**
 * Tabelle (design-system.md 8.12): Kopf auf betonter Fläche, Zeilen mit Linie, keine Zebrastreifen.
 * Zwei Spalten bleiben am Handy eine Tabelle. Ab drei Spalten wird unter 34rem Breite jede Zeile ein Block:
 * erste Spalte als Titel, die weiteren als „Beschriftung: Wert“. Kein seitliches Scrollen.
 * highlight: Spalte des Angebots (Vergleich), oben 2 px Ultraviolett und Markenfläche.
 */
export function SimpleTable({
  head,
  rows,
  caption,
  captionHidden = false,
  firstColumnHeader = true,
  highlight,
}: {
  head: readonly string[];
  rows: readonly (readonly string[])[];
  caption?: string;
  /** true: Die Unterschrift ist nur für Screenreader da, zum Beispiel wenn sie der Überschrift des Blocks gleicht. */
  captionHidden?: boolean;
  firstColumnHeader?: boolean;
  highlight?: number;
}) {
  const stack = head.length >= 3;
  const width = head.length;
  const vatAt = firstPriceAt(
    rows.flatMap((row) =>
      Array.from({ length: width }, (_, index) => row[index] ?? ""),
    ),
  );
  return (
    <div className="tf-tablewrap">
      <table
        className={cn(
          "w-full border-collapse text-left text-base lg:text-lg",
          stack && "tf-table--stack",
        )}
      >
        {caption ? (
          <caption
            className={
              captionHidden
                ? "sr-only"
                : "pb-3 text-left text-sm text-ink-subtle"
            }
          >
            {plainText(caption)}
          </caption>
        ) : null}
        <thead>
          <tr className="border-b border-line-strong text-ink">
            {head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                className={cn(
                  "px-3 py-3 align-bottom text-sm leading-snug font-semibold text-ink-subtle first:pl-0",
                  highlight === index &&
                    "rounded-t-md bg-action text-on-action",
                )}
              >
                <Inline text={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-line align-top">
              {row.map((cell, index) =>
                index === 0 && firstColumnHeader ? (
                  <th
                    key={index}
                    scope="row"
                    className="py-3.5 pr-3 leading-snug font-semibold text-ink"
                  >
                    <Inline
                      text={cell}
                      vat={rowIndex * width + index === vatAt}
                    />
                  </th>
                ) : (
                  <td
                    key={index}
                    data-label={
                      stack ? plainText(head[index] ?? "") : undefined
                    }
                    data-highlight={highlight === index ? "true" : undefined}
                    className={cn(
                      "px-3 py-3.5 leading-snug text-ink-muted first:pl-0",
                      highlight === index &&
                        "tf-hl font-semibold text-ink",
                    )}
                  >
                    <Inline
                      text={cell}
                      vat={rowIndex * width + index === vatAt}
                    />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Inhaltsknoten für richText, legalText und articleBody: p, h3, ul, ol, table, callout, visual.
 * tableCaption: Unterschrift für Tabellen ohne eigene Unterschrift (meist die Überschrift des Abschnitts), nur für
 * Vorleseprogramme und Suchmaschinen sichtbar. Jede Tabelle hat damit eine caption.
 */
export function ContentNodes({
  nodes,
  className,
  tableCaption,
}: {
  nodes: readonly ContentNode[];
  className?: string;
  tableCaption?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-5 text-ink-muted", className)}>
      {nodes.map((node, index) => {
        switch (node.type) {
          case "p":
            return (
              <p key={index}>
                <Inline text={node.text} />
              </p>
            );
          case "h3":
            return (
              <h3 key={index} className="mt-4 text-h3 text-ink">
                <Inline text={node.text} hyphens />
              </h3>
            );
          case "ul": {
            const vatAt = firstPriceAt(node.items);
            return (
              <ul key={index} className="flex flex-col gap-2">
                {node.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[0.62em] size-2 shrink-0 rounded-pill bg-signal"
                    />
                    <span>
                      <Inline text={item} vat={itemIndex === vatAt} />
                    </span>
                  </li>
                ))}
              </ul>
            );
          }
          case "ol": {
            const vatAt = firstPriceAt(node.items);
            return (
              <ol
                key={index}
                className="flex list-decimal flex-col gap-2 pl-6 marker:font-display marker:font-heading marker:text-signal"
              >
                {node.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <Inline text={item} vat={itemIndex === vatAt} />
                  </li>
                ))}
              </ol>
            );
          }
          case "table":
            return (
              <SimpleTable
                key={index}
                head={node.head}
                rows={node.rows}
                caption={node.caption ?? tableCaption}
                captionHidden={!node.caption}
              />
            );
          case "callout": {
            const style = CALLOUT[node.variant];
            return (
              <aside
                key={index}
                className={cn(
                  "flex gap-3 rounded-lg p-4 text-ink sm:p-5",
                  style.className,
                )}
                aria-label={node.title ?? style.label}
              >
                <Icon
                  name={style.icon}
                  size={24}
                  className={cn("mt-0.5 shrink-0", style.iconClass)}
                />
                <div className="flex flex-col gap-1">
                  <p className="font-semibold">
                    <Inline text={node.title ?? style.label} />
                  </p>
                  <p className="text-base text-ink-muted">
                    <Inline text={node.text} />
                  </p>
                </div>
              </aside>
            );
          }
          case "visual":
            // Mit eigener Bildunterschrift: figure mit figcaption. Ohne: Visual mit Plankopf ist selbst ein figure.
            return node.caption ? (
              <figure key={index} className="my-2">
                <Visual
                  name={node.visual}
                  frame="bare"
                  className="tf-rounded"
                  sizes="(min-width: 768px) 40rem, 100vw"
                />
                <figcaption className="tf-caption">
                  <Inline text={node.caption} />
                </figcaption>
              </figure>
            ) : (
              <div key={index} className="my-2">
                <Visual
                  name={node.visual}
                  frame="plankopf"
                  sizes="(min-width: 768px) 40rem, 100vw"
                />
              </div>
            );
        }
      })}
    </div>
  );
}
