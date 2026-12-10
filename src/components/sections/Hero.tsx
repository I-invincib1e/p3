import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDownRight } from 'lucide-react';
import { person } from '@/config/site';
import { useBus } from '@/lib/bus';
import { hasSeenIntro, markIntroSeen, onReboot } from '@/lib/intro';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';


type IntroMode = 'full' | 'short' | 'none';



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
              {person.title[0]} <span className="text-platinum-dim">/ MCA student</span>
            </p>

            <h1
              className="mt-4 max-w-2xl overflow-x-visible font-display text-[clamp(2.25rem,4.8vw,4.65rem)] leading-[1.03] tracking-[-0.03em] text-platinum [text-wrap:balance]"
              data-hero-fade
            >
              {person.firstName}<br />
              <em className="italic text-platinum-muted">{person.lastName}.</em>
            </h1>

            <p
              className="mt-5 max-w-xl text-base leading-relaxed text-platinum-muted sm:mt-6 sm:text-lg"
              data-hero-fade
            >
              {person.tagline}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4" data-hero-fade>
              <MagneticButton
                to="/work"
                className="min-h-[48px] w-full justify-between bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian transition-colors duration-300 hover:bg-white sm:w-auto sm:justify-center"
              >
                View my work
                <ArrowDownRight className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:rotate-45" aria-hidden />
              </MagneticButton>

            </div>
          </div>
        </div>
      </div>


    </section>
  );
}
