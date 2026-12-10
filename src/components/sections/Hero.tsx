import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDownRight } from 'lucide-react';
import { person } from '@/config/site';
import { useBus } from '@/lib/bus';
import { hasSeenIntro, markIntroSeen, onReboot } from '@/lib/intro';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { WorkingCanvas } from '@/components/sections/WorkingCanvas';

type IntroMode = 'full' | 'short' | 'none';

export function Hero() {
  const bus = useBus();
  const sectionRef = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const introRun = useRef<{ run: number; mode: IntroMode } | null>(null);

  useEffect(() => onReboot(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setRun((r) => r + 1);
  }), []);

  useLayoutEffect(() => {
    if (introRun.current?.run !== run) {
      introRun.current = { run, mode: bus.reducedMotion ? 'none' : hasSeenIntro() ? 'short' : 'full' };
      markIntroSeen();
    }
    const mode = introRun.current.mode;
    const ctx = gsap.context(() => {
      if (mode === 'none') { bus.intro.value = 1; return; }
      gsap.fromTo(bus.intro, { value: mode === 'short' ? 0.7 : 0.35 }, { value: 1, duration: mode === 'short' ? 0.35 : 0.6, ease: 'power3.out' });
    }, sectionRef);
    return () => { ctx.revert(); bus.intro.value = 1; };
  }, [bus, run]);

  return (
    <section ref={sectionRef} id="hero" data-tint="0.08" className="relative overflow-x-clip px-5 pb-12 pt-24 sm:px-7 md:px-10 md:pb-16 md:pt-28" aria-label="Introduction">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <p className="eyebrow">01 / A personal introduction</p>
          <p className="max-w-sm text-xs leading-relaxed text-platinum-muted">{person.availability}</p>
        </div>
        <div className="grid items-center gap-10 py-10 md:grid-cols-12 md:gap-8 md:py-14">
          <div className="relative md:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted">{person.title[0]} <span className="text-platinum-dim">/ MCA student</span></p>
            <h1 className="mt-5 font-display text-[clamp(3.8rem,7.4vw,7.5rem)] leading-[0.94] tracking-[-0.045em] text-platinum">{person.firstName}<br /><em className="text-platinum-muted">{person.lastName}.</em></h1>
            <p className="mt-7 max-w-md font-display text-2xl leading-[1.25] text-platinum sm:text-3xl">{person.tagline}</p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-platinum-muted">Voice AI, backend systems, and the curiosity to find out what happens when they connect.</p>
            <MagneticButton to="/work" className="mt-8 min-h-[48px] w-full justify-between bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian transition-colors hover:bg-white sm:w-auto">View my work<ArrowDownRight className="h-4 w-4" aria-hidden /></MagneticButton>
          </div>
          <div className="md:col-span-6 lg:col-span-5 lg:col-start-8"><WorkingCanvas /></div>
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-platinum-muted"><span>Not just what I build. How I think.</span><a href="#highlights" className="inline-flex min-h-[44px] items-center gap-2 text-platinum">Continue the story <ArrowDownRight className="h-3.5 w-3.5" /></a></div>
      </div>
    </section>
  );
}
