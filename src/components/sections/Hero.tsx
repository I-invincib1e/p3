import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ArrowDownRight } from 'lucide-react';
import { person } from '@/config/site';
import { useBus } from '@/lib/bus';
import { useQuality } from '@/lib/quality';
import { useInView } from '@/lib/useInView';
import { useAchievements } from '@/lib/achievements';
import { useGoSection } from '@/lib/navigation';
import { hasSeenIntro, markIntroSeen, onReboot } from '@/lib/intro';
import { useReducedMotion } from '@/lib/motion';
import { MagneticButton } from '@/components/ui/MagneticButton';

const HeroScene = lazy(() => import('@/gfx/HeroScene'));

class SceneErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SculptureFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
      <div
        className="h-[46vmin] w-[46vmin] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 35% 30%, rgb(233 231 240 / 0.9), rgb(176 150 255 / 0.5) 25%, rgb(36 20 82 / 0.9) 60%, rgb(7 7 10) 75%)',
          boxShadow: '0 0 120px rgb(134 92 255 / 0.25), inset -30px -40px 80px rgb(127 231 255 / 0.15)',
        }}
      />
    </div>
  );
}

function InteractiveName({ text, className, active }: { text: string; className: string; active: boolean }) {
  const bus = useBus();
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const letters = Array.from(el.querySelectorAll<HTMLSpanElement>('[data-l]'));
    if (reducedMotion || !active) {
      letters.forEach((l) => (l.style.transform = ''));
      return;
    }

    let centers: { cx: number; cy: number }[] = [];
    const measure = () => {
      centers = letters.map((l) => {
        const r = l.parentElement!.getBoundingClientRect();
        return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
      });
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true });

    let raf = 0;
    let lastX = -9999;
    let lastY = -9999;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const { x, y, active: pointerActive } = bus.pointer;
      if (!pointerActive || (x === lastX && y === lastY)) return;
      lastX = x;
      lastY = y;
      for (let i = 0; i < letters.length; i++) {
        const c = centers[i];
        if (!c) continue;
        const dx = x - c.cx;
        const dy = y - c.cy;
        const f = Math.max(0, 1 - Math.hypot(dx, dy) / 300);
        const e = f * f;
        letters[i].style.transform = e > 0.001
          ? `translate3d(${(-dx * e * 0.04).toFixed(2)}px, ${(-e * 16).toFixed(2)}px, 0) skewX(${(-e * 6).toFixed(2)}deg)`
          : '';
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
      letters.forEach((l) => (l.style.transform = ''));
    };
  }, [bus, active, reducedMotion]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <span data-hero-letter className="inline-block">
            <span data-l className="inline-block will-change-transform">
              {c}
            </span>
          </span>
        </span>
      ))}
    </span>
  );
}

type IntroMode = 'full' | 'short' | 'none';

export function Hero() {
  const bus = useBus();
  const { caps, settings } = useQuality();
  const [sectionRef, inView] = useInView<HTMLElement>({ rootMargin: '100px' });
  const [sceneReady, setSceneReady] = useState(false);
  const [run, setRun] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const pokeRef = useRef(0);
  const pokes = useRef(0);
  const { unlock } = useAchievements();
  const goSection = useGoSection();

  useEffect(() => {
    if (!caps.webgl) return;
    const id = window.setTimeout(() => setSceneReady(true), 120);
    return () => window.clearTimeout(id);
  }, [caps.webgl]);

  useEffect(
    () =>
      onReboot(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        setRun((r) => r + 1);
      }),
    [],
  );

  const introRun = useRef<{ run: number; mode: IntroMode } | null>(null);

  useLayoutEffect(() => {
    if (introRun.current?.run !== run) {
      introRun.current = { run, mode: bus.reducedMotion ? 'none' : hasSeenIntro() ? 'short' : 'full' };
      markIntroSeen();
    }
    const mode = introRun.current.mode;
    const ctx = gsap.context(() => {
      if (mode === 'none') {
        bus.intro.value = 1;
        return;
      }
      if (mode === 'short') {
        gsap.fromTo(bus.intro, { value: 0.55 }, { value: 1, duration: 0.45, ease: 'power2.out' });
        gsap.from('[data-hero-fade], [data-hero-letter]', { opacity: 0, duration: 0.4, ease: 'power2.out' });
        return;
      }
      gsap.fromTo(bus.intro, { value: 0 }, { value: 1, duration: 2.6, ease: 'power3.inOut' });
      gsap.from('[data-hero-letter]', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.055, delay: 0.35 });
      gsap.from('[data-hero-fade]', { y: 18, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.7 });
    }, sectionRef);
    return () => {
      ctx.revert();
      bus.intro.value = 1;
    };
  }, [bus, sectionRef, run]);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = stage.current;
      if (!el) return;
      const sy = Math.min(bus.scroll.y / Math.max(window.innerHeight, 1), 1.2);
      const exit = Math.min(Math.max((sy - 0.15) / 0.8, 0), 1);
      const i = bus.intro.value;
      el.style.opacity = (i * (1 - exit * exit)).toFixed(3);
      el.style.filter = i < 0.98 || exit > 0 ? `blur(${((1 - i) * 14 + exit * 6).toFixed(1)}px) brightness(${(0.3 + i * 0.7).toFixed(2)})` : '';
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bus, inView]);

  const poke = () => {
    pokeRef.current += 1;
    pokes.current += 1;
    if (pokes.current === 7) unlock('poke');
  };

  return (
    <section ref={sectionRef} id="hero" data-tint="0" className="relative flex min-h-[100svh] flex-col overflow-hidden" aria-label="Introduction">
      <div
        ref={stage}
        className="absolute inset-x-0 top-[6vh] h-[62vh] md:inset-y-0 md:left-auto md:right-[-6vw] md:top-0 md:h-auto md:w-[66vw]"
        onClick={poke}
        data-cursor="Touch"
        role="presentation"
      >
        {sceneReady ? (
          <SceneErrorBoundary fallback={<SculptureFallback />}>
            <Suspense fallback={<SculptureFallback />}>
              <HeroScene bus={bus} settings={settings} active={inView} softwareGl={caps.softwareGl} pokeRef={pokeRef} />
            </Suspense>
          </SceneErrorBoundary>
        ) : (
          <SculptureFallback />
        )}
      </div>

      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pb-28 pt-28 md:px-10 md:pb-24">
        <p className="eyebrow mb-6" data-hero-fade>
          Beyond the Interface
        </p>
        <h1 className="font-display leading-[0.84] tracking-[-0.02em] text-platinum mix-blend-difference">
          <InteractiveName text={person.firstName} active={inView} className="pointer-events-auto block text-[17.5vw] sm:text-[16vw] md:text-[12.5vw]" />
          <InteractiveName text={person.lastName} active={inView} className="pointer-events-auto block pl-[10vw] text-[17.5vw] italic sm:text-[16vw] md:pl-[18vw] md:text-[12.5vw]" />
        </h1>

        <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4" data-hero-fade>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-platinum-muted">{person.title.join('  /  ')}</p>
            <p className="mt-2 font-mono text-[10px] tracking-[0.12em] text-platinum-dim">{person.availability}</p>
          </div>
          <p className="max-w-md font-display text-2xl italic leading-snug text-platinum/90 md:col-span-5 md:text-3xl" data-hero-fade>
            {person.tagline}
          </p>
          <div className="pointer-events-auto md:col-span-3 md:justify-self-end" data-hero-fade>
            <MagneticButton
              onClick={() => goSection('work')}
              className="border border-white/15 px-6 py-4 text-sm text-platinum transition-colors duration-500 hover:border-white/40 hover:text-white"
              cursor="Go"
            >
              See the work
              <ArrowDownRight className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:rotate-45" />
            </MagneticButton>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 z-10 px-5 pb-6 md:px-10" aria-hidden>
        <span className="relative block h-10 w-px overflow-hidden bg-white/10">
          <span className="descend absolute inset-x-0 top-0 h-1/2 bg-platinum/60" />
        </span>
      </div>
    </section>
  );
}
