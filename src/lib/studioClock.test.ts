import assert from 'node:assert/strict';
import test from 'node:test';
import { formatStudioClock } from './studioClock.ts';

test('formatStudioClock converts UTC timestamps to Asia/Kolkata (+05:30)', () => {
  // 2026-04-15T10:00:00Z -> 15:30:00 IST
  const snap = formatStudioClock(new Date('2026-04-15T10:00:00.000Z'));
  assert.equal(snap.time, '15:30:00');
  assert.equal(snap.zone, 'IST');
  assert.equal(snap.offset, '+05:30');
  assert.equal(snap.city, 'Sambhajinagar, IN');
});

test('formatStudioClock formats IST midnight cleanly as 00:00:00', () => {
  // 18:30:00 UTC + 05:30 = 00:00:00 IST next day
  const midnightIst = formatStudioClock(new Date('2026-04-15T18:30:00.000Z'));
  assert.equal(midnightIst.time, '00:00:00');
});

test('formatStudioClock preserves leading zeros across single-digit hours/minutes/seconds', () => {
  // 20:34:07 UTC + 05:30 = 02:04:07 IST
  const earlyIst = formatStudioClock(new Date('2026-04-15T20:34:07.000Z'));
  assert.equal(earlyIst.time, '02:04:07');
});
