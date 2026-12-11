import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScrollProgress,
  resolveActiveDockRoute,
  resolveDockAction,
  resolveDockVisibility,
} from './floatingDock';

test('resolveDockVisibility hides dock on /lab/interfaces, overlays, footer, and narrow hero top', () => {
  const base = {
    pathname: '/',
    scrollY: 0,
    viewportWidth: 1440,
    footerVisible: false,
    menuOpen: false,
    terminalOpen: false,
  };

  // Visible immediately on wide desktop hero (sits cleanly in the open center gap)
  assert.equal(resolveDockVisibility(base), true);

  // Hidden on narrow viewports at top of home hero, visible once scrolled
  assert.equal(resolveDockVisibility({ ...base, viewportWidth: 390, scrollY: 0 }), false);
  assert.equal(resolveDockVisibility({ ...base, viewportWidth: 390, scrollY: 180 }), true);

  // Always hidden when footer, menu, terminal, or full-screen LAB workbench is active
  assert.equal(resolveDockVisibility({ ...base, footerVisible: true }), false);
  assert.equal(resolveDockVisibility({ ...base, menuOpen: true }), false);
  assert.equal(resolveDockVisibility({ ...base, terminalOpen: true }), false);
  assert.equal(resolveDockVisibility({ ...base, pathname: '/lab/interfaces' }), false);

  // Visible on subpages at top on mobile too
  assert.equal(resolveDockVisibility({ ...base, pathname: '/work', viewportWidth: 390 }), true);
});

test('resolveActiveDockRoute maps nested project and lab routes accurately without false matches', () => {
  assert.equal(resolveActiveDockRoute('/'), '/');
  assert.equal(resolveActiveDockRoute('/work'), '/work');
  assert.equal(resolveActiveDockRoute('/projects/weeber'), '/work');
  assert.equal(resolveActiveDockRoute('/lab'), '/lab');
  assert.equal(resolveActiveDockRoute('/lab/ai'), '/lab');
  assert.equal(resolveActiveDockRoute('/lab/design-system'), '/lab');
  assert.equal(resolveActiveDockRoute('/about'), '/about');
  assert.equal(resolveActiveDockRoute('/contact'), '/contact');
});

test('resolveDockAction returns context-aware next-step CTA without self-linking current route', () => {
  assert.deepEqual(resolveDockAction('/'), { label: 'View Work', to: '/work' });
  assert.deepEqual(resolveDockAction('/work'), { label: 'Open LAB', to: '/lab' });
  assert.deepEqual(resolveDockAction('/projects/nox'), { label: 'Open LAB', to: '/lab' });
  assert.deepEqual(resolveDockAction('/lab'), { label: 'Contact', to: '/contact' });
  assert.deepEqual(resolveDockAction('/about'), { label: 'Contact', to: '/contact' });
  assert.deepEqual(resolveDockAction('/contact'), { label: 'View Work', to: '/work' });
});

test('computeScrollProgress clamps cleanly between 0 and 1', () => {
  assert.equal(computeScrollProgress(0, 2000, 900), 0);
  assert.equal(computeScrollProgress(550, 2000, 900), 0.5);
  assert.equal(computeScrollProgress(1500, 2000, 900), 1);
  assert.equal(computeScrollProgress(0, 800, 900), 0);
  assert.equal(computeScrollProgress(-50, 2000, 900), 0);
});
