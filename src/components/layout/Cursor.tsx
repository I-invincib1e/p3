import { useEffect, useRef } from 'react';
import { useBus } from '@/lib/bus';
import { useQuality } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';

const INTERACTIVE = 'a, button, [role="button"], input, label, [data-cursor]';

export function Cursor() {
  const bus = useBus();
  const { caps } = useQuality();
  const reducedMotion = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const enabled = !caps.coarsePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    let rx = -100;
    let ry = -100;
    let scale = 1;
    let targetScale = 1;
    let hidden = true;
    let raf = 0;

    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
      const text = el?.dataset.cursor ?? '';
      targetScale = el ? (text ? 3.2 : 1.9) : 1;
      if (label.current) label.current.textContent = text;
    };
    const onLeave = () => (hidden = true);
    const onEnter = () => (hidden = false);
    window.addEventListener('pointermove', onEnter, { passive: true });
    const onDown = () => (targetScale *= 0.8);
    const onUp = () => (targetScale /= 0.8);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const { x, y, active } = bus.pointer;
      if (!active) return;
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      scale += (targetScale - scale) * 0.15;
      const op = hidden ? '0' : '1';
      if (dot.current) {
        dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        dot.current.style.opacity = op;
      }
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
        ring.current.style.opacity = op;
      }
    };
    raf = requestAnimationFrame(tick);
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onEnter);
      root.classList.remove('has-custom-cursor');
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [bus, enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 rounded-full bg-platinum opacity-0 mix-blend-difference" aria-hidden />
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[100] flex h-8 w-8 items-center justify-center rounded-full border border-platinum/50 opacity-0 mix-blend-difference"
        aria-hidden
      >
        <span ref={label} className="font-mono text-[4px] uppercase tracking-[0.2em] text-platinum" />
      </div>
    </>
  );
}
