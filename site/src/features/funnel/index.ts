/**
 * Anfragestrecke. Öffentliche Schnittstelle des Ordners.
 * Besitzer: Interaktiv Agent. Funnel.tsx ist die Strecke, Logik in steps.ts, validate.ts, draft.ts, summary.ts (ARCHITECTURE.md 10).
 * FunnelLazy.tsx lädt sie als eigenen Chunk nach und setzt <Suspense>.
 */
export { Funnel } from './FunnelLazy';
export { readPrefill } from './prefill';
export { FUNNEL_STEPS } from './types';
export type { FunnelProps, FunnelPrefill, FunnelStep } from './types';
