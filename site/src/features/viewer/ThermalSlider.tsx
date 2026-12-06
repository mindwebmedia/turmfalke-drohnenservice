'use client';

/**
 * Wärmebild Schieber: zwei deckungsgleiche Bilder, links das Wärmebild, rechts das Foto, dazwischen eine Kante mit Griff.
 *
 * Bauweise (Recherche: src/features/RESEARCH.md S1 bis S3, Design 8.21):
 *   Zeiger      Ziehen am Griff oder im Bild. Tippen ins Bild setzt die Kante (kein Ziehen nötig, WCAG 2.5.7).
 *               Am Touchgerät bewegt sich die Kante erst bei waagerechter Bewegung. Senkrecht scrollt die Seite
 *               weiter (touch-action: pan-y pinch-zoom).
 *   Tastatur    verstecktes natives range Feld (0 bis 100). Pfeile, Bild auf und ab, Pos1, Ende. Der Fokusring liegt am Griff.
 *   Tasten      „Foto“, „Vergleich“, „Wärmebild“ unter dem Bild.
 *   Befunde     nummerierte Punkte im Bild (Farbe nach Gewicht, nie nur Farbe: Nummer und Liste darunter).
 *   Kennzeichnung „Beispieldarstellung“ im Bild.
 *
 * Haken: data-thermal-stage, data-thermal-edge, data-finding, data-thermal-position.
 */
import { useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '@/lib/cn';
import { toolButtonClass } from '@/components/ui/button';
import { Inline } from '@/components/ui/Inline';
import { THERMAL_LABEL } from './config';
import type { ThermalSliderProps } from './types';

type FindingSeverity = 'info' | 'notice' | 'critical';
const SEVERITY_CLASS: Record<FindingSeverity, string> = {
  info: 'bg-brand text-on-brand',
  notice: 'bg-warning text-on-brand',
  critical: 'bg-danger text-on-brand',
};

const PRESETS = [
  { label: 'Foto', value: 0 },
  { label: 'Vergleich', value: 50 },
  { label: 'Wärmebild', value: 100 },
] as const;

export function ThermalSlider({ data, visible, thermal }: ThermalSliderProps) {
  const id = useId();
  const [position, setPosition] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; startX: number; startY: number; type: string; active: boolean } | null>(null);
  const thermalLabel = data.thermalLabel ?? 'Wärmebild';
  const visibleLabel = data.visibleLabel ?? 'Foto';
  const findings = data.findings ?? [];

  const setFromClientX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    setPosition(Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))));
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    drag.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, type: event.pointerType, active: event.pointerType !== 'touch' };
    if (event.pointerType !== 'touch') {
      event.currentTarget.setPointerCapture(event.pointerId);
      setFromClientX(event.clientX);
      event.preventDefault();
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    if (!current.active) {
      const dx = Math.abs(event.clientX - current.startX);
      const dy = Math.abs(event.clientY - current.startY);
      if (dy > 10 && dy > dx) {
        // Senkrecht: die Seite scrollt, die Kante bleibt.
        drag.current = null;
        return;
      }
      if (dx < 8) return;
      current.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setFromClientX(event.clientX);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    // Tippen ohne Bewegung setzt die Kante.
    if (!current.active && Math.hypot(event.clientX - current.startX, event.clientY - current.startY) < 10) setFromClientX(event.clientX);
  };

  const describe = (value: number) => (value <= 0 ? `nur ${visibleLabel}` : value >= 100 ? `nur ${thermalLabel}` : `${value} Prozent ${thermalLabel}, Rest ${visibleLabel}`);

  return (
    <div className="flex flex-col" data-thermal-position={position}>
      <div
        ref={stageRef}
        data-thermal-stage
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
        }}
        className="group/stage relative cursor-ew-resize overflow-hidden rounded-lg select-none"
        style={{ touchAction: 'pan-y pinch-zoom' }}
      >
        <div className="pointer-events-none">{visible}</div>
        <div aria-hidden="true" data-thermal-layer className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          {thermal}
        </div>

        {/* Befunde: Nummer im Bild, Text in der Liste darunter */}
        {findings.map((finding, index) => (
          <span
            key={index}
            aria-hidden="true"
            data-finding={finding.severity ?? 'info'}
            className={cn('pointer-events-none absolute flex size-[1.375rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill text-xs font-bold shadow-[0_0_0_2px_var(--ds-viz-white)]', SEVERITY_CLASS[finding.severity ?? 'info'])}
            style={{ left: `${finding.x}%`, top: `${finding.y}%` }}
          >
            {index + 1}
          </span>
        ))}

        {/* Kante mit Griff. Der Griff zeigt den Fokus des versteckten Reglers. */}
        <div aria-hidden="true" data-thermal-edge className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[var(--ds-viz-white)]" style={{ left: `${position}%` }}>
          <span className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill bg-[var(--ds-viz-white)] text-[var(--ds-viz-ink)] shadow-[inset_0_0_0_1.5px_var(--ds-viz-ink),var(--ds-shadow-md)] group-has-[input:focus-visible]/stage:outline-3 group-has-[input:focus-visible]/stage:outline-offset-2 group-has-[input:focus-visible]/stage:outline-focus">
            <svg aria-hidden="true" focusable="false" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 7 4 12l5 5M15 7l5 5-5 5" />
            </svg>
          </span>
        </div>

        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={1}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={`Grenze zwischen ${thermalLabel} und ${visibleLabel}`}
          aria-valuetext={describe(position)}
          className="sr-only"
        />

        <span className={cn('tf-tag pointer-events-none transition-opacity duration-200', position < 12 && 'opacity-0')}>
          <Inline text={thermalLabel} />
        </span>
        <span className={cn('tf-tag pointer-events-none right-2 left-auto transition-opacity duration-200', position > 88 && 'opacity-0')}>
          <Inline text={visibleLabel} />
        </span>
        <span className="tf-tag pointer-events-none top-2 bottom-auto">{THERMAL_LABEL}</span>
      </div>

      <div className="flex flex-col gap-4 pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div role="group" aria-label="Ansicht" className="flex gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                aria-pressed={position === preset.value}
                onClick={() => setPosition(preset.value)}
                className={toolButtonClass()}
              >
                {preset.label === 'Wärmebild' ? thermalLabel : preset.label === 'Foto' ? visibleLabel : preset.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-muted">Ziehen, tippen oder mit den Pfeiltasten schieben.</p>
        </div>
        {findings.length > 0 ? (
          <ol className="flex max-w-[44rem] flex-col gap-2 text-sm text-ink-muted">
            {findings.map((finding, index) => (
              <li key={index} className="flex items-start gap-2.5" data-severity={finding.severity}>
                <span aria-hidden="true" className={cn('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill text-xs font-semibold', SEVERITY_CLASS[finding.severity ?? 'info'])}>
                  {index + 1}
                </span>
                <span>
                  <span className="font-semibold text-ink">
                    <Inline text={finding.label} />
                  </span>
                  {finding.text ? (
                    <>
                      {': '}
                      <Inline text={finding.text} />
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
