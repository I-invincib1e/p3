import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { applyMotionClass, isMotionReduced, subscribeMotion } from '@/lib/motion';
import { perfStore } from '@/lib/perf';
import { createLoop } from '@/lib/loop';
import { BUS_TRAIL_LENGTH, stepBusState } from '@/lib/busState';

export type LabFx = { distortion: number; hue: number; speed: number; density: number };

function createBus() {
  const wakeListeners = new Set<() => void>();
  const visualListeners = new Set<() => void>();
  let stepping = false;

  const notifyExternalChange = () => {
    if (stepping) return;
    wakeListeners.forEach((cb) => cb());
    visualListeners.forEach((cb) => cb());
  };

  let lensTarget = 0;
  let tintTarget = 0;
  let tintValue = 0;
  let overdriveOn = false;
  let pulseValue = 0;
  let calmTarget = 0;
  let scrollY = 0;
  let fxDistortion = 1;
  let fxHue = 0;
  let fxSpeed = 1;
  let fxDensity = 0.5;
  let fxApplied = false;

  const lens = {
    x: 0,
    y: 0,
    radius: 120,
    strength: 0,
    get target() {
      return lensTarget;
    },
    set target(v: number) {
      if (lensTarget === v) return;
      lensTarget = v;
      notifyExternalChange();
    },
  };

  const tint = {
    get value() {
      return tintValue;
    },
    set value(v: number) {
      if (tintValue === v) return;
      tintValue = v;
      notifyExternalChange();
    },
    get target() {
      return tintTarget;
    },
    set target(v: number) {
      if (tintTarget === v) return;
      tintTarget = v;
      notifyExternalChange();
    },
  };

  const overdrive = {
    value: 0,
    get on() {
      return overdriveOn;
    },
    set on(v: boolean) {
      if (overdriveOn === v) return;
      overdriveOn = v;
      notifyExternalChange();
    },
  };

  const pulse = {
    get value() {
      return pulseValue;
    },
    set value(v: number) {
      if (pulseValue === v) return;
      pulseValue = v;
      notifyExternalChange();
    },
  };

  const calm = {
    value: 0,
    get target() {
      return calmTarget;
    },
    set target(v: number) {
      if (calmTarget === v) return;
      calmTarget = v;
      notifyExternalChange();
    },
  };

  const scroll = {
    get y() {
      return scrollY;
    },
    set y(v: number) {
      if (scrollY === v) return;
      scrollY = v;
      notifyExternalChange();
    },
  };

  const fx = {
    get distortion() {
      return fxDistortion;
    },
    set distortion(v: number) {
      if (fxDistortion === v) return;
      fxDistortion = v;
      notifyExternalChange();
    },
    get hue() {
      return fxHue;
    },
    set hue(v: number) {
      if (fxHue === v) return;
      fxHue = v;
      notifyExternalChange();
    },
    get speed() {
      return fxSpeed;
    },
    set speed(v: number) {
      if (fxSpeed === v) return;
      fxSpeed = v;
      notifyExternalChange();
    },
    get density() {
      return fxDensity;
    },
    set density(v: number) {
      if (fxDensity === v) return;
      fxDensity = v;
      notifyExternalChange();
    },
    get applied() {
      return fxApplied;
    },
    set applied(v: boolean) {
      if (fxApplied === v) return;
      fxApplied = v;
      notifyExternalChange();
    },
  };

  return {
    pointer: { x: -9999, y: -9999, nx: 0.5, ny: 0.5, vx: 0, vy: 0, speed: 0, active: false },
    lens,
    tint,
    overdrive,
    fx,
    trail: new Float32Array(BUS_TRAIL_LENGTH * 4),
    scroll,
    pulse,
    calm,
    intro: { value: 1 },
    reducedMotion: isMotionReduced(),
    _setStepping(next: boolean) {
      stepping = next;
    },
    _notifyVisual() {
      visualListeners.forEach((cb) => cb());
    },
    subscribeWake(cb: () => void) {
      wakeListeners.add(cb);
      return () => {
        wakeListeners.delete(cb);
      };
    },
    subscribeVisual(cb: () => void) {
      visualListeners.add(cb);
      return () => {
        visualListeners.delete(cb);
      };
    },
  };
}

export type Bus = ReturnType<typeof createBus>;

const BusContext = createContext<Bus | null>(null);

export function BusProvider({ children }: { children: ReactNode }) {
  const [bus] = useState(createBus);

  useEffect(() => {
    applyMotionClass();
    perfStore.setReducedMotion(bus.reducedMotion);

    const p = bus.pointer;
    let lastX = 0;
    let lastY = 0;
    let lastT = performance.now();
    const sampler = { lastSampleMs: 0 };

    const loop = createLoop(
      (timeSec, dt) => {
        bus._setStepping(true);
        const keepRunning = stepBusState(bus, timeSec * 1000, dt, sampler);
        bus._setStepping(false);
        bus._notifyVisual();
        return keepRunning;
      },
      {
        id: 'input-bus',
        kind: 'bus',
        priority: 'input',
        fpsCap: () => 60,
      },
    );

    const unsubWake = bus.subscribeWake(() => {
      loop.wake();
    });

    const unsubMotion = subscribeMotion(() => {
      bus.reducedMotion = isMotionReduced();
      perfStore.setReducedMotion(bus.reducedMotion);
      loop.wake();
    });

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
      p.nx = e.clientX / Math.max(window.innerWidth, 1);
      p.ny = 1 - e.clientY / Math.max(window.innerHeight, 1);
      p.active = true;
      loop.wake();
    };

    const onScroll = () => {
      bus.scroll.y = window.scrollY;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Start loop once so initial targets converge, then auto-sleep at 0 Hz when settled
    loop.start();

    return () => {
      unsubMotion();
      unsubWake();
      loop.stop();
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
