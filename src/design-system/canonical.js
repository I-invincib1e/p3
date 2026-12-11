/**
 * Canonical Helios Design System token source (Node + Vite + Tailwind + TS).
 *
 * Single source of truth consumed by:
 * - `tailwind.config.js` (font families, easing curves, color channel names)
 * - `src/design-system/tokens.ts` (hex tokens, swatches, typography, motion, layout)
 * - `src/gfx/planets/planetMetadata.ts` (planetary chapter accents)
 * - `src/design-system/tokens.test.ts` (asserts 1:1 parity against `src/index.css` `:root`)
 */

export const CANONICAL_RGB_CHANNELS = {
  obsidian: '6 6 9',
  'obsidian-2': '13 12 19',
  'obsidian-3': '22 20 32',
  platinum: '240 236 230',
  'platinum-muted': '182 176 196',
  'platinum-dim': '127 120 144',
  'violet-50': '245 241 255',
  'violet-100': '232 224 255',
  'violet-200': '210 194 255',
  'violet-300': '185 157 255',
  'violet-400': '157 122 255',
  'violet-500': '134 92 255',
  'violet-600': '112 64 240',
  'violet-700': '88 46 196',
  'violet-800': '62 33 140',
  'violet-900': '36 20 82',
  'silver-glow': '216 212 240',
  'iris-cyan': '148 228 248',
  'iris-rose': '242 178 212',
  'iris-gold': '246 218 168',
  'success-300': '134 239 172',
  'success-500': '34 197 94',
  'warning-300': '253 211 120',
  'warning-500': '245 158 11',
  'error-300': '252 165 165',
  'error-500': '239 68 68',
  line: '240 236 230',
};

export const CANONICAL_PLANETARY_ACCENTS = {
  sol: '#e8b36d',
  mercury: '#cfc9c0',
  earth: '#8cbef2',
  mars: '#d68262',
  jupiter: '#d6b692',
  saturn: '#decba3',
  uranus: '#9bd5de',
  neptune: '#8d9bf0',
};

export const CANONICAL_FONT_FAMILIES = {
  display: ['"Fraunces"', 'Georgia', 'serif'],
  sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
  mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
};

export const CANONICAL_MOTION = {
  easeExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
  easeSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
};

export const CANONICAL_LAYOUT = {
  maxWidth: '1440px',
  minTouchTargetPx: 44,
};

/**
 * Converts a space-separated RGB channel triplet (e.g. `'6 6 9'`) into lowercase `#rrggbb`.
 */
export function rgbChannelToHex(triplet) {
  const parts = triplet.trim().split(/\s+/).map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    throw new Error(`Invalid RGB channel triplet: "${triplet}"`);
  }
  return `#${parts.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}
