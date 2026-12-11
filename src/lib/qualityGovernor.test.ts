import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGovernorState,
  evaluateQualitySample,
  type QualityGovernorConfig,
  type QualitySample,
} from './qualityGovernor';

const desktopConfig: QualityGovernorConfig = { maxAuto: 'high' };

test('intentional 30 FPS cap (low/softwareGl) holding 29-30 FPS never triggers a false downgrade', () => {
  let state = createGovernorState('auto', 'medium');
  for (let i = 0; i < 5; i++) {
    const res = evaluateQualitySample(
      state,
      { submittedFps: 29.5, callbackHz: 60, targetFps: 30, cpuSubmitP95Ms: 4 },
      { maxAuto: 'medium' },
    );
    state = res.state;
    assert.equal(res.changed, false);
    assert.equal(state.tier, 'medium');
  }
});

test('reducedMotion (12 FPS cap) and hidden/paused windows are ignored and clear stale slow streaks', () => {
  let state = createGovernorState('auto', 'high');
  // One slow window builds slow=1
  const s1 = evaluateQualitySample(state, { submittedFps: 35, targetFps: 60 }, desktopConfig);
  state = s1.state;
  assert.equal(state.slow, 1);

  // Reduced motion window at 12 FPS must be ignored and reset streak
  const s2 = evaluateQualitySample(
    state,
    { submittedFps: 12, targetFps: 12, reducedMotion: true },
    desktopConfig,
  );
  state = s2.state;
  assert.equal(s2.changed, false);
  assert.equal(s2.ignoredReason, 'reduced-motion');
  assert.equal(state.slow, 0);
  assert.equal(state.tier, 'high');

  // Hidden tab window is also ignored
  const s3 = evaluateQualitySample(
    state,
    { submittedFps: 1, targetFps: 60, hidden: true },
    desktopConfig,
  );
  assert.equal(s3.changed, false);
  assert.equal(s3.ignoredReason, 'document-hidden');
});

test('downgrades after 2 consecutive underperforming windows and enters 3-window cooldown', () => {
  let state = createGovernorState('auto', 'high');

  const w1 = evaluateQualitySample(state, { submittedFps: 40, targetFps: 60, now: 1000 }, desktopConfig);
  assert.equal(w1.changed, false);
  state = w1.state;

  const w2 = evaluateQualitySample(state, { submittedFps: 39, targetFps: 60, now: 2000 }, desktopConfig);
  assert.equal(w2.changed, true);
  assert.equal(w2.state.tier, 'medium');
  assert.equal(w2.state.cooldown, 3);
  assert.ok(w2.transition);
  assert.equal(w2.transition?.from, 'high');
  assert.equal(w2.transition?.to, 'medium');
  assert.match(w2.transition?.reason ?? '', /fell below/i);
  state = w2.state;

  // Next 3 windows are absorbed by cooldown even if slow
  for (let i = 0; i < 3; i++) {
    const cd = evaluateQualitySample(state, { submittedFps: 25, targetFps: 60 }, desktopConfig);
    assert.equal(cd.changed, false);
    assert.equal(cd.ignoredReason, 'cooldown');
    state = cd.state;
  }
  assert.equal(state.cooldown, 0);
});

test('downgrades when CPU submit p95 exceeds 75% of active frame budget', () => {
  let state = createGovernorState('auto', 'medium');
  const sample: QualitySample = {
    submittedFps: 55,
    targetFps: 60,
    cpuSubmitP95Ms: 14.2, // > 12.5ms (75% of 16.67ms)
    now: 5000,
  };

  state = evaluateQualitySample(state, sample, desktopConfig).state;
  const second = evaluateQualitySample(state, sample, desktopConfig);
  assert.equal(second.changed, true);
  assert.equal(second.state.tier, 'low');
  assert.ok(second.transition);
  assert.match(second.transition?.reason ?? '', /CPU submit p95/i);
});

test('low tier capped at 30 FPS can upgrade to medium after 6 smooth windows with low CPU submit time', () => {
  let state = createGovernorState('auto', 'low');
  for (let i = 1; i <= 5; i++) {
    const res = evaluateQualitySample(
      state,
      { submittedFps: 29.8, targetFps: 30, cpuSubmitP95Ms: 4.5 },
      desktopConfig,
    );
    assert.equal(res.changed, false);
    state = res.state;
  }

  const sixth = evaluateQualitySample(
    state,
    { submittedFps: 29.9, targetFps: 30, cpuSubmitP95Ms: 4.2, now: 9000 },
    desktopConfig,
  );
  assert.equal(sixth.changed, true);
  assert.equal(sixth.state.tier, 'medium');
  assert.ok(sixth.transition);
  assert.equal(sixth.transition?.from, 'low');
  assert.equal(sixth.transition?.to, 'medium');
  assert.match(sixth.transition?.reason ?? '', /Sustained 29\.9 FPS/i);
});

test('respects maxAuto ceiling and ignores all samples in manual quality mode', () => {
  let swState = createGovernorState('auto', 'low');
  for (let i = 0; i < 8; i++) {
    const res = evaluateQualitySample(
      swState,
      { submittedFps: 30, targetFps: 30, cpuSubmitP95Ms: 2 },
      { maxAuto: 'low' },
    );
    assert.equal(res.changed, false);
    swState = res.state;
  }
  assert.equal(swState.tier, 'low');

  const manual = createGovernorState('high', 'high');
  const res = evaluateQualitySample(manual, { submittedFps: 15, targetFps: 60 }, desktopConfig);
  assert.equal(res.changed, false);
  assert.equal(res.ignoredReason, 'manual-mode');
  assert.equal(res.state.tier, 'high');
});
