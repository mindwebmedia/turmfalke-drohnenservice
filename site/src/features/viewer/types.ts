import type { ReactNode } from 'react';
import type { BlockOf } from '@/content/types';

type ViewerBlock = BlockOf<'viewer'>;

/** Schnittstelle des Viewers. Der Block viewer aus den Inhalten ist die einzige Eingabe. */
export interface ViewerProps {
  block: ViewerBlock;
}

/**
 * Wärmebild Schieber. Die beiden Bilder kommen fertig gerendert vom Server (Komponente Visual),
 * damit die Bildliste nicht im Skript des Browsers landet.
 */
export interface ThermalSliderProps {
  data: NonNullable<ViewerBlock['thermal']>;
  /** Foto im sichtbaren Licht, füllt die Fläche. */
  visible: ReactNode;
  /** Wärmebild, deckungsgleich, füllt die Fläche. */
  thermal: ReactNode;
}

/**
 * Punktwolke. Wird erst geladen, wenn der Block in die Nähe des sichtbaren Bereichs kommt
 * (schwere 3D Teile nachladen, Briefing Abschnitt 10).
 */
export interface PointCloudProps {
  data: NonNullable<ViewerBlock['pointcloud']>;
  /** Standbild, das gezeigt wird, bis die Szene geladen ist. */
  poster: ReactNode;
}
