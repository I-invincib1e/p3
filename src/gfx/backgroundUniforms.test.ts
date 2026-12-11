import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BG_FLOATS,
  createBackgroundUniformViews,
  packBackgroundUniforms,
} from './backgroundUniforms';

test('packBackgroundUniforms packs all slots in-place and computes maxTrailStrength in u3.w', () => {
  const buf = new Float32Array(BG_FLOATS);
  const trail = new Float32Array(32);
  trail[0] = 0.5;
  trail[1] = 0.25;
  trail[2] = 0.8;
  trail[4] = 0.25;
  trail[5] = 0.75;
  trail[6] = 0.4;

  const maxTrail = packBackgroundUniforms(buf, {
    width: 1600,
    height: 800,
    time: 12.5,
    octaves: 5,
    pointerNx: 0.5,
    pointerNy: 0.6,
    pointerSpeedNorm: 0.75,
    lensX: 800,
    lensY: 200,
    lensRadius: 160,
    lensStrength: 0.5,
    tint: 0.3,
    energy: 0.9,
    scrollNorm: 0.4,
    distortion: 1.2,
    hue: 0.15,
    trail,
    calm: 0.5, // calmScale = 1 - 0.5 * 0.8 = 0.6
    reducedMotion: false,
  });

  // aspect = 2.0
  assert.equal(buf[0], 1600);
  assert.equal(buf[1], 800);
  assert.equal(buf[2], 12.5);
  assert.equal(buf[3], 5);

  assert.equal(buf[4], 1.0); // 0.5 * 2
  assert.equal(buf[5], Math.fround(0.6));
  assert.equal(buf[6], 0.75);
  assert.equal(buf[7], 2.0);

  assert.equal(buf[8], 1.0); // (800 / 1600) * 2
  assert.equal(buf[9], 0.75); // 1 - 200 / 800
  assert.equal(buf[10], Math.fround(0.2)); // 160 / 800
  assert.equal(buf[11], 0.5);

  assert.ok(Math.abs(maxTrail - 0.48) < 1e-6);
  assert.ok(Math.abs(buf[15] - 0.48) < 1e-6);
  assert.equal(buf[20], 1.0); // trail[0] * aspect
  assert.equal(buf[21], 0.25);
  assert.ok(Math.abs(buf[22] - 0.48) < 1e-6);
  assert.ok(Math.abs(buf[26] - 0.24) < 1e-6);
});

test('packBackgroundUniforms zeroes trail strengths and u3.w under reducedMotion', () => {
  const buf = new Float32Array(BG_FLOATS);
  const trail = new Float32Array(32);
  trail[2] = 0.95;

  const maxTrail = packBackgroundUniforms(buf, {
    width: 1000,
    height: 1000,
    time: 0,
    octaves: 3,
    pointerNx: 0.5,
    pointerNy: 0.5,
    pointerSpeedNorm: 0,
    lensX: 500,
    lensY: 500,
    lensRadius: 0,
    lensStrength: 0,
    tint: 0,
    energy: 0,
    scrollNorm: 0,
    distortion: 1,
    hue: 0,
    trail,
    calm: 0,
    reducedMotion: true,
  });

  assert.equal(maxTrail, 0);
  assert.equal(buf[15], 0);
  assert.equal(buf[22], 0);
});

test('createBackgroundUniformViews shares backing buffer with zero copy', () => {
  const buf = new Float32Array(BG_FLOATS);
  const views = createBackgroundUniformViews(buf);
  buf[2] = 42;
  buf[15] = 0.75;
  buf[20] = 1.25;

  assert.equal(views.u0[2], 42);
  assert.equal(views.u3[3], 0.75);
  assert.equal(views.uTrail[0], 1.25);
  assert.equal(views.uTrail.length, 32);
});
