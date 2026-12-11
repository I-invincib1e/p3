import test from 'node:test';
import assert from 'node:assert/strict';
import { createLoop, type LoopEnv, type LoopMetrics } from './loop';
import { perfStore } from './perf';

function createFakeEnv() {
  let nextId = 1;
  let clock = 0;
  let hidden = false;
  const scheduled = new Map<number, FrameRequestCallback>();
  const visListeners = new Set<() => void>();

  const env: LoopEnv = {
    requestAnimationFrame(cb) {
      const id = nextId++;
      scheduled.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      scheduled.delete(id);
    },
    now: () => clock,
    isHidden: () => hidden,
    subscribeVisibility(cb) {
      visListeners.add(cb);
      return () => visListeners.delete(cb);
    },
  };

  return {
    env,
    pendingCount: () => scheduled.size,
    setHidden(next: boolean) {
      hidden = next;
      visListeners.forEach((cb) => cb());
    },
    advanceClock(ms: number) {
      clock += ms;
    },
    stepRaf(rafTimeMs: number) {
      clock = rafTimeMs;
      const entries = Array.from(scheduled.entries());
      scheduled.clear();
      for (const [, cb] of entries) cb(rafTimeMs);
    },
  };
}

test('createLoop separates 60Hz rAF callbacks from 30 FPS submitted frames and measures CPU submit time', () => {
  perfStore.resetForTests();
  const fake = createFakeEnv();
  const reports: LoopMetrics[] = [];
  let submitted = 0;

  const loop = createLoop(
    () => {
      submitted++;
      fake.advanceClock(3.5); // simulated 3.5ms CPU submission work
    },
    {
      id: 'test-bg',
      kind: 'background',
      fpsCap: () => 30,
      onMetrics: (m) => reports.push(m),
      env: fake.env,
    },
  );

  loop.start();
  assert.equal(loop.isRunning(), true);
  assert.equal(fake.pendingCount(), 1);

  // Drive 70 frames at 60Hz (16.667ms per rAF callback)
  for (let i = 1; i <= 70; i++) {
    fake.stepRaf(i * (1000 / 60));
  }

  assert.ok(reports.length >= 1, 'Expected at least one telemetry report window');
  const first = reports[0];
  assert.ok(first.callbackHz >= 58 && first.callbackHz <= 62, `Expected ~60Hz callbacks, got ${first.callbackHz}`);
  assert.ok(first.submittedFps >= 28 && first.submittedFps <= 32, `Expected ~30 submitted FPS, got ${first.submittedFps}`);
  assert.equal(first.targetFps, 30);
  assert.equal(first.capped, true);
  assert.ok(
    first.frameIntervalMeanMs >= 30 && first.frameIntervalMeanMs <= 36,
    `Expected ~33.3ms frame interval mean, got ${first.frameIntervalMeanMs}`,
  );
  assert.ok(
    first.cpuSubmitMeanMs >= 3.4 && first.cpuSubmitMeanMs <= 3.6,
    `Expected ~3.5ms CPU submit mean, got ${first.cpuSubmitMeanMs}`,
  );
  assert.ok(submitted >= 30 && submitted <= 37);

  const snap = perfStore.getSnapshot();
  const workload = snap.workloads.find((w) => w.id === 'test-bg');
  assert.ok(workload, 'Expected workload registered in perfStore');
  assert.equal(workload?.targetFps, 30);

  loop.stop();
  assert.equal(loop.isRunning(), false);
  assert.equal(fake.pendingCount(), 0);
  assert.equal(perfStore.getSnapshot().workloads.find((w) => w.id === 'test-bg'), undefined);
});

test('createLoop paces reduced-motion 12 FPS cap cleanly without inflating submitted FPS', () => {
  const fake = createFakeEnv();
  const reports: LoopMetrics[] = [];

  const loop = createLoop(() => fake.advanceClock(1), {
    fpsCap: () => 12,
    onMetrics: (m) => reports.push(m),
    env: fake.env,
  });

  loop.start();
  for (let i = 1; i <= 66; i++) {
    fake.stepRaf(i * (1000 / 60));
  }

  assert.ok(reports.length >= 1);
  assert.ok(reports[0].callbackHz >= 58 && reports[0].callbackHz <= 62);
  assert.ok(
    reports[0].submittedFps >= 11 && reports[0].submittedFps <= 14,
    `Expected ~12 submitted FPS, got ${reports[0].submittedFps}`,
  );
  loop.stop();
});

test('createLoop suspends rAF when hidden and resets window on resume so background time never reports bogus low FPS', () => {
  const fake = createFakeEnv();
  const reports: LoopMetrics[] = [];
  let maxDtSeen = 0;

  const loop = createLoop(
    (_, dt) => {
      if (dt > maxDtSeen) maxDtSeen = dt;
    },
    {
      fpsCap: () => 60,
      onMetrics: (m) => reports.push(m),
      env: fake.env,
    },
  );

  loop.start();
  // Run 30 frames (500ms) before hiding
  for (let i = 1; i <= 30; i++) {
    fake.stepRaf(i * (1000 / 60));
  }
  assert.equal(reports.length, 0);

  // Tab hidden for 60 seconds
  fake.setHidden(true);
  assert.equal(fake.pendingCount(), 0, 'rAF should be cancelled while hidden');

  // Resume 60 seconds later
  fake.advanceClock(60_000);
  fake.setHidden(false);
  assert.equal(fake.pendingCount(), 1, 'rAF should resume when visible again');

  // Run 65 frames after resume (t = 60500ms .. 61583ms)
  const resumeBase = 60_500;
  for (let i = 1; i <= 65; i++) {
    fake.stepRaf(resumeBase + i * (1000 / 60));
  }

  assert.ok(reports.length >= 1, 'Expected post-resume report');
  assert.ok(
    reports[0].submittedFps >= 55,
    `Expected healthy FPS after resume (no 60s stall penalty), got ${reports[0].submittedFps}`,
  );
  assert.ok(maxDtSeen <= 0.1, `dt should remain clamped after resume, got ${maxDtSeen}`);
  loop.stop();
});

test('createLoop submits zero frames when fpsCap returns 0', () => {
  const fake = createFakeEnv();
  let calls = 0;
  const reports: LoopMetrics[] = [];

  const loop = createLoop(
    () => {
      calls++;
    },
    {
      fpsCap: () => 0,
      onMetrics: (m) => reports.push(m),
      env: fake.env,
    },
  );

  loop.start();
  for (let i = 1; i <= 65; i++) {
    fake.stepRaf(i * (1000 / 60));
  }

  assert.equal(calls, 0);
  assert.ok(reports.length >= 1);
  assert.equal(reports[0].submittedFps, 0);
  loop.stop();
});

test('createLoop supports pause/resume without unregistering and ignores visibility wake while paused', () => {
  perfStore.resetForTests();
  const fake = createFakeEnv();
  let calls = 0;

  const loop = createLoop(() => {
    calls++;
  }, {
    id: 'test-pause',
    kind: 'preview',
    priority: 'preview',
    env: fake.env,
  });

  loop.start();
  assert.equal(loop.getState(), 'running');
  fake.stepRaf(16.6);
  assert.equal(calls, 1);

  loop.pause();
  assert.equal(loop.getState(), 'paused');
  assert.equal(loop.isRunning(), false);
  assert.equal(fake.pendingCount(), 0);

  const pausedWorkload = perfStore.getSnapshot().workloads.find((w) => w.id === 'test-pause');
  assert.equal(pausedWorkload?.state, 'paused');
  assert.equal(pausedWorkload?.running, false);
  assert.equal(pausedWorkload?.callbackHz, 0);

  // Toggling tab visibility while explicitly paused must NOT auto-resume
  fake.setHidden(true);
  fake.setHidden(false);
  assert.equal(fake.pendingCount(), 0);
  assert.equal(loop.getState(), 'paused');

  loop.resume();
  assert.equal(loop.getState(), 'running');
  assert.equal(fake.pendingCount(), 1);
  fake.stepRaf(100);
  assert.equal(calls, 2);

  loop.stop();
  assert.equal(loop.getState(), 'stopped');
  assert.equal(perfStore.getSnapshot().workloads.find((w) => w.id === 'test-pause'), undefined);
});

test('createLoop enters 0Hz idle sleep when frame returns false and wakes cleanly on demand', () => {
  perfStore.resetForTests();
  const fake = createFakeEnv();
  let remaining = 2;
  let calls = 0;

  const loop = createLoop(() => {
    calls++;
    remaining--;
    return remaining > 0;
  }, {
    id: 'test-idle',
    kind: 'ui',
    priority: 'input',
    env: fake.env,
  });

  loop.start();
  fake.stepRaf(16.6);
  assert.equal(calls, 1);
  assert.equal(loop.getState(), 'running');
  assert.equal(fake.pendingCount(), 1);

  // Second frame returns false -> loop enters idle sleep with 0 pending rAFs
  fake.stepRaf(33.2);
  assert.equal(calls, 2);
  assert.equal(loop.getState(), 'idle');
  assert.equal(fake.pendingCount(), 0);

  const idleWorkload = perfStore.getSnapshot().workloads.find((w) => w.id === 'test-idle');
  assert.equal(idleWorkload?.state, 'idle');
  assert.equal(idleWorkload?.running, false);

  // On-demand wake resumes scheduling immediately
  remaining = 1;
  loop.wake();
  assert.equal(loop.getState(), 'running');
  assert.equal(fake.pendingCount(), 1);

  fake.stepRaf(500);
  assert.equal(calls, 3);
  assert.equal(loop.getState(), 'idle');
  assert.equal(fake.pendingCount(), 0);

  // stepOnce renders a single frame without starting continuous rAF
  loop.stepOnce();
  assert.equal(calls, 4);
  assert.equal(loop.getState(), 'idle');
  assert.equal(fake.pendingCount(), 0);

  loop.stop();
});

test('priority registry enforces priority ordering and yields ambient/preview FPS when an experiment is active', async () => {
  const { resolvePriorityFpsCap } = await import('./loop');
  perfStore.resetForTests();

  perfStore.registerWorkload('bg', 'background', 60, 'background');
  perfStore.registerWorkload('cursor', 'ui', 60, 'input');
  perfStore.registerWorkload('card', 'preview', 60, 'preview');

  assert.equal(perfStore.hasActivePriority('experiment'), false);
  assert.equal(resolvePriorityFpsCap(60, 'background'), 60);
  assert.equal(resolvePriorityFpsCap(60, 'preview'), 60);

  // Activate a LAB experiment -> background/preview/decorative yield budget while input & experiment stay full rate
  perfStore.registerWorkload('lab-exp', 'experiment', 60, 'experiment');
  assert.equal(perfStore.hasActivePriority('experiment'), true);
  assert.equal(resolvePriorityFpsCap(60, 'input'), 60);
  assert.equal(resolvePriorityFpsCap(60, 'experiment'), 60);
  assert.equal(resolvePriorityFpsCap(60, 'background'), 15);
  assert.equal(resolvePriorityFpsCap(60, 'preview'), 20);
  assert.equal(resolvePriorityFpsCap(60, 'decorative'), 24);

  // Snapshot workloads are ordered by priority rank: input -> experiment -> background -> preview
  const order = perfStore.getSnapshot().workloads.map((w) => w.priority);
  assert.deepEqual(order, ['input', 'experiment', 'background', 'preview']);

  perfStore.resetForTests();
});

