/**
 * Frame-rate-independent exponential smoothing and decay utilities.
 *
 * Unlike per-frame multipliers (`x += (t - x) * 0.12` or `v *= 0.86`),
 * exponential damping integrates continuously over elapsed time `dt` (in seconds),
 * producing identical trajectories at 30 Hz, 60 Hz, 120 Hz, and variable refresh rates.
 */

const REF_FPS = 60;

/**
 * Converts a legacy 60 Hz per-frame lerp factor `k` (`x += (target - x) * k`)
 * into its exact continuous-time damping rate `lambda` (1 / s).
 */
export function lambdaFromLerp60(factor60: number): number {
  if (factor60 <= 0) return 0;
  if (factor60 >= 1) return Number.POSITIVE_INFINITY;
  return -REF_FPS * Math.log(1 - factor60);
}

/**
 * Converts a legacy 60 Hz per-frame multiplicative decay factor `r` (`v *= r`)
 * into its exact continuous-time decay rate `lambda` (1 / s).
 */
export function lambdaFromDecay60(retain60: number): number {
  if (retain60 >= 1) return 0;
  if (retain60 <= 0) return Number.POSITIVE_INFINITY;
  return -REF_FPS * Math.log(retain60);
}

/**
 * Computes the frame-rate-independent interpolation alpha `1 - exp(-lambda * dt)`
 * clamped to `[0, 1]`.
 */
export function dampAlpha(lambda: number, dt: number): number {
  if (dt <= 0 || lambda <= 0) return 0;
  if (!Number.isFinite(lambda)) return 1;
  return 1 - Math.exp(-lambda * dt);
}

/**
 * Exponentially damps `current` toward `target` over elapsed time `dt` (seconds).
 */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  const alpha = dampAlpha(lambda, dt);
  if (alpha <= 0) return current;
  if (alpha >= 1) return target;
  return current + (target - current) * alpha;
}

/**
 * Exponentially damps `current` toward `target` and snaps cleanly to `target`
 * once within `epsilon`, enabling deterministic idle/equilibrium detection.
 */
export function dampSnap(
  current: number,
  target: number,
  lambda: number,
  dt: number,
  epsilon = 1e-4,
): number {
  const next = damp(current, target, lambda, dt);
  return Math.abs(target - next) <= epsilon ? target : next;
}

/**
 * Exponentially decays `value` toward `0` over elapsed time `dt` (seconds).
 */
export function decay(value: number, lambda: number, dt: number): number {
  if (value === 0 || dt <= 0 || lambda <= 0) return value;
  if (!Number.isFinite(lambda)) return 0;
  return value * Math.exp(-lambda * dt);
}

/**
 * Exponentially decays `value` toward `0` and snaps cleanly to `0` once `|next| <= epsilon`.
 */
export function decaySnap(value: number, lambda: number, dt: number, epsilon = 1e-4): number {
  const next = decay(value, lambda, dt);
  return Math.abs(next) <= epsilon ? 0 : next;
}
