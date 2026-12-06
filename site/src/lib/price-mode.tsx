'use client';

/**
 * Preisanzeige netto (Unternehmen) oder brutto (Privatkunden).
 * Der Server liefert immer netto. Die gespeicherte Auswahl wird erst nach dem Laden gelesen,
 * damit Server und Browser dasselbe HTML erzeugen.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readStored, writeStored } from './storage';
import type { PriceMode } from './pricing';

const STORAGE_KEY = 'preisanzeige';

interface PriceModeValue {
  mode: PriceMode;
  setMode: (mode: PriceMode) => void;
}

const PriceModeContext = createContext<PriceModeValue>({ mode: 'netto', setMode: () => undefined });

export function PriceModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<PriceMode>('netto');

  useEffect(() => {
    if (readStored(STORAGE_KEY) === 'brutto') setModeState('brutto');
  }, []);

  const setMode = useCallback((next: PriceMode) => {
    setModeState(next);
    writeStored(STORAGE_KEY, next);
  }, []);

  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);
  return <PriceModeContext.Provider value={value}>{children}</PriceModeContext.Provider>;
}

export function usePriceMode(): PriceModeValue {
  return useContext(PriceModeContext);
}
