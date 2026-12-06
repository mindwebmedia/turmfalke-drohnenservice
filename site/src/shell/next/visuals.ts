import manifest from '@/generated/visuals.next.json';
import type { VisualManifest } from '../contract';

/** Alle Bildplätze, mit Datei, wenn sie in public/images liegt. Erzeugt von `npm run gen`. */
export const visualManifest: VisualManifest = manifest;
