import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getSiteRoute } from '@/config/site';
import { labLibrary } from '@/config/labLibrary';
import { PLANETS } from '@/gfx/planets/planetTextures';

const highlights = [
  {
    to: '/about',
    kicker: 'Story & Career',
    title: 'About & Experience',
    metric: 'MCA · 93 %ile CET · 3 Roles',
    summary: 'Weeber Voice AI, freelance Shopify automation, SAP enterprise ops, and BAMU computer science.',
  },
  {
    to: '/workflows',
    kicker: 'Live Architecture',
    title: 'AI Workflows & Shader',
    metric: '665 ms Turn Pipeline · Live GPU',
    summary: 'Step through real voice & automation architectures and interact with the Liquid Matter WebGL shader.',
  },
  {
    to: '/lab',
    kicker: 'Interactive Workbench',
    title: `${labLibrary.length}-Component Lab`,
    metric: '9 Categories · 3D Solar System',
    summary: 'Desktop studio featuring interactive drag-to-orbit planets, shaders, UI primitives, and copyable TSX.',
  },
] as const;

export function HomeHighlights() {
  return (
    <section
      id="highlights"
      data-planet="mercury"
      data-tint="0.18"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="highlights-title"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] 2xl:pr-28">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
          <div>
            <p className="eyebrow text-violet-200/90">Featured Highlights</p>
            <h2
              id="highlights-title"
              className="mt-3 font-display text-[clamp(2rem,4.5vw,3.35rem)] leading-[1.04] tracking-[-0.02em] text-platinum"
            >
              Explore by <em className="italic text-platinum-muted">dedicated chapter</em>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-platinum-muted">
            Every deep discipline lives on its own focused route—keeping this page fast and scannable.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {highlights.map((item, idx) => {
            const chapter = getSiteRoute(item.to);
            const planet = PLANETS[chapter.planet];
            return (
              <Link
                key={item.to}
                to={item.to}
                data-animate
                style={{ ['--i' as string]: idx }}
                className="group flex flex-col justify-between border border-white/[0.09] bg-obsidian-2/80 p-7 transition-colors duration-300 hover:border-violet-300/50 hover:bg-obsidian-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
                    <span className="tabular-nums text-platinum-dim">
                      {chapter.index} · {item.kicker}
                    </span>
                    <span style={{ color: planet.accent }}>{planet.name}</span>
                  </div>

                  <h3 className="mt-5 font-display text-3xl leading-tight text-platinum transition-colors group-hover:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-platinum-muted">{item.summary}</p>
                </div>

                <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4 font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="tabular-nums text-violet-200/85">{item.metric}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-platinum-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-platinum"
                    aria-hidden
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
