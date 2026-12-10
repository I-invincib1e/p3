import { useLayoutEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { person } from '@/config/site';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { HeroSignalField } from '@/components/sections/HeroSignalField';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);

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

  return <section ref={sectionRef} id="hero" data-tint="0.08" className="cinematic-hero relative flex flex-col px-5 pb-4 pt-16 sm:px-7 md:px-10 md:pt-[72px]" aria-label="Introduction">
    <div className="flex items-center justify-between gap-6 border-b border-white/15 pb-4"><span className="eyebrow">Personal portfolio / Invi</span><span className="hidden max-w-xs text-right text-[11px] text-platinum-muted sm:block">{person.availability}</span></div>
    <HeroSignalField />
    <div className="hero-identity relative z-10 shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4"><p className="text-[10px] tracking-[0.08em] text-platinum-muted sm:text-xs">AI Engineer · Software Developer · MCA Student</p><MagneticButton to="/work" className="min-h-[44px] gap-3 text-xs text-platinum">View my work <ArrowDownRight className="h-4 w-4" aria-hidden /></MagneticButton></div>
      <h1 className="hero-name m-0 w-full py-2 font-display leading-[1.15] tracking-[-0.045em] text-platinum"><span ref={nameRef} className="inline-block whitespace-nowrap" style={{ letterSpacing: '-0.045em' }}>{person.name}</span></h1>
      <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-platinum-muted"><span>Intelligent systems. Human curiosity.</span><a href="#highlights" className="inline-flex min-h-[44px] items-center gap-2 text-platinum">Scroll to explore <ArrowDownRight className="h-3.5 w-3.5" aria-hidden /></a></div>
    </div>
  </section>;
}
