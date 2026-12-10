import { useEffect, useState } from 'react';
import { PLANETS, type PlanetId } from '@/gfx/planets/planetTextures';
import { scrollToSection } from '@/lib/scroll';

const HOME_STOPS: { planet: PlanetId; sectionId: string; label: string }[] = [
  { planet: 'sun', sectionId: 'hero', label: 'Sol · Intro' },
  { planet: 'mercury', sectionId: 'highlights', label: 'Highlights' },
  { planet: 'mars', sectionId: 'work', label: 'Projects' },
  { planet: 'neptune', sectionId: 'contact', label: 'Contact' },
];

/**
 * Subtle desktop right-edge chapter rail synced to the 4 streamlined Home sections.
 */
export function PlanetRail() {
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

  const jump = (sectionId: string) => {
    if (sectionId === 'hero') window.scrollTo({ top: 0, behavior: 'smooth' });
    else scrollToSection(sectionId);
  };

  return (
    <nav
      aria-label="Home sections"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 2xl:flex"
    >
      {HOME_STOPS.map(({ planet, sectionId, label }) => {
        const spec = PLANETS[planet];
        const isCurrent = activePlanet === planet;
        return (
          <button
            key={sectionId}
            type="button"
            onClick={() => jump(sectionId)}
            aria-current={isCurrent ? 'step' : undefined}
            className="group flex items-center gap-2.5 py-0.5 text-right"
            title={label}
          >
            <span
              className={`font-mono text-[9px] uppercase tracking-[0.2em] transition-all duration-300 ${
                isCurrent
                  ? 'translate-x-0 text-platinum opacity-100'
                  : 'translate-x-1 text-platinum-dim opacity-0 group-hover:translate-x-0 group-hover:opacity-90'
              }`}
            >
              {label}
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
