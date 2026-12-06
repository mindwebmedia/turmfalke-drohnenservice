'use client';

/**
 * Lädt die Punktwolke in zwei Stufen, damit der erste Bildschirm schnell bleibt (Briefing 10, Design 8.21):
 *
 *   1. Standbild   bis der Block in die Nähe kommt, steht das Bild aus den Inhalten (poster) da. Danach zeichnet
 *                  ein kleiner Chunk (preview2d.ts, ohne three.js) dieselbe berechnete Szene mit Canvas 2D darüber.
 *   2. 3D Szene    nach Klick auf „Punktwolke laden“ (config.ts: load „click“) oder in der Nähe (load „near“)
 *                  kommt PointCloudScene.tsx mit three.js als eigener Chunk.
 *
 * Ohne Skript bleibt das Bild aus den Inhalten stehen.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { buttonClass } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { useInView } from '@/lib/use-in-view';
import { POINTCLOUD, POINTCLOUD_LABEL } from './config';
import type { PointCloudProps } from './types';

const PointCloudScene = lazy(() => import('./PointCloudScene'));

export function PointCloudLoader({ data, poster }: PointCloudProps) {
  const [ref, near] = useInView<HTMLDivElement>('400px');
  const [load, setLoad] = useState(false);
  const active = load || (POINTCLOUD.load === 'near' && near);

  return (
    <div ref={ref} data-pointcloud={data.scene}>
      {active ? (
        <Suspense fallback={<Still data={data} poster={poster} near={near} busy />}>
          <PointCloudScene data={data} poster={poster} />
        </Suspense>
      ) : (
        <Still data={data} poster={poster} near={near} onLoad={() => setLoad(true)} />
      )}
    </div>
  );
}

/** Standbild mit Taste „Punktwolke laden“. */
function Still({ data, poster, near, busy = false, onLoad }: PointCloudProps & { near: boolean; busy?: boolean; onLoad?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (!near) return;
    let active = true;
    import('./preview2d').then(
      ({ preparePreview, drawPreview }) => {
        const canvas = canvasRef.current;
        if (!active || !canvas) return;
        drawPreview(canvas, preparePreview(data.scene));
        setDrawn(true);
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [near, data.scene]);

  return (
    <div className="flex flex-col">
      <div data-tone="contrast" className="relative aspect-[4/3] overflow-hidden rounded-lg bg-contrast sm:aspect-[16/10]">
        <div className={cn('absolute inset-0 [&>*]:size-full! [&>*]:aspect-auto! [&>*]:rounded-none!', drawn && 'invisible')}>{poster}</div>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" data-pointcloud-still={drawn ? 'true' : 'false'} />
        <span className="tf-tag tf-tag--light pointer-events-none">{POINTCLOUD_LABEL}</span>
        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
          {busy ? (
            <span role="status" className="rounded-md bg-surface px-4 py-3 text-base font-semibold text-ink shadow-md">
              Punktwolke wird geladen
            </span>
          ) : (
            <button type="button" onClick={onLoad} className={buttonClass({ variant: 'secondary', size: 'lg' })}>
              <Icon name="cube" size={20} />
              Punktwolke laden
            </button>
          )}
        </div>
      </div>
      <p className="pt-3 text-sm text-ink-subtle">Standbild der berechneten Szene. Die 3D Ansicht lädt erst nach dem Klick (rund 140 KB).</p>
    </div>
  );
}
