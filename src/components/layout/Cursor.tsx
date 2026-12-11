import { useEffect, useRef } from 'react';
import { useBus } from '@/lib/bus';
import { useQuality } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';
import { createLoop } from '@/lib/loop';
import { dampSnap, lambdaFromLerp60 } from '@/lib/damping';

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, [data-cursor]';
const CURSOR_SCALE_LAMBDA = lambdaFromLerp60(0.22);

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
    let isHover = false;
    let hidden = true;
    let lastX = Number.NaN;
    let lastY = Number.NaN;
    let lastScale = Number.NaN;
    let lastHidden: boolean | null = null;
    let lastHover: boolean | null = null;

    const loop = createLoop(
      (_, dt) => {
        const { x, y, active } = bus.pointer;
        if (!active) return false;

        scale = dampSnap(scale, targetScale, CURSOR_SCALE_LAMBDA, dt, 1e-3);
        const scaleRounded = Math.round(scale * 1000) / 1000;

        if (
          dot.current &&
          (x !== lastX ||
            y !== lastY ||
            scaleRounded !== lastScale ||
            hidden !== lastHidden ||
            isHover !== lastHover)
        ) {
          dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scaleRounded.toFixed(3)})`;
          dot.current.style.opacity = hidden ? '0' : isHover ? '0.65' : '0.9';
          dot.current.style.backgroundColor = isHover ? 'transparent' : 'rgb(240 236 230)';
          lastX = x;
          lastY = y;
          lastScale = scaleRounded;
          lastHidden = hidden;
          lastHover = isHover;
        }

        // Sleep at 0 Hz once cursor scale and position have settled; wake immediately on next pointer event
        return scale !== targetScale;
      },
      {
        id: 'custom-cursor',
        kind: 'ui',
        priority: 'input',
        fpsCap: () => 60,
      },
    );

    const onMove = () => {
      hidden = false;
      loop.wake();
    };
    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE);
      isHover = Boolean(el);
      targetScale = el ? 1.25 : 1;
      loop.wake();
    };
    const onLeave = () => {
      hidden = true;
      loop.wake();
    };
    const onEnter = () => {
      hidden = false;
      loop.wake();
    };
    const onDown = () => {
      targetScale = 0.78;
      loop.wake();
    };
    const onUp = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE);
      isHover = Boolean(el);
      targetScale = el ? 1.25 : 1;
      loop.wake();
    };

    loop.start();
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    return () => {
      loop.stop();
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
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
      className="pointer-events-none fixed left-0 top-0 z-[100] h-2.5 w-2.5 rounded-full border border-violet-300/85 bg-platinum opacity-0 transition-[background-color] duration-150 will-change-transform"
      aria-hidden
    />
  );
}
