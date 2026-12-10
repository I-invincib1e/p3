import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { experience, person } from '@/config/site';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useGoSection } from '@/lib/navigation';

export function Experience() {
  const [openId, setOpenId] = useState<string | null>(experience[0]?.id ?? null);
  const goSection = useGoSection();

  return (
    <section id="experience" data-tint="0.25" data-calm="0.7" className="section-pad relative" aria-labelledby="experience-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <SectionHeading
            eyebrow="Experience"
            index="03"
            className="md:col-span-8"
            title={
              <span id="experience-title">
                Where ideas met <br className="hidden md:block" />
                <em className="italic text-platinum-muted">real systems</em>
              </span>
            }
          />
          <p className="text-base leading-relaxed text-platinum-muted md:col-span-4" data-animate>
            Startup product engineering, live e-commerce storefronts, and enterprise operations—each chapter sharpened how I build software.
          </p>
        </div>

        <ol className="mt-14 border-t border-white/[0.08] md:mt-20">
          {experience.map((item, idx) => {
            const open = openId === item.id;
            return (
              <li key={item.id} className="border-b border-white/[0.08]" data-animate style={{ ['--i' as string]: idx }}>
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : item.id)}
                  aria-expanded={open}
                  aria-controls={`exp-panel-${item.id}`}
                  className="group grid w-full gap-4 py-8 text-left transition-colors duration-300 md:grid-cols-12 md:items-baseline md:gap-8 md:py-10"
                >
                  <div className="flex items-baseline gap-4 md:col-span-3">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-platinum-dim tabular-nums">{item.index}</span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-platinum-muted tabular-nums">
                      {item.period}
                    </span>
                  </div>

                  <div className="md:col-span-6">
                    <h3 className="font-display text-3xl leading-tight text-platinum transition-colors duration-300 group-hover:text-white md:text-4xl">
                      {item.role}
                    </h3>
                    <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-violet-200/80">
                      {item.organization}
                      {item.current && <span className="text-platinum-dim"> · Active</span>}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim transition-colors group-hover:text-platinum-muted">
                      {open ? 'Hide details' : 'Read scope'}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-platinum-muted transition-transform duration-300 ease-spring ${open ? 'rotate-180 text-platinum' : ''}`}
                      aria-hidden
                    />
                  </div>
                </button>

                {open && (
                  <div id={`exp-panel-${item.id}`} className="boot-line grid gap-8 pb-10 md:grid-cols-12 md:gap-8">
                    <div className="md:col-span-6 md:col-start-4">
                      <p className="text-base leading-relaxed text-platinum-muted md:text-lg">{item.summary}</p>
                      <ul className="mt-6 space-y-3">
                        {item.highlights.map((line) => (
                          <li key={line} className="flex gap-3 text-sm leading-relaxed text-platinum-muted">
                            <span className="mt-2 h-px w-4 shrink-0 bg-violet-300/60" aria-hidden />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col justify-between gap-6 md:col-span-3">
                      <div>
                        <p className="eyebrow mb-3">Focus areas</p>
                        <p className="font-mono text-[11px] uppercase leading-loose tracking-[0.16em] text-platinum-muted">
                          {item.areas.join('  ·  ')}
                        </p>
                      </div>

                      {item.projectSlug && (
                        <div>
                          <Link
                            to={`/projects/${item.projectSlug}`}
                            className="link-grow inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum hover:text-white"
                            data-cursor="Open"
                          >
                            Read {item.organization} case study
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4" data-animate>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted">{person.availability}</p>
          <button
            type="button"
            onClick={() => goSection('contact')}
            className="link-grow inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum hover:text-white"
          >
            Start a conversation
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
