import test from 'node:test';
import assert from 'node:assert/strict';
import {
  damp,
  dampAlpha,
  dampSnap,
  decay,
  decaySnap,
  lambdaFromDecay60,
  lambdaFromLerp60,
} from './damping';

function simulateDamp(steps: number, totalSec: number, lambda: number) {
  const dt = totalSec / steps;
  let value = 0;
  for (let i = 0; i < steps; i++) {
    value = damp(value, 1, lambda, dt);
  }
  return value;
}

function simulateDecay(steps: number, totalSec: number, lambda: number) {
  const dt = totalSec / steps;
  let value = 100;
  for (let i = 0; i < steps; i++) {
    value = decay(value, lambda, dt);
  }
  return value;
}

test('damp produces identical trajectories at 30 Hz, 60 Hz, and 120 Hz', () => {
  const lambda = lambdaFromLerp60(0.12);
  const v30 = simulateDamp(30, 1.0, lambda);
  const v60 = simulateDamp(60, 1.0, lambda);
  const v120 = simulateDamp(120, 1.0, lambda);

  assert.ok(Math.abs(v30 - v60) < 1e-12, `30Hz (${v30}) vs 60Hz (${v60})`);
  assert.ok(Math.abs(v60 - v120) < 1e-12, `60Hz (${v60}) vs 120Hz (${v120})`);

  // At 60Hz, a single 1/60s step matches the legacy factor 0.12 exactly
  const oneStep = damp(0, 1, lambda, 1 / 60);
  assert.ok(Math.abs(oneStep - 0.12) < 1e-12);
});

test('decay produces identical trajectories across refresh rates and matches legacy 60Hz factors', () => {
  const lambda86 = lambdaFromDecay60(0.86);
  const v30 = simulateDecay(30, 1.0, lambda86);
  const v60 = simulateDecay(60, 1.0, lambda86);
  const v120 = simulateDecay(120, 1.0, lambda86);

  assert.ok(Math.abs(v30 - v60) < 1e-12);
  assert.ok(Math.abs(v60 - v120) < 1e-12);

  // Single 1/60s step matches exact 0.86 retention
  assert.ok(Math.abs(decay(1, lambda86, 1 / 60) - 0.86) < 1e-12);

  // Single 1/60s step of trail decay matches 0.965
  const lambdaTrail = lambdaFromDecay60(0.965);
  assert.ok(Math.abs(decay(1, lambdaTrail, 1 / 60) - 0.965) < 1e-12);
});

test('dampSnap and decaySnap converge cleanly to exact targets within finite steps', () => {
  const lambda = lambdaFromLerp60(0.18);
  let val = 0;
  for (let i = 0; i < 120; i++) {
    val = dampSnap(val, 1, lambda, 1 / 60, 1e-4);
  }
  assert.equal(val, 1);

  let speed = 25;
  const decayRate = lambdaFromDecay60(0.86);
  for (let i = 0; i < 180; i++) {
    speed = decaySnap(speed, decayRate, 1 / 60, 1e-3);
  }
  assert.equal(speed, 0);
});

test('damp handles edge cases (dt <= 0, lambda <= 0, infinite lambda)', () => {
  assert.equal(damp(2, 10, 5, 0), 2);
  assert.equal(damp(2, 10, 5, -0.1), 2);
  assert.equal(damp(2, 10, 0, 0.5), 2);
  assert.equal(damp(2, 10, Number.POSITIVE_INFINITY, 0.016), 10);
  assert.equal(dampAlpha(Number.POSITIVE_INFINITY, 0.016), 1);
  assert.equal(decay(5, Number.POSITIVE_INFINITY, 0.016), 0);
});
