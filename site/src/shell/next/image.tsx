import Image from 'next/image';
import type { ShellImageProps } from '../contract';
import { assetUrl } from './assets';

/** Bild der Next Hülle: next/image liefert passende Größen und moderne Formate. SVG bleibt unverändert. */
export function ShellImage({ src, alt, width, height, sizes, priority, className }: ShellImageProps) {
  if (src.endsWith('.svg')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={assetUrl(src)} alt={alt} width={width} height={height} className={className} loading={priority ? 'eager' : 'lazy'} decoding="async" />;
  }
  // Das Bild mit Vorrang (LCP im ersten Bildschirm) bekommt fetchPriority high, alle anderen lädt next/image lazy.
  return (
    <Image
      src={assetUrl(src)}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
    />
  );
}
