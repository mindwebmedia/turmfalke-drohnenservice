import type { AssetUrl } from '../contract';

/** Dateien aus public/ liegen in der Vorschau neben der index.html. Pfade bleiben relativ. */
export const assetUrl: AssetUrl = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
