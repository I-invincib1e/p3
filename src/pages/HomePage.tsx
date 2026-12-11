import { useEffect, useRef } from 'react';
import { useHomeMotion } from '@/lib/useHomeMotion';
import { HomeJourney } from '@/components/sections/HomeJourney';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { Hero } from '@/components/sections/Hero';
import { HomeHighlights } from '@/components/sections/HomeHighlights';
import { HomeFeaturedProjects } from '@/components/sections/HomeFeaturedProjects';
import { HomeCompactContact } from '@/components/sections/HomeCompactContact';
import { useDocumentMeta } from '@/lib/meta';
import { useRevealOnScroll, useSectionTint } from '@/lib/useInView';
import { useParallax } from '@/lib/useParallax';
import { consumeHomeScroll, scrollToSection } from '@/lib/scroll';
import { useBus } from '@/lib/bus';

export function HomePage() {
  const bus = useBus();
  const mainRef = useRef<HTMLElement>(null);
  useHomeMotion(mainRef);
  const { hash } = useLocation();
  useDocumentMeta(site.title, site.description);
  useRevealOnScroll([], mainRef);
  useParallax([], mainRef);
  useSectionTint(mainRef, bus, { rootMargin: '-45% 0px -45% 0px', defaultCalm: 0 });

  useEffect(() => {
    const saved = consumeHomeScroll();
    const id = requestAnimationFrame(() => {
      if (hash) scrollToSection(hash.slice(1));
      else if (saved !== null) window.scrollTo({ top: saved, behavior: 'instant' as ScrollBehavior });
      else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main ref={mainRef} id="main" className="page-enter relative z-10">
      <div className="home-scroll-line pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-platinum/70" aria-hidden />
      <Hero />
      <HomeHighlights />
      <HomeFeaturedProjects />
      <HomeJourney />
      <HomeCompactContact />
    </main>
  );
}
