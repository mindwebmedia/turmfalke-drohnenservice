import { plainText } from '@/content/inline';
import type { BlockOf } from '@/content/types';
import { BlockHeader, Section } from '@/components/layout/Section';
import { Inline } from '@/components/ui/Inline';
import { Visual } from '@/components/ui/Visual';

/**
 * Ansprechpartner, kompakt: Porträt, Name, Aufgabe, ein bis zwei Sätze. Ohne Karten und ohne Rahmen.
 * Nur echte Personen. Solange kein Foto da ist, steht eine Kachel mit Initialen (kein Symbolbild).
 */
export function TeamBlock({ block }: { block: BlockOf<'team'> }) {
  return (
    <Section id={block.id} heading={block.title} tone={block.tone} block="team">
      <BlockHeader eyebrow={block.eyebrow} label="Ansprechpartner" title={block.title} intro={block.intro} center />
      <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:max-w-[60rem]">
        {block.members.map((member, index) => (
          <li key={index} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-5 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
            {member.visual ? (
              <Visual name={member.visual} ratio="4 / 5" frame="bare" className="tf-rounded" alt={`Porträt von ${plainText(member.name)}`} sizes="7rem" />
            ) : (
              <span />
            )}
            <div className="flex flex-col gap-1">
              <h3 className="text-[1.3125rem] leading-snug text-ink">
                <Inline text={member.name} />
              </h3>
              <p className="text-sm font-semibold text-brand">
                <Inline text={member.role} />
              </p>
              {member.text ? (
                <p className="mt-1 text-base text-ink-muted">
                  <Inline text={member.text} />
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
