/**
 * Viewer (Wärmebild Schieber, Punktwolke). Öffentliche Schnittstelle des Ordners.
 * Besitzer: Interaktiv Agent. Schalter in config.ts, Szenen in scenes.ts, three.js nur in PointCloudScene.tsx (ARCHITECTURE.md 10).
 */
export { Viewer } from './Viewer';
export type { ViewerProps, ThermalSliderProps, PointCloudProps } from './types';
