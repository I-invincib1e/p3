import { useEffect, useRef, useState } from 'react';
import { education, interests, person, principles } from '@/config/site';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { InterestGlyph } from '@/components/ui/InterestGlyph';
import { isReal } from '@/components/ui/Txt';
import { useBus } from '@/lib/bus';

function ReadingLine({ text }: { text: string }) {
  const bus = useBus();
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
      const p = bus.reducedMotion ? 1 : Math.min(Math.max((vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.5), 0), 1);
      const n = Math.round(p * spans.length);
      if (n === lit) return;
      lit = n;
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < n));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [bus]);

  return (
    <p ref={ref} className="reading-line font-display text-3xl leading-[1.22] md:text-[2.6rem]" aria-label={text}>
      {words.map((w, i) => (
        <span key={i} data-w aria-hidden>
          {w}{' '}
        </span>
      ))}
    </p>
  );
}

export function About() {
  const [interest, setInterest] = useState(0);
  const [lead, ...rest] = person.bio;

  return (
    <section id="about" data-tint="0.15" data-calm="1" className="section-pad relative" aria-labelledby="about-title">
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading
          eyebrow="About"
          index="02"
          title={
            <span id="about-title">
              Human behind <br className="hidden md:block" />
              the <em className="italic text-platinum-muted">machine</em>
            </span>
          }
        />

        <div className="mt-12 grid gap-14 md:mt-16 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7 lg:col-span-7">
            <ReadingLine text={lead} />
            {rest.map((p, i) => (
              <p key={i} className="mt-8 max-w-xl text-lg leading-relaxed text-platinum-muted" data-animate>
                {p}
              </p>
            ))}
            {isReal(person.location) && (
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-platinum-dim" data-animate>
                Based in {person.location}
              </p>
            )}
          </div>

          <div className="md:col-span-4 md:col-start-9 md:pt-3">
            <p className="eyebrow mb-6" data-animate>
              Education
            </p>
            <ol className="relative space-y-8 border-l border-white/10 pl-6">
              {education.map((e, i) => (
                <li key={e.degree} className="relative" data-animate style={{ ['--i' as string]: i }}>
                  <span className={`absolute -left-[28.5px] top-1.5 h-2 w-2 rounded-full ${e.status === 'In progress' ? 'bg-violet-300 shadow-[0_0_12px_rgb(176_150_255/0.8)]' : 'bg-platinum-dim'}`} aria-hidden />
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
                    {isReal(e.period) && <>{e.period} / </>}
                    {e.status}
                  </p>
                  <h3 className="mt-2 font-display text-2xl leading-tight text-platinum">{e.degree}</h3>
                  {isReal(e.place) && <p className="mt-1 text-sm text-platinum-muted">{e.place}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <dl className="mt-20 grid border-y border-white/[0.07] md:mt-24 md:grid-cols-3">
          {principles.map((p, i) => (
            <div key={p.k} className="border-white/[0.07] py-8 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0" data-animate style={{ ['--i' as string]: i }}>
              <dt className="font-sans text-xs font-bold uppercase tracking-[0.3em] text-platinum">{p.k}</dt>
              <dd className="mt-3 max-w-xs font-display text-2xl leading-snug text-platinum-muted">{p.v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-20 grid gap-8 md:mt-24 md:grid-cols-12">
          <p className="eyebrow md:col-span-3" data-animate>
            Off-duty
          </p>
          <div className="md:col-span-6">
            <ul className="flex flex-wrap gap-x-5 gap-y-1" role="tablist" aria-label="Interests">
              {interests.map((it, i) => (
                <li key={it.name}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={interest === i}
                    onMouseEnter={() => setInterest(i)}
                    onFocus={() => setInterest(i)}
                    onClick={() => setInterest(i)}
                    className={`font-display text-4xl leading-tight transition-colors duration-500 md:text-6xl ${interest === i ? 'text-platinum' : 'text-platinum-dim hover:text-platinum-muted'}`}
                  >
                    {it.name}
                    {i < interests.length - 1 && <span className="text-platinum-dim">,</span>}
                  </button>
                </li>
              ))}
            </ul>
            <p key={interest} className="boot-line mt-6 max-w-xl text-base italic text-platinum-muted" role="tabpanel" aria-live="polite">
              {interests[interest].note}
            </p>
          </div>
          <div key={`g${interest}`} className="glyph-in hidden h-40 w-40 justify-self-end text-platinum-muted md:col-span-3 md:block">
            <InterestGlyph name={interests[interest].name} />
          </div>
        </div>
      </div>
    </section>
  );
}
