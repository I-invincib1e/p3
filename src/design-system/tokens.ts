// Portable design tokens for the Obsidian / Warm Platinum / Violet-Silver system.
// Decoupled from personal copy so this module can be lifted into any React + Tailwind site.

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

export type DesignTokens = typeof designTokens;
