import { useLayoutEffect, useRef } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { person } from '@/config/site';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { RollingText } from '@/components/ui/RollingText';
import { StudioClock } from '@/components/ui/StudioClock';
import { HeroSignalField } from '@/components/sections/HeroSignalField';
import { observeResize } from '@/lib/safeResizeObserver';
import { computeFittedFontSize } from '@/lib/parallaxMath';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const name = nameRef.current;
    const parent = name?.parentElement;
    if (!name || !parent) return;
    let disposed = false;
    let lastAvailable = -1;
    let appliedSize = 0;

    const fit = (force = false) => {
      if (disposed) return;
      // Single batched read phase
      const available = parent.clientWidth - 16;
      if (available <= 0) return;
      if (!force && Math.abs(available - lastAvailable) < 0.5) return;
      lastAvailable = available;

      const currentSize = appliedSize || parseFloat(getComputedStyle(name).fontSize) || 100;
      const currentWidth = name.getBoundingClientRect().width;
      const nextSize = computeFittedFontSize(available, currentSize, currentWidth);
      if (nextSize === null) return;

      if (Math.abs(nextSize - currentSize) >= 0.25) {
        appliedSize = nextSize;
        name.style.fontSize = `${nextSize.toFixed(2)}px`;
        // Optional single optical-sizing refinement (Fraunces opsz axis shifts advance slightly)
        const refinedWidth = name.getBoundingClientRect().width;
        if (refinedWidth > 0 && Math.abs(refinedWidth - available) > 1.5) {
          const exact = computeFittedFontSize(available, nextSize, refinedWidth);
          if (exact !== null && Math.abs(exact - nextSize) >= 0.25) {
            appliedSize = exact;
            name.style.fontSize = `${exact.toFixed(2)}px`;
          }
        }
      }
    };

    const unobserve = observeResize(parent, () => fit(false));
    fit(true);
    void document.fonts.ready.then(() => fit(true));
    return () => {
      disposed = true;
      unobserve();
    };
  }, []);

  return <section ref={sectionRef} id="hero" data-tint="0.08" className="cinematic-hero relative flex flex-col px-5 pb-4 pt-16 sm:px-7 md:px-10 md:pt-[72px]" aria-label="Introduction">
    <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
      <span className="eyebrow truncate">Invi · Rushikesh Pawar</span>
      <div className="flex shrink-0 items-center gap-3.5">
        <span className="hidden max-w-xs text-right text-[11px] text-platinum-muted lg:inline">{person.availability}</span>
        <span aria-hidden="true" className="hidden h-3 w-px bg-white/15 lg:inline-block" />
        <StudioClock />
      </div>
    </div>
    <HeroSignalField />
    <div className="hero-identity relative z-10 shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4"><p className="text-[10px] tracking-[0.08em] text-platinum-muted sm:text-xs">AI Engineer · Software Developer · MCA Student</p><MagneticButton to="/work" className="roll-trigger min-h-[44px] gap-3 text-xs text-platinum"><RollingText text="View my work" /> <ArrowDownRight className="h-4 w-4" aria-hidden /></MagneticButton></div>
      <h1 className="hero-name m-0 w-full py-2 font-display leading-[1.15] tracking-[-0.045em] text-platinum"><span ref={nameRef} className="inline-block whitespace-nowrap" style={{ letterSpacing: '-0.045em' }}>{person.name}</span></h1>
      <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-platinum-muted"><span>Intelligent systems. Human curiosity.</span><a href="#highlights" className="roll-trigger inline-flex min-h-[44px] items-center gap-2 text-platinum"><RollingText text="Scroll to explore" /> <ArrowDownRight className="h-3.5 w-3.5" aria-hidden /></a></div>
    </div>
  </section>;
}
