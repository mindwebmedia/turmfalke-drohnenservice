import type { BlockOf } from '@/content/types';

/**
 * Schnittstelle des Rechners. Der Block calculator aus den Inhalten ist die einzige Eingabe.
 * Preisdaten und Logik: siteConfig.services[...].calc und estimate() in src/lib/pricing.ts.
 */
export interface CalculatorProps {
  block: BlockOf<'calculator'>;
}
