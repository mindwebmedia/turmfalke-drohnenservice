import { siteConfig } from "@config";
import { AppLink } from "@shell/link";
import { listPages } from "@/content/page-index";
import type { BlockOf, PageIndex } from "@/content/types";
import { cn } from "@/lib/cn";
import { BlockHeader, Section } from "@/components/layout/Section";
import { Inline } from "@/components/ui/Inline";
import { Price, VatNote } from "@/components/ui/Price";
import { Visual } from "@/components/ui/Visual";
import { BlockCtas, BlockNote } from "./shared";

/**
 * Einsatzgebiet: Basis, Kernorte mit Link und Anfahrt nach Fahrstrecke. Daten aus site.config.ts.
 * Die Karte zeigt nur die Lage der Orte (keine Ringe nach Luftlinie), die Preise der Anfahrt stehen in der Tabelle.
 */
export function ServiceAreaBlock({
  block,
  index,
}: {
  block: BlockOf<"serviceArea">;
  index: PageIndex;
}) {
  const regions = listPages(index, "regions");
  const { area, address } = siteConfig;
  const travel =
    block.showTravelCosts === false ? null : (
      <table
        className={cn(
          "w-full border-collapse text-left",
          block.visual ? "mt-8 max-w-[28rem]" : "lg:mt-2",
        )}
      >
        <caption className="pb-2 text-left">
          <span className="block font-semibold text-ink">
            Anfahrt ab {area.base}, nach Fahrstrecke
          </span>
          <VatNote prefix="Zuschläge" className="text-sm text-ink-subtle" />
        </caption>
        <tbody className="border-t border-line">
          {area.travel.map((zone) => (
            <tr key={zone.id} className="border-b border-line">
              <th scope="row" className="py-3 pr-4 font-normal text-ink-muted">
                {zone.label}
              </th>
              <td className="tf-num py-3 text-right font-semibold whitespace-nowrap text-ink" data-count>
                {zone.price ? (
                  <>plus {<Price priceId={zone.price} />}</>
                ) : (
                  "inklusive"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="serviceArea">
      <BlockHeader eyebrow={block.eyebrow} label="Einsatzgebiet" title={block.title} intro={block.intro} center />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-16">
        <div className="flex flex-col gap-6">
          {block.visual ? (
            <Visual name={block.visual} ratio="3 / 2" frame="plankopf" sizes="(min-width: 1024px) 42rem, 100vw" className="max-sm:hidden" placeholderTone="nacht" reveal />
          ) : (
            travel
          )}
        </div>
        <div className="lg:pt-2">
          {/* Große Zahl aus site.config.ts (Anfahrt), wo die Tabelle der Anfahrt nicht steht: zählt beim Eintritt einmal hoch. */}
          {area.travel[0] && block.showTravelCosts === false ? (
            <div className="mb-8 border-b border-line pb-8">
              <p className="font-display text-[clamp(4rem,2.4rem+7vw,8.5rem)] leading-[0.82] font-black tracking-[-0.04em] text-ink">
                <span data-count>{area.travel[0].toKm}</span>
                <span className="ml-2 text-[0.42em] tracking-[-0.02em] text-signal">km</span>
              </p>
              <p className="mt-3 text-lg text-ink-muted">Anfahrt {area.travel[0].label} inklusive</p>
            </div>
          ) : null}
          <p className="flex max-w-[36rem] items-start gap-3 text-lg text-ink">
            <span aria-hidden="true" className="tf-dot mt-[0.55rem]" />
            <span>
              <span className="font-semibold">Basis {area.base}</span> ({address.district}). Einsatzgebiet: {area.summary}.
            </span>
          </p>
          {block.hints && block.hints.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-2 text-ink-muted">
              {block.hints.map((hint, hintIndex) => (
                <li key={hintIndex} className="flex items-start gap-3">
                  <span aria-hidden="true" className="tf-dot mt-[0.5rem]" />
                  <span>
                    <Inline text={hint} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {block.visual ? travel : null}
          <BlockNote text={block.note} />
          {regions.length > 0 ? (
            <nav aria-label="Orte im Einsatzgebiet" className="mt-8">
              <h3 className="mb-2 font-sans text-sm font-semibold tracking-normal text-ink-subtle">Seiten zu den Orten</h3>
              <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
                {regions.map((region) => (
                  <li key={region.path}>
                    <AppLink href={region.path} className="group flex min-h-11 items-center font-medium text-ink">
                      <span className="tf-ul">{region.label}</span>
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <BlockCtas cta={block.cta} secondaryCta={block.secondaryCta} />
        </div>
      </div>
    </Section>
  );
}
