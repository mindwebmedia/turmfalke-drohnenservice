'use client';

import { createContext, useContext, type ReactNode } from 'react';

/**
 * Gewicht der Hauptaktion in einem Bereich der Seite (Regel „höchstens drei Hauptbuttons je Seite“).
 *
 *   action  Der Button „Preis berechnen“ steht als Pille in der Aktionsfarbe (Go Live: Ultraviolett). PageView vergibt das nur an den ersten Bildschirm,
 *           an einen Block in der Seitenmitte und an den Abschlussblock.
 *   quiet   Derselbe Link erscheint als ruhiger Textlink mit Pfeil. Ziel, Messpunkt und data-intent bleiben gleich.
 *
 * Ohne Angabe gilt action (Kopfzeile, Menü, feste Leiste setzen ihre Art selbst).
 */
export type CtaEmphasis = 'action' | 'quiet';

const EmphasisContext = createContext<CtaEmphasis>('action');

export function CtaEmphasisProvider({ value, children }: { value: CtaEmphasis; children: ReactNode }) {
  return <EmphasisContext.Provider value={value}>{children}</EmphasisContext.Provider>;
}

export function useCtaEmphasis(): CtaEmphasis {
  return useContext(EmphasisContext);
}
