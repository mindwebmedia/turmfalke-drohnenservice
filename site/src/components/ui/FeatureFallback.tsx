/** Platzhalter, solange ein nachgeladener Teil (Rechner, Anfragestrecke) noch lädt. Hält die Höhe frei. */
export function FeatureFallback({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-72 items-center justify-center rounded-lg border border-line bg-surface p-6 text-ink-muted">
      {label}
    </div>
  );
}
