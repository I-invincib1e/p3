import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import type { PlanetId } from '@/gfx/planets/planetMetadata';

function SectionSkeleton({ label, minHeight }: { label: string; minHeight: number }) {
  return (
    <div
      className="section-pad relative"
      style={{ minHeight }}
      aria-busy="true"
      aria-label={`Loading ${label}`}
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-2xl space-y-4">
          <div className="skeleton-shimmer h-3 w-44 bg-white/[0.06]" />
          <div className="skeleton-shimmer h-12 w-3/4 bg-white/[0.05]" />
          <div className="skeleton-shimmer h-4 w-5/6 bg-white/[0.04]" />
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-12">
          <div className="skeleton-shimmer h-64 border border-white/[0.07] bg-obsidian-2/60 md:col-span-5" />
          <div className="skeleton-shimmer h-64 border border-white/[0.07] bg-obsidian-2/60 md:col-span-7" />
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.24em] text-platinum-dim">
          Preparing {label}
        </p>
      </div>
    </div>
  );
}

/**
 * Viewport-triggered lazy hydration boundary with zero-CLS reserved height.
 * Keeps section anchor IDs and planet coordinates present in the DOM before hydration
 * so hash navigation and OrbitalTrail stay accurate at every scroll depth.
 */
export function LazySection({
  id,
  planet,
  tint,
  calm,
  label,
  minHeight = 640,
  rootMargin = '480px 0px',
  children,
}: {
  id: string;
  planet: PlanetId;
  tint: string;
  calm?: string;
  label: string;
  minHeight?: number;
  rootMargin?: string;
  children: ReactNode;
}) {
  const hostRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    // Immediately mount if the URL hash directly targets this section
    if (window.location.hash === `#${id}`) {
      setMounted(true);
      return;
    }

    const el = hostRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);

    const onHash = () => {
      if (window.location.hash === `#${id}`) {
        setMounted(true);
        io.disconnect();
      }
    };
    window.addEventListener('hashchange', onHash);

    return () => {
      io.disconnect();
      window.removeEventListener('hashchange', onHash);
    };
  }, [id, mounted, rootMargin]);

  if (!mounted) {
    return (
      <section
        ref={hostRef}
        id={id}
        data-planet={planet}
        data-tint={tint}
        data-calm={calm}
        className="relative overflow-x-clip"
      >
        <SectionSkeleton label={label} minHeight={minHeight} />
      </section>
    );
  }

  return (
    <Suspense fallback={<SectionSkeleton label={label} minHeight={minHeight} />}>
      {children}
    </Suspense>
  );
}
