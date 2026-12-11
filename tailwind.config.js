/** @type {import('tailwindcss').Config} */
import { CANONICAL_FONT_FAMILIES, CANONICAL_MOTION } from './src/design-system/canonical.js';

const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: { DEFAULT: v('obsidian'), 2: v('obsidian-2'), 3: v('obsidian-3') },
        platinum: { DEFAULT: v('platinum'), muted: v('platinum-muted'), dim: v('platinum-dim') },
        violet: {
          50: v('violet-50'),
          100: v('violet-100'),
          200: v('violet-200'),
          300: v('violet-300'),
          400: v('violet-400'),
          500: v('violet-500'),
          600: v('violet-600'),
          700: v('violet-700'),
          800: v('violet-800'),
          900: v('violet-900'),
        },
        iris: { cyan: v('iris-cyan'), rose: v('iris-rose'), gold: v('iris-gold') },
        silver: { glow: v('silver-glow') },
        success: { 300: v('success-300'), 500: v('success-500') },
        warning: { 300: v('warning-300'), 500: v('warning-500') },
        error: { 300: v('error-300'), 500: v('error-500') },
        line: v('line'),
      },
      fontFamily: {
        display: [...CANONICAL_FONT_FAMILIES.display],
        sans: [...CANONICAL_FONT_FAMILIES.sans],
        mono: [...CANONICAL_FONT_FAMILIES.mono],
      },
      transitionTimingFunction: {
        expo: CANONICAL_MOTION.easeExpo,
        spring: CANONICAL_MOTION.easeSpring,
      },
    },
  },
  plugins: [],
};
