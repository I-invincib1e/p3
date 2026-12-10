import { useEffect, useRef } from 'react';
import { useBus } from '@/lib/bus';
import { useQualityStore } from '@/lib/quality';
import { createLoop } from '@/lib/loop';
import { BG_FLOATS, createWebGLBackground, createWebGPUBackground, type BackgroundRenderer } from '@/gfx/backgroundRenderers';

function makeCanvas(host: HTMLElement) {
  const c = document.createElement('canvas');
  c.className = 'absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1400ms] ease-expo';
  host.appendChild(c);
  return c;
}

export function BackgroundCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const bus = useBus();
  const store = useQualityStore();

  useEffect(() => {
    const el = host.current!;
    let disposed = false;
    let cleanup = () => {};
    const caps = store.get().caps;

    const mount = async (allowWebGPU: boolean) => {
      cleanup();
      cleanup = () => {};
      let renderer: BackgroundRenderer | null = null;
      let canvas = makeCanvas(el);
      if (allowWebGPU && caps.webgpu) {
        try {
          renderer = await createWebGPUBackground(canvas, () => {
            if (!disposed) void mount(false);
          });
        } catch (e) {
          console.warn('WebGPU unavailable, falling back to WebGL', e);
        }
        if (!renderer) {
          canvas.remove();
          canvas = makeCanvas(el);
        }
      }
      if (!renderer && caps.webgl) renderer = createWebGLBackground(canvas);
      if (disposed) {
        renderer?.dispose();
        canvas.remove();
        return;
      }
      if (!renderer) {
        canvas.remove();
        store.setRenderer('static');
        return;
      }
      const r = renderer;
      store.setRenderer(r.kind);

      const data = new Float32Array(BG_FLOATS);
      let time = Math.random() * 100;

      const resize = () => {
        const s = store.settings();
        const dpr = Math.min(window.devicePixelRatio || 1, s.dpr);
        r.resize(Math.max(2, Math.floor(window.innerWidth * dpr * s.bgScale)), Math.max(2, Math.floor(window.innerHeight * dpr * s.bgScale)));
      };
      resize();
      window.addEventListener('resize', resize);
      const unsub = store.subscribe(resize);

      const loop = createLoop(
        (_, dt) => {
          const W = window.innerWidth;
          const H = window.innerHeight;
          const aspect = W / Math.max(H, 1);
          const fx = bus.fx;
          const speed = (fx.applied ? fx.speed : 1) * (1 + bus.overdrive.value * 1.5) * (1 - bus.calm.value * 0.7);
          time += bus.reducedMotion ? 0 : dt * speed;
          const p = bus.pointer;
          data.set([W, H, time, store.settings().octaves], 0);
          data.set([p.nx * aspect, p.ny, Math.min(p.speed / 30, 1), aspect], 4);
          data.set([(bus.lens.x / Math.max(W, 1)) * aspect, 1 - bus.lens.y / Math.max(H, 1), bus.lens.radius / Math.max(H, 1), bus.lens.strength], 8);
          data.set([bus.tint.value, Math.min(bus.overdrive.value + bus.pulse.value * 0.35, 1), bus.scroll.y / Math.max(H, 1), 0], 12);
          data.set([fx.applied ? fx.distortion : 1, fx.applied ? fx.hue : 0, 0, 0], 16);
          const t = bus.trail;
          const calm = 1 - bus.calm.value * 0.8;
          for (let i = 0; i < 8; i++) {
            data[20 + i * 4] = t[i * 4] * aspect;
            data[21 + i * 4] = t[i * 4 + 1];
            data[22 + i * 4] = bus.reducedMotion ? 0 : t[i * 4 + 2] * calm;
          }
          r.render(data);
        },
        { fpsCap: () => (bus.reducedMotion ? 12 : store.settings().fpsCap), onFps: (f) => store.reportFps(f) },
      );
      loop.start();
      requestAnimationFrame(() => canvas.classList.replace('opacity-0', 'opacity-100'));

      cleanup = () => {
        loop.stop();
        unsub();
        window.removeEventListener('resize', resize);
        r.dispose();
        canvas.remove();
      };
    };

    void mount(true);

    return () => {
      disposed = true;
      cleanup();
    };
  }, [bus, store]);

  return <div ref={host} className="static-backdrop pointer-events-none fixed inset-0 z-0" aria-hidden />;
}
