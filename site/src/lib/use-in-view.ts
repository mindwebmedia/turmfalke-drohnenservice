'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * true, sobald das Element in die Nähe des sichtbaren Bereichs kommt. Bleibt danach true.
 * Für schwere Teile, die erst nachgeladen werden sollen (Punktwolke).
 */
export function useInView<T extends Element>(rootMargin = '300px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || inView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  return [ref, inView];
}
