import {
  defaultPriorityForKind,
  perfStore,
  type PerfWorkloadKind,
  type PerfWorkloadPriority,
} from './perf';
import {
  createWorkloadMeter,
  maxOf,
  mean,
  percentile,
  type WorkloadWindowMetrics,
} from './perfMeter';

export { mean, percentile, maxOf };

export type LoopLifecycleState = 'stopped' | 'running' | 'paused' | 'idle';

export type Loop = {
  /** Registers the workload (if stopped) and begins scheduling frames. */
  start: () => void;
  /** Suspends scheduling without unregistering; ignores visibility wakeups until resume()/start(). */
  pause: () => void;
  /** Resumes a paused or idle loop without losing registration. */
  resume: () => void;
  /** Enters on-demand idle sleep (0 Hz rAF) until wake() or start() is called. */
  sleep: () => void;
  /** Wakes an idle loop immediately on demand (no-op if paused or stopped). */
  wake: () => void;
  /** Renders a single frame immediately without starting a continuous rAF loop. */
  stepOnce: () => void;
  /** Disposes the loop, cancelling rAF, removing visibility listeners, and unregistering telemetry. */
  stop: () => void;
  /** True while the loop is actively started (including when temporarily hidden or idle unless stopped/paused). */
  isRunning: () => boolean;
  /** Exact current lifecycle state. */
  getState: () => LoopLifecycleState;
};

export type LoopMetrics = WorkloadWindowMetrics;

export type LoopEnv = {
  requestAnimationFrame: (cb: FrameRequestCallback) => number;
  cancelAnimationFrame: (id: number) => void;
  now: () => number;
  isHidden: () => boolean;
  subscribeVisibility?: (cb: () => void) => () => void;
};

export type LoopOptions = {
  id?: string;
  kind?: PerfWorkloadKind;
  priority?: PerfWorkloadPriority;
  fpsCap?: () => number;
  onFps?: (submittedFps: number) => void;
  onMetrics?: (metrics: LoopMetrics) => void;
  reportIntervalMs?: number;
  env?: LoopEnv;
};

/**
 * Computes a priority-aware FPS cap so ambient backgrounds and secondary previews
 * gracefully yield frame budget whenever a higher-priority LAB experiment is actively running.
 */
export function resolvePriorityFpsCap(
  baseCap: number,
  priority: PerfWorkloadPriority,
  hasActiveExperiment = perfStore.hasActivePriority('experiment'),
): number {
  if (!Number.isFinite(baseCap) || baseCap <= 0) return 0;
  if (!hasActiveExperiment) return baseCap;
  if (priority === 'background') return Math.min(baseCap, 15);
  if (priority === 'preview') return Math.min(baseCap, 20);
  if (priority === 'decorative') return Math.min(baseCap, 24);
  return baseCap;
}

function defaultEnv(): LoopEnv {
  return {
    requestAnimationFrame: (cb) => window.requestAnimationFrame(cb),
    cancelAnimationFrame: (id) => window.cancelAnimationFrame(id),
    now: () => performance.now(),
    isHidden: () => (typeof document !== 'undefined' ? document.hidden : false),
    subscribeVisibility:
      typeof document !== 'undefined'
        ? (cb) => {
            document.addEventListener('visibilitychange', cb);
            return () => document.removeEventListener('visibilitychange', cb);
          }
        : undefined,
  };
}

/**
 * Unified animation loop with deterministic start/pause/resume/sleep/wake/stop lifecycles,
 * automatic hidden-tab suspension, cap-aware frame pacing, and Phase 1 telemetry metering.
 *
 * Returning `false` from `frame` transitions the loop cleanly into `idle` sleep (0 Hz rAF)
 * until `loop.wake()` is called on demand.
 */
export function createLoop(
  frame: (time: number, dt: number) => void | boolean,
  opts: LoopOptions = {},
): Loop {
  const env = opts.env ?? defaultEnv();
  const kind = opts.kind ?? 'ui';
  const priority = opts.priority ?? defaultPriorityForKind(kind);

  const meter = createWorkloadMeter({
    id: opts.id,
    kind,
    priority,
    reportIntervalMs: opts.reportIntervalMs ?? 1000,
    onMetrics(metrics) {
      opts.onMetrics?.(metrics);
      opts.onFps?.(metrics.submittedFps);
    },
  });

  let state: LoopLifecycleState = 'stopped';
  let raf = 0;
  let unsubVisibility: (() => void) | null = null;
  let lastSubmitAt = 0;
  let nextDrawAt = 0;

  const resetPacing = () => {
    lastSubmitAt = 0;
    nextDrawAt = 0;
    meter.reset();
  };

  const cancelPending = () => {
    if (!raf) return;
    env.cancelAnimationFrame(raf);
    raf = 0;
  };

  const scheduleNext = () => {
    if (state !== 'running' || raf || env.isHidden()) return;
    raf = env.requestAnimationFrame(tick);
  };

  const ensureVisibilitySub = () => {
    if (!unsubVisibility && env.subscribeVisibility) {
      unsubVisibility = env.subscribeVisibility(handleVisibility);
    }
  };

  const handleVisibility = () => {
    if (state !== 'running') return;
    if (env.isHidden()) {
      cancelPending();
      resetPacing();
      meter.setRunning(false, 'paused');
    } else {
      resetPacing();
      meter.setRunning(true, 'running');
      scheduleNext();
    }
  };

  const enterIdle = () => {
    if (state === 'stopped') return;
    state = 'idle';
    cancelPending();
    resetPacing();
    meter.setRunning(false, 'idle');
  };

  const tick = (now: number) => {
    raf = 0;
    if (state !== 'running') return;

    if (env.isHidden()) {
      resetPacing();
      meter.setRunning(false, 'paused');
      return;
    }

    meter.recordCallback(now);

    const rawCap = opts.fpsCap?.() ?? 60;
    const targetFps = Number.isFinite(rawCap) ? Math.max(0, rawCap) : 60;

    let shouldSubmit = false;
    if (targetFps > 0) {
      if (targetFps >= 59.5 || !lastSubmitAt) {
        shouldSubmit = true;
        nextDrawAt = now;
      } else {
        const minInterval = 1000 / targetFps;
        const tolerance = Math.min(1.5, minInterval * 0.05);
        if (now + tolerance >= nextDrawAt) {
          shouldSubmit = true;
          nextDrawAt =
            now - nextDrawAt > minInterval * 2 ? now + minInterval : nextDrawAt + minInterval;
        }
      }
    }

    let keepRunning = true;
    if (shouldSubmit) {
      const intervalMs = lastSubmitAt ? now - lastSubmitAt : 0;
      const dt = lastSubmitAt ? Math.min(intervalMs / 1000, 0.1) : 1 / Math.max(targetFps, 1);
      lastSubmitAt = now;

      meter.beginSubmit(now, env.now());
      const res = frame(now / 1000, dt);
      meter.endSubmit(env.now());
      if (res === false) keepRunning = false;
    }

    if (!keepRunning) {
      enterIdle();
      return;
    }

    if (state === 'running') {
      meter.flushIfDue(now, targetFps);
      scheduleNext();
    }
  };

  return {
    start() {
      if (state === 'running') {
        scheduleNext();
        return;
      }
      const wasStopped = state === 'stopped';
      state = 'running';
      lastSubmitAt = 0;
      nextDrawAt = 0;
      if (wasStopped) {
        meter.start(opts.fpsCap?.() ?? 60);
      } else {
        meter.setRunning(true, 'running');
      }
      ensureVisibilitySub();
      if (!env.isHidden()) {
        scheduleNext();
      } else {
        meter.setRunning(false, 'paused');
      }
    },

    pause() {
      if (state === 'stopped' || state === 'paused') return;
      state = 'paused';
      cancelPending();
      resetPacing();
      meter.setRunning(false, 'paused');
    },

    resume() {
      if (state !== 'paused' && state !== 'idle') return;
      state = 'running';
      resetPacing();
      ensureVisibilitySub();
      if (!env.isHidden()) {
        meter.setRunning(true, 'running');
        scheduleNext();
      } else {
        meter.setRunning(false, 'paused');
      }
    },

    sleep() {
      enterIdle();
    },

    wake() {
      if (state !== 'idle') return;
      state = 'running';
      resetPacing();
      if (!env.isHidden()) {
        meter.setRunning(true, 'running');
        scheduleNext();
      } else {
        meter.setRunning(false, 'paused');
      }
    },

    stepOnce() {
      if (env.isHidden()) return;
      const now = env.now();
      frame(now / 1000, 0);
    },

    stop() {
      if (state === 'stopped') return;
      state = 'stopped';
      cancelPending();
      lastSubmitAt = 0;
      nextDrawAt = 0;
      unsubVisibility?.();
      unsubVisibility = null;
      meter.stop();
    },

    isRunning() {
      return state === 'running';
    },

    getState() {
      return state;
    },
  };
}
