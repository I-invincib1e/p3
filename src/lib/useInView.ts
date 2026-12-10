import { useEffect, useRef, useState } from 'react';
import { isMotionReduced } from '@/lib/motion';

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

export function useRevealOnScroll(deps: unknown[] = []) {
  useEffect(() => {
    const reduced = isMotionReduced();
    const observed = new WeakSet<Element>();

    const io = reduced
      ? null
      : new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add('in-view');
                io?.unobserve(e.target);
              }
            }),
          { threshold: 0.02, rootMargin: '0px 0px -32px 0px' },
        );

    const register = (root: ParentNode = document) => {
      const els = root.querySelectorAll('[data-animate]:not(.in-view)');
      els.forEach((el) => {
        if (reduced) {
          el.classList.add('in-view');
          return;
        }
        if (!observed.has(el)) {
          observed.add(el);
          io?.observe(el);
        }
      });
    };

    register(document);

    // Ensure elements inside lazy-loaded below-fold sections animate cleanly on mount
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          register(document);
          break;
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
