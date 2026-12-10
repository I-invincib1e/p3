import { useEffect, useState } from 'react';
import { PLANETS, PLANET_ORDER, type PlanetId } from '@/gfx/planets/planetTextures';
import { useGoSection } from '@/lib/navigation';

/**
 * Subtle desktop right-edge Solar System chapter rail for quick navigation between sections.
 */
export function PlanetRail() {
  const goSection = useGoSection();
  const [activePlanet, setActivePlanet] = useState<PlanetId>('sun');

  useEffect(() => {
    const observed = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.planet as PlanetId | undefined;
            if (id && PLANETS[id]) setActivePlanet(id);
          }
        }
      },
      { rootMargin: '-42% 0px -42% 0px' },
    );

    const observeAll = () => {
      document.querySelectorAll('section[data-planet]').forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el);
          io.observe(el);
        }
      });
    };

    observeAll();
    const mo = new MutationObserver(() => observeAll());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <nav
      aria-label="Solar System chapters"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {PLANET_ORDER.map((id) => {
        const spec = PLANETS[id];
        const isCurrent = activePlanet === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => goSection(spec.sectionId)}
            aria-current={isCurrent ? 'step' : undefined}
            className="group flex items-center gap-2.5 py-0.5 text-right"
            title={`${spec.index} ${spec.name} — ${spec.chapter}`}
          >
            <span
              className={`font-mono text-[9px] uppercase tracking-[0.2em] transition-all duration-300 ${
                isCurrent
                  ? 'translate-x-0 text-platinum opacity-100'
                  : 'translate-x-1 text-platinum-dim opacity-0 group-hover:translate-x-0 group-hover:opacity-90'
              }`}
            >
              {spec.name} · {spec.au}
            </span>
            <span
              className={`block transition-all duration-300 ${
                isCurrent ? 'h-[2px] w-5' : 'h-px w-2 bg-white/25 group-hover:w-4 group-hover:bg-white/60'
              }`}
              style={isCurrent ? { backgroundColor: spec.accent } : undefined}
            />
          </button>
        );
      })}
    </nav>
  );
}
