import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindConfig from '../../tailwind.config.js';
import {
  CANONICAL_FONT_FAMILIES,
  CANONICAL_MOTION,
  CANONICAL_PLANETARY_ACCENTS,
  CANONICAL_RGB_CHANNELS,
  rgbChannelToHex,
} from './canonical.js';
import { designTokens, heliosSwatches } from './tokens.ts';
import { PLANETS } from '../gfx/planets/planetMetadata.ts';

function parseRootCssVars(cssText: string): Map<string, string> {
  const rootMatch = cssText.match(/:root\s*\{([\s\S]*?)\}/);
  assert.ok(rootMatch, ':root block must exist in src/index.css');
  const vars = new Map<string, string>();
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(rootMatch[1])) !== null) {
    vars.set(m[1].trim(), m[2].trim());
  }
  return vars;
}

test('src/index.css :root RGB channel tokens match CANONICAL_RGB_CHANNELS 1:1', () => {
  const css = readFileSync(resolve('src/index.css'), 'utf8');
  const rootVars = parseRootCssVars(css);
  for (const [key, expectedTriplet] of Object.entries(CANONICAL_RGB_CHANNELS)) {
    const actual = rootVars.get(`--${key}`);
    assert.equal(actual, expectedTriplet, `CSS var --${key} drifted from canonical.js`);
  }
});

test('every published heliosSwatches CSS variable exists on :root in src/index.css', () => {
  const css = readFileSync(resolve('src/index.css'), 'utf8');
  const rootVars = parseRootCssVars(css);
  for (const swatch of heliosSwatches) {
    assert.ok(
      rootVars.has(swatch.cssVar),
      `Published swatch cssVar ${swatch.cssVar} is missing from src/index.css :root`,
    );
  }
  assert.equal(rootVars.get('--ease-expo'), CANONICAL_MOTION.easeExpo);
  assert.equal(rootVars.get('--ease-spring'), CANONICAL_MOTION.easeSpring);
});

test('tailwind.config.js and designTokens share canonical font families, easing curves, and hex channels', () => {
  const ext = tailwindConfig.theme.extend;
  assert.deepEqual(ext.fontFamily.display, [...CANONICAL_FONT_FAMILIES.display]);
  assert.deepEqual(ext.fontFamily.sans, [...CANONICAL_FONT_FAMILIES.sans]);
  assert.deepEqual(ext.fontFamily.mono, [...CANONICAL_FONT_FAMILIES.mono]);
  assert.equal(ext.transitionTimingFunction.expo, designTokens.motion.easeExpo);
  assert.equal(ext.transitionTimingFunction.spring, designTokens.motion.easeSpring);

  assert.equal(designTokens.colors.canvas, rgbChannelToHex(CANONICAL_RGB_CHANNELS.obsidian));
  assert.equal(designTokens.colors.surface, rgbChannelToHex(CANONICAL_RGB_CHANNELS['obsidian-2']));
  assert.equal(designTokens.colors.surfaceElevated, rgbChannelToHex(CANONICAL_RGB_CHANNELS['obsidian-3']));
  assert.equal(designTokens.colors.foreground, rgbChannelToHex(CANONICAL_RGB_CHANNELS.platinum));
  assert.equal(designTokens.colors.accent, rgbChannelToHex(CANONICAL_RGB_CHANNELS['violet-300']));
});

test('PLANETS planetary accents stay synchronized with CANONICAL_PLANETARY_ACCENTS', () => {
  assert.equal(PLANETS.sun.accent, CANONICAL_PLANETARY_ACCENTS.sol);
  assert.equal(PLANETS.mercury.accent, CANONICAL_PLANETARY_ACCENTS.mercury);
  assert.equal(PLANETS.earth.accent, CANONICAL_PLANETARY_ACCENTS.earth);
  assert.equal(PLANETS.mars.accent, CANONICAL_PLANETARY_ACCENTS.mars);
  assert.equal(PLANETS.jupiter.accent, CANONICAL_PLANETARY_ACCENTS.jupiter);
  assert.equal(PLANETS.saturn.accent, CANONICAL_PLANETARY_ACCENTS.saturn);
  assert.equal(PLANETS.uranus.accent, CANONICAL_PLANETARY_ACCENTS.uranus);
  assert.equal(PLANETS.neptune.accent, CANONICAL_PLANETARY_ACCENTS.neptune);
});
