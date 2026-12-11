export type PerfBackend = 'pending' | 'webgpu' | 'webgl' | 'static';
export type PerfQualityMode = 'auto' | 'low' | 'medium' | 'high';
export type PerfTier = 'low' | 'medium' | 'high';
export type PerfContextKind = 'webgl' | 'webgpu' | 'canvas2d';
export type PerfWorkloadKind = 'background' | 'preview' | 'experiment' | 'ui' | 'bus';
export type PerfWorkloadPriority =
  | 'input'
  | 'experiment'
  | 'primary'
  | 'background'
  | 'preview'
  | 'decorative';
export type PerfWorkloadState = 'running' | 'paused' | 'idle';

export const WORKLOAD_PRIORITY_RANK: Record<PerfWorkloadPriority, number> = {
  input: 0,
  experiment: 1,
  primary: 2,
  background: 3,
  preview: 4,
  decorative: 5,
};

export function defaultPriorityForKind(kind: PerfWorkloadKind): PerfWorkloadPriority {
  switch (kind) {
    case 'bus':
      return 'input';
    case 'experiment':
      return 'experiment';
    case 'background':
      return 'background';
    case 'preview':
      return 'preview';
    case 'ui':
    default:
      return 'decorative';
  }
}

export type PerfWorkloadMetrics = {
  id: string;
  kind: PerfWorkloadKind;
  priority: PerfWorkloadPriority;
  state: PerfWorkloadState;
  running: boolean;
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
  updatedAt: number;
};

export type PerfQualityTransition = {
  at: number;
  from: PerfTier;
  to: PerfTier;
  mode: PerfQualityMode;
  reason: string;
  metrics?: {
    submittedFps: number;
    targetFps: number;
    cpuSubmitP95Ms?: number;
  };
};

export type PerfSummary = {
  activeWorkloads: number;
  suspendedWorkloads: number;
  totalWorkloads: number;
  totalCallbackHz: number;
  totalSubmittedFps: number;
  totalCpuSubmitMeanMs: number;
  worstFrameIntervalP95Ms: number;
  primaryWorkloadId: string | null;
};

export type PerfSnapshot = {
  timestamp: number;
  backend: PerfBackend;
  quality: {
    mode: PerfQualityMode;
    tier: PerfTier;
    maxAuto: PerfTier;
    softwareGl: boolean;
  };
  visibility: 'visible' | 'hidden';
  reducedMotion: boolean;
  contexts: Record<PerfContextKind, number>;
  summary: PerfSummary;
  workloads: PerfWorkloadMetrics[];
  transitions: PerfQualityTransition[];
  unsupported: {
    gpuFrameTimeMs: null;
    gpuFrameTimeNote: string;
  };
};

const MAX_TRANSITIONS = 12;

function computeSummary(list: PerfWorkloadMetrics[]): PerfSummary {
  let activeWorkloads = 0;
  let suspendedWorkloads = 0;
  let totalCallbackHz = 0;
  let totalSubmittedFps = 0;
  let totalCpuSubmitMeanMs = 0;
  let worstFrameIntervalP95Ms = 0;
  let primaryWorkloadId: string | null = null;

  for (let i = 0; i < list.length; i++) {
    const w = list[i];
    if (w.id === 'background-canvas') primaryWorkloadId = w.id;
    if (!w.running) {
      suspendedWorkloads++;
      continue;
    }
    activeWorkloads++;
    totalCallbackHz += w.callbackHz;
    totalSubmittedFps += w.submittedFps;
    totalCpuSubmitMeanMs += w.cpuSubmitMeanMs;
    if (w.frameIntervalP95Ms > worstFrameIntervalP95Ms) {
      worstFrameIntervalP95Ms = w.frameIntervalP95Ms;
    }
    if (!primaryWorkloadId) primaryWorkloadId = w.id;
  }

  return {
    activeWorkloads,
    suspendedWorkloads,
    totalWorkloads: list.length,
    totalCallbackHz,
    totalSubmittedFps,
    totalCpuSubmitMeanMs,
    worstFrameIntervalP95Ms,
    primaryWorkloadId,
  };
}

function createPerfStore() {
  let backend: PerfBackend = 'pending';
  let quality: PerfSnapshot['quality'] = {
    mode: 'auto',
    tier: 'medium',
    maxAuto: 'high',
    softwareGl: false,
  };
  let visibility: 'visible' | 'hidden' =
    typeof document !== 'undefined' && document.hidden ? 'hidden' : 'visible';
  let reducedMotion = false;
  const contexts: Record<PerfContextKind, number> = {
    webgl: 0,
    webgpu: 0,
    canvas2d: 0,
  };
  const workloads = new Map<string, PerfWorkloadMetrics>();
  const transitions: PerfQualityTransition[] = [];
  const listeners = new Set<() => void>();
  let version = 0;

  const notify = () => {
    version++;
    if (listeners.size === 0) return;
    listeners.forEach((l) => l());
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      visibility = document.hidden ? 'hidden' : 'visible';
      notify();
    });
  }

  const api = {
    setBackend(next: PerfBackend) {
      if (backend === next) return;
      backend = next;
      notify();
    },

    setQuality(next: PerfSnapshot['quality']) {
      if (
        quality.mode === next.mode &&
        quality.tier === next.tier &&
        quality.maxAuto === next.maxAuto &&
        quality.softwareGl === next.softwareGl
      ) {
        return;
      }
      quality = { ...next };
      notify();
    },

    setReducedMotion(next: boolean) {
      if (reducedMotion === next) return;
      reducedMotion = next;
      notify();
    },

    trackContext(kind: PerfContextKind, delta: 1 | -1) {
      contexts[kind] = Math.max(0, contexts[kind] + delta);
      notify();
    },

    registerWorkload(
      id: string,
      kind: PerfWorkloadKind,
      targetFps = 60,
      priority: PerfWorkloadPriority = defaultPriorityForKind(kind),
    ) {
      const existing = workloads.get(id);
      if (existing) {
        existing.kind = kind;
        existing.priority = priority;
        existing.state = 'running';
        existing.running = true;
        existing.targetFps = targetFps;
        existing.capped = targetFps < 59.5;
        existing.updatedAt = Date.now();
      } else {
        workloads.set(id, {
          id,
          kind,
          priority,
          state: 'running',
          running: true,
          callbackHz: 0,
          submittedFps: 0,
          targetFps,
          capped: targetFps < 59.5,
          frameIntervalMeanMs: 0,
          frameIntervalP95Ms: 0,
          frameIntervalMaxMs: 0,
          cpuSubmitMeanMs: 0,
          cpuSubmitP95Ms: 0,
          cpuSubmitMaxMs: 0,
          updatedAt: Date.now(),
        });
      }
      notify();
    },

    hasActivePriority(priority: PerfWorkloadPriority): boolean {
      for (const w of workloads.values()) {
        if (w.running && w.priority === priority) return true;
      }
      return false;
    },

    updateWorkload(id: string, patch: Partial<Omit<PerfWorkloadMetrics, 'id'>>) {
      const existing = workloads.get(id);
      if (!existing) return;
      Object.assign(existing, patch, { updatedAt: Date.now() });
      notify();
    },

    unregisterWorkload(id: string) {
      if (!workloads.delete(id)) return;
      notify();
    },

    recordTransition(transition: PerfQualityTransition) {
      transitions.push(transition);
      if (transitions.length > MAX_TRANSITIONS) transitions.shift();
      notify();
    },

    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    getVersion() {
      return version;
    },

    getListenerCount() {
      return listeners.size;
    },

    getSnapshot(): PerfSnapshot {
      const list = Array.from(workloads.values())
        .map((w) => ({ ...w }))
        .sort((a, b) => WORKLOAD_PRIORITY_RANK[a.priority] - WORKLOAD_PRIORITY_RANK[b.priority]);
      return {
        timestamp: Date.now(),
        backend,
        quality: { ...quality },
        visibility: typeof document !== 'undefined' && document.hidden ? 'hidden' : visibility,
        reducedMotion,
        contexts: { ...contexts },
        summary: computeSummary(list),
        workloads: list,
        transitions: transitions.map((t) => ({
          ...t,
          metrics: t.metrics ? { ...t.metrics } : undefined,
        })),
        unsupported: {
          gpuFrameTimeMs: null,
          gpuFrameTimeNote: 'Unavailable without WebGL/WebGPU timestamp queries or hardware profiler',
        },
      };
    },

    resetForTests() {
      backend = 'pending';
      quality = { mode: 'auto', tier: 'medium', maxAuto: 'high', softwareGl: false };
      visibility = 'visible';
      reducedMotion = false;
      contexts.webgl = 0;
      contexts.webgpu = 0;
      contexts.canvas2d = 0;
      workloads.clear();
      transitions.length = 0;
      version = 0;
    },
  };

  return api;
}

export const perfStore = createPerfStore();

declare global {
  interface Window {
    __HELIOS_PERF__?: () => PerfSnapshot;
  }
}

if (typeof window !== 'undefined') {
  window.__HELIOS_PERF__ = () => perfStore.getSnapshot();
}
