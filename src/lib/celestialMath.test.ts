import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CELESTIAL_BODIES,
  computeReticleCoords,
  formatCosmicDistance,
  formatDeclination,
  formatRightAscension,
  resolveCosmicScale,
} from './celestialMath.ts';

test('formatRightAscension wraps cleanly across 0h–24h boundaries', () => {
  assert.equal(formatRightAscension(0), '00h 00m 00s');
  assert.equal(formatRightAscension(14.5), '14h 30m 00s');
  assert.equal(formatRightAscension(25.25), '01h 15m 00s');
  assert.equal(formatRightAscension(-1.5), '22h 30m 00s');
});

test('formatDeclination formats signed degrees and arcminutes and clamps poles', () => {
  assert.equal(formatDeclination(23.5), "+23° 30'");
  assert.equal(formatDeclination(-14.25), "-14° 15'");
  assert.equal(formatDeclination(120), "+90° 00'");
  assert.equal(formatDeclination(-120), "-90° 00'");
});

test('computeReticleCoords centers offsets cleanly at (0.5, 0.5) and clamps out-of-range inputs', () => {
  const center = computeReticleCoords(0.5, 0.5, 0);
  assert.equal(center.body.id, CELESTIAL_BODIES[0].id);
  assert.equal(center.offsetArcminX, 0);
  assert.equal(center.offsetArcminY, 0);

  const clamped = computeReticleCoords(5, -2, 99);
  assert.equal(clamped.body.id, CELESTIAL_BODIES[CELESTIAL_BODIES.length - 1].id);
  assert.equal(clamped.offsetArcminX, 60);
  assert.equal(clamped.offsetArcminY, 60);
});

test('resolveCosmicScale and formatCosmicDistance span m, km, AU, and ly cleanly', () => {
  assert.equal(formatCosmicDistance(0), '1.0 m');
  assert.match(formatCosmicDistance(6), /km$/);
  assert.match(formatCosmicDistance(11.175), /AU$/);
  assert.match(formatCosmicDistance(21), /ly$/);

  const milkyWay = resolveCosmicScale(21);
  assert.equal(milkyWay.activeStop.label, 'Milky Way');
  assert.equal(milkyWay.ringPhase, 0);

  const midScale = resolveCosmicScale(11.4);
  assert.equal(midScale.activeStop.label, 'Inner System');
  assert.ok(Math.abs(midScale.ringPhase - 0.4) < 1e-6);
});
