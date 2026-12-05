import { useEffect } from 'react';
import { isMotionReduced } from '@/lib/motion';

export function useParallax(deps: unknown[] = []) {
  useEffect(() => {
    if (isMotionReduced()) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-depth]'));
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const vh = window.innerHeight;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const depth = Number(el.dataset.depth);
        const offset = (r.top + r.height / 2 - vh / 2) * depth;
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
