import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { applyMotionClass, isMotionReduced, subscribeMotion } from '@/lib/motion';

const TRAIL = 8;

export type LabFx = { distortion: number; hue: number; speed: number; density: number };

function createBus() {
  return {
    pointer: { x: -9999, y: -9999, nx: 0.5, ny: 0.5, vx: 0, vy: 0, speed: 0, active: false },
    lens: { x: 0, y: 0, radius: 120, strength: 0, target: 0 },
    tint: { value: 0, target: 0 },
    overdrive: { value: 0, on: false },
    fx: { distortion: 1, hue: 0, speed: 1, density: 0.5, applied: false },
    trail: new Float32Array(TRAIL * 4),
    scroll: { y: 0 },
    pulse: { value: 0 },
    calm: { value: 0, target: 0 },
    intro: { value: 1 },
    reducedMotion: isMotionReduced(),
  };
}

export type Bus = ReturnType<typeof createBus>;

const BusContext = createContext<Bus | null>(null);

export function BusProvider({ children }: { children: ReactNode }) {
  const [bus] = useState(createBus);

  useEffect(() => {
    applyMotionClass();
    const unsubMotion = subscribeMotion(() => {
      bus.reducedMotion = isMotionReduced();
    });
    const p = bus.pointer;
    let lastX = 0;
    let lastY = 0;
    let lastT = performance.now();

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(now - lastT, 1);
      if (p.active) {
        p.vx = ((e.clientX - lastX) / dt) * 16;
        p.vy = ((e.clientY - lastY) / dt) * 16;
      }
      lastX = p.x = e.clientX;
      lastY = p.y = e.clientY;
      lastT = now;
      p.nx = e.clientX / window.innerWidth;
      p.ny = 1 - e.clientY / window.innerHeight;
      p.active = true;
    };
    const onScroll = () => {
      bus.scroll.y = window.scrollY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let raf = 0;
    let lastSample = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const target = Math.hypot(p.vx, p.vy);
      p.speed += (target - p.speed) * 0.12;
      p.vx *= 0.86;
      p.vy *= 0.86;
      bus.lens.strength += (bus.lens.target - bus.lens.strength) * 0.1;
      bus.tint.value += (bus.tint.target - bus.tint.value) * 0.03;
      bus.overdrive.value += ((bus.overdrive.on ? 1 : 0) - bus.overdrive.value) * 0.04;
      bus.pulse.value *= 0.95;
      bus.calm.value += (bus.calm.target - bus.calm.value) * 0.03;

      const t = bus.trail;
      for (let i = 0; i < TRAIL; i++) t[i * 4 + 2] *= 0.965;
      if (now - lastSample > 45 && p.active) {
        lastSample = now;
        t.copyWithin(4, 0, (TRAIL - 1) * 4);
        t[0] = p.nx;
        t[1] = p.ny;
        t[2] = Math.min(p.speed / 40, 1);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      unsubMotion();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [bus]);

  return <BusContext.Provider value={bus}>{children}</BusContext.Provider>;
}

export function useBus() {
  const b = useContext(BusContext);
  if (!b) throw new Error('BusProvider missing');
  return b;
}
