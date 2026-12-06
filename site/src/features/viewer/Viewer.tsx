import { plainText } from '@/content/inline';
import { PlanHeadRow, Visual } from '@/components/ui/Visual';
import { brandPlanHead } from '@/components/ui/VisualPlaceholder';
import { SCENE_MOTIV } from './config';
import { PointCloudLoader } from './PointCloudLoader';
import { ThermalSlider } from './ThermalSlider';
import type { ViewerProps } from './types';

const RATIO = '16 / 10';
const SIZES = '(min-width: 1280px) 72rem, 100vw';

/**
 * Rahmen der interaktiven Demo: Darstellung je Modus, darunter EINE dezente Zeile (Bildunterschrift oder Art des Bildes).
 * Läuft auf dem Server. Nur Schieber und Punktwolke sind Client Komponenten.
 * Die Kennzeichnung im Bild („Beispieldarstellung“, „Demo, berechnete Szene“) setzen die Teile selbst.
 *
 * Haken: data-feature="viewer", data-mode, data-plankopf.
 */
export function Viewer({ block }: ViewerProps) {
  const art = block.badge ?? 'Beispiel';
  const pointcloud = block.mode === 'pointcloud' && block.pointcloud ? block.pointcloud : undefined;
  const sicht = pointcloud ? 'Punktwolke, Wärme, Höhe' : `${block.thermal?.visibleLabel ?? 'Foto'} und ${block.thermal?.thermalLabel ?? 'Wärmebild'}`;
  const motiv = pointcloud ? (SCENE_MOTIV[pointcloud.scene] ?? SCENE_MOTIV.halle) : block.thermal ? brandPlanHead(block.thermal.thermal).motiv : '';
  return (
    <figure className="flex flex-col" data-feature="viewer" data-mode={block.mode}>
      <div className="relative">
        {block.mode === 'thermal-slider' && block.thermal ? (
          <ThermalSlider
            data={block.thermal}
            visible={<Visual name={block.thermal.visible} ratio={RATIO} sizes={SIZES} frame="bare" />}
            thermal={<Visual name={block.thermal.thermal} ratio={RATIO} sizes={SIZES} frame="bare" />}
          />
        ) : null}
        {pointcloud ? <PointCloudLoader data={pointcloud} poster={<Visual name={pointcloud.poster ?? `demo-punktwolke-${pointcloud.scene}`} ratio={RATIO} sizes={SIZES} frame="bare" />} /> : null}
      </div>
      <PlanHeadRow head={{ art, motiv: motiv ?? '', sicht }} text={block.caption ? plainText(block.caption) : undefined} />
    </figure>
  );
}
