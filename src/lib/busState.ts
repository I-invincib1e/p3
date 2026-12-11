import {
  dampSnap,
  decaySnap,
  lambdaFromDecay60,
  lambdaFromLerp60,
} from './damping';

export const BUS_TRAIL_LENGTH = 8;

/** Continuous-time rates calibrated to match the original 60 Hz feel exactly. */
export const BUS_RATES = {
  pointerSpeed: lambdaFromLerp60(0.12),
  pointerVelocityDecay: lambdaFromDecay60(0.86),
  lensStrength: lambdaFromLerp60(0.1),
  tint: lambdaFromLerp60(0.03),
  overdrive: lambdaFromLerp60(0.04),
  pulseDecay: lambdaFromDecay60(0.95),
  calm: lambdaFromLerp60(0.03),
  trailDecay: lambdaFromDecay60(0.965),
} as const;

export type BusPhysicsState = {
  pointer: {
    x: number;
    y: number;
    nx: number;
    ny: number;
    vx: number;
    vy: number;
    speed: number;
    active: boolean;
  };
  lens: { x: number; y: number; radius: number; strength: number; target: number };
  tint: { value: number; target: number };
  overdrive: { value: number; on: boolean };
  pulse: { value: number };
  calm: { value: number; target: number };
  trail: Float32Array;
};

export type TrailSampler = {
  lastSampleMs: number;
};

/**
 * Returns true when every damped channel in the bus has converged to its target
 * and all velocity / pointer-trail energy has decayed to zero.
 */
export function isBusSettled(state: BusPhysicsState): boolean {
  const p = state.pointer;
  if (p.vx !== 0 || p.vy !== 0 || p.speed !== 0) return false;
  if (state.lens.strength !== state.lens.target) return false;
  if (state.tint.value !== state.tint.target) return false;
  if (state.overdrive.value !== (state.overdrive.on ? 1 : 0)) return false;
  if (state.pulse.value !== 0) return false;
  if (state.calm.value !== state.calm.target) return false;

  const t = state.trail;
  for (let i = 0; i < BUS_TRAIL_LENGTH; i++) {
    if (t[i * 4 + 2] !== 0) return false;
  }
  return true;
}

/**
 * Advances all bus physics channels over elapsed time `dt` (seconds) using
 * frame-rate-independent exponential damping.
 *
 * Returns `true` if the bus still has active motion and needs another frame,
 * or `false` once everything has settled to equilibrium (allowing 0 Hz idle sleep).
 */
export function stepBusState(
  state: BusPhysicsState,
  nowMs: number,
  dt: number,
  sampler: TrailSampler,
): boolean {
  const p = state.pointer;
  const targetSpeed = Math.hypot(p.vx, p.vy);
  p.speed = dampSnap(p.speed, targetSpeed, BUS_RATES.pointerSpeed, dt, 1e-3);
  p.vx = decaySnap(p.vx, BUS_RATES.pointerVelocityDecay, dt, 1e-3);
  p.vy = decaySnap(p.vy, BUS_RATES.pointerVelocityDecay, dt, 1e-3);

  state.lens.strength = dampSnap(state.lens.strength, state.lens.target, BUS_RATES.lensStrength, dt, 1e-4);
  state.tint.value = dampSnap(state.tint.value, state.tint.target, BUS_RATES.tint, dt, 1e-4);
  state.overdrive.value = dampSnap(
    state.overdrive.value,
    state.overdrive.on ? 1 : 0,
    BUS_RATES.overdrive,
    dt,
    1e-4,
  );
  state.pulse.value = decaySnap(state.pulse.value, BUS_RATES.pulseDecay, dt, 1e-4);
  state.calm.value = dampSnap(state.calm.value, state.calm.target, BUS_RATES.calm, dt, 1e-4);

  const t = state.trail;
  for (let i = 0; i < BUS_TRAIL_LENGTH; i++) {
    t[i * 4 + 2] = decaySnap(t[i * 4 + 2], BUS_RATES.trailDecay, dt, 1e-3);
  }

  if (nowMs - sampler.lastSampleMs > 45 && p.active && p.speed > 0.05) {
    sampler.lastSampleMs = nowMs;
    t.copyWithin(4, 0, (BUS_TRAIL_LENGTH - 1) * 4);
    t[0] = p.nx;
    t[1] = p.ny;
    t[2] = Math.min(p.speed / 40, 1);
  }

  return !isBusSettled(state);
}
