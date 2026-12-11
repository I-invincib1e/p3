import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_CINEMATIC_REBOOT_MS,
  INTRO_FIRST_VISIT_MS,
  INTRO_REPEAT_VISIT_MS,
  isAutostartRequested,
  resolveIntroHoldMs,
} from './introTiming';

test('resolveIntroHoldMs dramatically lowers first-visit blocking delay while preserving cinematic reboot', () => {
  const first = resolveIntroHoldMs({
    firstVisit: true,
    isReboot: false,
    reducedMotion: false,
    autostart: false,
  });
  assert.equal(first, INTRO_FIRST_VISIT_MS);
  assert.ok(first <= 1000, 'first-visit intro should be <= 1000ms');

  const repeat = resolveIntroHoldMs({
    firstVisit: false,
    isReboot: false,
    reducedMotion: false,
    autostart: false,
  });
  assert.equal(repeat, INTRO_REPEAT_VISIT_MS);

  const reboot = resolveIntroHoldMs({
    firstVisit: true,
    isReboot: true,
    reducedMotion: false,
    autostart: false,
  });
  assert.equal(reboot, INTRO_CINEMATIC_REBOOT_MS);
  assert.ok(reboot > first, 'explicit reboot replay should preserve cinematic duration');
});

test('resolveIntroHoldMs bypasses curtain for reduced motion and autostart, while explicit reboot overrides autostart', () => {
  assert.equal(
    resolveIntroHoldMs({ firstVisit: true, isReboot: true, reducedMotion: true, autostart: false }),
    0,
  );
  assert.equal(
    resolveIntroHoldMs({ firstVisit: true, isReboot: false, reducedMotion: false, autostart: true }),
    0,
  );
  assert.equal(
    resolveIntroHoldMs({ firstVisit: true, isReboot: true, reducedMotion: false, autostart: true }),
    INTRO_CINEMATIC_REBOOT_MS,
  );
  assert.equal(isAutostartRequested('?autostart=1'), true);
  assert.equal(isAutostartRequested('?foo=bar&autostart=true'), true);
  assert.equal(isAutostartRequested('?autostart=0'), false);
  assert.equal(isAutostartRequested(''), false);
});
