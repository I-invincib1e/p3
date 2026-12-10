import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createPortal } from 'react-dom';
import { ArrowDownRight } from 'lucide-react';
import { person } from '@/config/site';
import { useBus } from '@/lib/bus';
import { useReducedMotion } from '@/lib/motion';
import { hasSeenIntro, markIntroSeen, onReboot } from '@/lib/intro';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { HeroSignalField } from '@/components/sections/HeroSignalField';

type IntroMode = 'full' | 'short' | 'none';

export function Hero() {
  const bus = useBus();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const openingLineRef = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const introRun = useRef<{ run: number; mode: IntroMode } | null>(null);

  useEffect(() => onReboot(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setRun((r) => r + 1);
  }), []);

  useLayoutEffect(() => {
    const name = nameRef.current;
    if (!name || !name.parentElement) return;
    let disposed = false;
    const fit = () => {
      if (disposed) return;
      const available = name.parentElement!.clientWidth - 16;
      let size = 100;
      name.style.fontSize = `${size}px`;
      for (let pass = 0; pass < 3; pass += 1) {
        const width = name.getBoundingClientRect().width;
        if (width <= 0) return;
        size *= available / width;
        name.style.fontSize = `${size}px`;
      }
    };
    const observer = new ResizeObserver(fit);
    observer.observe(name.parentElement);
    fit();
    void document.fonts.ready.then(fit);
    return () => { disposed = true; observer.disconnect(); };
  }, []);

  useLayoutEffect(() => {
    if (introRun.current?.run !== run) {
      introRun.current = { run, mode: reduced ? 'none' : hasSeenIntro() ? 'short' : 'full' };
      markIntroSeen();
    }
    const mode = reduced ? 'none' : introRun.current.mode;
    const ctx = gsap.context(() => {
      if (mode === 'none') { bus.intro.value = 1; return; }
      const duration = mode === 'short' ? 0.35 : 0.7;
      gsap.fromTo(bus.intro, { value: 0.35 }, { value: 1, duration, ease: 'power3.out' });
      const hold = mode === 'short' ? 0.2 : 0.65;
      gsap.fromTo(openingLineRef.current, { scaleX: 0 }, { scaleX: 1, duration: hold, ease: 'power2.out' });
      gsap.fromTo(openingRef.current, { visibility: 'visible', clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', delay: hold, duration, ease: 'power4.inOut', onComplete: () => { gsap.set(openingRef.current, { visibility: 'hidden' }); } });
      gsap.fromTo('.hero-identity', { y: 32 }, { y: 0, duration: 0.6, ease: 'power3.out' });
    }, sectionRef);
    return () => { ctx.revert(); bus.intro.value = 1; };
  }, [bus, reduced, run]);

  return <section ref={sectionRef} id="hero" data-tint="0.08" className="cinematic-hero relative flex flex-col px-5 pb-6 pt-20 sm:px-7 md:px-10 md:pt-24" aria-label="Introduction">
    {createPortal(<div ref={openingRef} className="hero-opening pointer-events-none fixed inset-0 z-[200] flex flex-col items-center justify-center gap-8 bg-platinum text-obsidian" style={{ visibility: 'hidden' }} aria-hidden="true"><span className="font-mono text-[10px] uppercase tracking-[0.3em]">Personal portfolio</span><span className="font-display text-[clamp(2rem,7vw,6rem)]">{person.name}</span><div className="h-px w-48 bg-obsidian/15"><div ref={openingLineRef} className="h-full w-full origin-left bg-obsidian" /></div><span className="font-mono text-[9px] uppercase tracking-[0.2em]">Opening the portfolio</span></div>, document.body)}
    <div className="flex items-center justify-between gap-6 border-b border-white/15 pb-4"><span className="eyebrow">Personal portfolio / Invi</span><span className="hidden max-w-xs text-right text-[11px] text-platinum-muted sm:block">{person.availability}</span></div>
    <HeroSignalField />
    <div className="hero-identity relative z-10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4"><p className="text-[10px] tracking-[0.08em] text-platinum-muted sm:text-xs">AI Engineer · Software Developer · MCA Student</p><MagneticButton to="/work" className="min-h-[44px] gap-3 text-xs text-platinum">View my work <ArrowDownRight className="h-4 w-4" aria-hidden /></MagneticButton></div>
      <h1 className="hero-name m-0 w-full py-2 font-display leading-[1.15] tracking-[-0.045em] text-platinum"><span ref={nameRef} className="inline-block whitespace-nowrap" style={{ letterSpacing: '-0.045em' }}>{person.name}</span></h1>
      <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-platinum-muted"><span>Intelligent systems. Human curiosity.</span><a href="#highlights" className="inline-flex min-h-[44px] items-center gap-2 text-platinum">Scroll to explore <ArrowDownRight className="h-3.5 w-3.5" aria-hidden /></a></div>
    </div>
  </section>;
}
