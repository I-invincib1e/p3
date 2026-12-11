import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUS_TRAIL_LENGTH,
  isBusSettled,
  stepBusState,
  type BusPhysicsState,
} from './busState';

function makeState(): BusPhysicsState {
  return {
    pointer: { x: 0, y: 0, nx: 0.5, ny: 0.5, vx: 0, vy: 0, speed: 0, active: false },
    lens: { x: 0, y: 0, radius: 120, strength: 0, target: 0 },
    tint: { value: 0, target: 0 },
    overdrive: { value: 0, on: false },
    pulse: { value: 0 },
    calm: { value: 0, target: 0 },
    trail: new Float32Array(BUS_TRAIL_LENGTH * 4),
  };
}

test('isBusSettled is true at initial equilibrium and false when any channel diverges', () => {
  const s = makeState();
  assert.equal(isBusSettled(s), true);

  s.tint.target = 0.6;
  assert.equal(isBusSettled(s), false);
  s.tint.value = 0.6;
  assert.equal(isBusSettled(s), true);

  s.pulse.value = 0.4;
  assert.equal(isBusSettled(s), false);
});

test('stepBusState converges deterministically to equilibrium and signals sleep (false)', () => {
  const s = makeState();
  s.pointer.active = true;
  s.pointer.vx = 18;
  s.pointer.vy = -12;
  s.tint.target = 0.8;
  s.lens.target = 1;
  s.pulse.value = 1;
  s.calm.target = 0.5;
  s.overdrive.on = true;

  const sampler = { lastSampleMs: 0 };
  let settledAtStep = -1;
  for (let i = 1; i <= 600; i++) {
    const keepRunning = stepBusState(s, i * (1000 / 60), 1 / 60, sampler);
    if (!keepRunning) {
      settledAtStep = i;
      break;
    }
  }

  assert.ok(settledAtStep > 0 && settledAtStep < 600, `Expected convergence within 10s, got step ${settledAtStep}`);
  assert.equal(isBusSettled(s), true);
  assert.equal(s.pointer.vx, 0);
  assert.equal(s.pointer.vy, 0);
  assert.equal(s.pointer.speed, 0);
  assert.equal(s.tint.value, 0.8);
  assert.equal(s.lens.strength, 1);
  assert.equal(s.pulse.value, 0);
  assert.equal(s.calm.value, 0.5);
  assert.equal(s.overdrive.value, 1);
});

test('stepBusState produces matching damped trajectories at 30 Hz vs 60 Hz vs 120 Hz', () => {
  const runAtFps = (fps: number) => {
    const s = makeState();
    s.tint.target = 1;
    s.lens.target = 1;
    s.calm.target = 0.7;
    s.pulse.value = 1;
    s.overdrive.on = true;
    const sampler = { lastSampleMs: 0 };
    const dt = 1 / fps;
    for (let i = 1; i <= fps; i++) {
      stepBusState(s, i * dt * 1000, dt, sampler);
    }
    return s;
  };

  const s30 = runAtFps(30);
  const s60 = runAtFps(60);
  const s120 = runAtFps(120);

  assert.ok(Math.abs(s30.tint.value - s60.tint.value) < 1e-6);
  assert.ok(Math.abs(s60.tint.value - s120.tint.value) < 1e-6);
  assert.ok(Math.abs(s30.lens.strength - s120.lens.strength) < 1e-6);
  assert.ok(Math.abs(s30.pulse.value - s120.pulse.value) < 1e-6);
  assert.ok(Math.abs(s30.calm.value - s120.calm.value) < 1e-6);
  assert.ok(Math.abs(s30.overdrive.value - s120.overdrive.value) < 1e-6);
});
