/**
 * Rechner. Öffentliche Schnittstelle des Ordners: nur das hier Exportierte wird außerhalb benutzt.
 * Besitzer: Interaktiv Agent. Calculator.tsx ist der Rechner, model.ts sein Zustand (ARCHITECTURE.md 10).
 * CalculatorLazy.tsx lädt ihn als eigenen Chunk nach.
 */
export { Calculator } from './CalculatorLazy';
export type { CalculatorProps } from './types';
