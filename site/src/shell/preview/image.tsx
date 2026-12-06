import type { ShellImageProps } from '../contract';
import { assetUrl } from './assets';

/** Bild der Vorschau: normales img Element mit der Datei aus preview-dist. Kein Bildoptimierer, kein fremder Host. */
export function ShellImage({ src, alt, width, height, priority, className }: ShellImageProps) {
  return (
    <img
      src={assetUrl(src)}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
    />
  );
}
