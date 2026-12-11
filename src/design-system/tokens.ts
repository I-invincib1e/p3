// Helios Design System — Portable design tokens for the Obsidian / Warm Platinum / Violet-Silver system.
// Decoupled from personal copy so this module can be lifted into any React + Tailwind site.
// All raw RGB channels, planetary accents, font stacks, and motion curves derive from `./canonical.js`.

import {
  CANONICAL_FONT_FAMILIES,
  CANONICAL_LAYOUT,
  CANONICAL_MOTION,
  CANONICAL_PLANETARY_ACCENTS,
  CANONICAL_RGB_CHANNELS,
  rgbChannelToHex,
} from './canonical.js';

export const designSystemMeta = {
  name: 'Helios',
  fullName: 'Helios Design System',
  tagline: 'An obsidian, warm platinum, and planetary interface language crafted for editorial clarity and high-craft interactive software.',
  paletteRatio: '60 / 30 / 10',
  author: 'Rushikesh Pawar (Invi)',
} as const;

const canvasHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS.obsidian);
const surfaceHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS['obsidian-2']);
const surfaceElevatedHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS['obsidian-3']);
const foregroundHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS.platinum);
const foregroundMutedHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS['platinum-muted']);
const foregroundDimHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS['platinum-dim']);
const accentHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS['violet-300']);
const accentStrongHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS['violet-400']);
const silverGlowHex = rgbChannelToHex(CANONICAL_RGB_CHANNELS['silver-glow']);

export const designTokens = {
  colors: {
    canvas: canvasHex,
    surface: surfaceHex,
    surfaceElevated: surfaceElevatedHex,
    foreground: foregroundHex,
    foregroundMuted: foregroundMutedHex,
    foregroundDim: foregroundDimHex,
    accent: accentHex,
    accentStrong: accentStrongHex,
    silverGlow: silverGlowHex,
    hairline: `rgb(${CANONICAL_RGB_CHANNELS.line} / 0.09)`,
  },
  planetaryAccents: { ...CANONICAL_PLANETARY_ACCENTS },
  typography: {
    display: CANONICAL_FONT_FAMILIES.display.join(', '),
    sans: CANONICAL_FONT_FAMILIES.sans.join(', '),
    mono: CANONICAL_FONT_FAMILIES.mono.join(', '),
  },
  motion: {
    easeExpo: CANONICAL_MOTION.easeExpo,
    easeSpring: CANONICAL_MOTION.easeSpring,
  },
  layout: {
    maxWidth: CANONICAL_LAYOUT.maxWidth,
    minTouchTargetPx: CANONICAL_LAYOUT.minTouchTargetPx,
  },
} as const;

export type SwatchSpec = {
  name: string;
  token: string;
  cssVar: string;
  value: string;
  role: string;
  group: 'surfaces' | 'ink' | 'accent';
};

export const heliosSwatches: SwatchSpec[] = [
  {
    name: 'Obsidian Canvas',
    token: 'colors.canvas',
    cssVar: '--helios-canvas',
    value: designTokens.colors.canvas,
    role: 'Primary 60% viewport field',
    group: 'surfaces',
  },
  {
    name: 'Obsidian Surface',
    token: 'colors.surface',
    cssVar: '--helios-surface',
    value: designTokens.colors.surface,
    role: 'Single-elevation cards & frames',
    group: 'surfaces',
  },
  {
    name: 'Elevated Panel',
    token: 'colors.surfaceElevated',
    cssVar: '--helios-surface-elevated',
    value: designTokens.colors.surfaceElevated,
    role: 'Interactive drawers & active rows',
    group: 'surfaces',
  },
  {
    name: 'Warm Platinum',
    token: 'colors.foreground',
    cssVar: '--helios-fg',
    value: designTokens.colors.foreground,
    role: 'Primary display & body ink (16.9:1)',
    group: 'ink',
  },
  {
    name: 'Platinum Muted',
    token: 'colors.foregroundMuted',
    cssVar: '--helios-fg-muted',
    value: designTokens.colors.foregroundMuted,
    role: 'Lead copy & editorial prose (9.4:1)',
    group: 'ink',
  },
  {
    name: 'Platinum Dim',
    token: 'colors.foregroundDim',
    cssVar: '--helios-fg-dim',
    value: designTokens.colors.foregroundDim,
    role: 'Quiet eyebrows & tabular indexes (4.9:1)',
    group: 'ink',
  },
  {
    name: 'Violet Silver',
    token: 'colors.accent',
    cssVar: '--helios-accent',
    value: designTokens.colors.accent,
    role: 'Primary 10% interactive focus & links',
    group: 'accent',
  },
  {
    name: 'Violet Strong',
    token: 'colors.accentStrong',
    cssVar: '--helios-accent-strong',
    value: designTokens.colors.accentStrong,
    role: 'Active controls & focus rings',
    group: 'accent',
  },
  {
    name: 'Solar Gold',
    token: 'planetaryAccents.sol',
    cssVar: '--helios-sol',
    value: designTokens.planetaryAccents.sol,
    role: 'Sol origin horizon & warm highlights',
    group: 'accent',
  },
];

export const heliosTypeScale = [
  {
    role: 'Display Hero',
    family: 'Fraunces',
    size: 'clamp(2.2rem, 5.2vw, 4.75rem)',
    leading: '1.03',
    tracking: '-0.03em',
    usage: 'Page headlines & optical italic emphasis',
  },
  {
    role: 'Section Heading',
    family: 'Fraunces',
    size: 'clamp(2rem, 4.5vw, 3.35rem)',
    leading: '1.04',
    tracking: '-0.02em',
    usage: 'Chapter titles & monograph statements',
  },
  {
    role: 'Lead Copy',
    family: 'Plus Jakarta Sans',
    size: '1.125rem (18px)',
    leading: '1.6',
    tracking: '0em',
    usage: 'Introductory paragraphs & summaries',
  },
  {
    role: 'Body Prose',
    family: 'Plus Jakarta Sans',
    size: '0.9375rem (15px)',
    leading: '1.65',
    tracking: '+0.01em',
    usage: 'Dark-mode optical compensated body copy',
  },
  {
    role: 'Eyebrow & Telemetry',
    family: 'JetBrains Mono',
    size: '0.625rem – 0.6875rem',
    leading: '1.4',
    tracking: '0.22em',
    usage: 'Tabular chapter indexes, metadata & code',
  },
] as const;

export const heliosPrinciples = [
  {
    index: '01',
    title: 'Obsidian Restraint',
    summary:
      '60% quiet obsidian canvas, 30% single-elevation structural surfaces with 9% hairlines, and a 10% violet-silver interactive accent budget.',
  },
  {
    index: '02',
    title: 'Zero-Pill Typography',
    summary:
      'Static metadata stays unboxed with clean middle-dot separators, reserving solid fills strictly for interactive controls and buttons.',
  },
  {
    index: '03',
    title: 'Planetary Horizon Rhythm',
    summary:
      'Every dedicated page is anchored by a slow-rotating celestial horizon placed cleanly clear of the typographic column.',
  },
  {
    index: '04',
    title: 'Compositor-Only Motion',
    summary:
      'Every transition animates transform or opacity using ease-expo and ease-spring curves under 200ms, honoring reduced-motion preferences.',
  },
] as const;

export type DesignTokens = typeof designTokens;

