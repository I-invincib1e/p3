import test from 'node:test';
import assert from 'node:assert/strict';
import { projects } from './projects';
import { getHomeFeaturedProjects, HOME_FEATURED_SLUGS, homeCraftPortals } from './home';

test('getHomeFeaturedProjects resolves 3 distinct flagship builds in editorial order', () => {
  const featured = getHomeFeaturedProjects(projects);
  assert.equal(featured.length, 3);
  assert.deepEqual(
    featured.map((p) => p.slug),
    [...HOME_FEATURED_SLUGS],
  );
  assert.deepEqual(
    featured.map((p) => p.name),
    ['Vent', 'Nox', 'Shader Laboratory'],
  );
  assert.equal(new Set(featured.map((p) => p.slug)).size, 3);
});

test('homeCraftPortals expose 3 distinct LAB routes with sequential indices', () => {
  assert.equal(homeCraftPortals.length, 3);
  assert.deepEqual(
    homeCraftPortals.map((portal) => portal.index),
    ['01', '02', '03'],
  );
  const routes = homeCraftPortals.map((portal) => portal.to);
  assert.equal(new Set(routes).size, 3);
  for (const portal of homeCraftPortals) {
    assert.ok(portal.to.startsWith('/lab/'), `expected LAB route, got ${portal.to}`);
    assert.ok(portal.title.length > 0);
    assert.ok(portal.summary.length > 0);
  }
});
