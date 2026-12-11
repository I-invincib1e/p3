import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildObservatoryViewModel,
  classifyWorkloadPacing,
  formatTerminalPerfSummary,
  parseDebugPerfCommand,
} from './perfObservatory.ts';
import type { PerfSnapshot, PerfWorkloadMetrics } from './perf.ts';

function makeWorkload(overrides: Partial<PerfWorkloadMetrics> = {}): PerfWorkloadMetrics {
  return {
    id: 'background-canvas',
    kind: 'background',
    priority: 'background',
    state: 'running',
    running: true,
    callbackHz: 60.0,
    submittedFps: 30.0,
    targetFps: 30,
    capped: true,
    frameIntervalMeanMs: 33.3,
    frameIntervalP95Ms: 35.1,
    frameIntervalMaxMs: 38.0,
    cpuSubmitMeanMs: 0.42,
    cpuSubmitP95Ms: 0.88,
    cpuSubmitMaxMs: 1.4,
    updatedAt: 1700000000000,
    ...overrides,
  };
}

function makeSnapshot(overrides: Partial<PerfSnapshot> = {}): PerfSnapshot {
  const workloads = overrides.workloads ?? [
    makeWorkload(),
    makeWorkload({
      id: 'input-bus',
      kind: 'bus',
      priority: 'input',
      state: 'idle',
      running: false,
      callbackHz: 0,
      submittedFps: 0,
      targetFps: 60,
      capped: false,
      frameIntervalMeanMs: 0,
      frameIntervalP95Ms: 0,
      frameIntervalMaxMs: 0,
      cpuSubmitMeanMs: 0,
      cpuSubmitP95Ms: 0,
      cpuSubmitMaxMs: 0,
    }),
  ];
  return {
    timestamp: 1700000001000,
    backend: 'webgl',
    quality: {
      mode: 'auto',
      tier: 'low',
      maxAuto: 'low',
      softwareGl: true,
    },
    visibility: 'visible',
    reducedMotion: false,
    contexts: { webgl: 1, webgpu: 0, canvas2d: 0 },
    summary: {
      activeWorkloads: 1,
      suspendedWorkloads: 1,
      totalWorkloads: workloads.length,
      totalCallbackHz: 60,
      totalSubmittedFps: 30,
      totalCpuSubmitMeanMs: 0.42,
      worstFrameIntervalP95Ms: 35.1,
      primaryWorkloadId: 'background-canvas',
    },
    workloads,
    transitions: [
      {
        at: 1700000000500,
        from: 'medium',
        to: 'low',
        mode: 'auto',
        reason: 'Submitted FPS below cap threshold',
        metrics: { submittedFps: 21.4, targetFps: 60, cpuSubmitP95Ms: 14.2 },
      },
    ],
    unsupported: {
      gpuFrameTimeMs: null,
      gpuFrameTimeNote: 'Unavailable without WebGL/WebGPU timestamp queries or hardware profiler',
    },
    ...overrides,
  };
}

test('parseDebugPerfCommand routes toggle, open, close, snapshot, and usage cleanly', () => {
  assert.deepEqual(parseDebugPerfCommand(['perf']), { kind: 'toggle' });
  assert.deepEqual(parseDebugPerfCommand(['PERF', 'toggle']), { kind: 'toggle' });
  assert.deepEqual(parseDebugPerfCommand(['perf', 'on']), { kind: 'open' });
  assert.deepEqual(parseDebugPerfCommand(['perf', 'open']), { kind: 'open' });
  assert.deepEqual(parseDebugPerfCommand(['perf', 'off']), { kind: 'close' });
  assert.deepEqual(parseDebugPerfCommand(['perf', 'close']), { kind: 'close' });
  assert.deepEqual(parseDebugPerfCommand(['perf', 'snapshot']), { kind: 'snapshot' });
  assert.deepEqual(parseDebugPerfCommand([]), { kind: 'usage' });
  assert.deepEqual(parseDebugPerfCommand(['other']), { kind: 'usage' });
  assert.deepEqual(parseDebugPerfCommand(['perf', 'invalid']), { kind: 'usage' });
});

test('classifyWorkloadPacing distinguishes suspended, capped, on-target, and below-target accurately', () => {
  assert.equal(classifyWorkloadPacing(makeWorkload({ running: false, state: 'idle' })), 'suspended');
  assert.equal(classifyWorkloadPacing(makeWorkload({ capped: true, targetFps: 30, submittedFps: 29.8 })), 'capped');
  assert.equal(classifyWorkloadPacing(makeWorkload({ capped: false, targetFps: 60, submittedFps: 59.5 })), 'on-target');
  assert.equal(classifyWorkloadPacing(makeWorkload({ capped: false, targetFps: 60, submittedFps: 42.0 })), 'below-target');
});

test('buildObservatoryViewModel separates measured, derived, and unavailable metrics honestly', () => {
  const vm = buildObservatoryViewModel(makeSnapshot());
  assert.equal(vm.backendLabel, 'WEBGL');
  assert.equal(vm.qualityLabel, 'auto · low');
  assert.equal(vm.softwareGl, true);
  assert.equal(vm.primary.id, 'background-canvas');
  assert.equal(vm.primary.callbackHzLabel, '60.0 Hz');
  assert.equal(vm.primary.submittedFpsLabel, '30.0 fps');
  assert.equal(vm.primary.provenance, 'measured');
  assert.equal(vm.aggregate.provenance, 'derived');
  assert.equal(vm.aggregate.activeCount, 1);
  assert.equal(vm.aggregate.suspendedCount, 1);
  assert.equal(vm.gpuFrameTime.provenance, 'unavailable');
  assert.equal(vm.gpuFrameTime.valueLabel, 'N/A');
  assert.equal(vm.transitions.length, 1);
  assert.equal(vm.transitions[0].transitionLabel, 'medium → low');
  assert.match(vm.transitions[0].metricsLabel ?? '', /21\.4 \/ 60 fps/);
});

test('formatTerminalPerfSummary explicitly tags MEASURED, DERIVED, and UNAVAILABLE lines', () => {
  const lines = formatTerminalPerfSummary(makeSnapshot());
  const joined = lines.join('\n');
  assert.match(joined, /\[MEASURED\]/);
  assert.match(joined, /\[DERIVED\]/);
  assert.match(joined, /\[UNAVAILABLE\]/);
  assert.match(joined, /gpu time\s+N\/A/);
  assert.match(joined, /medium → low/);
});
