import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { useDocumentMeta } from '@/lib/meta';
import { useRevealOnScroll, useSectionTint } from '@/lib/useInView';
import { useParallax } from '@/lib/useParallax';
import { useBus } from '@/lib/bus';
import { scrollToSection } from '@/lib/scroll';

export function SubpageShell({
  route,
  title,
  description,
  desktopBreadcrumbLabel,
  defaultTint,
  defaultCalm = 0,
  nextRoute,
  children,
}: {
  route: string;
  title: string;
  description: string;
  desktopBreadcrumbLabel?: string;
  defaultTint: number;
  defaultCalm?: number;
  nextRoute?: { to: string; label: string; prefix?: string };
  children: ReactNode;
}) {
  const bus = useBus();
  const mainRef = useRef<HTMLElement>(null);
  const { hash } = useLocation();

  useDocumentMeta(title, description);
  useRevealOnScroll([route], mainRef);
  useParallax([route], mainRef);
  useSectionTint(mainRef, bus, { rootMargin: '-42% 0px -42% 0px', defaultCalm }, [route]);

  useEffect(() => {
    bus.tint.target = defaultTint;
    bus.calm.target = defaultCalm;

    const raf = requestAnimationFrame(() => {
      if (hash) scrollToSection(hash.slice(1));
      else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });

    return () => {
      cancelAnimationFrame(raf);
    };
  }, [bus, defaultTint, defaultCalm, hash]);

  return (
    <main ref={mainRef} id="main" className="page-enter relative z-10 pt-16 sm:pt-20 md:pt-24">
      {/* Compact Breadcrumb Rail */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-7 md:px-10">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3.5 font-mono text-[10px] uppercase tracking-[0.22em] sm:pb-4">
          <Link
            to="/"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-2 whitespace-nowrap text-platinum-muted transition-colors hover:text-platinum"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="sm:hidden">Home</span>
            <span className="hidden sm:inline">Back to Home</span>
          </Link>
          <ChapterEyebrow route={route} variant="breadcrumb" desktopLabel={desktopBreadcrumbLabel} />
        </div>
      </div>

      {children}

      {nextRoute && (
        <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-4 sm:px-7 md:px-10 md:pb-24">
          <Link
            to={nextRoute.to}
            className="group flex flex-col justify-between gap-4 border-t border-white/[0.1] pt-10 transition-colors sm:flex-row sm:items-end"
          >
            <div>
              <ChapterEyebrow route={nextRoute.to} variant="next" nextPrefix={nextRoute.prefix} />
              <p className="mt-2 font-display text-3xl text-platinum-muted transition-colors duration-300 group-hover:text-platinum sm:text-5xl">
                {nextRoute.label}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-platinum transition-transform duration-300 group-hover:translate-x-1">
              Continue
              <ArrowRight className="h-4 w-4 text-violet-300" aria-hidden />
            </span>
          </Link>
        </section>
      )}
    </main>
  );
}
