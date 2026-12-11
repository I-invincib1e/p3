import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkloadMeter, maxOf, mean, percentile } from './perfMeter';
import { perfStore } from './perf';

test('createWorkloadMeter separates idle rAF callbacks from submitted frames and reports mean/p95/max', () => {
  perfStore.resetForTests();
  const windows: ReturnType<typeof createWorkloadMeter> extends never ? never : number[] = [];
  let lastMetrics: ReturnType<ReturnType<typeof createWorkloadMeter>['flushIfDue']> = null;

  const meter = createWorkloadMeter({
    id: 'cursor-sim',
    kind: 'ui',
    targetFps: 60,
    reportIntervalMs: 1000,
    onMetrics: (m) => {
      windows.push(m.submissions);
      lastMetrics = m;
    },
  });

  meter.start(60);

  // 61 callbacks at 60Hz (~1000ms), only every 3rd callback submits work (~20 FPS)
  // Last submitted frame has a 12ms CPU spike so max > p95 > mean
  for (let i = 0; i <= 60; i++) {
    const now = i * (1000 / 60);
    meter.recordCallback(now);
    if (i % 3 === 0) {
      const cpuCost = i === 60 ? 12.0 : 1.0;
      meter.beginSubmit(now, now);
      meter.endSubmit(now + cpuCost);
    }
    meter.flushIfDue(now, 60);
  }

  assert.equal(windows.length, 1);
  assert.ok(lastMetrics);
  assert.ok(lastMetrics!.callbackHz >= 59 && lastMetrics!.callbackHz <= 62);
  assert.ok(lastMetrics!.submittedFps >= 19 && lastMetrics!.submittedFps <= 22);
  assert.ok(lastMetrics!.frameIntervalMeanMs >= 49 && lastMetrics!.frameIntervalMeanMs <= 51);
  assert.ok(lastMetrics!.cpuSubmitMaxMs >= 11.9 && lastMetrics!.cpuSubmitMaxMs <= 12.1);
  assert.ok(lastMetrics!.cpuSubmitP95Ms <= 1.1);
  assert.ok(lastMetrics!.cpuSubmitMeanMs > 1.0 && lastMetrics!.cpuSubmitMeanMs < 2.0);

  meter.stop();
  assert.equal(perfStore.getSnapshot().workloads.length, 0);
});

test('createWorkloadMeter ring buffer wraps cleanly without allocating or leaking stale samples', () => {
  const meter = createWorkloadMeter({ maxSamples: 5, reportIntervalMs: 1000 });
  meter.start(60);

  // First 5 submissions have 10ms CPU cost; next 5 have 2ms CPU cost (overwrites ring buffer)
  for (let i = 0; i < 10; i++) {
    const t = i * 120;
    meter.recordCallback(t);
    meter.beginSubmit(t, t);
    meter.endSubmit(t + (i < 5 ? 10 : 2));
    const flushed = meter.flushIfDue(t, 60);
    if (flushed) {
      assert.equal(flushed.cpuSubmitMeanMs, 2);
      assert.equal(flushed.cpuSubmitMaxMs, 2);
      assert.equal(flushed.cpuSubmitP95Ms, 2);
      assert.equal(flushed.frameIntervalMeanMs, 120);
    }
  }
});

test('createWorkloadMeter reset prevents long hidden/paused gaps from inflating frame intervals', () => {
  const meter = createWorkloadMeter({ reportIntervalMs: 500 });
  meter.start(60);

  meter.recordCallback(0);
  meter.beginSubmit(0, 0);
  meter.endSubmit(1);

  // Pause for 60 seconds and reset
  meter.reset();

  let flushed = null;
  for (let i = 0; i <= 32; i++) {
    const t = 60_000 + i * 16;
    meter.recordCallback(t);
    meter.beginSubmit(t, t);
    meter.endSubmit(t + 1.5);
    const res = meter.flushIfDue(t, 60);
    if (res) flushed = res;
  }

  assert.ok(flushed);
  assert.equal(flushed!.frameIntervalMaxMs, 16);
  assert.equal(flushed!.frameIntervalP95Ms, 16);
  assert.equal(flushed!.cpuSubmitMeanMs, 1.5);
});

test('perfStore summary aggregates active workloads and ignores paused workloads', () => {
  perfStore.resetForTests();

  perfStore.registerWorkload('background-canvas', 'background', 30);
  perfStore.updateWorkload('background-canvas', {
    running: true,
    callbackHz: 60,
    submittedFps: 30,
    frameIntervalMeanMs: 33.3,
    frameIntervalP95Ms: 34.0,
    frameIntervalMaxMs: 35.0,
    cpuSubmitMeanMs: 1.2,
    cpuSubmitP95Ms: 1.5,
    cpuSubmitMaxMs: 2.0,
  });

  perfStore.registerWorkload('input-bus', 'bus', 60);
  perfStore.updateWorkload('input-bus', {
    running: true,
    callbackHz: 60,
    submittedFps: 60,
    frameIntervalMeanMs: 16.6,
    frameIntervalP95Ms: 17.0,
    frameIntervalMaxMs: 18.0,
    cpuSubmitMeanMs: 0.3,
    cpuSubmitP95Ms: 0.4,
    cpuSubmitMaxMs: 0.6,
  });

  perfStore.registerWorkload('paused-preview', 'preview', 30);
  perfStore.updateWorkload('paused-preview', {
    running: false,
    callbackHz: 60,
    submittedFps: 30,
    frameIntervalP95Ms: 99,
    cpuSubmitMeanMs: 5.0,
  });

  const snap = perfStore.getSnapshot();
  assert.equal(snap.summary.totalWorkloads, 3);
  assert.equal(snap.summary.activeWorkloads, 2);
  assert.equal(snap.summary.totalCallbackHz, 120);
  assert.equal(snap.summary.totalSubmittedFps, 90);
  assert.ok(Math.abs(snap.summary.totalCpuSubmitMeanMs - 1.5) < 1e-9);
  assert.equal(snap.summary.worstFrameIntervalP95Ms, 34.0);
  assert.equal(snap.summary.primaryWorkloadId, 'background-canvas');

  // Direct math helper sanity checks
  assert.equal(mean([2, 4, 6]), 4);
  assert.equal(maxOf([2, 9, 6]), 9);
  assert.equal(percentile([1, 2, 3, 4, 100], 0.95), 100);
  assert.equal(percentile([], 0.95), 0);
});
