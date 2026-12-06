import manifest from '@/generated/visuals.preview.json';
import type { VisualManifest } from '../contract';

/** Bildplätze der Vorschau. Nur Dateien innerhalb der Dateigrenze haben eine Adresse (scripts/gen-visuals.ts). */
export const visualManifest: VisualManifest = manifest;
