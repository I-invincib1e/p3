import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WORK_VIEW_MODES,
  buildVernierTicks,
  clampSlideIndex,
  computeVernierProgress,
  resolveActiveSlideFromScroll,
  stepSlideIndex,
} from './workGallery.ts';

test('WORK_VIEW_MODES exposes 01, 02, and 03 in canonical order', () => {
  assert.deepEqual(
    WORK_VIEW_MODES.map((m) => [m.code, m.id]),
    [
      ['01', 'grid'],
      ['02', 'filmstrip'],
      ['03', 'index'],
    ],
  );
});

test('clampSlideIndex and stepSlideIndex handle boundaries and wrapping safely', () => {
  assert.equal(clampSlideIndex(-4, 5), 0);
  assert.equal(clampSlideIndex(9, 5), 4);
  assert.equal(clampSlideIndex(2, 0), 0);

  assert.equal(stepSlideIndex(0, -1, 5, false), 0);
  assert.equal(stepSlideIndex(4, 1, 5, false), 4);
  assert.equal(stepSlideIndex(0, -1, 5, true), 4);
  assert.equal(stepSlideIndex(4, 1, 5, true), 0);
});

test('buildVernierTicks calibrates major, mid, and sub ticks across 5 projects', () => {
  const ticks = buildVernierTicks(5, 8);
  assert.equal(ticks.length, 33); // 4 gaps * 8 + 1
  const majors = ticks.filter((t) => t.kind === 'major');
  const mids = ticks.filter((t) => t.kind === 'mid');
  assert.equal(majors.length, 5);
  assert.equal(mids.length, 4);
  assert.deepEqual(
    majors.map((m) => [m.code, m.itemIndex, m.position]),
    [
      ['01', 0, 0],
      ['02', 1, 0.25],
      ['03', 2, 0.5],
      ['04', 3, 0.75],
      ['05', 4, 1],
    ],
  );
});

test('buildVernierTicks handles single-item filtered lists cleanly', () => {
  const single = buildVernierTicks(1, 8);
  assert.equal(single.length, 1);
  assert.equal(single[0].kind, 'major');
  assert.equal(single[0].position, 0.5);
  assert.equal(single[0].code, '01');
  assert.deepEqual(buildVernierTicks(0, 8), []);
});

test('resolveActiveSlideFromScroll and computeVernierProgress map offsets accurately', () => {
  assert.equal(resolveActiveSlideFromScroll(0, 600, 5), 0);
  assert.equal(resolveActiveSlideFromScroll(610, 600, 5), 1);
  assert.equal(resolveActiveSlideFromScroll(2400, 600, 5), 4);
  assert.equal(resolveActiveSlideFromScroll(9999, 600, 5), 4);
  assert.equal(resolveActiveSlideFromScroll(500, 0, 5), 0);

  assert.equal(computeVernierProgress(0, 5), 0);
  assert.equal(computeVernierProgress(2, 5), 0.5);
  assert.equal(computeVernierProgress(4, 5), 1);
  assert.equal(computeVernierProgress(0, 1), 0.5);
});
