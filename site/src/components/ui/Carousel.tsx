'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Icon } from './Icon';

interface CarouselProps {
  /** Name für Vorleseprogramme, zum Beispiel „Leistungen“. */
  label: string;
  /** Zahl der Karten (für den Zähler „01 / 10“). */
  count: number;
  /** Karten als li Elemente (auf dem Server gerendert). */
  children: ReactNode;
}

const two = (value: number) => String(value).padStart(2, '0');

/**
 * Waagerechtes Karussell (Flugmodus): native Scrollfläche mit scroll-snap, dazu Zähler, Fortschrittslinie und zwei Pfeile.
 * Bedienung: wischen, mit der Maus ziehen, Pfeile klicken, Pfeiltasten links und rechts, Tab von Karte zu Karte.
 * Ohne Skript bleibt es eine Scrollfläche mit allen Karten. Es bewegt sich nie von selbst.
 */
export function Carousel({ label, count, children }: CarouselProps) {
  const track = useRef<HTMLUListElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0, pointer: -1 });
  const [index, setIndex] = useState(0);
  const [end, setEnd] = useState(false);

  /** Kartenbreite plus Abstand. */
  const stride = useCallback(() => {
    const element = track.current;
    const first = element?.children[0] as HTMLElement | undefined;
    const second = element?.children[1] as HTMLElement | undefined;
    if (!first) return 1;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 8;
      setEnd(atEnd);
      setIndex(atEnd ? count - 1 : Math.min(count - 1, Math.max(0, Math.round(element.scrollLeft / stride()))));
    };
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(read);
    };
    read();
    element.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      element.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [count, stride]);

  const go = (direction: 1 | -1) => {
    const element = track.current;
    if (!element) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * stride(), behavior: smooth ? 'smooth' : 'auto' });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    }
  };

  // Ziehen mit der Maus. Finger und Stift scrollen von selbst.
  const onPointerDown = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !track.current) return;
    drag.current = { active: true, moved: false, x: event.clientX, left: track.current.scrollLeft, pointer: event.pointerId };
  };
  const onPointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const state = drag.current;
    const element = track.current;
    if (!state.active || !element) return;
    const delta = event.clientX - state.x;
    if (!state.moved && Math.abs(delta) > 6) {
      state.moved = true;
      element.dataset.dragging = 'true';
      element.setPointerCapture(state.pointer);
    }
    if (state.moved) element.scrollLeft = state.left - delta;
  };
  const endDrag = () => {
    const state = drag.current;
    const element = track.current;
    if (!state.active || !element) return;
    state.active = false;
    if (!state.moved) return;
    // Auf die nächste Karte einrasten, dann scroll-snap wieder einschalten.
    const target = Math.round(element.scrollLeft / stride()) * stride();
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollTo({ left: target, behavior: smooth ? 'smooth' : 'auto' });
    window.setTimeout(() => {
      delete element.dataset.dragging;
    }, smooth ? 380 : 0);
  };

  return (
    <div className="tf-carousel" role="group" aria-roledescription="Karussell" aria-label={label} onKeyDown={onKeyDown}>
      <ul
        ref={track}
        className="tf-carousel__track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // Nach dem Ziehen löst das Loslassen keinen Klick auf eine Karte aus.
          if (drag.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            drag.current.moved = false;
          }
        }}
      >
        {children}
      </ul>
      <div className="tf-carousel__bar">
        <p className="tf-carousel__count" aria-hidden="true">
          <b>{two(index + 1)}</b>/ {two(count)}
        </p>
        <span className="tf-carousel__line" aria-hidden="true">
          <span style={{ '--done': String((index + 1) / count) } as CSSProperties} />
        </span>
        <button type="button" className="tf-carousel__arrow" aria-label={`${label}: zurück`} disabled={index === 0} onClick={() => go(-1)}>
          <Icon name="arrow-right" size={24} stroke={2.25} className="rotate-180" />
        </button>
        <button type="button" className="tf-carousel__arrow" aria-label={`${label}: weiter`} disabled={end} onClick={() => go(1)}>
          <Icon name="arrow-right" size={24} stroke={2.25} />
        </button>
      </div>
    </div>
  );
}
