import { useEffect, useRef } from 'react';
import { useHomeMotion } from '@/lib/useHomeMotion';
import { HomeJourney } from '@/components/sections/HomeJourney';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { Hero } from '@/components/sections/Hero';
import { Link } from 'react-router-dom';
import { HomeHighlights } from '@/components/sections/HomeHighlights';
import { HomeFeaturedProjects } from '@/components/sections/HomeFeaturedProjects';
import { HomeCompactContact } from '@/components/sections/HomeCompactContact';
import { useDocumentMeta } from '@/lib/meta';
import { useRevealOnScroll } from '@/lib/useInView';
import { useParallax } from '@/lib/useParallax';
import { consumeHomeScroll, scrollToSection } from '@/lib/scroll';
import { useBus } from '@/lib/bus';

export function HomePage() {
  const bus = useBus();
  const mainRef = useRef<HTMLElement>(null);
  useHomeMotion(mainRef);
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
    const observed = new WeakSet<Element>();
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

    const observeAll = () => {
      document.querySelectorAll('section[data-tint]').forEach((s) => {
        if (!observed.has(s)) {
          observed.add(s);
          io.observe(s);
        }
      });
    };

    observeAll();
    const mo = new MutationObserver(() => observeAll());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [bus]);

  return (
    <main ref={mainRef} id="main" className="page-enter relative z-10">
      <div className="home-scroll-line pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-platinum/70" aria-hidden />
      <Hero />
      <HomeHighlights />
      <HomeFeaturedProjects />
      <HomeJourney />
      <aside className="relative mx-5 border-y border-white/15 px-0 py-10 md:mx-10 md:py-12">
        <p className="eyebrow">04 / Curiosity, without a brief</p>
        <h2 className="mt-4 font-display text-3xl text-platinum md:text-4xl">Some ideas deserve a <em className="text-platinum-muted">place to play.</em></h2>
        <p className="mt-3 max-w-xl text-platinum-muted">My LAB holds the experiments, interface studies, and unusual ideas I explore in between projects.</p>
        <Link to="/lab" className="mt-4 inline-flex min-h-[44px] items-center text-platinum">Explore my LAB →</Link>
      </aside>
      <HomeCompactContact />
    </main>
  );
}
