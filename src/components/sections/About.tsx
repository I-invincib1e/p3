import { useEffect, useRef } from 'react';
import { education, person, principles } from '@/config/site';
import { PLANETS } from '@/gfx/planets/planetTextures';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { SpaceGeometryPlate } from '@/components/ui/SpaceGeometryPlate';
import { isReal } from '@/components/ui/Txt';
import { useReducedMotion } from '@/lib/motion';

function ReadingLine({ text }: { text: string }) {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(' ');

  useEffect(() => {
    const el = ref.current!;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>('[data-w]'));
    let raf = 0;
    let lit = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = reducedMotion ? 1 : Math.min(Math.max((vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.5), 0), 1);
      const n = Math.round(p * spans.length);
      if (n === lit) return;
      lit = n;
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < n));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    if (reducedMotion) return;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion]);

  return (
    <p ref={ref} className="reading-line font-display text-[clamp(1.6rem,4.6vw,2.45rem)] leading-[1.22]" aria-label={text}>
      {words.map((w, i) => (
        <span key={i} data-w aria-hidden>
          {w}{' '}
        </span>
      ))}
    </p>
  );
}

const dossier = [
  { k: 'Location', v: 'Chhatrapati Sambhajinagar, MH' },
  { k: 'Degree', v: 'MCA · BAMU (Pursuing)' },
  { k: 'Entrance', v: 'MCA CET · 93 percentile' },
  { k: 'Handle', v: `${person.alias} · @I-invincib1e` },
];

export function About() {
  const [lead, ...rest] = person.bio;
  const mercury = PLANETS.mercury;

  return (
    <section
      id="about"
      data-planet="mercury"
      data-tint="0.15"
      data-calm="1"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="about-title"
    >
      {/* Half-hemisphere rotating Mercury emerging from the right viewport edge */}
      <HorizonPlanet planet="mercury" variant="edge-half" edge="right" topClass="top-8 sm:top-10" parallax={26} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Reclaimed open heading area on the left balancing right-edge Mercury */}
        <div className="max-w-3xl">
          <SectionHeading
            eyebrow={`${mercury.name} · ${mercury.au} · About`}
            index={mercury.index}
            title={
              <span id="about-title">
                Human behind <br className="hidden md:block" />
                <em className="italic text-platinum-muted">the systems</em>
              </span>
            }
          />
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-platinum-muted sm:text-lg" data-animate>
            {mercury.purpose}. Strengthening computer science fundamentals while turning emerging AI and automation tools into dependable software products.
          </p>
        </div>

        <div className="mt-10 grid gap-10 border-t border-white/[0.09] pt-10 sm:mt-14 md:pt-14 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="lg:col-span-5" data-animate>
            <div className="editorial-plate bg-obsidian-2/90">
              <SpaceGeometryPlate
                variant="astrolabe"
                label="Plate 01 · Astrolabe"
                caption="Precision & fundamentals"
                aspectClass="aspect-[4/3]"
              />

              <dl className="divide-y divide-white/[0.07] border-t border-white/[0.08]">
                {dossier.map((row) => (
                  <div key={row.k} className="flex items-baseline justify-between gap-4 px-4 py-3 font-mono text-[11px]">
                    <dt className="uppercase tracking-[0.2em] text-platinum-dim">{row.k}</dt>
                    <dd className="text-right tabular-nums text-platinum-muted">{row.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ReadingLine text={lead} />
            <div className="mt-7 space-y-5 sm:mt-8">
              {rest.map((p, i) => (
                <p key={i} className="max-w-2xl text-base leading-relaxed text-platinum-muted sm:text-lg" data-animate>
                  {p}
                </p>
              ))}
            </div>

            <div className="mt-10 border-t border-white/[0.09] pt-8" data-animate>
              <p className="eyebrow mb-6">Education</p>
              <ol className="grid gap-6 sm:grid-cols-2">
                {education.map((e) => {
                  const activeEdu = e.status === 'Pursuing' || e.status === 'In progress';
                  return (
                    <li key={e.degree} className="border border-white/[0.08] bg-obsidian-2/85 p-5">
                      <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] tabular-nums text-platinum-dim">
                        <span>{isReal(e.period) ? e.period : e.status}</span>
                        <span className={activeEdu ? 'text-violet-300' : 'text-platinum-dim'}>{e.status}</span>
                      </p>
                      <h3 className="mt-3 font-display text-2xl leading-tight text-platinum">{e.degree}</h3>
                      {isReal(e.place) && <p className="mt-2 text-sm text-platinum-muted">{e.place}</p>}
                      {e.highlight && <p className="mt-3 font-mono text-[11px] tracking-[0.14em] tabular-nums text-violet-200">{e.highlight}</p>}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>

        <dl className="mt-16 grid border-y border-white/[0.08] bg-obsidian/70 md:mt-20 md:grid-cols-3">
          {principles.map((p, i) => (
            <div
              key={p.k}
              className="border-t border-white/[0.07] py-7 first:border-t-0 md:border-l md:border-t-0 md:px-8 md:py-8 md:first:border-l-0 md:first:pl-0"
              data-animate
              style={{ ['--i' as string]: i }}
            >
              <dt className="font-mono text-[11px] uppercase tracking-[0.26em] text-violet-200/90">{p.k}</dt>
              <dd className="mt-3 max-w-xs font-display text-2xl leading-snug text-platinum/90">{p.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
