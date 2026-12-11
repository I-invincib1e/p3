import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, type Location } from 'react-router-dom';
import gsap from 'gsap';
import { hasSeenIntro, markIntroSeen, onReboot } from '@/lib/intro';
import {
  isAutostartRequested,
  resolveIntroHoldMs,
  ROUTE_TRANSITION_HOLD_MS,
} from '@/lib/introTiming';
import { projects } from '@/config/projects';
import { useReducedMotion } from '@/lib/motion';

export function PageReady({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

export function PageTransition({ children }: { children: (location: Location, ready: () => void) => ReactNode }) {
  const location = useLocation();
  const reduced = useReducedMotion();
  const [displayed, setDisplayed] = useState(location);
  const [reboot, setReboot] = useState(0);
  const banner = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const initial = useRef(true);
  const firstVisit = useRef(!hasSeenIntro());
  const isReboot = useRef(false);
  const earliest = useRef(0);
  const waiting = useRef(false);
  const readyKey = useRef<string | null>(null);
  const target = useRef(location);
  target.current = location;

  const reveal = useCallback(() => {
    if (!waiting.current || readyKey.current !== target.current.key) return;
    const delay = Math.max(0, (earliest.current - performance.now()) / 1000);
    animation.current?.kill();
    animation.current = gsap
      .timeline()
      .to(line.current, { scaleX: 1, duration: delay, ease: 'power2.inOut' })
      .to(banner.current, {
        yPercent: -100,
        duration: 0.55,
        ease: 'power4.inOut',
        onComplete: () => {
          waiting.current = false;
          gsap.set(banner.current, { visibility: 'hidden', pointerEvents: 'none' });
          const main = document.querySelector<HTMLElement>('main');
          if (main) {
            main.setAttribute('tabindex', '-1');
            main.focus({ preventScroll: true });
          }
        },
      });
  }, []);
  const ready = useCallback(() => { readyKey.current = displayed.key; reveal(); }, [displayed.key, reveal]);

  useEffect(
    () =>
      onReboot(() => {
        firstVisit.current = true;
        isReboot.current = true;
        initial.current = true;
        setReboot((value) => value + 1);
      }),
    [],
  );

  useLayoutEffect(() => {
    animation.current?.kill();
    const autostart = isAutostartRequested(location.search);
    if (reduced || (initial.current && autostart && !isReboot.current)) {
      initial.current = false;
      isReboot.current = false;
      waiting.current = false;
      markIntroSeen();
      setDisplayed(location);
      gsap.set(banner.current, { visibility: 'hidden', pointerEvents: 'none' });
      return;
    }
    if (initial.current) {
      initial.current = false;
      markIntroSeen();
      const holdMs = resolveIntroHoldMs({
        firstVisit: firstVisit.current,
        isReboot: isReboot.current,
        reducedMotion: reduced,
        autostart,
      });
      firstVisit.current = false;
      isReboot.current = false;
      if (holdMs <= 0) {
        waiting.current = false;
        setDisplayed(location);
        gsap.set(banner.current, { visibility: 'hidden', pointerEvents: 'none' });
        return;
      }
      waiting.current = true;
      earliest.current = performance.now() + holdMs;
      gsap.set(banner.current, { yPercent: 0, visibility: 'visible', pointerEvents: 'auto' });
      gsap.set(line.current, { scaleX: 0 });
      setDisplayed(location);
      reveal();
    } else if (location.pathname !== displayed.pathname) {
      waiting.current = false;
      readyKey.current = null;
      gsap.set(banner.current, { visibility: 'visible', pointerEvents: 'auto' });
      gsap.set(line.current, { scaleX: 0 });
      animation.current = gsap.timeline().fromTo(
        banner.current,
        { yPercent: -100 },
        {
          yPercent: 0,
          duration: 0.38,
          ease: 'power3.inOut',
          onComplete: () => {
            waiting.current = true;
            earliest.current = performance.now() + ROUTE_TRANSITION_HOLD_MS;
            setDisplayed(target.current);
          },
        },
      );
    } else {
      setDisplayed(location);
      if (waiting.current) reveal();
    }
    return () => { animation.current?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, reduced, reboot]);

  const bannerText = useCallback((path: string) => {
    if (path === '/') return { eyebrow: 'Rushikesh Pawar', title: 'Portfolio' };
    if (path.startsWith('/lab/')) {
      const section = path.split('/')[2] ?? '';
      const label = section
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      return { eyebrow: 'Rushikesh Pawar · LAB', title: label || 'Lab' };
    }
    if (path.startsWith('/lab')) return { eyebrow: 'Rushikesh Pawar · LAB', title: 'Lab' };
    if (path.startsWith('/projects/')) {
      const slug = path.split('/')[2] ?? '';
      const project = projects.find((p) => p.slug === slug);
      return { eyebrow: 'Rushikesh Pawar · Work', title: project?.name ?? 'Project' };
    }
    if (path === '/projects' || path === '/work') return { eyebrow: 'Rushikesh Pawar', title: 'Selected Work' };
    if (path === '/about') return { eyebrow: 'Rushikesh Pawar', title: 'About' };
    if (path === '/contact') return { eyebrow: 'Rushikesh Pawar', title: 'Contact' };
    return { eyebrow: 'Rushikesh Pawar', title: 'Portfolio' };
  }, []);
  const bannerCopy = bannerText(displayed.pathname);

  return <>{children(displayed, ready)}{createPortal(<div ref={banner} className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-8 bg-platinum px-5 text-obsidian" style={{ visibility: 'hidden' }} aria-label="Page transition"><button type="button" onClick={() => { earliest.current = 0; reveal(); }} className="absolute right-5 top-5 min-h-[44px] border border-obsidian/30 px-4 text-sm text-obsidian">Skip animation</button><span className="font-mono text-[10px] uppercase tracking-[0.3em]">{bannerCopy.eyebrow}</span><span className="font-display text-[clamp(2rem,7vw,6rem)]">{bannerCopy.title}</span><div className="h-px w-48 bg-obsidian/15"><div ref={line} className="h-full w-full origin-left bg-obsidian" /></div><span className="font-mono text-[9px] uppercase tracking-[0.2em]">{displayed.pathname === '/' ? 'Opening the portfolio' : 'Entering / ' + displayed.pathname.split('/').filter(Boolean).join(' / ')}</span></div>, document.body)}</>;
}
