import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '@/config/projects';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { KindBadge } from '@/components/ui/KindBadge';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { isReal } from '@/components/ui/Txt';
import { useOpenProjectPage } from '@/lib/navigation';
import { prefersReducedMotion } from '@/lib/scroll';

type Props = { project: Project; origin?: HTMLElement; onClose: () => void };

function insetFrom(panel: HTMLElement, origin?: HTMLElement) {
  const p = panel.getBoundingClientRect();
  const c = (v: number) => `${Math.max(0, v).toFixed(1)}px`;
  if (!origin) return `inset(${c(p.height / 2)} 0px ${c(p.height / 2)} 0px)`;
  const o = origin.getBoundingClientRect();
  return `inset(${c(o.top - p.top)} ${c(p.right - o.right)} ${c(p.bottom - o.bottom)} ${c(o.left - p.left)})`;
}

export function ProjectOverlay({ project, origin, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const openPage = useOpenProjectPage();
  const closing = useRef(false);
  const openTl = useRef<gsap.core.Timeline | null>(null);
  const stack = project.stack.filter(isReal);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
      openTl.current = tl;
      tl.from('[data-ov="backdrop"]', { opacity: 0, duration: 0.5, ease: 'power2.out' })
        .fromTo(panel.current, { clipPath: insetFrom(panel.current!, origin) }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 0.85 }, 0)
        .from('[data-ov="media"]', { scale: 1.12, duration: 1.1, ease: 'expo.out' }, 0)
        .from('[data-ov="item"]', { y: 24, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' }, 0.45);
    }, root);
    return () => ctx.revert();
  }, [origin]);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion() || !panel.current) return onClose();
    openTl.current?.kill();
    panel.current.scrollTop = 0;
    gsap.to('[data-ov="item"]', { opacity: 0, duration: 0.2 });
    gsap.to(panel.current, { clipPath: insetFrom(panel.current, origin), duration: 0.6, ease: 'expo.inOut' });
    gsap.to('[data-ov="backdrop"]', { opacity: 0, duration: 0.5, delay: 0.15, onComplete: onClose });
  };

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, a[href]');
        if (f.length === 0) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div ref={root} className="fixed inset-0 z-[75] flex items-end justify-center md:items-center md:p-8" role="dialog" aria-modal="true" aria-labelledby="overlay-title">
      <div data-ov="backdrop" className="absolute inset-0 bg-obsidian/95" onClick={close} />
      <div
        ref={panel}
        className="relative grid max-h-[90svh] w-full max-w-6xl overflow-y-auto rounded-t-2xl border-t border-white/10 bg-obsidian-2 md:max-h-[92vh] md:grid-cols-12 md:rounded-none md:border"
        style={{ boxShadow: '0 24px 48px rgb(0 0 0 / 0.5)' }}
      >
        <div className="relative overflow-hidden md:col-span-7">
          <div data-ov="media" className="h-full">
            <ShaderPreview mode={project.mode} image={project.image} alt={project.imageAlt} className="aspect-[4/3] h-full md:aspect-auto md:min-h-[560px]" />
          </div>
          <button
            type="button"
            onClick={close}
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian/90 text-platinum transition-colors hover:border-white/40 md:hidden"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex flex-col gap-5 p-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:col-span-5 md:gap-6 md:p-10">
          <div className="flex items-start justify-between gap-4" data-ov="item">
            <KindBadge kind={project.kind} />
            <button
              ref={closeBtn}
              type="button"
              onClick={close}
              className="-mr-2 -mt-2 hidden h-11 w-11 items-center justify-center text-platinum-muted transition-colors hover:text-platinum md:inline-flex"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <h3 id="overlay-title" className="font-display text-[clamp(2.25rem,8.5vw,3.75rem)] leading-none text-platinum" data-ov="item">
            {project.name}
          </h3>
          <p className="text-base leading-relaxed text-platinum/85 sm:text-lg" data-ov="item">
            {project.summary}
          </p>
          <dl className="grid grid-cols-2 gap-4 text-sm" data-ov="item">
            {isReal(project.role) && (
              <div>
                <dt className="eyebrow mb-1">Role</dt>
                <dd className="text-platinum">{project.role}</dd>
              </div>
            )}
            <div>
              <dt className="eyebrow mb-1">Status</dt>
              <dd className="text-platinum">{project.status}</dd>
            </div>
          </dl>
          {stack.length > 0 && (
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-platinum-muted" data-ov="item">
              {stack.join('  /  ')}
            </p>
          )}
          <div className="mt-auto pt-3" data-ov="item">
            <MagneticButton
              onClick={() => openPage(project.slug)}
              className="min-h-[48px] w-full justify-center bg-platinum px-6 py-3.5 text-sm font-medium text-obsidian hover:bg-white md:w-auto"
              cursor="Open"
            >
              Read the full story <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:rotate-45" />
            </MagneticButton>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
