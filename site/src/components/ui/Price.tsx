'use client';

import type { PriceId } from '@config';
import { cn } from '@/lib/cn';
import { usePriceMode } from '@/lib/price-mode';
import { amountFor, formatEuro, getPrice, unitLabel, vatLabel } from '@/lib/pricing';

/**
 * Betrag im Fließtext. Folgt dem Umschalter netto und brutto.
 * showVat hängt den Steuerhinweis an („zzgl. USt.“ oder „inkl. USt.“). Inline setzt das beim ersten Preis eines Textfelds.
 */
export function Price({ priceId, net, showVat = false }: { priceId?: PriceId; net?: number; showVat?: boolean }) {
  const { mode } = usePriceMode();
  const value = priceId ? getPrice(priceId).amount : (net ?? 0);
  return (
    <span data-price={priceId}>
      <span className="whitespace-nowrap">{formatEuro(amountFor(value, mode))}</span>
      {showVat && value > 0 ? <span className="whitespace-nowrap"> {vatLabel(mode)}</span> : null}
    </span>
  );
}

/** Steuerhinweis allein, zum Beispiel einmal über einer Tabelle („Alle Preise zzgl. USt.“). Folgt dem Umschalter. */
export function VatNote({ prefix = 'Alle Preise', className }: { prefix?: string; className?: string }) {
  const { mode } = usePriceMode();
  return (
    <span className={className}>
      {prefix} {vatLabel(mode)}
    </span>
  );
}

interface PriceTagProps {
  priceId: PriceId;
  /** sm: Fuß einer Karte (22 px), md: Liste (23 px), lg: Preiskarte (text-price), hero: erster Bildschirm. */
  size?: 'sm' | 'md' | 'lg' | 'hero';
  /** Zeile „zzgl. USt.“ oder „inkl. USt.“ zeigen. */
  showVat?: boolean;
  /** true: immer „ab“ zeigen, zum Beispiel als Einstiegspreis einer Leistung. */
  from?: boolean;
  className?: string;
  /** true: als span statt p, für die Verwendung in Links und Zeilen. */
  inline?: boolean;
}

const SIZE: Record<NonNullable<PriceTagProps['size']>, string> = {
  sm: 'text-[1.375rem]',
  md: 'text-xl',
  lg: 'text-price',
  hero: 'text-[2.25rem] lg:text-[2.75rem]',
};

/** Preis mit „ab“, Einheit und Steuerhinweis (design-system.md 8.5). Die Zahl bricht nie um, proportionale Ziffern. */
export function PriceTag({ priceId, size = 'md', showVat = true, from = false, className, inline = false }: PriceTagProps) {
  const { mode } = usePriceMode();
  const price = getPrice(priceId);
  const unit = unitLabel(price.unit);
  const Tag = inline ? 'span' : 'p';
  if (price.amount === 0) {
    return <Tag className={cn('font-display leading-none font-bold text-ink', SIZE[size], className)}>kostenlos</Tag>;
  }
  const big = size === 'lg' || size === 'hero';
  return (
    <Tag className={cn('flex flex-wrap items-baseline gap-x-1.5 text-ink', className)} data-price-tag={priceId}>
      {price.from || from ? <span className="text-sm text-ink-muted">ab</span> : null}
      <span className={cn('font-display leading-none font-bold whitespace-nowrap', SIZE[size])}>{formatEuro(amountFor(price.amount, mode))}</span>
      {unit ? <span className={cn('text-sm text-ink', big && 'font-semibold')}>{unit}</span> : null}
      {showVat ? <span className={cn('text-sm text-ink-subtle', size === 'lg' && 'basis-full pt-1')}>{vatLabel(mode)}</span> : null}
    </Tag>
  );
}

/** Umschalter für die Preisanzeige: Unternehmen netto, Privatkunden brutto. Eckiges Segment, kein Schiebeschalter. */
export function PriceModeToggle({ className }: { className?: string }) {
  const { mode, setMode } = usePriceMode();
  const options = [
    { value: 'netto', label: 'Unternehmen', hint: 'netto' },
    { value: 'brutto', label: 'Privat', hint: 'brutto' },
  ] as const;
  return (
    <div role="group" aria-label="Preisanzeige" className={cn('tf-segment', className)}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={mode === option.value} onClick={() => setMode(option.value)}>
          {option.label} <small>({option.hint})</small>
        </button>
      ))}
    </div>
  );
}
