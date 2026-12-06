import { createElement } from 'react';
import type { IconName } from '@/content/icon-map';
import { ICONS } from './icons.generated';

interface IconProps {
  name: IconName;
  /** Kantenlänge in Pixeln. */
  size?: number;
  className?: string;
  /** Mit Titel wird das Icon vorgelesen. Ohne Titel ist es Schmuck. */
  title?: string;
  /** Linienstärke. Standard 1,75 px, ab 28 px 1,5 px (design-system.md 6). */
  stroke?: number;
}

/** Icon aus der festen Liste in src/content/icon-map.ts. Reines SVG, kein Skript. */
export function Icon({ name, size = 24, className, title, stroke }: IconProps) {
  const nodes = ICONS[name] ?? ICONS.check;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke ?? (size >= 28 ? 1.5 : 1.75)}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {nodes.map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }))}
    </svg>
  );
}

export function isIconName(value: string | undefined): value is IconName {
  return value !== undefined && Object.prototype.hasOwnProperty.call(ICONS, value);
}
