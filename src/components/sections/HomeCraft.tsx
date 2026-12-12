import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { interests } from '@/config/site';
import { homeCraftPortals } from '@/config/home';
import { RollingText } from '@/components/ui/RollingText';

export function HomeCraft() {
  return (
    <section
      id="craft"
      data-tint="0.22"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="craft-title"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5" data-animate>
            <p className="eyebrow">03 / Approach & The Lab</p>
            <h2
              id="craft-title"
              className="mt-4 text-balance font-display text-[clamp(2rem,4.6vw,3.4rem)] leading-[1.06] tracking-[-0.025em] text-platinum"
            >
              Understand the system.{' '}
              <br />
              <em className="italic text-platinum-muted">Then make it feel effortless.</em>
            </h2>
          </div>

          <div className="space-y-5 md:col-span-6 md:col-start-7" data-animate>
            <p className="max-w-xl text-base leading-relaxed text-platinum-muted sm:text-lg">
              I’m an AI engineer and MCA student building voice AI, backend APIs, and workflow automation—paired with an
              open component and shader lab where I test every interaction before shipping it.
            </p>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-2 pt-1">
              <Link
                to="/about"
                className="roll-trigger inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm text-platinum transition-colors hover:text-white"
              >
                <RollingText text="About & experience" />
                <ArrowRight className="h-4 w-4 text-violet-300" aria-hidden />
              </Link>
              <Link
                to="/lab/design-system"
                className="roll-trigger inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm text-platinum-muted transition-colors hover:text-platinum"
              >
                <RollingText text="Helios design system" />
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        <ol className="mt-12 grid border-y border-white/[0.1] md:mt-16 md:grid-cols-3" data-animate>
          {homeCraftPortals.map((portal, index) => (
            <li
              key={portal.to}
              className="border-t border-white/[0.08] first:border-t-0 md:border-l md:border-t-0 md:first:border-l-0"
            >
              <Link
                to={portal.to}
                className={`group flex h-full flex-col justify-between gap-6 py-7 transition-colors hover:bg-white/[0.02] md:py-9 ${
                  index === 0 ? 'md:pl-0 md:pr-8' : index === homeCraftPortals.length - 1 ? 'md:pl-8 md:pr-0' : 'md:px-8'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-mono text-[11px] tracking-[0.2em] tabular-nums text-violet-300/90">
                      {portal.index}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-platinum-dim">
                      {portal.meta}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[clamp(1.45rem,2.6vw,1.95rem)] leading-tight text-platinum transition-colors group-hover:text-white">
                    {portal.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-platinum-muted">{portal.summary}</p>
                </div>

                <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-platinum-muted transition-colors group-hover:text-platinum">
                  {portal.cta}
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-violet-300 transition-transform duration-200 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <div
          className="mt-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-xs text-platinum-dim"
          data-animate
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-dim">
            Off-duty lenses
          </span>
          <p className="font-display text-base text-platinum-muted sm:text-lg">
            {interests.map((item) => item.name).join(' · ')}
          </p>
        </div>
      </div>
    </section>
  );
}
