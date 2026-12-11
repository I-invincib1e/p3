import { useEffect, useRef, useState } from 'react';
import { createFragmentRenderer, type FragmentRenderer } from '@/gfx/webgl';
import { createLoop, resolvePriorityFpsCap, type Loop } from '@/lib/loop';
import {
  defaultPriorityForKind,
  type PerfWorkloadKind,
  type PerfWorkloadPriority,
} from '@/lib/perf';
import { useQualityStore } from '@/lib/quality';
import { observeResize } from '@/lib/safeResizeObserver';

type Options = {
  running: boolean;
  kind?: PerfWorkloadKind;
  priority?: PerfWorkloadPriority;
  id?: string;
  onFrame: (r: FragmentRenderer, dt: number) => void | boolean;
  onInit?: (r: FragmentRenderer) => void;
};

let nextPreviewLoopId = 1;

export function useShaderCanvas(
  frag: string,
  { running, kind = 'preview', priority, id, onFrame, onInit }: Options,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<FragmentRenderer | null>(null);
  const loopRef = useRef<Loop | null>(null);
  const loopIdRef = useRef<string | null>(null);
  if (!loopIdRef.current) loopIdRef.current = id ?? `shader-canvas-${nextPreviewLoopId++}`;
  const frameRef = useRef(onFrame);
  const initRef = useRef(onInit);
  const runningRef = useRef(running);
  frameRef.current = onFrame;
  initRef.current = onInit;
  runningRef.current = running;
  const [status, setStatus] = useState<'init' | 'ready' | 'failed'>('init');
  const store = useQualityStore();
  const resolvedPriority = priority ?? defaultPriorityForKind(kind);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 block h-full w-full';
    host.appendChild(canvas);

    let loop: Loop | null = null;
    let resizeFn: (() => void) | null = null;

    const r = store.get().caps.webgl
      ? createFragmentRenderer(canvas, frag, {
          onContextLost: () => {
            loop?.pause();
          },
          onContextRestored: () => {
            resizeFn?.();
            if (rendererRef.current) initRef.current?.(rendererRef.current);
            if (runningRef.current) {
              if (loop?.getState() === 'paused') loop.resume();
              else loop?.wake();
            } else {
              loop?.stepOnce();
            }
          },
        })
      : null;

    if (!r) {
      canvas.remove();
      setStatus('failed');
      return;
    }
    rendererRef.current = r;

    const resize = () => {
      const s = store.settings();
      const dpr = Math.min(window.devicePixelRatio || 1, s.dpr) * s.previewScale;
      const rect = host.getBoundingClientRect();
      const w = Math.max(2, Math.floor(rect.width * dpr));
      const h = Math.max(2, Math.floor(rect.height * dpr));
      r.resize(w, h);
      r.u2f('uRes', w, h);
      if (loopRef.current?.getState() === 'idle') {
        loopRef.current.stepOnce();
      }
    };
    resizeFn = resize;
    resize();
    initRef.current?.(r);
    const unobserve = observeResize(host, resize);
    const unsub = store.subscribe(resize);

    loop = createLoop(
      (_, dt) => {
        if (r.isLost()) return true;
        const keepRunning = frameRef.current(r, dt);
        r.render();
        return keepRunning;
      },
      {
        id: loopIdRef.current ?? undefined,
        kind,
        priority: resolvedPriority,
        fpsCap: () => resolvePriorityFpsCap(store.settings().fpsCap, resolvedPriority),
      },
    );
    loopRef.current = loop;
    setStatus('ready');

    return () => {
      loop?.stop();
      unobserve();
      unsub();
      r.dispose();
      canvas.remove();
      rendererRef.current = null;
      loopRef.current = null;
    };
  }, [frag, kind, resolvedPriority, store]);

  useEffect(() => {
    if (status !== 'ready') return;
    const loop = loopRef.current;
    if (!loop) return;
    if (running) {
      if (loop.getState() === 'paused') loop.resume();
      else loop.start();
    } else if (loop.getState() === 'running' || loop.getState() === 'idle') {
      loop.pause();
    }
  }, [running, status]);

  return { hostRef, rendererRef, loopRef, status };
}
