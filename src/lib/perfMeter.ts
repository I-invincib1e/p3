import {
  defaultPriorityForKind,
  perfStore,
  type PerfWorkloadKind,
  type PerfWorkloadPriority,
  type PerfWorkloadState,
} from './perf';

export type WorkloadWindowMetrics = {
  callbackHz: number;
  submittedFps: number;
  targetFps: number;
  capped: boolean;
  frameIntervalMeanMs: number;
  frameIntervalP95Ms: number;
  frameIntervalMaxMs: number;
  cpuSubmitMeanMs: number;
  cpuSubmitP95Ms: number;
  cpuSubmitMaxMs: number;
  windowMs: number;
  callbacks: number;
  submissions: number;
};

export type WorkloadMeterOptions = {
  id?: string;
  kind?: PerfWorkloadKind;
  priority?: PerfWorkloadPriority;
  targetFps?: number;
  reportIntervalMs?: number;
  maxSamples?: number;
  onMetrics?: (metrics: WorkloadWindowMetrics) => void;
};

const DEFAULT_MAX_SAMPLES = 120;

export function mean(values: ArrayLike<number>, count = values.length): number {
  if (count <= 0) return 0;
  let sum = 0;
  for (let i = 0; i < count; i++) sum += values[i];
  return sum / count;
}

export function maxOf(values: ArrayLike<number>, count = values.length): number {
  if (count <= 0) return 0;
  let m = values[0];
  for (let i = 1; i < count; i++) {
    if (values[i] > m) m = values[i];
  }
  return m;
}

export function percentile(values: ArrayLike<number>, p: number, count = values.length): number {
  if (count <= 0) return 0;
  const sorted = new Float64Array(count);
  for (let i = 0; i < count; i++) sorted[i] = values[i];
  sorted.sort();
  const idx = Math.min(count - 1, Math.max(0, Math.ceil(count * p) - 1));
  return sorted[idx];
}

class RingBuffer {
  readonly data: Float64Array;
  private head = 0;
  private size = 0;

  constructor(capacity: number) {
    this.data = new Float64Array(capacity);
  }

  push(value: number) {
    this.data[this.head] = value;
    this.head = (this.head + 1) % this.data.length;
    if (this.size < this.data.length) this.size++;
  }

  get count() {
    return this.size;
  }

  clear() {
    this.head = 0;
    this.size = 0;
  }
}

export type WorkloadMeter = {
  start: (targetFps?: number) => void;
  stop: () => void;
  setRunning: (running: boolean, state?: PerfWorkloadState) => void;
  reset: () => void;
  recordCallback: (nowMs: number) => void;
  beginSubmit: (frameNowMs: number, clockNowMs?: number) => void;
  endSubmit: (clockNowMs: number) => void;
  flushIfDue: (nowMs: number, targetFps?: number) => WorkloadWindowMetrics | null;
};

/**
 * Lightweight, allocation-free-on-hot-path runtime meter for any rAF or render loop.
 * Measures raw callback frequency, submitted frame rate, inter-frame intervals (mean/p95/max),
 * and CPU submission time (mean/p95/max), flushing once per reporting window.
 */
export function createWorkloadMeter(opts: WorkloadMeterOptions = {}): WorkloadMeter {
  const reportIntervalMs = opts.reportIntervalMs ?? 1000;
  const maxSamples = opts.maxSamples ?? DEFAULT_MAX_SAMPLES;
  const kind = opts.kind ?? 'ui';
  const priority = opts.priority ?? defaultPriorityForKind(kind);
  const intervals = new RingBuffer(maxSamples);
  const cpuTimes = new RingBuffer(maxSamples);

  let registered = false;
  let windowStart: number | null = null;
  let lastSubmitAt: number | null = null;
  let cpuSubmitStart = 0;
  let inSubmit = false;
  let callbacks = 0;
  let submissions = 0;
  let currentTargetFps = opts.targetFps ?? 60;

  const clearWindow = () => {
    windowStart = null;
    callbacks = 0;
    submissions = 0;
    intervals.clear();
    cpuTimes.clear();
  };

  const reset = () => {
    lastSubmitAt = null;
    cpuSubmitStart = 0;
    inSubmit = false;
    clearWindow();
  };

  return {
    start(targetFps?: number) {
      if (typeof targetFps === 'number') currentTargetFps = targetFps;
      reset();
      if (opts.id) {
        perfStore.registerWorkload(opts.id, kind, currentTargetFps, priority);
        registered = true;
      }
    },

    stop() {
      reset();
      if (opts.id && registered) {
        perfStore.unregisterWorkload(opts.id);
        registered = false;
      }
    },

    setRunning(running: boolean, state?: PerfWorkloadState) {
      const nextState: PerfWorkloadState = state ?? (running ? 'running' : 'paused');
      if (!running) reset();
      if (opts.id && registered) {
        perfStore.updateWorkload(
          opts.id,
          running
            ? { running: true, state: nextState }
            : {
                running: false,
                state: nextState,
                callbackHz: 0,
                submittedFps: 0,
                frameIntervalMeanMs: 0,
                frameIntervalP95Ms: 0,
                frameIntervalMaxMs: 0,
              },
        );
      }
    },

    reset,

    recordCallback(nowMs: number) {
      if (windowStart === null) windowStart = nowMs;
      callbacks++;
    },

    beginSubmit(frameNowMs: number, clockNowMs = frameNowMs) {
      if (windowStart === null) windowStart = frameNowMs;
      const intervalMs = lastSubmitAt !== null ? frameNowMs - lastSubmitAt : 0;
      lastSubmitAt = frameNowMs;
      submissions++;
      if (intervalMs > 0) intervals.push(intervalMs);
      cpuSubmitStart = clockNowMs;
      inSubmit = true;
    },

    endSubmit(clockNowMs: number) {
      if (!inSubmit) return;
      inSubmit = false;
      const elapsed = Math.max(0, clockNowMs - cpuSubmitStart);
      cpuTimes.push(elapsed);
    },

    flushIfDue(nowMs: number, targetFps?: number): WorkloadWindowMetrics | null {
      if (typeof targetFps === 'number') currentTargetFps = targetFps;
      if (windowStart === null) return null;
      const elapsedWindow = nowMs - windowStart;
      if (elapsedWindow < reportIntervalMs) return null;

      const safeTarget = Number.isFinite(currentTargetFps) ? Math.max(0, currentTargetFps) : 60;
      const metrics: WorkloadWindowMetrics = {
        callbackHz: (callbacks * 1000) / elapsedWindow,
        submittedFps: (submissions * 1000) / elapsedWindow,
        targetFps: safeTarget,
        capped: safeTarget < 59.5,
        frameIntervalMeanMs: mean(intervals.data, intervals.count),
        frameIntervalP95Ms: percentile(intervals.data, 0.95, intervals.count),
        frameIntervalMaxMs: maxOf(intervals.data, intervals.count),
        cpuSubmitMeanMs: mean(cpuTimes.data, cpuTimes.count),
        cpuSubmitP95Ms: percentile(cpuTimes.data, 0.95, cpuTimes.count),
        cpuSubmitMaxMs: maxOf(cpuTimes.data, cpuTimes.count),
        windowMs: elapsedWindow,
        callbacks,
        submissions,
      };

      if (opts.id && registered) {
        perfStore.updateWorkload(opts.id, {
          running: true,
          state: 'running',
          callbackHz: metrics.callbackHz,
          submittedFps: metrics.submittedFps,
          targetFps: metrics.targetFps,
          capped: metrics.capped,
          frameIntervalMeanMs: metrics.frameIntervalMeanMs,
          frameIntervalP95Ms: metrics.frameIntervalP95Ms,
          frameIntervalMaxMs: metrics.frameIntervalMaxMs,
          cpuSubmitMeanMs: metrics.cpuSubmitMeanMs,
          cpuSubmitP95Ms: metrics.cpuSubmitP95Ms,
          cpuSubmitMaxMs: metrics.cpuSubmitMaxMs,
        });
      }

      opts.onMetrics?.(metrics);

      windowStart = nowMs;
      callbacks = 0;
      submissions = 0;
      intervals.clear();
      cpuTimes.clear();

      return metrics;
    },
  };
}
