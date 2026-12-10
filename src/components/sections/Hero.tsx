import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowDownRight, ArrowRight, Sparkles } from 'lucide-react';
import { person } from '@/config/site';
import { useBus } from '@/lib/bus';
import { hasSeenIntro, markIntroSeen, onReboot } from '@/lib/intro';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { MetricLedger } from '@/design-system';

type IntroMode = 'full' | 'short' | 'none';

const proofMetrics = [
  { label: 'Startup Product', value: 'Weeber Voice AI' },
  { label: 'Freelance Delivery', value: 'Shopify & Automation' },
  { label: 'Academics', value: 'MCA · 93 %ile CET' },
];

const quickHighlights = [
  { k: 'Current Orbit', v: 'AI · SaaS · Backend Systems' },
  { k: 'Hiring Scope', v: 'Full-Time · Intern · Freelance' },
  { k: 'Core Stack', v: 'Python · TypeScript · React · APIs' },
  { k: 'Base', v: 'Maharashtra, IN · Remote Ready' },
];

export function Hero() {
  const bus = useBus();
  const sectionRef = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);

  useEffect(
    () =>
      onReboot(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        setRun((r) => r + 1);
      }),
    [],
  );

  const introRun = useRef<{ run: number; mode: IntroMode } | null>(null);

  useLayoutEffect(() => {
    if (introRun.current?.run !== run) {
      introRun.current = { run, mode: bus.reducedMotion ? 'none' : hasSeenIntro() ? 'short' : 'full' };
      markIntroSeen();
    }
    const mode = introRun.current.mode;
    const ctx = gsap.context(() => {
      if (mode === 'none') {
        bus.intro.value = 1;
        return;
      }
      if (mode === 'short') {
        gsap.fromTo(bus.intro, { value: 0.7 }, { value: 1, duration: 0.35, ease: 'power2.out' });
        return;
      }
      gsap.fromTo(bus.intro, { value: 0.35 }, { value: 1, duration: 1.0, ease: 'power3.out' });
    }, sectionRef);
    return () => {
      ctx.revert();
      bus.intro.value = 1;
    };
  }, [bus, run]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-planet="sun"
      data-tint="0"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-x-clip pb-14 pt-24 sm:pb-16 sm:pt-28"
      aria-label="Introduction"
    >
      {/* Band 1: Full-width top orbital eyebrow bar — clear above the solar limb */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-7 md:px-10 2xl:pr-28">
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-white/[0.09] pb-4 sm:mb-8"
          data-hero-fade
        >
          <p className="eyebrow">
            <ChapterEyebrow route="/" suffix={person.title[0]} />
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet-200/90">{person.availability}</p>
        </div>
      </div>

      {/* Band 2: Full-bleed middle solar stage — left viewport-edge Sun balanced against right-side headline & tagline */}
      <div className="relative flex min-h-[280px] w-full items-center py-6 sm:min-h-[340px] sm:py-10 md:min-h-[400px] lg:min-h-[460px] lg:py-12">
        <HorizonPlanet
          planet="sun"
          variant="hero-half"
          edge="left"
          topClass="top-0 sm:top-1/2 sm:-translate-y-1/2"
          opacityClass="opacity-65 sm:opacity-85 lg:opacity-95"
          parallax={16}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-7 md:px-10 2xl:pr-28">
          {/* Right-side headline & tagline block — guaranteed clear of the left Sun at every breakpoint */}
          <div className="ml-auto w-full pt-44 sm:w-[64%] sm:pt-0 md:w-[58%] lg:w-[54%] xl:w-[50%]">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-platinum-muted" data-hero-fade>
              Hello — I&apos;m {person.name} <span className="text-platinum-dim">({person.alias})</span>
            </p>

            <h1
              className="mt-4 max-w-2xl overflow-x-visible font-display text-[clamp(2.25rem,4.8vw,4.65rem)] leading-[1.03] tracking-[-0.03em] text-platinum [text-wrap:balance]"
              data-hero-fade
            >
              Building practical AI, <br className="hidden sm:block" />
              SaaS &amp; <em className="italic text-platinum-muted">automation.</em>
            </h1>

            <p
              className="mt-5 max-w-xl text-base leading-relaxed text-platinum-muted sm:mt-6 sm:text-lg"
              data-hero-fade
            >
              Software developer &amp; MCA student shipping voice AI products, Shopify storefronts, and reliable automation.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4" data-hero-fade>
              <MagneticButton
                to="/work"
                className="min-h-[48px] w-full justify-between bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian transition-colors duration-300 hover:bg-white sm:w-auto sm:justify-center"
              >
                Explore work
                <ArrowDownRight className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:rotate-45" aria-hidden />
              </MagneticButton>
              <Link
                to="/lab"
                className="press hidden min-h-[48px] items-center justify-center gap-2 border border-white/15 bg-obsidian-2/85 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum transition-colors duration-300 hover:border-violet-300/60 hover:text-white lg:inline-flex"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                  Open /lab
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-platinum-muted" aria-hidden />
              </Link>
              <Link
                to="/design-system"
                className="link-grow inline-flex min-h-[44px] items-center justify-center gap-1.5 px-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted hover:text-platinum sm:justify-start"
              >
                Helios system
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Band 3: Full-width bottom snapshot & proof ledger cleanly clear below the solar horizon */}
      <div className="relative z-20 mx-auto mt-8 w-full max-w-[1440px] space-y-5 px-5 sm:mt-12 sm:px-7 md:px-10 2xl:pr-28" data-hero-fade>
        <dl
          className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/[0.09] pt-5 lg:grid-cols-4"
          aria-label="Quick profile highlights"
        >
          {quickHighlights.map((item) => (
            <div key={item.k}>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-platinum-dim">{item.k}</dt>
              <dd className="mt-1 text-sm font-medium text-platinum/95">{item.v}</dd>
            </div>
          ))}
        </dl>

        <MetricLedger items={proofMetrics} />
      </div>
    </section>
  );
}
