import { lazy, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { EditorialRibbon } from '@/components/ui/EditorialRibbon';
import { PlanetRail } from '@/components/ui/PlanetRail';
import { LazySection } from '@/components/ui/LazySection';
import { useDocumentMeta } from '@/lib/meta';
import { useRevealOnScroll } from '@/lib/useInView';
import { useParallax } from '@/lib/useParallax';
import { consumeHomeScroll, scrollToSection } from '@/lib/scroll';
import { useBus } from '@/lib/bus';

const Projects = lazy(() => import('@/components/sections/Projects').then((m) => ({ default: m.Projects })));
const Arsenal = lazy(() => import('@/components/sections/Arsenal').then((m) => ({ default: m.Arsenal })));
const LiquidGateway = lazy(() => import('@/components/sections/LiquidGateway').then((m) => ({ default: m.LiquidGateway })));
const WorkflowPlayground = lazy(() => import('@/components/sections/WorkflowPlayground').then((m) => ({ default: m.WorkflowPlayground })));
const Contact = lazy(() => import('@/components/sections/Contact').then((m) => ({ default: m.Contact })));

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
    <main id="main" className="page-enter relative z-10">
      <PlanetRail />
      <Hero />
      <EditorialRibbon />
      <About />
      <Experience />

      <LazySection id="work" planet="mars" tint="0.35" label="Mars · Selected Work" minHeight={960}>
        <Projects />
      </LazySection>

      <LazySection id="arsenal" planet="jupiter" tint="0.5" label="Jupiter · Constellation" minHeight={760}>
        <Arsenal />
      </LazySection>

      <LazySection id="laboratory" planet="saturn" tint="0.72" label="Saturn · Liquid Matter Lab" minHeight={780}>
        <LiquidGateway />
      </LazySection>

      <LazySection id="workflows" planet="uranus" tint="0.6" calm="0.4" label="Uranus · AI Workflows" minHeight={740}>
        <WorkflowPlayground />
      </LazySection>

      <LazySection id="contact" planet="neptune" tint="0.05" calm="1" label="Neptune · Off-Duty & Contact" minHeight={780}>
        <Contact />
      </LazySection>
    </main>
  );
}
