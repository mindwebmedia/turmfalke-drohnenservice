import { getImageProps } from 'next/image';
import { preload } from 'react-dom';
import type { ShellImageProps } from '../contract';
import { assetUrl } from './assets';

/**
 * Bild der Next Hülle: Bildoptimierer von Next (srcset, sizes, AVIF und WebP), aber als einfaches img Element.
 *
 * getImageProps statt der Komponente next/image (SEO Lead, 07.12.2026): next/image ist eine Client Komponente. Jedes Bild
 * wäre eine eigene Insel, die im Browser hydriert wird und Effekte startet. getImageProps liefert dieselben Attribute
 * (srcset, sizes, loading lazy, decoding async, Maße) als reines HTML aus der Server Komponente, ohne Skript.
 * Das Bild mit Vorrang (LCP im ersten Bildschirm) bekommt fetchpriority high und wird im Kopf vorgeladen
 * (preload aus react-dom, wie es next/image selbst macht). Alle anderen lädt der Browser lazy. SVG bleibt unverändert.
 */
export function ShellImage({ src, alt, width, height, sizes, priority, className }: ShellImageProps) {
  if (src.endsWith('.svg')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={assetUrl(src)} alt={alt} width={width} height={height} className={className} loading={priority ? 'eager' : 'lazy'} decoding="async" />;
  }
  const { props } = getImageProps({
    src: assetUrl(src),
    alt,
    width,
    height,
    sizes,
    priority,
    fetchPriority: priority ? 'high' : undefined,
    className,
  });
  if (priority) {
    preload(props.src, { as: 'image', imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: 'high' });
  }
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...props} />;
}
