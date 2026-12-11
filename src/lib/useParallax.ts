import { useEffect, type RefObject } from 'react';
import { isMotionReduced, subscribeMotion } from '@/lib/motion';
import { createLoop, resolvePriorityFpsCap, type Loop } from '@/lib/loop';
import { observeScopedMatches } from '@/lib/domObserver';
import { computeParallaxOffset, recoverUntransformedDocTop } from '@/lib/parallaxMath';

type ParallaxItem = {
  el: HTMLElement;
  depth: number;
  docTop: number;
  height: number;
  appliedOffset: number;
  lastCss: string;
};

/**
 * Event-driven, layout-thrash-free DOM parallax.
 *
 * - Recovers and caches untransformed document coordinates (`docTop`, `height`)
 *   in a batched read phase on mount, resize, or lazy-element arrival — never
 *   calling `getBoundingClientRect()` during scroll and never feeding back a
 *   previously applied CSS `translate` offset.
 * - Lazily creates its `createLoop` + scroll/resize listeners only when at least
 *   one `[data-depth]` element exists inside the scoped root (`<main>`).
 */
export function useParallax(
  deps: unknown[] = [],
  rootRef?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const root = rootRef?.current ?? document.getElementById('main') ?? document.body;
    if (!root) return;

    const itemMap = new Map<HTMLElement, ParallaxItem>();
    let items: ParallaxItem[] = [];
    let loop: Loop | null = null;
    let listening = false;
    let needsMeasure = true;
    let dirty = true;
    let lastScrollY = Number.NaN;
    let lastVh = Number.NaN;

    const resetOffsets = () => {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.lastCss !== '') {
          item.el.style.translate = '';
          item.lastCss = '';
        }
        item.appliedOffset = 0;
      }
    };

    const onScroll = () => {
      if (isMotionReduced() || items.length === 0) return;
      dirty = true;
      loop?.wake();
    };

    const onResize = () => {
      if (isMotionReduced() || items.length === 0) return;
      needsMeasure = true;
      dirty = true;
      loop?.wake();
    };

    const ensureActive = () => {
      if (!loop) {
        loop = createLoop(
          () => {
            if (isMotionReduced()) {
              resetOffsets();
              return false;
            }
            if (items.length === 0) return false;

            const sy = window.scrollY;
            const vh = window.innerHeight;
            if (!needsMeasure && !dirty && sy === lastScrollY && vh === lastVh) {
              return false;
            }

            // Phase 1 (READ-ONLY batch): only measure on mount/resize/mutation, never on scroll
            if (needsMeasure || vh !== lastVh) {
              for (let i = 0; i < items.length; i++) {
                const item = items[i];
                const r = item.el.getBoundingClientRect();
                item.docTop = recoverUntransformedDocTop(r.top, item.appliedOffset, sy);
                item.height = r.height;
              }
              needsMeasure = false;
            }

            lastScrollY = sy;
            lastVh = vh;
            dirty = false;

            // Phase 2 (WRITE-ONLY batch): pure arithmetic from cached untransformed geometry
            for (let i = 0; i < items.length; i++) {
              const item = items[i];
              const res = computeParallaxOffset(item.docTop, item.height, sy, vh, item.depth);
              if (!res.inRange) continue;
              const rounded = Math.round(res.offset * 10) / 10;
              const css = `0 ${rounded.toFixed(1)}px`;
              if (css !== item.lastCss) {
                item.el.style.translate = css;
                item.lastCss = css;
              }
              item.appliedOffset = rounded;
            }

            // Sleep immediately at 0 Hz until next scroll/resize/mutation event
            return false;
          },
          {
            id: 'dom-parallax',
            kind: 'ui',
            priority: 'decorative',
            fpsCap: () => resolvePriorityFpsCap(60, 'decorative'),
          },
        );
      }

      if (!listening) {
        listening = true;
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });
      }

      if (!isMotionReduced()) {
        needsMeasure = true;
        dirty = true;
        loop.start();
      }
    };

    const syncList = () => {
      items = Array.from(itemMap.values());
      if (items.length > 0) {
        ensureActive();
      } else if (loop) {
        loop.sleep();
      }
    };

    const unobserveDom = observeScopedMatches<HTMLElement>(
      root,
      '[data-depth]',
      (added) => {
        let changed = false;
        for (let i = 0; i < added.length; i++) {
          const el = added[i];
          if (itemMap.has(el)) continue;
          const depth = Number(el.dataset.depth);
          if (!Number.isFinite(depth) || depth === 0) continue;
          itemMap.set(el, {
            el,
            depth,
            docTop: 0,
            height: 0,
            appliedOffset: 0,
            lastCss: '',
          });
          changed = true;
        }
        if (changed) syncList();
      },
      (removed) => {
        let changed = false;
        for (let i = 0; i < removed.length; i++) {
          if (itemMap.delete(removed[i])) changed = true;
        }
        if (changed) syncList();
      },
    );

    const unsubMotion = subscribeMotion(() => {
      if (isMotionReduced()) {
        resetOffsets();
        loop?.sleep();
      } else if (items.length > 0) {
        needsMeasure = true;
        dirty = true;
        loop?.start();
      }
    });

    return () => {
      unobserveDom();
      unsubMotion();
      resetOffsets();
      loop?.stop();
      if (listening) {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
