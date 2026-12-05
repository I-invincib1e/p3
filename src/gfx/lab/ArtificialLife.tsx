import { useEffect, useRef } from 'react';
import type { ExperimentProps } from '@/gfx/lab/types';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';
import { useBus } from '@/lib/bus';

const species: [feed: number, kill: number][] = [
  [0.0367, 0.0649],
  [0.0545, 0.062],
  [0.029, 0.057],
  [0.078, 0.061],
  [0.098, 0.0555],
];

function buildLut(hue: number) {
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    const a = Math.min(1, Math.max(0, (t - 0.06) / 0.5));
    const s = a * a * (3 - 2 * a);
    const hi = Math.max(0, (t - 0.75) / 0.25);
    for (let c = 0; c < 3; c++) {
      const pal = 0.5 + 0.5 * Math.cos(Math.PI * 2 * (c * 0.33 + t * 0.8 + hue));
      const bg = [13, 13, 18][c];
      lut[i * 3 + c] = bg * (1 - s) + (pal * 0.85 + hi * 0.35) * 255 * s;
    }
  }
  return lut;
}

export function ArtificialLife({ params, pointer, running, resetSignal, captureRef, onStatus, onMilestone }: ExperimentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const resetRef = useRef(false);
  const milestone = useRef(onMilestone);
  milestone.current = onMilestone;
  const store = useQualityStore();
  const bus = useBus();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onStatus('failed');
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const cols = store.get().tier === 'low' ? 150 : 220;
    const rows = Math.max(60, Math.min(240, Math.round((cols * rect.height) / Math.max(rect.width, 1))));
    canvas.width = cols;
    canvas.height = rows;
    const size = cols * rows;
    let U = new Float32Array(size);
    let V = new Float32Array(size);
    let U2 = new Float32Array(size);
    let V2 = new Float32Array(size);
    const img = ctx.createImageData(cols, rows);
    let lut = buildLut(params.current.hue);
    let lutHue = params.current.hue;
    let last: { x: number; y: number } | null = null;
    let seeded = false;

    const stamp = (cx: number, cy: number, r: number, erase: boolean) => {
      const r2 = r * r;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) {
        for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          if ((x - cx) ** 2 + (y - cy) ** 2 > r2) continue;
          const i = ((y + rows) % rows) * cols + ((x + cols) % cols);
          U[i] = erase ? 1 : 0.5;
          V[i] = erase ? 0 : 0.25 + Math.random() * 0.1;
        }
      }
    };

    const seed = () => {
      U.fill(1);
      V.fill(0);
      for (let k = 0; k < 14; k++) stamp(Math.random() * cols, Math.random() * rows, 2 + Math.random() * 4, false);
    };
    seed();

    const step = (f: number, kill: number, ix: number, iy: number, ir2: number) => {
      for (let y = 0; y < rows; y++) {
        const yu = ((y - 1 + rows) % rows) * cols;
        const yc = y * cols;
        const yd = ((y + 1) % rows) * cols;
        for (let x = 0; x < cols; x++) {
          const xl = (x - 1 + cols) % cols;
          const xr = (x + 1) % cols;
          const i = yc + x;
          const u = U[i];
          const v = V[i];
          const lu =
            -u + 0.2 * (U[yc + xl] + U[yc + xr] + U[yu + x] + U[yd + x]) + 0.05 * (U[yu + xl] + U[yu + xr] + U[yd + xl] + U[yd + xr]);
          const lv =
            -v + 0.2 * (V[yc + xl] + V[yc + xr] + V[yu + x] + V[yd + x]) + 0.05 * (V[yu + xl] + V[yu + xr] + V[yd + xl] + V[yd + xr]);
          const ff = ir2 > 0 && (x - ix) ** 2 + (y - iy) ** 2 < ir2 ? f + 0.014 : f;
          const uvv = u * v * v;
          const nu = u + lu - uvv + ff * (1 - u);
          const nv = v + 0.5 * lv + uvv - (kill + ff) * v;
          U2[i] = nu < 0 ? 0 : nu > 1 ? 1 : nu;
          V2[i] = nv < 0 ? 0 : nv > 1 ? 1 : nv;
        }
      }
      [U, U2] = [U2, U];
      [V, V2] = [V2, V];
    };

    const draw = () => {
      const d = img.data;
      for (let i = 0; i < size; i++) {
        const k = Math.min(255, (V[i] * 3.2 * 255) | 0) * 3;
        const o = i * 4;
        d[o] = lut[k];
        d[o + 1] = lut[k + 1];
        d[o + 2] = lut[k + 2];
        d[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    const frame = () => {
      if (resetRef.current) {
        resetRef.current = false;
        seed();
      }
      const p = params.current;
      const pt = pointer.current;
      if (p.hue !== lutHue) {
        lut = buildLut(p.hue);
        lutHue = p.hue;
      }
      const r = 1.5 + p.brush * 9;
      const gx = pt.x * cols;
      const gy = (1 - pt.y) * rows;
      if (pt.inside && pt.down) {
        const from = last ?? { x: gx, y: gy };
        const dist = Math.hypot(gx - from.x, gy - from.y);
        const n = Math.max(1, Math.ceil(dist / (r * 0.5)));
        for (let s = 1; s <= n; s++) stamp(from.x + ((gx - from.x) * s) / n, from.y + ((gy - from.y) * s) / n, r, p.erase > 0.5);
        last = { x: gx, y: gy };
        if (!seeded && p.erase < 0.5) {
          seeded = true;
          milestone.current?.('genesis');
        }
      } else last = null;

      const [f, kill] = species[Math.round(p.species)] ?? species[0];
      const steps = bus.reducedMotion ? 1 : Math.round(p.speed);
      const ir2 = pt.inside && !pt.down ? (r * 2.2) ** 2 : 0;
      for (let s = 0; s < steps; s++) step(f, kill, gx, gy, ir2);
      draw();
    };

    draw();
    loopRef.current = createLoop(frame, { fpsCap: () => store.settings().fpsCap });
    captureRef.current = () => {
      const out = document.createElement('canvas');
      out.width = cols * 6;
      out.height = rows * 6;
      const o = out.getContext('2d');
      if (!o) return null;
      o.imageSmoothingQuality = 'high';
      o.drawImage(canvas, 0, 0, out.width, out.height);
      return out.toDataURL('image/png');
    };
    onStatus('ready');

    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
      captureRef.current = null;
    };
  }, [store, bus, params, pointer, captureRef, onStatus]);

  useEffect(() => {
    if (running) loopRef.current?.start();
    else loopRef.current?.stop();
  }, [running]);

  useEffect(() => {
    if (resetSignal) resetRef.current = true;
  }, [resetSignal]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'auto', filter: 'contrast(1.08) saturate(1.1)' }} />;
}
