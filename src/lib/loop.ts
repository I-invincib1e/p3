export type Loop = { start: () => void; stop: () => void };

type LoopOptions = {
  fpsCap?: () => number;
  onFps?: (fps: number) => void;
};

export function createLoop(frame: (time: number, dt: number) => void, opts: LoopOptions = {}): Loop {
  let raf = 0;
  let last = 0;
  let lastDraw = 0;
  let frames = 0;
  let windowStart = 0;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;
    if (!windowStart) windowStart = now;
    frames++;
    if (now - windowStart >= 1000) {
      opts.onFps?.((frames * 1000) / (now - windowStart));
      frames = 0;
      windowStart = now;
    }
    const cap = opts.fpsCap?.() ?? 60;
    const minDelta = 1000 / cap - 2;
    if (now - lastDraw < minDelta) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
    last = now;
    lastDraw = now;
    frame(now / 1000, dt);
  };

  return {
    start() {
      if (raf) return;
      last = 0;
      windowStart = 0;
      frames = 0;
      raf = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
