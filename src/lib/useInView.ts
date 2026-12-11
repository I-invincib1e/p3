import { useEffect, useRef, useState, type RefObject } from 'react';
import { isMotionReduced } from '@/lib/motion';
import { observeScopedMatches } from '@/lib/domObserver';
import type { Bus } from '@/lib/bus';

export function useInView<T extends Element>(options: { rootMargin?: string; threshold?: number; once?: boolean } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const { rootMargin = '0px', threshold = 0, once = false } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, threshold, once]);

  return [ref, inView] as const;
}

/**
 * Scoped reveal-on-scroll observer.
 * Observes only `rootRef` (or `<main>`), inspecting newly added nodes rather
 * than rescanning `document.body` on every DOM mutation.
 */
export function useRevealOnScroll(
  deps: unknown[] = [],
  rootRef?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const root = rootRef?.current ?? document.getElementById('main') ?? document.body;
    if (!root) return;

    const reduced = isMotionReduced();
    const observed = new WeakSet<Element>();

    const io = reduced
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (let i = 0; i < entries.length; i++) {
              const e = entries[i];
              if (e.isIntersecting) {
                e.target.classList.add('in-view');
                io?.unobserve(e.target);
              }
            }
          },
          { threshold: 0.02, rootMargin: '0px 0px -32px 0px' },
        );

    const unobserveDom = observeScopedMatches(
      root,
      '[data-animate]:not(.in-view)',
      (els) => {
        for (let i = 0; i < els.length; i++) {
          const el = els[i];
          if (reduced) {
            el.classList.add('in-view');
            continue;
          }
          if (!observed.has(el)) {
            observed.add(el);
            io?.observe(el);
          }
        }
      },
    );

    return () => {
      io?.disconnect();
      unobserveDom();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Scoped section tint/calm observer driving the ambient nebula bus without
 * broad `document.body` mutation scans.
 */
export function useSectionTint(
  rootRef: RefObject<HTMLElement | null>,
  bus: Bus,
  options: { rootMargin?: string; defaultCalm?: number } = {},
  deps: unknown[] = [],
) {
  const { rootMargin = '-45% 0px -45% 0px', defaultCalm = 0 } = options;

  useEffect(() => {
    const root = rootRef.current ?? document.getElementById('main') ?? document.body;
    if (!root) return;

    const observed = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            if (el.dataset.tint !== undefined) {
              bus.tint.target = Number(el.dataset.tint);
            }
            bus.calm.target = Number(el.dataset.calm ?? defaultCalm);
          }
        }
      },
      { rootMargin },
    );

    const unobserveDom = observeScopedMatches(root, 'section[data-tint]', (sections) => {
      for (let i = 0; i < sections.length; i++) {
        const s = sections[i];
        if (!observed.has(s)) {
          observed.add(s);
          io.observe(s);
        }
      }
    });

    return () => {
      io.disconnect();
      unobserveDom();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bus, rootMargin, defaultCalm, ...deps]);
}
