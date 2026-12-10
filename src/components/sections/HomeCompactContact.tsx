import { Link } from 'react-router-dom';
import { ArrowUpRight, Terminal as TerminalIcon } from 'lucide-react';
import { contact, person } from '@/config/site';
import { PLANETS } from '@/gfx/planets/planetTextures';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { useTerminal } from '@/components/ui/Terminal';
import { isReal } from '@/components/ui/Txt';

export function HomeCompactContact() {
  const neptune = PLANETS.neptune;
  const { setOpen: openTerminal } = useTerminal();
  const github = contact.socials.find((s) => s.id === 'github' && isReal(s.url));

  return (
    <section
      id="contact"
      data-planet="neptune"
      data-tint="0.05"
      data-calm="1"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="compact-contact-title"
    >
      <HorizonPlanet planet="neptune" variant="edge-half" edge="right" topClass="top-6 sm:top-1/2 sm:-translate-y-1/2" opacityClass="opacity-35 sm:opacity-65 lg:opacity-90" parallax={18} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="border border-white/[0.1] bg-obsidian-2/85 p-7 sm:p-10 md:mr-[135px] md:p-12 lg:mr-[195px] lg:p-14" data-animate>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-2.5 text-platinum-muted">
                <span className="tabular-nums" style={{ color: neptune.accent }}>
                  04
                </span>
                <span>· {neptune.name} · Open Signal</span>
              </p>
              <h2
                id="compact-contact-title"
                className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.04] tracking-[-0.025em] text-platinum"
              >
                Have a system worth <em className="italic text-platinum-muted">building?</em>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-platinum-muted sm:text-base">
                {person.availability}. Reach out for software roles, AI workflow engineering, or Shopify automation.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-5 lg:justify-end">
              <Link to="/contact" className="inline-block">
                <MagneticButton className="min-h-[48px] w-full justify-center bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian hover:bg-white sm:w-auto">
                  Open Contact Page
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </MagneticButton>
              </Link>

              {github && (
                <a
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/[0.14] bg-obsidian/70 px-5 py-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:border-white/35 hover:text-platinum"
                >
                  GitHub {github.handle}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}

              <button
                type="button"
                onClick={() => openTerminal(true)}
                className="press inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/[0.12] px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:border-violet-300/60 hover:text-platinum"
              >
                <TerminalIcon className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                ~/{person.alias.toLowerCase()}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
