import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { experience, person } from '@/config/site';
import { PLANETS } from '@/gfx/planets/planetTextures';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { SpaceGeometryPlate } from '@/components/ui/SpaceGeometryPlate';
import { useGoSection } from '@/lib/navigation';

const envHighlights = [
  { label: 'Voice AI Startup', value: 'Weeber SaaS' },
  { label: 'Client Commerce', value: 'Shopify + Webhooks' },
  { label: 'Enterprise Exposure', value: 'Structured Ops' },
];

export function Experience() {
  const [openId, setOpenId] = useState<string | null>(experience[0]?.id ?? null);
  const goSection = useGoSection();
  const earth = PLANETS.earth;

  return (
    <section
      id="experience"
      data-planet="earth"
      data-tint="0.25"
      data-calm="0.7"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="experience-title"
    >
      {/* Half-hemisphere rotating Earth emerging from the left viewport edge */}
      <HorizonPlanet planet="earth" variant="edge-half" edge="left" topClass="top-4 sm:top-6" opacityClass="opacity-35 sm:opacity-65 lg:opacity-90" parallax={22} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Only the top header curves around left-edge Earth; the career grid below runs full width */}
        <div className="grid gap-8 md:pl-[130px] lg:grid-cols-12 lg:items-end lg:pl-[200px]">
          <div className="lg:col-span-8">
            <SectionHeading
              eyebrow={`${earth.name} · ${earth.au} · Experience`}
              index={earth.index}
              title={
                <span id="experience-title">
                  Where ideas met <br className="hidden md:block" />
                  <em className="italic text-platinum-muted">real systems</em>
                </span>
              }
            />
            <p className="mt-4 max-w-xl text-base leading-relaxed text-platinum-muted" data-animate>
              Voice AI startup engineering, live commerce storefronts, and enterprise operations.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-4" data-animate>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet-200/90">{person.availability}</p>
              <button
                type="button"
                onClick={() => goSection('contact')}
                className="link-grow inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum hover:text-white"
              >
                Start a conversation
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-5 lg:col-span-4 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0" data-animate>
            {envHighlights.map((h) => (
              <div key={h.label}>
                <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-platinum-dim">{h.label}</dt>
                <dd className="mt-1 font-display text-lg text-platinum">{h.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Generative Harmonics Plate + Expandable Career Ledger spanning full width below Earth */}
        <div className="mt-12 grid gap-8 sm:mt-16 lg:mt-20 lg:grid-cols-12 lg:items-start">
          <div className="editorial-plate lg:col-span-4" data-animate>
            <SpaceGeometryPlate
              variant="harmonics"
              label="Plate 02 · Harmonics"
              caption="Voice AI · Storefronts · Ops"
              aspectClass="aspect-[16/10] lg:aspect-[4/5]"
            />
          </div>

          <ol className="border border-white/[0.09] bg-obsidian-2/85 lg:col-span-8">
            {experience.map((item, idx) => {
              const open = openId === item.id;
              return (
                <li
                  key={item.id}
                  className="border-b border-white/[0.08] last:border-b-0"
                  data-animate
                  style={{ ['--i' as string]: idx }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : item.id)}
                    aria-expanded={open}
                    aria-controls={`exp-panel-${item.id}`}
                    className={`group grid min-h-[68px] w-full gap-3 px-5 py-6 text-left transition-colors duration-300 sm:px-7 md:grid-cols-12 md:items-baseline md:gap-6 md:py-7 ${
                      open ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-baseline gap-3 md:col-span-4">
                      <span className={`font-mono text-[11px] tracking-[0.2em] tabular-nums ${open ? 'text-violet-300' : 'text-platinum-dim'}`}>
                        {item.index}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] tabular-nums text-platinum-muted">
                        {item.period}
                      </span>
                    </div>

                    <div className="md:col-span-6">
                      <h3 className="font-display text-[clamp(1.45rem,4.8vw,2.05rem)] leading-tight text-platinum transition-colors duration-300 group-hover:text-white">
                        {item.role}
                      </h3>
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-violet-200/85">
                        {item.organization}
                        {item.current && <span className="text-platinum-dim"> · Active</span>}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1 md:col-span-2 md:justify-end md:pt-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim md:hidden">
                        {open ? 'Hide' : 'Scope'}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-platinum-muted transition-transform duration-300 ease-spring ${open ? 'rotate-180 text-platinum' : ''}`}
                        aria-hidden
                      />
                    </div>
                  </button>

                  {open && (
                    <div
                      id={`exp-panel-${item.id}`}
                      className="boot-line grid gap-6 border-t border-white/[0.06] bg-white/[0.015] px-5 py-6 sm:px-7 md:grid-cols-12 md:py-8"
                    >
                      <div className="md:col-span-8">
                        <p className="text-base leading-relaxed text-platinum-muted">{item.summary}</p>
                        <ul className="mt-4 space-y-2.5">
                          {item.highlights.map((line) => (
                            <li key={line} className="flex gap-3 text-sm leading-relaxed text-platinum-muted">
                              <span className="mt-2 h-px w-4 shrink-0 bg-violet-300/60" aria-hidden />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-col justify-between gap-5 md:col-span-4">
                        <div>
                          <p className="eyebrow mb-2.5">Focus areas</p>
                          <p className="font-mono text-[10px] uppercase leading-loose tracking-[0.16em] text-platinum-muted">
                            {item.areas.join('  ·  ')}
                          </p>
                        </div>

                        {item.projectSlug && (
                          <Link
                            to={`/projects/${item.projectSlug}`}
                            className="link-grow inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum hover:text-white"
                          >
                            Read {item.organization} study
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
