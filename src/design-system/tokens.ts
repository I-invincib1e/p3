// Helios Design System — Portable design tokens for the Obsidian / Warm Platinum / Violet-Silver system.
// Decoupled from personal copy so this module can be lifted into any React + Tailwind site.

export const designSystemMeta = {
  name: 'Helios',
  fullName: 'Helios Design System',
  tagline: 'An obsidian, warm platinum, and planetary interface language crafted for editorial clarity and high-craft interactive software.',
  paletteRatio: '60 / 30 / 10',
  author: 'Rushikesh Pawar (Invi)',
} as const;

export const designTokens = {
  colors: {
    canvas: '#060609',
    surface: '#0d0c13',
    surfaceElevated: '#161420',
    foreground: '#f0ece6',
    foregroundMuted: '#b6b0c4',
    foregroundDim: '#7f7890',
    accent: '#b99dff',
    accentStrong: '#9d7aff',
    silverGlow: '#d8d4f0',
    hairline: 'rgb(240 236 230 / 0.09)',
  },
  planetaryAccents: {
    sol: '#e8b36d',
    mercury: '#cfc9c0',
    earth: '#8cbef2',
    mars: '#d68262',
    jupiter: '#d6b692',
    saturn: '#decba3',
    uranus: '#9bd5de',
    neptune: '#8d9bf0',
  },
  typography: {
    display: '"Fraunces", Georgia, serif',
    sans: '"Plus Jakarta Sans", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  },
  motion: {
    easeExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easeSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  layout: {
    maxWidth: '1440px',
    minTouchTargetPx: 44,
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
    value: '#060609',
    role: 'Primary 60% viewport field',
    group: 'surfaces',
  },
  {
    name: 'Obsidian Surface',
    token: 'colors.surface',
    cssVar: '--helios-surface',
    value: '#0d0c13',
    role: 'Single-elevation cards & frames',
    group: 'surfaces',
  },
  {
    name: 'Elevated Panel',
    token: 'colors.surfaceElevated',
    cssVar: '--helios-surface-elevated',
    value: '#161420',
    role: 'Interactive drawers & active rows',
    group: 'surfaces',
  },
  {
    name: 'Warm Platinum',
    token: 'colors.foreground',
    cssVar: '--helios-fg',
    value: '#f0ece6',
    role: 'Primary display & body ink (16.9:1)',
    group: 'ink',
  },
  {
    name: 'Platinum Muted',
    token: 'colors.foregroundMuted',
    cssVar: '--helios-fg-muted',
    value: '#b6b0c4',
    role: 'Lead copy & editorial prose (9.4:1)',
    group: 'ink',
  },
  {
    name: 'Platinum Dim',
    token: 'colors.foregroundDim',
    cssVar: '--helios-fg-dim',
    value: '#7f7890',
    role: 'Quiet eyebrows & tabular indexes (4.9:1)',
    group: 'ink',
  },
  {
    name: 'Violet Silver',
    token: 'colors.accent',
    cssVar: '--helios-accent',
    value: '#b99dff',
    role: 'Primary 10% interactive focus & links',
    group: 'accent',
  },
  {
    name: 'Violet Strong',
    token: 'colors.accentStrong',
    cssVar: '--helios-accent-strong',
    value: '#9d7aff',
    role: 'Active controls & focus rings',
    group: 'accent',
  },
  {
    name: 'Solar Gold',
    token: 'planetaryAccents.sol',
    cssVar: '--helios-sol',
    value: '#e8b36d',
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

