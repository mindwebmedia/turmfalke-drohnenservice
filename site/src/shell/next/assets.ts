import type { AssetUrl } from '../contract';

/** Dateien aus public/ liegen in der Next Hülle an der Wurzel der Domain. */
export const assetUrl: AssetUrl = (path) => `/${path.replace(/^\/+/, '')}`;
