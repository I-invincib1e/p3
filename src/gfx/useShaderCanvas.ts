import { useEffect, useRef, useState } from 'react';
import { createFragmentRenderer, type FragmentRenderer } from '@/gfx/webgl';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';

type Options = {
  running: boolean;
  onFrame: (r: FragmentRenderer, dt: number) => void;
  onInit?: (r: FragmentRenderer) => void;
};

export function useShaderCanvas(frag: string, { running, onFrame, onInit }: Options) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<FragmentRenderer | null>(null);
  const loopRef = useRef<Loop | null>(null);
  const frameRef = useRef(onFrame);
  const initRef = useRef(onInit);
  frameRef.current = onFrame;
  initRef.current = onInit;
  const [status, setStatus] = useState<'init' | 'ready' | 'failed'>('init');
  const store = useQualityStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const r = store.get().caps.webgl ? createFragmentRenderer(canvas, frag) : null;
    if (!r) {
      setStatus('failed');
      return;
    }
    rendererRef.current = r;

    const resize = () => {
      const s = store.settings();
      const dpr = Math.min(window.devicePixelRatio || 1, s.dpr) * s.previewScale;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(2, Math.floor(rect.width * dpr));
      const h = Math.max(2, Math.floor(rect.height * dpr));
      r.resize(w, h);
      r.u2f('uRes', w, h);
    };
    resize();
    initRef.current?.(r);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const unsub = store.subscribe(resize);

    const loop = createLoop(
      (_, dt) => {
        frameRef.current(r, dt);
        r.render();
      },
      { fpsCap: () => store.settings().fpsCap },
    );
    loopRef.current = loop;
    setStatus('ready');

    return () => {
      loop.stop();
      ro.disconnect();
      unsub();
      r.dispose();
      rendererRef.current = null;
      loopRef.current = null;
    };
  }, [frag, store]);

  useEffect(() => {
    if (status !== 'ready') return;
    if (running) loopRef.current?.start();
    else loopRef.current?.stop();
  }, [running, status]);

  return { canvasRef, rendererRef, status };
}
