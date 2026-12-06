'use client';

/**
 * Lädt die Tabelle der Postleitzahlen erst, wenn jemand einen Ort eingibt (eigener kleiner Chunk, rund 6 KB gepackt).
 * Solange sie lädt, liefert der Hook den Zustand „loading“. Der Richtpreis rechnet dann mit der ersten Zone.
 */
import { useEffect, useMemo, useState } from 'react';
import { resolveTravel, type PlzTable, type TravelStatus } from './travel';

let cache: PlzTable | undefined;
let pending: Promise<PlzTable> | undefined;

export function loadPlzTable(): Promise<PlzTable> {
  pending ??= import('./plz-table.generated').then(
    (module) => {
      cache = { km: module.PLZ_KM, places: module.PLACE_PLZ };
      return cache;
    },
    (error: unknown) => {
      // Beim nächsten Versuch neu laden.
      pending = undefined;
      throw error;
    },
  );
  return pending;
}

export function useTravel(input: string): TravelStatus {
  const [table, setTable] = useState<PlzTable | undefined>(cache);
  const needsTable = table === undefined && input.trim() !== '';

  useEffect(() => {
    if (!needsTable) return;
    let active = true;
    loadPlzTable().then(
      (loaded) => {
        if (active) setTable(loaded);
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [needsTable]);

  return useMemo(() => resolveTravel(input, table), [input, table]);
}
