'use client';

/**
 * Lädt den Rechner als eigenen Chunk nach. So tragen Seiten ohne Rechner sein Skript nicht mit.
 * Next: der Chunk kommt nur auf Seiten mit Block calculator. Vorschau: eigene Datei in preview-dist.
 */
import { lazy, Suspense } from 'react';
import { FeatureFallback } from '@/components/ui/FeatureFallback';
import type { CalculatorProps } from './types';

const CalculatorImpl = lazy(() => import('./Calculator').then((module) => ({ default: module.Calculator })));

export function Calculator(props: CalculatorProps) {
  return (
    <Suspense fallback={<FeatureFallback label="Der Rechner wird geladen." />}>
      <CalculatorImpl {...props} />
    </Suspense>
  );
}
