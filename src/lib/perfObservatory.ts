import type { PerfQualityTransition, PerfSnapshot, PerfWorkloadMetrics } from '@/lib/perf';

export type MetricProvenance = 'measured' | 'derived' | 'unavailable';

export type ObservatoryWorkloadRow = {
  id: string;
  kind: PerfWorkloadMetrics['kind'];
  priority: PerfWorkloadMetrics['priority'];
  state: PerfWorkloadMetrics['state'];
  running: boolean;
  callbackHzLabel: string;
  submittedFpsLabel: string;
  targetFpsLabel: string;
  pacingStatus: 'suspended' | 'capped' | 'on-target' | 'below-target';
  intervalLabel: string;
  cpuLabel: string;
  provenance: MetricProvenance;
};

export type ObservatoryTransitionRow = {
  timeLabel: string;
  transitionLabel: string;
  mode: string;
  reason: string;
  metricsLabel: string | null;
};

export type ObservatoryViewModel = {
  backendLabel: string;
  qualityLabel: string;
  maxAutoLabel: string;
  softwareGl: boolean;
  visibility: PerfSnapshot['visibility'];
  reducedMotion: boolean;
  contexts: PerfSnapshot['contexts'];
  primary: {
    id: string;
    callbackHzLabel: string;
    submittedFpsLabel: string;
    targetFpsLabel: string;
    intervalMeanLabel: string;
    intervalP95Label: string;
    intervalMaxLabel: string;
    cpuMeanLabel: string;
    cpuP95Label: string;
    provenance: MetricProvenance;
  };
  aggregate: {
    activeCount: number;
    suspendedCount: number;
    totalCount: number;
    totalCallbackHzLabel: string;
    totalSubmittedFpsLabel: string;
    worstP95Label: string;
    totalCpuMeanLabel: string;
    provenance: 'derived';
  };
  gpuFrameTime: {
    valueLabel: string;
    note: string;
    provenance: 'unavailable';
  };
  workloads: ObservatoryWorkloadRow[];
  transitions: ObservatoryTransitionRow[];
};

export type DebugPerfAction =
  | { kind: 'toggle' }
  | { kind: 'open' }
  | { kind: 'close' }
  | { kind: 'snapshot' }
  | { kind: 'usage' };

export function parseDebugPerfCommand(args: string[]): DebugPerfAction {
  const normalized = args.map((a) => a.toLowerCase()).filter(Boolean);
  if (normalized.length === 0) return { kind: 'usage' };

  const [topic, sub] = normalized;
  if (topic !== 'perf') return { kind: 'usage' };

  if (!sub || sub === 'toggle') return { kind: 'toggle' };
  if (sub === 'on' || sub === 'open' || sub === 'show') return { kind: 'open' };
  if (sub === 'off' || sub === 'close' || sub === 'hide') return { kind: 'close' };
  if (sub === 'snapshot' || sub === 'dump' || sub === 'status') return { kind: 'snapshot' };
  return { kind: 'usage' };
}

export function formatHz(value: number): string {
  if (!Number.isFinite(value) || value <= 0.05) return '0.0';
  return value.toFixed(1);
}

export function formatMs(value: number): string {
  if (!Number.isFinite(value) || value <= 0.005) return '0.0';
  return value < 10 ? value.toFixed(2) : value.toFixed(1);
}

export function formatTimestampHms(epochMs: number): string {
  if (!Number.isFinite(epochMs) || epochMs <= 0) return '--:--:--';
  const d = new Date(epochMs);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function classifyWorkloadPacing(w: PerfWorkloadMetrics): ObservatoryWorkloadRow['pacingStatus'] {
  if (!w.running || w.state !== 'running') return 'suspended';
  if (w.targetFps > 0 && w.submittedFps > 0 && w.submittedFps < w.targetFps * 0.85) {
    return 'below-target';
  }
  if (w.capped) return 'capped';
  return 'on-target';
}

function formatTransitionRow(t: PerfQualityTransition): ObservatoryTransitionRow {
  const metricsLabel = t.metrics
    ? `${formatHz(t.metrics.submittedFps)} / ${Math.round(t.metrics.targetFps)} fps` +
      (t.metrics.cpuSubmitP95Ms !== undefined ? ` · cpu p95 ${formatMs(t.metrics.cpuSubmitP95Ms)} ms` : '')
    : null;
  return {
    timeLabel: formatTimestampHms(t.at),
    transitionLabel: `${t.from} → ${t.to}`,
    mode: t.mode,
    reason: t.reason,
    metricsLabel,
  };
}

export function buildObservatoryViewModel(snapshot: PerfSnapshot): ObservatoryViewModel {
  const primaryWorkload =
    snapshot.workloads.find((w) => w.id === snapshot.summary.primaryWorkloadId) ??
    snapshot.workloads.find((w) => w.running) ??
    snapshot.workloads[0] ??
    null;

  const workloads: ObservatoryWorkloadRow[] = snapshot.workloads.map((w) => ({
    id: w.id,
    kind: w.kind,
    priority: w.priority,
    state: w.state,
    running: w.running,
    callbackHzLabel: `${formatHz(w.callbackHz)} Hz`,
    submittedFpsLabel: `${formatHz(w.submittedFps)} fps`,
    targetFpsLabel: w.targetFps > 0 ? `${Math.round(w.targetFps)} cap` : '0 Hz',
    pacingStatus: classifyWorkloadPacing(w),
    intervalLabel: `${formatMs(w.frameIntervalMeanMs)} / ${formatMs(w.frameIntervalP95Ms)} ms`,
    cpuLabel: `${formatMs(w.cpuSubmitMeanMs)} / ${formatMs(w.cpuSubmitP95Ms)} ms`,
    provenance: 'measured',
  }));

  const transitions = [...snapshot.transitions].reverse().map(formatTransitionRow);

  return {
    backendLabel: snapshot.backend.toUpperCase(),
    qualityLabel: `${snapshot.quality.mode} · ${snapshot.quality.tier}`,
    maxAutoLabel: snapshot.quality.maxAuto,
    softwareGl: snapshot.quality.softwareGl,
    visibility: snapshot.visibility,
    reducedMotion: snapshot.reducedMotion,
    contexts: snapshot.contexts,
    primary: {
      id: primaryWorkload?.id ?? 'none',
      callbackHzLabel: primaryWorkload ? `${formatHz(primaryWorkload.callbackHz)} Hz` : '0.0 Hz',
      submittedFpsLabel: primaryWorkload ? `${formatHz(primaryWorkload.submittedFps)} fps` : '0.0 fps',
      targetFpsLabel:
        primaryWorkload && primaryWorkload.targetFps > 0
          ? `${Math.round(primaryWorkload.targetFps)} fps`
          : '0 Hz (idle)',
      intervalMeanLabel: primaryWorkload ? `${formatMs(primaryWorkload.frameIntervalMeanMs)} ms` : '0.0 ms',
      intervalP95Label: primaryWorkload ? `${formatMs(primaryWorkload.frameIntervalP95Ms)} ms` : '0.0 ms',
      intervalMaxLabel: primaryWorkload ? `${formatMs(primaryWorkload.frameIntervalMaxMs)} ms` : '0.0 ms',
      cpuMeanLabel: primaryWorkload ? `${formatMs(primaryWorkload.cpuSubmitMeanMs)} ms` : '0.0 ms',
      cpuP95Label: primaryWorkload ? `${formatMs(primaryWorkload.cpuSubmitP95Ms)} ms` : '0.0 ms',
      provenance: 'measured',
    },
    aggregate: {
      activeCount: snapshot.summary.activeWorkloads,
      suspendedCount: snapshot.summary.suspendedWorkloads,
      totalCount: snapshot.summary.totalWorkloads,
      totalCallbackHzLabel: `${formatHz(snapshot.summary.totalCallbackHz)} Hz`,
      totalSubmittedFpsLabel: `${formatHz(snapshot.summary.totalSubmittedFps)} fps`,
      worstP95Label: `${formatMs(snapshot.summary.worstFrameIntervalP95Ms)} ms`,
      totalCpuMeanLabel: `${formatMs(snapshot.summary.totalCpuSubmitMeanMs)} ms`,
      provenance: 'derived',
    },
    gpuFrameTime: {
      valueLabel: 'N/A',
      note: snapshot.unsupported.gpuFrameTimeNote,
      provenance: 'unavailable',
    },
    workloads,
    transitions,
  };
}

export function formatTerminalPerfSummary(snapshot: PerfSnapshot): string[] {
  const vm = buildObservatoryViewModel(snapshot);
  const lines = [
    `backend    ${vm.backendLabel}${vm.softwareGl ? ' (software-GL)' : ''}  [MEASURED]`,
    `quality    ${vm.qualityLabel} (maxAuto: ${vm.maxAutoLabel})  [MEASURED]`,
    `env        visibility=${vm.visibility} · reducedMotion=${vm.reducedMotion ? 'on' : 'off'}  [MEASURED]`,
    `contexts   webgl=${vm.contexts.webgl} · webgpu=${vm.contexts.webgpu} · canvas2d=${vm.contexts.canvas2d}  [MEASURED]`,
    `primary    ${vm.primary.id}: cb ${vm.primary.callbackHzLabel} → sub ${vm.primary.submittedFpsLabel} (cap ${vm.primary.targetFpsLabel})  [MEASURED]`,
    `pacing     interval mean/p95 ${vm.primary.intervalMeanLabel}/${vm.primary.intervalP95Label} · cpu ${vm.primary.cpuMeanLabel}/${vm.primary.cpuP95Label}  [MEASURED]`,
    `workloads  ${vm.aggregate.activeCount} active / ${vm.aggregate.suspendedCount} suspended (${vm.aggregate.totalCount} total · sum ${vm.aggregate.totalSubmittedFpsLabel})  [DERIVED]`,
    `gpu time   ${vm.gpuFrameTime.valueLabel} — ${vm.gpuFrameTime.note}  [UNAVAILABLE]`,
  ];
  if (vm.transitions.length > 0) {
    const latest = vm.transitions[0];
    lines.push(`last gov   [${latest.timeLabel}] ${latest.transitionLabel} (${latest.mode}): ${latest.reason}`);
  }
  return lines;
}
