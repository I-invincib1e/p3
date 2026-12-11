export const BG_FLOATS = 52;

export type BackgroundUniformInput = {
  width: number;
  height: number;
  time: number;
  octaves: number;
  pointerNx: number;
  pointerNy: number;
  pointerSpeedNorm: number;
  lensX: number;
  lensY: number;
  lensRadius: number;
  lensStrength: number;
  tint: number;
  energy: number;
  scrollNorm: number;
  distortion: number;
  hue: number;
  trail: Float32Array;
  calm: number;
  reducedMotion: boolean;
};

export type BackgroundUniformViews = {
  u0: Float32Array;
  u1: Float32Array;
  u2: Float32Array;
  u3: Float32Array;
  u4: Float32Array;
  uTrail: Float32Array;
};

/**
 * Pre-slices fixed uniform views once per renderer to avoid per-frame
 * Float32Array.subarray() allocations inside WebGL draw loops.
 */
export function createBackgroundUniformViews(data: Float32Array): BackgroundUniformViews {
  return {
    u0: data.subarray(0, 4),
    u1: data.subarray(4, 8),
    u2: data.subarray(8, 12),
    u3: data.subarray(12, 16),
    u4: data.subarray(16, 20),
    uTrail: data.subarray(20, 52),
  };
}

/**
 * Writes all 52 background shader floats in-place with zero heap allocations.
 * Stores the peak active trail strength in `out[15]` (`u3.w`) so both GLSL and WGSL
 * fragment shaders can branch-skip the 8-tap trail swirl loop when idle.
 */
export function packBackgroundUniforms(out: Float32Array, input: BackgroundUniformInput): number {
  const safeW = Math.max(input.width, 1);
  const safeH = Math.max(input.height, 1);
  const aspect = safeW / safeH;

  // u0: width, height, time, octaves
  out[0] = input.width;
  out[1] = input.height;
  out[2] = input.time;
  out[3] = input.octaves;

  // u1: pointer.x * aspect, pointer.y, pointerSpeedNorm, aspect
  out[4] = input.pointerNx * aspect;
  out[5] = input.pointerNy;
  out[6] = input.pointerSpeedNorm;
  out[7] = aspect;

  // u2: lens center (aspect-adjusted), radius, strength
  out[8] = (input.lensX / safeW) * aspect;
  out[9] = 1 - input.lensY / safeH;
  out[10] = input.lensRadius / safeH;
  out[11] = input.lensStrength;

  // u3: tint, energy (overdrive + pulse), scrollNorm, maxTrailStrength
  out[12] = input.tint;
  out[13] = input.energy;
  out[14] = input.scrollNorm;

  // u4: distortion, hue, reserved, reserved
  out[16] = input.distortion;
  out[17] = input.hue;
  out[18] = 0;
  out[19] = 0;

  const trail = input.trail;
  const calmScale = input.reducedMotion ? 0 : Math.max(0, 1 - input.calm * 0.8);
  let maxTrailStrength = 0;

  for (let i = 0; i < 8; i++) {
    const src = i * 4;
    const dst = 20 + src;
    const strength = calmScale > 0 ? trail[src + 2] * calmScale : 0;
    out[dst] = trail[src] * aspect;
    out[dst + 1] = trail[src + 1];
    out[dst + 2] = strength;
    out[dst + 3] = 0;
    if (strength > maxTrailStrength) maxTrailStrength = strength;
  }

  out[15] = maxTrailStrength;
  return maxTrailStrength;
}
