import { useEffect, useRef } from 'react';
import { useBus } from '@/lib/bus';
import { useQualityStore } from '@/lib/quality';
import { createLoop, resolvePriorityFpsCap } from '@/lib/loop';
import { isMotionReduced, subscribeMotion } from '@/lib/motion';
import {
  BG_FLOATS,
  createWebGLBackground,
  createWebGPUBackground,
  type BackgroundRenderer,
} from '@/gfx/backgroundRenderers';
import { packBackgroundUniforms, type BackgroundUniformInput } from '@/gfx/backgroundUniforms';
import { createRecoveryPolicy } from '@/gfx/contextRecovery';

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
    let mountGen = 0;
    let retryTimer = 0;
    let cleanup = () => {};
    const caps = store.get().caps;
    const recovery = createRecoveryPolicy({ maxWebGPURetries: 1, baseRetryDelayMs: 150 });

    const mount = async (allowWebGPU: boolean) => {
      const gen = ++mountGen;
      if (retryTimer) {
        window.clearTimeout(retryTimer);
        retryTimer = 0;
      }
      cleanup();
      cleanup = () => {};
      let renderer: BackgroundRenderer | null = null;
      let canvas = makeCanvas(el);
      let activeLoop: ReturnType<typeof createLoop> | null = null;
      let activeResize: (() => void) | null = null;

      if (allowWebGPU && caps.webgpu) {
        try {
          renderer = await createWebGPUBackground(canvas, {
            isCancelled: () => disposed || gen !== mountGen,
            onLost: (reason) => {
              if (disposed || gen !== mountGen) return;
              const decision = recovery.onWebGPUDeviceLost(reason);
              if (decision.action === 'ignore') return;
              if (decision.action === 'retry-webgpu') {
                retryTimer = window.setTimeout(() => {
                  retryTimer = 0;
                  if (!disposed && gen === mountGen) void mount(true);
                }, decision.delayMs);
              } else {
                void mount(false);
              }
            },
          });
        } catch (e) {
          console.warn('WebGPU unavailable, falling back to WebGL', e);
        }
        if (disposed || gen !== mountGen) {
          renderer?.dispose();
          canvas.remove();
          return;
        }
        if (renderer) {
          recovery.onWebGPUReady();
        } else {
          canvas.remove();
          canvas = makeCanvas(el);
        }
      }

      if (!renderer && caps.webgl) {
        renderer = createWebGLBackground(canvas, {
          onContextLost: () => {
            recovery.onWebGLContextLost();
            activeLoop?.pause();
          },
          onContextRestored: () => {
            recovery.onWebGLContextRestored(true);
            activeResize?.();
            if (bus.reducedMotion) {
              activeLoop?.stepOnce();
            } else {
              activeLoop?.resume();
            }
          },
        });
      }
      if (disposed || gen !== mountGen) {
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
      const uniformInput: BackgroundUniformInput = {
        width: window.innerWidth,
        height: window.innerHeight,
        time: Math.random() * 100,
        octaves: store.settings().octaves,
        pointerNx: 0.5,
        pointerNy: 0.5,
        pointerSpeedNorm: 0,
        lensX: 0,
        lensY: 0,
        lensRadius: 0,
        lensStrength: 0,
        tint: 0,
        energy: 0,
        scrollNorm: 0,
        distortion: 1,
        hue: 0,
        trail: bus.trail,
        calm: 0,
        reducedMotion: bus.reducedMotion,
      };
      let pendingStaticRaf = 0;

      const renderFrame = (dt: number) => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        const fx = bus.fx;
        const speed = (fx.applied ? fx.speed : 1) * (1 + bus.overdrive.value * 1.5) * (1 - bus.calm.value * 0.7);
        uniformInput.time += bus.reducedMotion ? 0 : dt * speed;
        const p = bus.pointer;

        uniformInput.width = W;
        uniformInput.height = H;
        uniformInput.octaves = store.settings().octaves;
        uniformInput.pointerNx = p.nx;
        uniformInput.pointerNy = p.ny;
        uniformInput.pointerSpeedNorm = Math.min(p.speed / 30, 1);
        uniformInput.lensX = bus.lens.x;
        uniformInput.lensY = bus.lens.y;
        uniformInput.lensRadius = bus.lens.radius;
        uniformInput.lensStrength = bus.lens.strength;
        uniformInput.tint = bus.tint.value;
        uniformInput.energy = Math.min(bus.overdrive.value + bus.pulse.value * 0.35, 1);
        uniformInput.scrollNorm = bus.scroll.y / Math.max(H, 1);
        uniformInput.distortion = fx.applied ? fx.distortion : 1;
        uniformInput.hue = fx.applied ? fx.hue : 0;
        uniformInput.trail = bus.trail;
        uniformInput.calm = bus.calm.value;
        uniformInput.reducedMotion = bus.reducedMotion;

        packBackgroundUniforms(data, uniformInput);
        r.render(data);
      };

      const loop = createLoop(
        (_, dt) => {
          renderFrame(dt);
          // Under reduced motion, render one static frame then sleep at 0 Hz until an external visual change occurs
          if (bus.reducedMotion) return false;
          return true;
        },
        {
          id: 'background-canvas',
          kind: 'background',
          priority: 'background',
          fpsCap: () =>
            bus.reducedMotion ? 0 : resolvePriorityFpsCap(store.settings().fpsCap, 'background'),
          onMetrics: (metrics) =>
            store.reportMetrics({
              submittedFps: metrics.submittedFps,
              callbackHz: metrics.callbackHz,
              targetFps: metrics.targetFps,
              frameIntervalMeanMs: metrics.frameIntervalMeanMs,
              frameIntervalP95Ms: metrics.frameIntervalP95Ms,
              cpuSubmitMeanMs: metrics.cpuSubmitMeanMs,
              cpuSubmitP95Ms: metrics.cpuSubmitP95Ms,
              reducedMotion: bus.reducedMotion,
              hidden: typeof document !== 'undefined' ? document.hidden : false,
            }),
        },
      );
      activeLoop = loop;

      const requestStaticDraw = () => {
        if (!bus.reducedMotion || pendingStaticRaf || document.hidden) return;
        pendingStaticRaf = window.requestAnimationFrame(() => {
          pendingStaticRaf = 0;
          if (!disposed && gen === mountGen && bus.reducedMotion) loop.stepOnce();
        });
      };

      const resize = () => {
        const s = store.settings();
        const dpr = Math.min(window.devicePixelRatio || 1, s.dpr);
        r.resize(
          Math.max(2, Math.floor(window.innerWidth * dpr * s.bgScale)),
          Math.max(2, Math.floor(window.innerHeight * dpr * s.bgScale)),
        );
        requestStaticDraw();
      };
      activeResize = resize;

      resize();
      window.addEventListener('resize', resize);
      const unsubStore = store.subscribe(resize);
      const unsubVisual = bus.subscribeVisual(requestStaticDraw);
      const unsubMotion = subscribeMotion(() => {
        const reduced = isMotionReduced();
        bus.reducedMotion = reduced;
        if (reduced) {
          loop.sleep();
          requestStaticDraw();
        } else {
          loop.start();
        }
      });

      if (isMotionReduced()) {
        // Register workload, draw one static frame immediately, then hold in 0 Hz idle sleep
        loop.start();
        loop.stepOnce();
        loop.sleep();
      } else {
        loop.start();
      }

      const fadeRaf = window.requestAnimationFrame(() => canvas.classList.replace('opacity-0', 'opacity-100'));

      cleanup = () => {
        window.cancelAnimationFrame(fadeRaf);
        if (pendingStaticRaf) window.cancelAnimationFrame(pendingStaticRaf);
        activeLoop = null;
        activeResize = null;
        loop.stop();
        unsubMotion();
        unsubVisual();
        unsubStore();
        window.removeEventListener('resize', resize);
        r.dispose();
        canvas.remove();
      };
    };

    void mount(true);

    return () => {
      disposed = true;
      mountGen += 1;
      if (retryTimer) {
        window.clearTimeout(retryTimer);
        retryTimer = 0;
      }
      cleanup();
    };
  }, [bus, store]);

  return <div ref={host} className="static-backdrop pointer-events-none fixed inset-0 z-0" aria-hidden />;
}
