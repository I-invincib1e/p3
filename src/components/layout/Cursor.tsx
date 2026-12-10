import { useEffect, useRef } from 'react';
import { useBus } from '@/lib/bus';
import { useQuality } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, [data-cursor]';

export function Cursor() {
  const bus = useBus();
  const { caps } = useQuality();
  const reducedMotion = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const enabled = !caps.coarsePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    let scale = 1;
    let targetScale = 1;
    let hidden = true;
    let raf = 0;

    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE);
      targetScale = el ? 1.8 : 1;
    };
    const onLeave = () => (hidden = true);
    const onEnter = () => (hidden = false);
    const onDown = () => (targetScale = 0.72);
    const onUp = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE);
      targetScale = el ? 1.8 : 1;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const { x, y, active } = bus.pointer;
      if (!active) return;
      scale += (targetScale - scale) * 0.2;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        dot.current.style.opacity = hidden ? '0' : '1';
      }
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener('pointermove', onEnter, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onEnter);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [bus, enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={dot}
      className="pointer-events-none fixed left-0 top-0 z-[100] h-2 w-2 rounded-full bg-platinum opacity-0 mix-blend-difference will-change-transform"
      aria-hidden
    />
  );
}
