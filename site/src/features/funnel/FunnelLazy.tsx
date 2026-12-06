'use client';

/**
 * Lädt die Anfragestrecke als eigenen Chunk nach.
 * Suspense ist doppelt nötig: für das Nachladen und weil die Strecke Parameter aus der Adresse liest
 * (Next: useSearchParams). Die Seite bleibt dadurch statisch, die Strecke entsteht im Browser.
 */
import { lazy, Suspense } from 'react';
import { FeatureFallback } from '@/components/ui/FeatureFallback';
import type { FunnelProps } from './types';

const FunnelImpl = lazy(() => import('./Funnel').then((module) => ({ default: module.Funnel })));

export function Funnel(props: FunnelProps) {
  return (
    <Suspense fallback={<FeatureFallback label="Die Anfragestrecke wird geladen." />}>
      <FunnelImpl {...props} />
    </Suspense>
  );
}
