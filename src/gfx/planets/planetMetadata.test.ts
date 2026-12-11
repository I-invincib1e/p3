import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANET_ORDER, PLANETS, resolvePlanetTextureTier } from './planetMetadata';

test('PLANET_ORDER and PLANETS cover all 8 bodies with pure metadata and no image URLs', () => {
  assert.equal(PLANET_ORDER.length, 8);
  for (const id of PLANET_ORDER) {
    const spec = PLANETS[id];
    assert.equal(spec.id, id);
    assert.ok(spec.name.length > 0);
    assert.ok(spec.accent.startsWith('#'));
    assert.equal('image' in spec, false, 'planetMetadata must stay decoupled from static image imports');
  }
});

test('resolvePlanetTextureTier routes decorative/compact surfaces to lightweight tier and full showcases to full tier', () => {
  assert.equal(resolvePlanetTextureTier('compact'), 'compact');
  assert.equal(resolvePlanetTextureTier('anchor'), 'compact');
  assert.equal(resolvePlanetTextureTier('edge-half'), 'compact');
  assert.equal(resolvePlanetTextureTier('wide'), 'compact');
  assert.equal(resolvePlanetTextureTier('hero-half'), 'full');
  assert.equal(resolvePlanetTextureTier('edge-rings'), 'full');
  assert.equal(resolvePlanetTextureTier('gravity-core'), 'full');
  // Explicit overrides
  assert.equal(resolvePlanetTextureTier('edge-half', 'full'), 'full');
  assert.equal(resolvePlanetTextureTier('hero-half', 'compact'), 'compact');
});
