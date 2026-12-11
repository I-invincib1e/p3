import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFittedFontSize,
  computeParallaxOffset,
  recoverUntransformedDocTop,
} from './parallaxMath';

test('recoverUntransformedDocTop eliminates transformed-rect feedback drift across repeated measurements', () => {
  const trueDocTop = 600;
  const height = 200;
  const scrollY = 100;
  const vh = 900;
  const depth = 0.15;

  let applied = 0;
  let expectedOffset: number | null = null;

  for (let i = 0; i < 20; i++) {
    // Simulate getBoundingClientRect().top including the currently applied translate
    const transformedRectTop = trueDocTop - scrollY + applied;
    const recoveredDocTop = recoverUntransformedDocTop(transformedRectTop, applied, scrollY);
    assert.equal(Math.round(recoveredDocTop * 1e6) / 1e6, trueDocTop);

    const next = computeParallaxOffset(recoveredDocTop, height, scrollY, vh, depth);
    assert.equal(next.inRange, true);
    if (expectedOffset === null) {
      expectedOffset = next.offset;
    } else {
      assert.equal(Math.round(next.offset * 1e6) / 1e6, Math.round(expectedOffset * 1e6) / 1e6);
    }
    applied = next.offset;
  }
});

test('computeParallaxOffset returns zero at viewport center and culls outside margin', () => {
  const vh = 1000;
  const height = 200;
  // Element centered at y = 500 when scrollY = 0 -> docTop = 400
  const centered = computeParallaxOffset(400, height, 0, vh, 0.2);
  assert.equal(centered.inRange, true);
  assert.equal(centered.offset, 0);

  // Far below viewport (> vh + 200)
  const below = computeParallaxOffset(1300, height, 0, vh, 0.2);
  assert.equal(below.inRange, false);

  // Far above viewport (bottom < -200)
  const above = computeParallaxOffset(100, height, 600, vh, 0.2);
  assert.equal(above.inRange, false);
});

test('computeFittedFontSize scales linearly and clamps bounds', () => {
  assert.equal(computeFittedFontSize(1200, 100, 600), 200);
  assert.equal(computeFittedFontSize(300, 100, 600), 50);
  assert.equal(computeFittedFontSize(10000, 100, 50, 16, 480), 480);
  assert.equal(computeFittedFontSize(0, 100, 500), null);
});
