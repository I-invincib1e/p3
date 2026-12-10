import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { Projects } from '@/components/sections/Projects';
import { Arsenal } from '@/components/sections/Arsenal';
import { MentalOS } from '@/components/sections/MentalOS';
import { Laboratory } from '@/components/sections/Laboratory';
import { Contact } from '@/components/sections/Contact';
import { useDocumentMeta } from '@/lib/meta';
import { useRevealOnScroll } from '@/lib/useInView';
import { useParallax } from '@/lib/useParallax';
import { consumeHomeScroll, scrollToSection } from '@/lib/scroll';
import { useBus } from '@/lib/bus';

export function HomePage() {
  const bus = useBus();
  const { hash } = useLocation();
  useDocumentMeta(site.title, site.description);
  useRevealOnScroll([]);
  useParallax([]);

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

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            bus.tint.target = Number(el.dataset.tint);
            bus.calm.target = Number(el.dataset.calm ?? 0);
          }
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    document.querySelectorAll('section[data-tint]').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [bus]);

  return (
    <main id="main" className="page-enter relative z-10">
      <Hero />
      <About />
      <Experience />
      <Projects />
      <Arsenal />
      <Laboratory />
      <MentalOS />
      <Contact />
    </main>
  );
}
