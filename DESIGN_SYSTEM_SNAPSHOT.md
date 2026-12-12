# Design System Snapshot — Rushikesh Pawar Portfolio ("Helios" / LAB)

Code-accurate snapshot for an external architecture and animation-performance audit.
Every code block is verbatim from the codebase at time of writing.

---

## 1. Tech Stack & Dependencies

`package.json` (verbatim):

```json
{
  "name": "vite-react-typescript-starter",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit -p tsconfig.app.json"
  },
  "dependencies": {
    "gsap": "^3.15.1",
    "lucide-react": "^0.446.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.30.6",
    "three": "^0.170.0"
  },
  "devDependencies": {
    "@eslint/js": "^9.9.1",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@types/three": "^0.170.0",
    "@vitejs/plugin-react": "^5.1.1",
    "@webgpu/types": "^0.1.74",
    "autoprefixer": "^10.4.18",
    "eslint": "^9.9.1",
    "eslint-plugin-react-hooks": "^5.1.0-rc.0",
    "eslint-plugin-react-refresh": "^0.4.11",
    "globals": "^15.9.0",
    "postcss": "^8.4.35",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.5.3",
    "typescript-eslint": "^8.3.0",
    "vite": "^7.3.7"
  }
}
```

Bundler / framework notes:

- Vite 7 + `@vitejs/plugin-react`, React 18, TypeScript strict project (`tsconfig.app.json`), path alias `@` → `src/`.
- Tailwind CSS 3 (JIT, config in `tailwind.config.js`), PostCSS + Autoprefixer.
- Rendering stack is deliberately split: raw WebGL (`getContext('webgl')` in `src/gfx/webgl.ts`) / WebGPU for fullscreen fragment work (`src/gfx/`), inline SVG + CSS keyframes (`HeroSignalField`) for the active homepage hero, raw `three.js` for `GeometryEngine`, `SpatialGallery`, and `SolarPlanet3D` in LAB, and GSAP + ScrollTrigger for page transitions and homepage scroll choreography. (Unreachable legacy `HeroScene.tsx`, `sculpture.glsl.ts`, and `@react-three/fiber` were pruned in Phase 5.)
- Runtime performance, asset & token engine (Helios 0.2 Phases 1–7): unified `createLoop` scheduler with `0 Hz` idle suspension, 6-tier workload priority yielding, frame-rate-independent `dt` damping, cap-aware quality governor, zero-allocation uniform packing, specialized single-mode `ShaderPreview` shaders, imperative fresh-canvas WebGL mounting with context-loss/WebGPU device-loss recovery, layout-free event-driven parallax, `<main>`-scoped observers, reduced first-visit intro hold (`900ms`, `2400ms` cinematic `reboot`), per-planet dynamic dual-tier WebP loading (`planetMetadata.ts` / `planetTextures.ts`), lazy-mounted `debug perf` Helios Observatory (`PerfObservatory.tsx`), and single canonical token source (`src/design-system/canonical.js`) with automated CSS/Tailwind/TS parity tests.
- Production build splits vendor chunks: `vendor-three`, `vendor-gsap`, `vendor-react`, `vendor-icons`.
- A build-time Vite plugin (`crawler.config.ts`, data in `crawler.docsData.ts`, bundled via esbuild at `closeBundle`) emits agent-facing docs: `llms.txt`, `llms-full.txt`, `docs/helios-tokens.md`, `docs/lab-<category>.md`, `design-system.json`, `components.json`. Docs derive from the same config files that render the site.

---

## 2. Directory Tree

```
public/
├── _redirects
├── assets/aistudio/image_e7f89ccd.png
├── favicon.svg
├── lab-license.txt
└── og-share.jpg

src/
├── App.tsx
├── main.tsx
├── index.css
├── vite-env.d.ts
├── assets/images/planets/          (16 dual-tier WebP planet textures: 8 compact + 8 full)
├── components/
│   ├── lab/
│   │   ├── CodeBlock.tsx
│   │   ├── LabComponentPreviews.tsx
│   │   ├── SolarPlanet3D.tsx
│   │   ├── solarTextures.ts
│   │   └── previews/
│   │       ├── ButtonsPreviews.tsx
│   │       ├── CardsPreviews.tsx
│   │       ├── DataGeometryPreviews.tsx
│   │       ├── MotionPreviews.tsx
│   │       ├── PortfolioBackdropsPreviews.tsx
│   │       └── TypographyNavPreviews.tsx
│   ├── layout/
│   │   ├── Cursor.tsx
│   │   ├── ErrorBoundaries.tsx
│   │   ├── Footer.tsx
│   │   ├── Navbar.tsx
│   │   ├── PageTransition.tsx
│   │   ├── SettingsDock.tsx
│   │   └── SubpageShell.tsx
│   ├── sections/                   (Hero, HomeFeaturedProjects, HomeCraft, HomeCompactContact,
│   │                                About, Arsenal, Contact, Experience,
│   │                                HeroSignalField, LabPanels, Laboratory, LiquidGateway,
│   │                                MentalOS, Projects, WorkflowPlayground, mentalOsApps)
│   └── ui/
│       ├── ChapterEyebrow.tsx
│       ├── EditorialRibbon.tsx
│       ├── InterestGlyph.tsx
│       ├── KindBadge.tsx
│       ├── LazySection.tsx
│       ├── MagneticButton.tsx
│       ├── ProjectMotif.tsx
│       ├── ProjectOverlay.tsx
│       ├── RouteLoader.tsx
│       ├── SectionHeading.tsx
│       ├── SpaceGeometryPlate.tsx
│       ├── Terminal.tsx
│       └── Txt.tsx
├── config/
│   ├── arsenal.ts
│   ├── lab/
│   │   ├── backgroundsAndMotion.ts
│   │   ├── cardsAndButtons.ts
│   │   ├── solarSystem.ts
│   │   ├── types.ts
│   │   └── uiAndGeometry.ts
│   ├── labLibrary.ts
│   ├── mentalOs.ts
│   ├── projects.ts
│   └── site.ts
├── design-system/
│   ├── index.ts
│   ├── primitives.tsx
│   └── tokens.ts
├── gfx/
│   ├── BackgroundCanvas.tsx
│   ├── HeroScene.tsx
│   ├── ShaderPreview.tsx
│   ├── backgroundRenderers.ts
│   ├── useShaderCanvas.ts
│   ├── webgl.ts
│   ├── lab/
│   │   ├── GeometryEngine.tsx
│   │   ├── ParticleUniverse.tsx
│   │   ├── experiments.ts
│   │   ├── shaderExperiment.tsx
│   │   ├── shaderExperiments.ts
│   │   ├── shaders.glsl.ts
│   │   └── types.ts
│   ├── planets/
│   │   ├── PlanetSphere.tsx
│   │   └── planetTextures.ts
│   └── shaders/
│       ├── background.wgsl.ts
│       ├── fragments.glsl.ts
│       └── sculpture.glsl.ts
├── lib/
│   ├── achievements.tsx
│   ├── bus.tsx
│   ├── capabilities.ts
│   ├── clipboard.ts
│   ├── intro.ts
│   ├── labStorage.ts
│   ├── lazy.ts
│   ├── loop.ts
│   ├── meta.ts
│   ├── motion.ts
│   ├── navigation.ts
│   ├── quality.tsx
│   ├── scroll.ts
│   ├── sound.tsx
│   ├── storage.ts
│   ├── terminalCommands.ts
│   ├── useHomeMotion.ts
│   ├── useInView.ts
│   └── useParallax.ts
└── pages/
    ├── AboutPage.tsx
    ├── ContactPage.tsx
    ├── DesignSystemPage.tsx
    ├── HomePage.tsx
    ├── LabOverviewPage.tsx
    ├── LabPage.tsx
    ├── NotFoundPage.tsx
    ├── ProjectPage.tsx
    ├── WorkPage.tsx
    └── WorkflowsPage.tsx
```

---

## 3. Design Tokens & Global Styles

### 3.1 Tailwind configuration (`tailwind.config.js`, verbatim)

Colours are CSS-variable driven; every colour accepts the alpha modifier.

```js
/** @type {import('tailwindcss').Config} */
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
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
```

### 3.2 CSS variables (`src/index.css`, `:root` verbatim)

RGB triplets, consumed via `rgb(var(--name) / alpha)`.

```css
:root {
  --obsidian: 6 6 9;
  --obsidian-2: 13 12 19;
  --obsidian-3: 22 20 32;
  --platinum: 240 236 230;
  --platinum-muted: 182 176 196;
  --platinum-dim: 127 120 144;
  --violet-50: 245 241 255;
  --violet-100: 232 224 255;
  --violet-200: 210 194 255;
  --violet-300: 185 157 255;
  --violet-400: 157 122 255;
  --violet-500: 134 92 255;
  --violet-600: 112 64 240;
  --violet-700: 88 46 196;
  --violet-800: 62 33 140;
  --violet-900: 36 20 82;
  --silver-glow: 216 212 240;
  --iris-cyan: 148 228 248;
  --iris-rose: 242 178 212;
  --iris-gold: 246 218 168;
  --success-300: 134 239 172;
  --success-500: 34 197 94;
  --warning-300: 253 211 120;
  --warning-500: 245 158 11;
  --error-300: 252 165 165;
  --error-500: 239 68 68;
  --line: 240 236 230;
  color-scheme: dark;
}
```

### 3.3 Typography rules

- Display: **Fraunces** (variable serif, optical sizing; `.font-display` sets `font-variation-settings: 'SOFT' 35, 'WONK' 0`). Used for editorial headings and the hero name.
- Body / UI: **Plus Jakarta Sans**, `line-height: 1.6`, `letter-spacing: 0.01em` (set on `body`).
- Mono: **JetBrains Mono** — labels, metrics, terminal. `.eyebrow` = `font-mono text-[11px] uppercase tracking-[0.26em]`.
- Headings `h1–h3`: `line-height: 1.08`, `text-wrap: balance`, optical sizing auto.
- Hero name: `.hero-name { font-size: 11vw; }` (edge-to-edge single line).
- `::selection` violet-tinted; `:focus-visible` 1px violet outline, offset 4px.

### 3.4 Global keyframes & animation CSS (`src/index.css`, verbatim)

```css
@keyframes ribbon-scroll {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}

@keyframes marquee {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}

@keyframes iris-shift {
  from { background-position: 0% 50%; }
  to { background-position: 100% 50%; }
}

@keyframes planet-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes planet-spin-reverse {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

@keyframes saturn-precess {
  0%, 100% { transform: rotate(-2.2deg) scale(1); }
  50% { transform: rotate(2.2deg) scale(1.015); }
}

@keyframes skeleton-sweep {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}

.grain {
  pointer-events: none;
  position: fixed;
  inset: -50%;
  z-index: 60;
  opacity: 0.07;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  animation: grain 1.2s steps(6) infinite;
}

@keyframes grain {
  0% { transform: translate(0, 0); }
  20% { transform: translate(-3%, 2%); }
  40% { transform: translate(2%, -4%); }
  60% { transform: translate(-4%, -1%); }
  80% { transform: translate(3%, 3%); }
  100% { transform: translate(0, 0); }
}

.static-backdrop {
  background:
    radial-gradient(60% 50% at 75% 30%, rgb(var(--violet-700) / 0.28), transparent 70%),
    radial-gradient(40% 40% at 15% 80%, rgb(var(--iris-cyan) / 0.06), transparent 70%),
    radial-gradient(50% 60% at 50% 110%, rgb(var(--violet-900) / 0.5), transparent 70%),
    rgb(var(--obsidian));
}

.page-enter {
  animation: page-enter 0.35s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}
@keyframes page-enter {
  from { opacity: 0.92; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}

@keyframes descend {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(200%); }
}

@keyframes drawer-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
}

.hero-signal-ribbons { transform-origin: 600px 260px; animation: hero-signal-breathe 9s cubic-bezier(0.45, 0, 0.55, 1) infinite alternate; }
@keyframes hero-signal-breathe { from { transform: rotate(-8deg) scaleY(0.85); } to { transform: rotate(8deg) scaleY(1.08); } }

.lab-stage { transition: opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), filter 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
.lab-stage.is-leaving { opacity: 0; filter: blur(18px) saturate(1.8) hue-rotate(40deg); transform: scale(1.04); }
.lab-stage.is-entering { animation: lab-enter 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes lab-enter { from { opacity: 0; filter: blur(16px) contrast(1.6); transform: scale(0.97); clip-path: circle(20% at 50% 50%); } to { opacity: 1; filter: none; transform: none; clip-path: circle(100% at 50% 50%); } }
```

Other named keyframes defined in `src/index.css` (all consumed by component classes): `boot-line`, `caret`, `os-in`, `copy-sweep`, `wave-bar`, `scan-down`, `ripple`, `whisper`, `mask-rise`, `working-note`, `sketch-draw`, `glyph-in`, `g-spin`, `g-tick`, `g-blink`, `g-write`, `g-pulse`, `os-module`. All are transform/opacity/filter-only (compositor-friendly).

### 3.5 Reduced-motion guards (`src/index.css`, verbatim)

Two mechanisms: the `prefers-reduced-motion` media query (respected unless the user explicitly opts into `motion-full`), and a class-based override (`html.reduce-motion`, toggled from the settings dock).

```css
@media (prefers-reduced-motion: reduce) {
  html:not(.motion-full) *, html:not(.motion-full) *::before, html:not(.motion-full) *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
  html:not(.motion-full) [data-animate] {
    opacity: 1;
    transform: none;
  }
}
html.reduce-motion *, html.reduce-motion *::before, html.reduce-motion *::after {
  animation: none !important;
  transition: none !important;
  scroll-behavior: auto !important;
}
html.reduce-motion [data-animate] {
  opacity: 1;
  transform: none;
}
```

### 3.6 Helios design tokens (`src/design-system/tokens.ts`, summary)

Canonical token values published to `design-system.json`:

| Token | Value |
| --- | --- |
| canvas | `#060609` |
| surface | `#0d0c13` |
| surfaceElevated | `#161420` |
| foreground | `#f0ece6` |
| foregroundMuted | `#b6b0c4` |
| foregroundDim | `#7f7890` |
| accent | `#b99dff` |
| accentStrong | `#9d7aff` |
| silverGlow | `#d8d4f0` |
| hairline | `rgb(240 236 230 / 0.09)` |
| planetaryAccents | sol `#e8b36d` … neptune `#8d9bf0` (9 planet accents) |
| layout | max width 1440px; 44px minimum touch target |
| colour ratio | 60% obsidian / 30% platinum-type / 10% accent |

---

## 4. Graphics & Animation Engine (Full Source Code)

### 4.1 rAF scheduler — `src/lib/loop.ts`

Single shared loop factory. FPS-capped, hidden-tab aware, dt-clamped, reports FPS back to the quality store.

```ts
export type Loop = { start: () => void; stop: () => void };

type LoopOptions = {
  fpsCap?: () => number;
  onFps?: (fps: number) => void;
};

export function createLoop(frame: (time: number, dt: number) => void, opts: LoopOptions = {}): Loop {
  let raf = 0;
  let last = 0;
  let lastDraw = 0;
  let frames = 0;
  let windowStart = 0;

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;
    if (!windowStart) windowStart = now;
    frames++;
    if (now - windowStart >= 1000) {
      opts.onFps?.((frames * 1000) / (now - windowStart));
      frames = 0;
      windowStart = now;
    }
    const cap = opts.fpsCap?.() ?? 60;
    const minDelta = 1000 / cap - 2;
    if (now - lastDraw < minDelta) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
    last = now;
    lastDraw = now;
    frame(now / 1000, dt);
  };

  return {
    start() {
      if (raf) return;
      last = 0;
      windowStart = 0;
      frames = 0;
      raf = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
```

### 4.2 Quality tier system — `src/lib/quality.tsx`

```tsx
import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { detectCapabilities, type Capabilities } from '@/lib/capabilities';
import { readLocal, writeLocal } from '@/lib/storage';

export type QualityMode = 'auto' | 'low' | 'medium' | 'high';
export type Tier = 'low' | 'medium' | 'high';
export type RendererKind = 'pending' | 'webgpu' | 'webgl' | 'static';

export type TierSettings = {
  dpr: number;
  bgScale: number;
  octaves: number;
  sculptDetail: number;
  particles: number;
  fpsCap: number;
  previewScale: number;
};

export const tierSettings: Record<Tier, TierSettings> = {
  low: { dpr: 1, bgScale: 0.3, octaves: 3, sculptDetail: 18, particles: 500, fpsCap: 30, previewScale: 0.5 },
  medium: { dpr: 1.5, bgScale: 0.42, octaves: 4, sculptDetail: 40, particles: 1400, fpsCap: 60, previewScale: 0.75 },
  high: { dpr: 2, bgScale: 0.6, octaves: 5, sculptDetail: 72, particles: 2800, fpsCap: 60, previewScale: 1 },
};

const ORDER: Tier[] = ['low', 'medium', 'high'];
const STORAGE_KEY = 'sp:quality';

type Snapshot = { mode: QualityMode; tier: Tier; renderer: RendererKind; caps: Capabilities };

const softwareTierSettings: Record<Tier, TierSettings> = {
  low: { ...tierSettings.low, dpr: 1, fpsCap: Math.min(tierSettings.low.fpsCap, 30) },
  medium: { ...tierSettings.medium, dpr: 1, fpsCap: Math.min(tierSettings.medium.fpsCap, 30) },
  high: { ...tierSettings.high, dpr: 1, fpsCap: Math.min(tierSettings.high.fpsCap, 30) },
};

function resolveSettings(tier: Tier, softwareGl: boolean): TierSettings {
  return softwareGl ? softwareTierSettings[tier] : tierSettings[tier];
}

function createQualityStore() {
  const caps = detectCapabilities();
  const maxAuto: Tier = caps.softwareGl ? 'low' : caps.coarsePointer ? 'medium' : 'high';
  const autoStart: Tier = caps.coarsePointer || caps.lowPower ? 'low' : 'medium';
  const saved = readLocal(STORAGE_KEY) as QualityMode | null;
  const mode: QualityMode = saved && ['auto', 'low', 'medium', 'high'].includes(saved) ? saved : 'auto';

  let snap: Snapshot = { mode, tier: mode === 'auto' ? autoStart : mode, renderer: 'pending', caps };
  const listeners = new Set<() => void>();
  let slow = 0;
  let fast = 0;
  let cooldown = 0;
  let lastFps = 0;

  const set = (patch: Partial<Snapshot>) => {
    snap = { ...snap, ...patch };
    listeners.forEach((l) => l());
  };

  return {
    get: () => snap,
    settings: () => resolveSettings(snap.tier, caps.softwareGl),
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    setMode(m: QualityMode) {
      writeLocal(STORAGE_KEY, m);
      slow = fast = 0;
      set({ mode: m, tier: m === 'auto' ? autoStart : m });
    },
    setRenderer(r: RendererKind) {
      if (snap.renderer !== r) set({ renderer: r });
    },
    fps() {
      return lastFps;
    },
    reportFps(fps: number) {
      lastFps = fps;
      if (snap.mode !== 'auto') return;
      if (cooldown > 0) {
        cooldown--;
        return;
      }
      const i = ORDER.indexOf(snap.tier);
      if (fps < 47) {
        fast = 0;
        if (++slow >= 2 && i > 0) {
          slow = 0;
          cooldown = 3;
          set({ tier: ORDER[i - 1] });
        }
      } else if (fps > 57) {
        slow = 0;
        if (++fast >= 6 && ORDER[i] !== maxAuto) {
          fast = 0;
          cooldown = 3;
          set({ tier: ORDER[i + 1] });
        }
      } else {
        slow = fast = 0;
      }
    },
  };
}

export type QualityStore = ReturnType<typeof createQualityStore>;

const QualityContext = createContext<QualityStore | null>(null);

export function QualityProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createQualityStore);
  return <QualityContext.Provider value={store}>{children}</QualityContext.Provider>;
}

export function useQualityStore() {
  const s = useContext(QualityContext);
  if (!s) throw new Error('QualityProvider missing');
  return s;
}

export function useQuality() {
  const store = useQualityStore();
  const snap = useSyncExternalStore(store.subscribe, store.get, store.get);
  return { ...snap, settings: store.settings(), setMode: store.setMode };
}
```

### 4.3 Capability detection — `src/lib/capabilities.ts`

```ts
import { isMotionReduced } from '@/lib/motion';

export type Capabilities = {
  webgl: boolean;
  webgpu: boolean;
  softwareGl: boolean;
  reducedMotion: boolean;
  coarsePointer: boolean;
  lowPower: boolean;
};

function probeWebGL(): { webgl: boolean; softwareGl: boolean } {
  try {
    const c = document.createElement('canvas');
    const ctx = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | WebGL2RenderingContext | null;
    if (!ctx) return { webgl: false, softwareGl: true };
    const ext = ctx.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : ctx.RENDERER;
    const gpu = String(ctx.getParameter(param) ?? '');
    const softwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    ctx.getExtension('WEBGL_lose_context')?.loseContext();
    return { webgl: true, softwareGl };
  } catch {
    return { webgl: false, softwareGl: true };
  }
}

export function detectCapabilities(): Capabilities {
  const mm = (q: string) => window.matchMedia(q).matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const { webgl, softwareGl } = probeWebGL();
  return {
    webgl,
    webgpu: 'gpu' in navigator && !softwareGl,
    softwareGl,
    reducedMotion: isMotionReduced(),
    coarsePointer: mm('(pointer: coarse)'),
    lowPower: softwareGl || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4,
  };
}
```

### 4.4 Motion preference store — `src/lib/motion.ts`

```ts
import { useSyncExternalStore } from 'react';
import { readLocal, removeLocal, writeLocal } from '@/lib/storage';

const KEY = 'sp:motion';

export type MotionPref = 'system' | 'reduce' | 'full';

const listeners = new Set<() => void>();
let mediaListening = false;

function notify() {
  listeners.forEach((l) => l());
}

function ensureMediaListener() {
  if (mediaListening || typeof window === 'undefined') return;
  mediaListening = true;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onChange = () => {
    if (getMotionPref() === 'system') {
      applyMotionClass();
      notify();
    }
  };
  mq.addEventListener?.('change', onChange);
}

export function getMotionPref(): MotionPref {
  const v = readLocal(KEY);
  return v === 'reduce' || v === 'full' ? v : 'system';
}

export function isMotionReduced(pref: MotionPref = getMotionPref()) {
  if (pref === 'system') return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return pref === 'reduce';
}

export function setMotionPref(pref: MotionPref) {
  if (pref === 'system') removeLocal(KEY);
  else writeLocal(KEY, pref);
  applyMotionClass();
  notify();
}

export function applyMotionClass() {
  const root = document.documentElement;
  root.classList.toggle('reduce-motion', isMotionReduced());
  root.classList.toggle('motion-full', getMotionPref() === 'full');
}

export function subscribeMotion(listener: () => void) {
  ensureMediaListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, () => isMotionReduced(), () => false);
}
```

### 4.5 Pointer / scroll event bus — `src/lib/bus.tsx`

Mutable singleton store (via context) shared by all canvases. Runs one rAF tick for smoothing (speed, lens, tint, overdrive, pulse, calm) and maintains an 8-point pointer trail packed into a `Float32Array` for uniform upload.

```tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { applyMotionClass, isMotionReduced, subscribeMotion } from '@/lib/motion';

const TRAIL = 8;

export type LabFx = { distortion: number; hue: number; speed: number; density: number };

function createBus() {
  return {
    pointer: { x: -9999, y: -9999, nx: 0.5, ny: 0.5, vx: 0, vy: 0, speed: 0, active: false },
    lens: { x: 0, y: 0, radius: 120, strength: 0, target: 0 },
    tint: { value: 0, target: 0 },
    overdrive: { value: 0, on: false },
    fx: { distortion: 1, hue: 0, speed: 1, density: 0.5, applied: false },
    trail: new Float32Array(TRAIL * 4),
    scroll: { y: 0 },
    pulse: { value: 0 },
    calm: { value: 0, target: 0 },
    intro: { value: 1 },
    reducedMotion: isMotionReduced(),
  };
}

export type Bus = ReturnType<typeof createBus>;

const BusContext = createContext<Bus | null>(null);

export function BusProvider({ children }: { children: ReactNode }) {
  const [bus] = useState(createBus);

  useEffect(() => {
    applyMotionClass();
    const unsubMotion = subscribeMotion(() => {
      bus.reducedMotion = isMotionReduced();
    });
    const p = bus.pointer;
    let lastX = 0;
    let lastY = 0;
    let lastT = performance.now();

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(now - lastT, 1);
      if (p.active) {
        p.vx = ((e.clientX - lastX) / dt) * 16;
        p.vy = ((e.clientY - lastY) / dt) * 16;
      }
      lastX = p.x = e.clientX;
      lastY = p.y = e.clientY;
      lastT = now;
      p.nx = e.clientX / window.innerWidth;
      p.ny = 1 - e.clientY / window.innerHeight;
      p.active = true;
    };
    const onScroll = () => {
      bus.scroll.y = window.scrollY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let raf = 0;
    let lastSample = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const target = Math.hypot(p.vx, p.vy);
      p.speed += (target - p.speed) * 0.12;
      p.vx *= 0.86;
      p.vy *= 0.86;
      bus.lens.strength += (bus.lens.target - bus.lens.strength) * 0.1;
      bus.tint.value += (bus.tint.target - bus.tint.value) * 0.03;
      bus.overdrive.value += ((bus.overdrive.on ? 1 : 0) - bus.overdrive.value) * 0.04;
      bus.pulse.value *= 0.95;
      bus.calm.value += (bus.calm.target - bus.calm.value) * 0.03;

      const t = bus.trail;
      for (let i = 0; i < TRAIL; i++) t[i * 4 + 2] *= 0.965;
      if (now - lastSample > 45 && p.active) {
        lastSample = now;
        t.copyWithin(4, 0, (TRAIL - 1) * 4);
        t[0] = p.nx;
        t[1] = p.ny;
        t[2] = Math.min(p.speed / 40, 1);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      unsubMotion();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [bus]);

  return <BusContext.Provider value={bus}>{children}</BusContext.Provider>;
}

export function useBus() {
  const b = useContext(BusContext);
  if (!b) throw new Error('BusProvider missing');
  return b;
}
```

### 4.6 Raw WebGL fragment renderer — `src/gfx/webgl.ts`

```ts
import { fullscreenVert } from '@/gfx/shaders/fragments.glsl';

export type FragmentRenderer = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  u1f: (name: string, v: number) => void;
  u2f: (name: string, x: number, y: number) => void;
  u4fv: (name: string, v: Float32Array) => void;
  setTexture: (img: TexImageSource) => void;
  resize: (w: number, h: number) => void;
  render: () => void;
  dispose: () => void;
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`Shader compile failed: ${log}`);
  }
  return s;
}

export function createFragmentRenderer(canvas: HTMLCanvasElement, frag: string): FragmentRenderer | null {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  let program: WebGLProgram;
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, fullscreenVert);
    const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
    program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link failed');
  } catch (e) {
    console.warn(e);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  gl.useProgram(program);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const cache = new Map<string, WebGLUniformLocation | null>();
  const U = (n: string) => {
    if (!cache.has(n)) cache.set(n, gl.getUniformLocation(program, n));
    return cache.get(n)!;
  };

  let texture: WebGLTexture | null = null;

  return {
    gl,
    canvas,
    u1f: (n, v) => gl.uniform1f(U(n), v),
    u2f: (n, x, y) => gl.uniform2f(U(n), x, y),
    u4fv: (n, v) => gl.uniform4fv(U(n), v),
    setTexture(img) {
      texture = texture ?? gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U('uTex'), 0);
    },
    resize(w, h) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    },
    render() {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(program);
      gl.deleteBuffer(buf);
      if (texture) gl.deleteTexture(texture);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
```

### 4.7 React canvas hook — `src/gfx/useShaderCanvas.ts`

```ts
import { useEffect, useRef, useState } from 'react';
import { createFragmentRenderer, type FragmentRenderer } from '@/gfx/webgl';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';

type Options = {
  running: boolean;
  onFrame: (r: FragmentRenderer, dt: number) => void;
  onInit?: (r: FragmentRenderer) => void;
};

export function useShaderCanvas(frag: string, { running, onFrame, onInit }: Options) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<FragmentRenderer | null>(null);
  const loopRef = useRef<Loop | null>(null);
  const frameRef = useRef(onFrame);
  const initRef = useRef(onInit);
  frameRef.current = onFrame;
  initRef.current = onInit;
  const [status, setStatus] = useState<'init' | 'ready' | 'failed'>('init');
  const store = useQualityStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const r = store.get().caps.webgl ? createFragmentRenderer(canvas, frag) : null;
    if (!r) {
      setStatus('failed');
      return;
    }
    rendererRef.current = r;

    const resize = () => {
      const s = store.settings();
      const dpr = Math.min(window.devicePixelRatio || 1, s.dpr) * s.previewScale;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(2, Math.floor(rect.width * dpr));
      const h = Math.max(2, Math.floor(rect.height * dpr));
      r.resize(w, h);
      r.u2f('uRes', w, h);
    };
    resize();
    initRef.current?.(r);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const unsub = store.subscribe(resize);

    const loop = createLoop(
      (_, dt) => {
        frameRef.current(r, dt);
        r.render();
      },
      { fpsCap: () => store.settings().fpsCap },
    );
    loopRef.current = loop;
    setStatus('ready');

    return () => {
      loop.stop();
      ro.disconnect();
      unsub();
      r.dispose();
      rendererRef.current = null;
      loopRef.current = null;
    };
  }, [frag, store]);

  useEffect(() => {
    if (status !== 'ready') return;
    if (running) loopRef.current?.start();
    else loopRef.current?.stop();
  }, [running, status]);

  return { canvasRef, rendererRef, status };
}
```

### 4.8 Site background canvas — `src/gfx/BackgroundCanvas.tsx`

Fixed full-viewport canvas behind all content. WebGPU → WebGL → static-CSS-gradient fallback chain. Packs 52 floats per frame from the bus.

```tsx
import { useEffect, useRef } from 'react';
import { useBus } from '@/lib/bus';
import { useQualityStore } from '@/lib/quality';
import { createLoop } from '@/lib/loop';
import { BG_FLOATS, createWebGLBackground, createWebGPUBackground, type BackgroundRenderer } from '@/gfx/backgroundRenderers';

function makeCanvas(host: HTMLElement) {
  const c = document.createElement('canvas');
  c.className = 'absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1400ms] ease-expo';
  host.appendChild(c);
  return c;
}

export function BackgroundCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const bus = useBus();
  const store = useQualityStore();

  useEffect(() => {
    const el = host.current!;
    let disposed = false;
    let cleanup = () => {};
    const caps = store.get().caps;

    const mount = async (allowWebGPU: boolean) => {
      cleanup();
      cleanup = () => {};
      let renderer: BackgroundRenderer | null = null;
      let canvas = makeCanvas(el);
      if (allowWebGPU && caps.webgpu) {
        try {
          renderer = await createWebGPUBackground(canvas, () => {
            if (!disposed) void mount(false);
          });
        } catch (e) {
          console.warn('WebGPU unavailable, falling back to WebGL', e);
        }
        if (!renderer) {
          canvas.remove();
          canvas = makeCanvas(el);
        }
      }
      if (!renderer && caps.webgl) renderer = createWebGLBackground(canvas);
      if (disposed) {
        renderer?.dispose();
        canvas.remove();
        return;
      }
      if (!renderer) {
        canvas.remove();
        store.setRenderer('static');
        return;
      }
      const r = renderer;
      store.setRenderer(r.kind);

      const data = new Float32Array(BG_FLOATS);
      let time = Math.random() * 100;

      const resize = () => {
        const s = store.settings();
        const dpr = Math.min(window.devicePixelRatio || 1, s.dpr);
        r.resize(Math.max(2, Math.floor(window.innerWidth * dpr * s.bgScale)), Math.max(2, Math.floor(window.innerHeight * dpr * s.bgScale)));
      };
      resize();
      window.addEventListener('resize', resize);
      const unsub = store.subscribe(resize);

      const loop = createLoop(
        (_, dt) => {
          const W = window.innerWidth;
          const H = window.innerHeight;
          const aspect = W / Math.max(H, 1);
          const fx = bus.fx;
          const speed = (fx.applied ? fx.speed : 1) * (1 + bus.overdrive.value * 1.5) * (1 - bus.calm.value * 0.7);
          time += bus.reducedMotion ? 0 : dt * speed;
          const p = bus.pointer;
          data.set([W, H, time, store.settings().octaves], 0);
          data.set([p.nx * aspect, p.ny, Math.min(p.speed / 30, 1), aspect], 4);
          data.set([(bus.lens.x / Math.max(W, 1)) * aspect, 1 - bus.lens.y / Math.max(H, 1), bus.lens.radius / Math.max(H, 1), bus.lens.strength], 8);
          data.set([bus.tint.value, Math.min(bus.overdrive.value + bus.pulse.value * 0.35, 1), bus.scroll.y / Math.max(H, 1), 0], 12);
          data.set([fx.applied ? fx.distortion : 1, fx.applied ? fx.hue : 0, 0, 0], 16);
          const t = bus.trail;
          const calm = 1 - bus.calm.value * 0.8;
          for (let i = 0; i < 8; i++) {
            data[20 + i * 4] = t[i * 4] * aspect;
            data[21 + i * 4] = t[i * 4 + 1];
            data[22 + i * 4] = bus.reducedMotion ? 0 : t[i * 4 + 2] * calm;
          }
          r.render(data);
        },
        { fpsCap: () => (bus.reducedMotion ? 12 : store.settings().fpsCap), onFps: (f) => store.reportFps(f) },
      );
      loop.start();
      requestAnimationFrame(() => canvas.classList.replace('opacity-0', 'opacity-100'));

      cleanup = () => {
        loop.stop();
        unsub();
        window.removeEventListener('resize', resize);
        r.dispose();
        canvas.remove();
      };
    };

    void mount(true);

    return () => {
      disposed = true;
      cleanup();
    };
  }, [bus, store]);

  return <div ref={host} className="static-backdrop pointer-events-none fixed inset-0 z-0" aria-hidden />;
}
```

### 4.9 Background renderers (WebGPU + WebGL adapters) — `src/gfx/backgroundRenderers.ts`

```ts
import { backgroundWGSL } from '@/gfx/shaders/background.wgsl';
import { backgroundFrag } from '@/gfx/shaders/fragments.glsl';
import { createFragmentRenderer } from '@/gfx/webgl';

export const BG_FLOATS = 52;

export type BackgroundRenderer = {
  kind: 'webgpu' | 'webgl';
  resize: (w: number, h: number) => void;
  render: (data: Float32Array) => void;
  dispose: () => void;
};

export async function createWebGPUBackground(canvas: HTMLCanvasElement, onLost?: () => void): Promise<BackgroundRenderer | null> {
  if (!navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) return null;
  const fallback =
    (adapter as GPUAdapter & { isFallbackAdapter?: boolean }).isFallbackAdapter === true ||
    (adapter.info as (GPUAdapterInfo & { isFallbackAdapter?: boolean }) | undefined)?.isFallbackAdapter === true;
  if (fallback) return null;
  const device = await adapter.requestDevice();
  const ctx = canvas.getContext('webgpu');
  if (!ctx) {
    device.destroy();
    return null;
  }
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device, format, alphaMode: 'opaque' });

  const module = device.createShaderModule({ code: backgroundWGSL });
  const info = await module.getCompilationInfo();
  if (info.messages.some((m) => m.type === 'error')) {
    console.warn('WGSL compile failed', info.messages);
    device.destroy();
    return null;
  }
  const pipeline = await device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
    primitive: { topology: 'triangle-list' },
  });
  const ubo = device.createBuffer({ size: BG_FLOATS * 4, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: ubo } }],
  });

  let lost = false;
  let disposed = false;
  void device.lost.then(() => {
    lost = true;
    if (!disposed) onLost?.();
  });

  return {
    kind: 'webgpu',
    resize(w, h) {
      canvas.width = w;
      canvas.height = h;
    },
    render(data) {
      if (lost || disposed || canvas.width === 0 || canvas.height === 0) return;
      try {
        device.queue.writeBuffer(ubo, 0, data.buffer, data.byteOffset, data.byteLength);
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({
          colorAttachments: [
            { view: ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 0.027, g: 0.027, b: 0.04, a: 1 } },
          ],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);
        pass.draw(3);
        pass.end();
        device.queue.submit([encoder.finish()]);
      } catch {
        lost = true;
        if (!disposed) onLost?.();
      }
    },
    dispose() {
      disposed = true;
      ubo.destroy();
      device.destroy();
    },
  };
}

export function createWebGLBackground(canvas: HTMLCanvasElement): BackgroundRenderer | null {
  const r = createFragmentRenderer(canvas, backgroundFrag);
  if (!r) return null;
  return {
    kind: 'webgl',
    resize: (w, h) => r.resize(w, h),
    render(d) {
      r.u4fv('u0', d.subarray(0, 4));
      r.u4fv('u1', d.subarray(4, 8));
      r.u4fv('u2', d.subarray(8, 12));
      r.u4fv('u3', d.subarray(12, 16));
      r.u4fv('u4', d.subarray(16, 20));
      r.u4fv('uTrail[0]', d.subarray(20, 52));
      r.render();
    },
    dispose: () => r.dispose(),
  };
}
```

### 4.10 WGSL background shader — `src/gfx/shaders/background.wgsl.ts`

Domain-warped FBM with an 8-point pointer-wake coordinate rotation.

```ts
export const backgroundWGSL = /* wgsl */ `
struct U {
  u0: vec4f, u1: vec4f, u2: vec4f, u3: vec4f, u4: vec4f,
  trail: array<vec4f, 8>,
};
@group(0) @binding(0) var<uniform> u: U;

struct VOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f };

@vertex
fn vs(@builtin(vertex_index) i: u32) -> VOut {
  var pts = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var o: VOut;
  o.pos = vec4f(pts[i], 0.0, 1.0);
  o.uv = pts[i] * 0.5 + 0.5;
  return o;
}

fn hash(q: vec2f) -> f32 {
  var p = fract(q * vec2f(123.34, 456.21));
  p = p + dot(p, p + 45.32);
  return fract(p.x * p.y);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let w = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2f(1.0, 0.0)), w.x), mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), w.x), w.y);
}

fn fbm(q: vec2f, oct: f32) -> f32 {
  var v = 0.0;
  var a = 0.5;
  var p = q;
  let m = mat2x2f(1.6, 1.2, -1.2, 1.6);
  for (var i = 0; i < 6; i++) {
    if (f32(i) >= oct) { break; }
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

fn pal(t: f32) -> vec3f {
  return 0.5 + 0.5 * cos(6.28318 * (vec3f(0.0, 0.33, 0.67) + t));
}

@fragment
fn fs(v: VOut) -> @location(0) vec4f {
  let aspect = u.u1.w;
  let t = u.u0.z;
  let oct = u.u0.w;
  var st = vec2f(v.uv.x * aspect, v.uv.y);

  let ld = st - u.u2.xy;
  let lr = length(ld);
  let pull = u.u2.w * u.u2.z * u.u2.z / (lr * lr + u.u2.z * u.u2.z * 0.35);
  st = st - ld * pull * 0.55;

  for (var i = 0; i < 8; i++) {
    let tp = u.trail[i];
    let d = st - tp.xy;
    let a = tp.z * exp(-dot(d, d) * 26.0) * 2.4 * u.u4.x;
    let s = sin(a);
    let c = cos(a);
    st = tp.xy + mat2x2f(c, -s, s, c) * d;
  }

  let p = st * 1.6 + vec2f(0.0, u.u3.z * 0.18);
  let w = 3.6 * u.u4.x;
  let q = vec2f(fbm(p + vec2f(0.0, t * 0.04), oct), fbm(p + vec2f(5.2, 1.3) - t * 0.03, oct));
  let r = vec2f(fbm(p + w * q + vec2f(1.7, 9.2) + t * 0.06, oct), fbm(p + w * q + vec2f(8.3, 2.8) - t * 0.05, oct));
  let f = fbm(p + w * r, oct);
  let ink = smoothstep(0.42, 0.86, f);
  let hue = u.u4.y + u.u3.x * 0.11 + u.u3.y * t * 0.12;
  let iri = pal(f * 1.4 + length(r) * 0.6 + hue);

  var col = vec3f(0.027, 0.027, 0.04);
  col += vec3f(0.42, 0.27, 1.0) * 0.2 * ink;
  col += iri * (0.06 + u.u3.y * 0.16) * pow(ink, 3.0);
  let md = st - u.u1.xy;
  col += vec3f(0.5, 0.36, 1.0) * 0.05 * exp(-dot(md, md) * 10.0) * (0.5 + u.u1.z);
  col += iri * 0.08 * u.u2.w * exp(-pow((lr - u.u2.z * 0.9) * 22.0, 2.0));
  col *= 1.0 - smoothstep(0.25, 1.35, length(v.uv - 0.5) * 1.45);
  col += (hash(v.pos.xy + fract(t)) - 0.5) / 160.0;
  return vec4f(col, 1.0);
}
`;
```

### 4.11 GLSL common + background + preview fragment shaders — `src/gfx/shaders/fragments.glsl.ts`

```ts
export const common = /* glsl */ `
float ss(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p, float oct){
  float v = 0.0; float a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++){ if (float(i) >= oct) break; v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
vec3 pal(float t){ return 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + t)); }
`;

export const fullscreenVert = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const backgroundFrag = /* glsl */ `
precision highp float;
uniform vec4 u0; uniform vec4 u1; uniform vec4 u2; uniform vec4 u3; uniform vec4 u4;
uniform vec4 uTrail[8];
varying vec2 vUv;
${common}
void main(){
  float aspect = u1.w; float t = u0.z; float oct = u0.w;
  vec2 st = vec2(vUv.x * aspect, vUv.y);
  vec2 ld = st - u2.xy; float lr = length(ld);
  float pull = u2.w * u2.z * u2.z / (lr * lr + u2.z * u2.z * 0.35);
  st -= ld * pull * 0.55;
  for (int i = 0; i < 8; i++){
    vec4 tp = uTrail[i]; vec2 d = st - tp.xy;
    float a = tp.z * exp(-dot(d, d) * 26.0) * 2.4 * u4.x;
    float s = sin(a); float c = cos(a);
    st = tp.xy + mat2(c, -s, s, c) * d;
  }
  vec2 p = st * 1.6 + vec2(0.0, u3.z * 0.18);
  float w = 3.6 * u4.x;
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.04), oct), fbm(p + vec2(5.2, 1.3) - t * 0.03, oct));
  vec2 r = vec2(fbm(p + w * q + vec2(1.7, 9.2) + t * 0.06, oct), fbm(p + w * q + vec2(8.3, 2.8) - t * 0.05, oct));
  float f = fbm(p + w * r, oct);
  float ink = ss(0.42, 0.86, f);
  float hue = u4.y + u3.x * 0.11 + u3.y * t * 0.12;
  vec3 iri = pal(f * 1.4 + length(r) * 0.6 + hue);
  vec3 col = vec3(0.027, 0.027, 0.04);
  col += vec3(0.42, 0.27, 1.0) * 0.2 * ink;
  col += iri * (0.06 + u3.y * 0.16) * pow(ink, 3.0);
  vec2 md = st - u1.xy;
  col += vec3(0.5, 0.36, 1.0) * 0.05 * exp(-dot(md, md) * 10.0) * (0.5 + u1.z);
  col += iri * 0.08 * u2.w * exp(-pow((lr - u2.z * 0.9) * 22.0, 2.0));
  col *= ss(1.35, 0.25, length(vUv - 0.5) * 1.45);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export const previewFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uMode; uniform float uReveal;
uniform float uHover; uniform vec2 uMouse; uniform sampler2D uTex; uniform float uHasTex;
varying vec2 vUv;
${common}

// 0: Vent — Sculptural Acoustic Ribbons & Solar-Violet Harmonics
vec3 abstractVoice(vec2 p, float t){
  float r = length(p);
  float a = atan(p.y, p.x);
  vec2 q = vec2(fbm(p * 1.8 + vec2(t * 0.08, -t * 0.05), 4.0), fbm(p * 1.8 + vec2(4.1, 2.3), 4.0));
  vec3 bg = mix(vec3(0.035, 0.032, 0.055), vec3(0.14, 0.09, 0.24), ss(0.25, 0.85, q.x));
  float ribbons = 0.0;
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float freq = 2.6 + fi * 0.65;
    float amp = (0.14 + fi * 0.025) * exp(-p.x * p.x * 1.15);
    float y = amp * sin(p.x * freq + t * (0.8 + fi * 0.14) + fi * 1.1) * cos(p.x * 1.4 - t * 0.4 + q.y * 2.0);
    float d = abs(p.y - y);
    ribbons += ss(0.018, 0.0, d) * (0.45 + 0.55 * (1.0 - fi / 6.0));
    ribbons += 0.0022 / (d + 0.004) * 0.18;
  }
  float rings = 0.0;
  for (int j = 0; j < 4; j++){
    float fj = float(j);
    float rad = 0.2 + fj * 0.19 + 0.04 * sin(t * 0.6 + fj * 1.7 + a * 2.0);
    rings += ss(0.008, 0.0, abs(r - rad)) * (0.55 - fj * 0.1);
  }
  vec3 gold = vec3(0.92, 0.72, 0.46);
  vec3 violet = vec3(0.73, 0.61, 1.0);
  vec3 plat = vec3(0.94, 0.92, 0.89);
  return bg + mix(violet, plat, ss(0.2, 1.2, ribbons)) * ribbons * 0.62 + gold * rings * 0.55;
}

// 1: Nox — Sculptural Signal Interference & Cyan-Platinum Relay Lattice
vec3 abstractRelay(vec2 p, float t){
  vec2 wp = p + 0.14 * vec2(sin(p.y * 3.5 + t * 0.5), cos(p.x * 3.5 - t * 0.4));
  float f1 = fbm(wp * 2.4 + t * 0.06, 4.0);
  float f2 = fbm(wp * 4.2 - t * 0.08 + f1 * 2.0, 4.0);
  float contour = abs(fract(f2 * 6.0 + t * 0.08) - 0.5);
  float lines = ss(0.055, 0.0, contour);
  float sweep = ss(0.025, 0.0, abs(sin((p.x * 1.1 + p.y * 0.7) * 5.0 - t * 0.9 + f1 * 3.2)));
  float glow = exp(-length(p - vec2(0.18 * sin(t * 0.4), 0.12 * cos(t * 0.3))) * 2.6);
  vec3 base = mix(vec3(0.03, 0.04, 0.065), vec3(0.08, 0.16, 0.22), f1);
  vec3 cyan = vec3(0.56, 0.86, 0.94);
  vec3 silver = vec3(0.84, 0.82, 0.96);
  return base + cyan * lines * 0.55 + silver * sweep * 0.35 + cyan * glow * 0.28;
}

// 2: CodeSaathi — Architectural Light Planes & Monolith Strata
vec3 abstractStrata(vec2 p, float t){
  float ang = 0.42;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 rp = rot * p;
  float warp = fbm(rp * 1.9 + vec2(t * 0.05, -t * 0.04), 5.0);
  float bands = sin(rp.x * 11.0 + warp * 5.5 + t * 0.35);
  float razor = pow(max(0.0, 1.0 - abs(bands)), 6.0);
  float gridX = ss(0.014, 0.0, abs(fract(rp.x * 4.0 + 0.5) - 0.5));
  float gridY = ss(0.014, 0.0, abs(fract(rp.y * 4.0 + 0.5) - 0.5));
  float lattice = (gridX + gridY) * 0.14 * ss(0.9, 0.1, length(p));
  vec3 obsidian = vec3(0.04, 0.038, 0.058);
  vec3 warmPlat = vec3(0.93, 0.89, 0.83);
  vec3 violet = vec3(0.71, 0.58, 0.98);
  vec3 col = mix(obsidian, vec3(0.15, 0.13, 0.22), ss(0.25, 0.78, warp));
  col += mix(violet, warmPlat, ss(0.35, 0.75, warp)) * razor * 0.65;
  col += warmPlat * lattice;
  return col;
}

// 3: CORTANA — Ethereal Orbital Neural Prism & Caustics
vec3 abstractNeural(vec2 p, float t){
  float r = length(p);
  float f = fbm(p * 2.2 + vec2(cos(t * 0.09), sin(t * 0.07)), 5.0);
  vec3 col = mix(vec3(0.04, 0.03, 0.06), vec3(0.18, 0.1, 0.25), f);
  col += vec3(0.82, 0.62, 0.96) * 0.05 / (r + 0.08);
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float rad = 0.16 + fi * 0.095;
    float ang = t * (0.24 + fi * 0.06) * (mod(fi, 2.0) * 2.0 - 1.0) + fi * 1.9;
    vec2 node = vec2(cos(ang), sin(ang) * 0.72) * rad;
    col += vec3(0.94, 0.88, 0.96) * 0.0032 / (dot(p - node, p - node) + 0.0012);
    float ring = abs(length(vec2(p.x, p.y / 0.72)) - rad);
    col += vec3(0.72, 0.6, 1.0) * ss(0.005, 0.0, ring) * 0.28;
  }
  float caustic = pow(abs(sin(f * 10.0 - t * 0.5 + r * 4.0)), 7.0);
  col += vec3(0.95, 0.74, 0.86) * caustic * 0.34;
  return col;
}

// 4: Shader Laboratory — Iridescent Liquid Obsidian-Chrome Flow
vec3 abstractLiquid(vec2 p, float t){
  vec2 q = vec2(fbm(p * 1.9 + t * 0.09, 5.0), fbm(p * 1.9 + vec2(5.2, 1.3) - t * 0.07, 5.0));
  vec2 r = vec2(fbm(p * 2.1 + 3.2 * q + vec2(1.7, 9.2) + t * 0.05, 5.0), fbm(p * 2.1 + 3.2 * q + vec2(8.3, 2.8) - t * 0.05, 5.0));
  float f = fbm(p * 2.0 + 3.4 * r, 5.0);
  vec3 iri = pal(f * 1.7 + length(q) * 0.8 + t * 0.04);
  float specular = pow(abs(sin(f * 13.0 + t * 0.7)), 9.0);
  vec3 chrome = mix(vec3(0.05, 0.048, 0.08), iri * 0.78, ss(0.32, 0.82, f));
  return chrome + vec3(0.94, 0.91, 0.98) * specular * 0.42;
}

void main(){
  vec2 uv = vUv; float aspect = uRes.x / uRes.y;
  vec2 m = uMouse;
  vec2 dm = (uv - m) * vec2(aspect, 1.0);
  float lens = uHover * 0.09 * exp(-dot(dm, dm) * 7.5);
  uv -= (uv - m) * lens;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = uTime;
  vec3 col;
  if (uMode < 0.5) col = abstractVoice(p, t);
  else if (uMode < 1.5) col = abstractRelay(p, t);
  else if (uMode < 2.5) col = abstractStrata(p, t);
  else if (uMode < 3.5) col = abstractNeural(p, t);
  else col = abstractLiquid(p, t);

  if (uHasTex > 0.5){
    vec3 tex = texture2D(uTex, uv).rgb;
    col = tex * (0.85 + uHover * 0.15) + col * 0.25;
  }

  col += vec3(0.025, 0.022, 0.042);
  col *= 1.0 + uHover * 0.22;
  float n = fbm(vUv * 4.5 + 2.4, 4.0);
  float edge = ss(0.06, 0.0, abs(n - uReveal + 0.05));
  float mask = step(n, uReveal);
  col = col * mask + vec3(0.72, 0.6, 1.0) * edge * (1.0 - step(1.05, uReveal)) * 1.4;
  col *= ss(1.3, 0.28, length(vUv - 0.5) * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
`;
```

### 4.12 Hero sculpture + particle shaders — `src/gfx/shaders/sculpture.glsl.ts`

```ts
const simplex3 = /* glsl */ `
vec3 mod289(vec3 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

export const sculptureVert = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform vec3 uPointer;
uniform float uPointerStrength;
uniform float uPoke;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vDisp;
${simplex3}
float disp(vec3 p){
  float n = snoise(p * 0.9 + vec3(0.0, uTime * 0.18, 0.0)) * 0.38;
  n += snoise(p * 2.2 - vec3(uTime * 0.22)) * 0.09;
  vec3 w = p + n * 0.8;
  n += snoise(w * 1.6 + uTime * 0.1) * 0.08;
  float d = distance(p, uPointer);
  n -= uPointerStrength * exp(-d * d * 2.5) * 0.35;
  n += uPoke * sin(d * 12.0 - uTime * 10.0) * exp(-d * 1.2) * 0.06;
  return n * uAmp;
}
void main(){
  vec3 p = position;
  vec3 nrm = normalize(normal);
  vec3 ref = abs(nrm.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(nrm, ref));
  vec3 bit = normalize(cross(nrm, tangent));
  float e = 0.012;
  float d0 = disp(p);
  vec3 P = p + nrm * d0;
  vec3 pt = p + tangent * e; pt += normalize(pt) * disp(pt);
  vec3 pb = p + bit * e; pb += normalize(pb) * disp(pb);
  vec3 N = normalize(cross(pt - P, pb - P));
  if (dot(N, nrm) < 0.0) N = -N;
  vDisp = d0;
  vec4 wp = modelMatrix * vec4(P, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * N);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const sculptureFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uLight;
uniform float uIri;
uniform float uHue;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vDisp;
vec3 pal(float t){ return 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + t)); }
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = max(dot(N, V), 0.0);
  float fres = pow(1.0 - ndv, 2.2);
  vec3 R = reflect(-V, N);
  float band = pow(max(0.0, sin(R.y * 5.0 + R.x * 1.5 + uTime * 0.25)), 6.0);
  float band2 = pow(max(0.0, sin(R.x * 3.0 - R.z * 2.0 + 1.3)), 12.0);
  vec3 env = vec3(0.015, 0.014, 0.022) + vec3(0.85, 0.83, 0.92) * band * 0.55 + vec3(0.6, 0.5, 1.0) * band2 * 0.35;
  env += vec3(0.25, 0.15, 0.6) * clamp(-R.y, 0.0, 1.0) * 0.6;
  vec3 iri = pal(fres * 1.2 + vDisp * 2.5 + uHue + uTime * 0.03);
  vec3 L = normalize(uLight - vWorldPos);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 60.0);
  vec3 col = env * mix(vec3(1.0), iri, 0.55 * uIri);
  col += iri * fres * 0.75 * uIri;
  col += vec3(0.55, 0.4, 1.0) * diff * 0.12;
  col += vec3(1.0) * spec * 1.1;
  col = col / (1.0 + col * 0.6);
  gl_FragColor = vec4(pow(col, vec3(0.92)), 1.0);
}
`;

export const particlesVert = /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform float uVel;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uPointer;
varying float vAlpha;
varying float vSeed;
void main(){
  vec3 p = position;
  float t = uTime * (0.05 + aSeed * 0.08);
  p.x += sin(t + aSeed * 40.0) * 0.25;
  p.y += cos(t * 1.3 + aSeed * 20.0) * 0.25;
  p.z += sin(t * 0.7 + aSeed * 10.0) * 0.2;
  vec3 d = p - uPointer;
  float dist = length(d);
  p += normalize(d + 0.0001) * uVel * exp(-dist * dist * 0.35) * 1.4;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.4 + aSeed) * uPixelRatio * (4.0 / -mv.z);
  vAlpha = 0.25 + 0.75 * fract(aSeed * 13.7);
  vSeed = aSeed;
}
`;

export const particlesFrag = /* glsl */ `
uniform float uTime;
varying float vAlpha;
varying float vSeed;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = clamp(1.0 - d * 2.0, 0.0, 1.0);
  a = a * a * vAlpha * (0.6 + 0.4 * sin(uTime * 2.0 + vSeed * 60.0));
  vec3 col = mix(vec3(0.91, 0.9, 0.95), vec3(0.62, 0.48, 1.0), step(0.6, vSeed));
  gl_FragColor = vec4(col, a * 0.8);
}
`;
```

### 4.13 Hero R3F scene — `src/gfx/HeroScene.tsx`

The only `<Canvas>` (react-three-fiber) in the app. Frameloop is `demand` under reduced motion, `always` while the hero is active, `never` otherwise.

```tsx
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { particlesFrag, particlesVert, sculptureFrag, sculptureVert } from '@/gfx/shaders/sculpture.glsl';
import type { Bus } from '@/lib/bus';
import type { TierSettings } from '@/lib/quality';
import { useReducedMotion } from '@/lib/motion';

type SceneProps = { bus: Bus; settings: TierSettings; active: boolean; softwareGl: boolean; pokeRef: MutableRefObject<number> };

function usePointerOnPlane(bus: Bus) {
  const { camera, gl } = useThree();
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), dir: new THREE.Vector3(), world: new THREE.Vector3(), ndc: new THREE.Vector2() }), []);
  return () => {
    const rect = gl.domElement.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return tmp;
    tmp.ndc.set(((bus.pointer.x - rect.left) / rect.width) * 2 - 1, -(((bus.pointer.y - rect.top) / rect.height) * 2 - 1));
    tmp.v.set(tmp.ndc.x, tmp.ndc.y, 0.5).unproject(camera);
    tmp.dir.copy(tmp.v).sub(camera.position).normalize();
    const dz = Math.abs(tmp.dir.z) < 0.001 ? -0.001 : tmp.dir.z;
    const dist = -camera.position.z / dz;
    tmp.world.copy(camera.position).addScaledVector(tmp.dir, dist);
    return tmp;
  };
}

function Sculpture({ bus, settings, pokeRef }: Omit<SceneProps, 'active' | 'softwareGl'>) {
  const mesh = useRef<THREE.Mesh>(null);
  const time = useRef(Math.random() * 20);
  const pointer = usePointerOnPlane(bus);
  const local = useMemo(() => new THREE.Vector3(), []);
  const { size } = useThree();

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sculptureVert,
        fragmentShader: sculptureFrag,
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: 1 },
          uPointer: { value: new THREE.Vector3(9, 9, 9) },
          uPointerStrength: { value: 0 },
          uPoke: { value: 0 },
          uLight: { value: new THREE.Vector3(2, 2, 3) },
          uIri: { value: 1 },
          uHue: { value: 0 },
        },
      }),
    [],
  );
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.25, settings.sculptDetail), [settings.sculptDetail]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const u = material.uniforms;
    if (!bus.reducedMotion) time.current += dt;
    const t = time.current;
    const sy = Math.min(bus.scroll.y / window.innerHeight, 2);

    state.camera.position.z = 5.4 + sy * 2.2;
    state.camera.position.y = -sy * 0.4;
    state.camera.lookAt(0, -sy * 0.2, 0);

    const { world, ndc } = pointer();
    local.copy(world);
    m.worldToLocal(local);
    u.uPointer.value.copy(local);
    const near = THREE.MathUtils.clamp(1.9 - world.length(), 0, 1);
    u.uPointerStrength.value += (near * (bus.pointer.active ? 1 : 0) - u.uPointerStrength.value) * 0.08;
    u.uLight.value.set(world.x * 1.4, world.y * 1.4 + 0.6, 3.2);

    if (pokeRef.current > 0) {
      u.uPoke.value = Math.min(u.uPoke.value + pokeRef.current, 2);
      pokeRef.current = 0;
    }
    u.uPoke.value *= 0.96;
    if (bus.pulse.value > 0.05) u.uPoke.value = Math.max(u.uPoke.value, bus.pulse.value * 0.9);
    u.uTime.value = t;
    const exit = Math.min(Math.max(sy - 0.15, 0), 1);
    u.uAmp.value = 1 + bus.overdrive.value * 0.6 + exit * 1.6;
    u.uHue.value = bus.tint.value * 0.08 + bus.overdrive.value * t * 0.25;

    m.rotation.y = t * 0.12 + sy * 1.6 + ndc.x * 0.12;
    m.rotation.x = sy * 0.7 - ndc.y * 0.1;
    const s = size.width < 768 ? 0.78 : 1;
    const intro = bus.intro.value;
    m.position.y = -(1 - intro) * 0.9 + exit * 0.5;
    const k = s * (0.55 + intro * 0.45) * (1 - exit * 0.45);
    m.scale.set(k * (1 + exit * 0.35), k * (1 - exit * 0.3), k * (1 + exit * 0.35));
  });

  return <mesh ref={mesh} geometry={geometry} material={material} />;
}

function Particles({ bus, settings }: Pick<SceneProps, 'bus' | 'settings'>) {
  const points = useRef<THREE.Points>(null);
  const pointer = usePointerOnPlane(bus);
  const local = useMemo(() => new THREE.Vector3(), []);
  const { gl } = useThree();

  const geometry = useMemo(() => {
    const n = settings.particles;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const r = 2 + Math.pow(Math.random(), 0.6) * 4.5;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th) * 1.6;
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[i * 3 + 2] = r * Math.cos(ph) - 1.5;
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [settings.particles]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particlesVert,
        fragmentShader: particlesFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uVel: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: 9 },
          uPointer: { value: new THREE.Vector3(9, 9, 9) },
        },
      }),
    [],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, dt) => {
    const p = points.current;
    if (!p) return;
    const u = material.uniforms;
    if (!bus.reducedMotion) u.uTime.value += dt;
    u.uPixelRatio.value = gl.getPixelRatio();
    const target = Math.min(bus.pointer.speed / 22, 1.6);
    u.uVel.value += (target - u.uVel.value) * 0.1;
    p.rotation.y += bus.reducedMotion ? 0 : dt * 0.015;
    const sy = Math.min(bus.scroll.y / window.innerHeight, 1.5);
    p.scale.setScalar(0.6 + bus.intro.value * 0.4 + sy * 1.1);
    const { world } = pointer();
    local.copy(world);
    p.worldToLocal(local);
    u.uPointer.value.copy(local);
  });

  return <points ref={points} geometry={geometry} material={material} />;
}

export default function HeroScene({ bus, settings, active, softwareGl, pokeRef }: SceneProps) {
  const reducedMotion = useReducedMotion();
  const frameloop = reducedMotion ? 'demand' : active ? 'always' : 'never';
  return (
    <Canvas
      dpr={[1, settings.dpr]}
      frameloop={frameloop}
      camera={{ position: [0, 0, 5.4], fov: 35 }}
      gl={{ antialias: !softwareGl && settings.sculptDetail > 20, alpha: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <Particles bus={bus} settings={settings} />
      <Sculpture bus={bus} settings={settings} pokeRef={pokeRef} />
    </Canvas>
  );
}
```

### 4.14 Project/lab card shader preview — `src/gfx/ShaderPreview.tsx`

Two-stage IntersectionObserver gating: canvas mounts within 550px of viewport, rAF loop runs within 300px.

```tsx
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { previewFrag } from '@/gfx/shaders/fragments.glsl';
import { useShaderCanvas } from '@/gfx/useShaderCanvas';
import { useInView } from '@/lib/useInView';
import { useBus } from '@/lib/bus';

const fallbackTint = [
  'radial-gradient(62% 54% at 32% 48%, rgb(185 157 255 / 0.34), transparent 72%), radial-gradient(48% 58% at 72% 44%, rgb(232 179 109 / 0.26), transparent 68%), linear-gradient(135deg, #090810 0%, #141022 100%)',
  'radial-gradient(58% 56% at 62% 42%, rgb(155 213 222 / 0.32), transparent 68%), conic-gradient(from 210deg at 36% 60%, rgb(155 213 222 / 0.16), rgb(185 157 255 / 0.24), transparent 55%), linear-gradient(145deg, #080b12 0%, #0e1622 100%)',
  'repeating-linear-gradient(125deg, rgb(240 236 230 / 0.05) 0px, rgb(240 236 230 / 0.05) 1px, transparent 1px, transparent 28px), radial-gradient(56% 52% at 50% 45%, rgb(185 157 255 / 0.26), transparent 72%), linear-gradient(160deg, #0a0910 0%, #171323 100%)',
  'radial-gradient(44% 44% at 50% 50%, rgb(242 172 212 / 0.28), transparent 68%), radial-gradient(64% 58% at 30% 65%, rgb(157 122 255 / 0.26), transparent 72%), linear-gradient(140deg, #0b0812 0%, #171024 100%)',
  'conic-gradient(from 120deg at 50% 50%, rgb(140 190 242 / 0.26), rgb(185 157 255 / 0.34), rgb(240 180 205 / 0.26), rgb(140 190 242 / 0.26)), linear-gradient(135deg, #08080f 0%, #151224 100%)',
];

type Props = { mode: number; image?: string; alt?: string; className?: string; intensity?: number };

function PreviewCanvas({ mode, image, alt, visible, intensity }: { mode: number; image?: string; alt?: string; visible: boolean; intensity: number }) {
  const bus = useBus();
  const state = useRef({ time: Math.random() * 50, reveal: 0, hover: 0, hoverTarget: 0, mx: 0.5, my: 0.5, hasTex: 0 });
  const visibleRef = useRef(visible);
  const mountedRef = useRef(true);
  const [imgFailed, setImgFailed] = useState(false);
  visibleRef.current = visible;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const { canvasRef, rendererRef, status } = useShaderCanvas(previewFrag, {
    running: visible,
    onInit: (r) => {
      r.u1f('uMode', mode);
      r.u1f('uHasTex', 0);
      if (bus.reducedMotion) state.current.reveal = 1.2;
      if (image) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => {
          if (!mountedRef.current || rendererRef.current !== r || r.gl.isContextLost()) return;
          r.setTexture(img);
          state.current.hasTex = 1;
        };
        img.onerror = () => {
          if (mountedRef.current) setImgFailed(true);
        };
        img.src = image;
      }
    },
    onFrame: (r, dt) => {
      const s = state.current;
      if (!bus.reducedMotion) s.time += dt * (1 + s.hover * 0.6) * intensity;
      if (visibleRef.current && s.reveal < 1.2) s.reveal = Math.min(1.2, s.reveal + dt * 0.75);
      s.hover += (s.hoverTarget - s.hover) * 0.08;
      r.u1f('uTime', s.time);
      r.u1f('uReveal', s.reveal);
      r.u1f('uHover', s.hover);
      r.u1f('uHasTex', s.hasTex);
      r.u2f('uMouse', s.mx, s.my);
    },
  });

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    state.current.mx = (e.clientX - rect.left) / rect.width;
    state.current.my = 1 - (e.clientY - rect.top) / rect.height;
  };

  if (status === 'failed') {
    if (image && !imgFailed) {
      return (
        <img
          src={image}
          alt={alt ?? ''}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      );
    }
    return <div className="absolute inset-0" style={{ background: fallbackTint[mode] }} />;
  }

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      onPointerMove={onMove}
      onPointerEnter={() => (state.current.hoverTarget = 1)}
      onPointerLeave={() => (state.current.hoverTarget = 0)}
    />
  );
}

export function ShaderPreview({ mode, image, alt, className = '', intensity = 1 }: Props) {
  const [nearRef, near] = useInView<HTMLDivElement>({ rootMargin: '550px 0px', threshold: 0 });
  const [visRef, visible] = useInView<HTMLDivElement>({ rootMargin: '300px 0px', threshold: 0 });
  return (
    <div ref={nearRef} className={`relative overflow-hidden bg-obsidian-2 ${className}`} aria-hidden={!alt}>
      <div ref={visRef} className="absolute inset-0" style={{ background: fallbackTint[mode] }} />
      {near && <PreviewCanvas mode={mode} image={image} alt={alt} visible={visible} intensity={intensity} />}
    </div>
  );
}
```

### 4.15 Intersection / parallax / reveal hooks — `src/lib/useInView.ts`, `src/lib/useParallax.ts`

```ts
// src/lib/useInView.ts
import { useEffect, useRef, useState } from 'react';
import { isMotionReduced } from '@/lib/motion';

export function useInView<T extends Element>(options: { rootMargin?: string; threshold?: number; once?: boolean } = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const { rootMargin = '0px', threshold = 0, once = false } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, threshold, once]);

  return [ref, inView] as const;
}

export function useRevealOnScroll(deps: unknown[] = []) {
  useEffect(() => {
    const reduced = isMotionReduced();
    const observed = new WeakSet<Element>();

    const io = reduced
      ? null
      : new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add('in-view');
                io?.unobserve(e.target);
              }
            }),
          { threshold: 0.02, rootMargin: '0px 0px -32px 0px' },
        );

    const register = (root: ParentNode = document) => {
      const els = root.querySelectorAll('[data-animate]:not(.in-view)');
      els.forEach((el) => {
        if (reduced) {
          el.classList.add('in-view');
          return;
        }
        if (!observed.has(el)) {
          observed.add(el);
          io?.observe(el);
        }
      });
    };

    register(document);

    // Ensure elements inside lazy-loaded below-fold sections animate cleanly on mount
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          register(document);
          break;
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
```

```ts
// src/lib/useParallax.ts
import { useEffect } from 'react';
import { isMotionReduced } from '@/lib/motion';

export function useParallax(deps: unknown[] = []) {
  useEffect(() => {
    if (isMotionReduced()) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-depth]'));
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const vh = window.innerHeight;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const depth = Number(el.dataset.depth);
        const offset = (r.top + r.height / 2 - vh / 2) * depth;
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
```

### 4.16 GSAP homepage scroll choreography — `src/lib/useHomeMotion.ts`

```ts
import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

export function useHomeMotion(ref: RefObject<HTMLElement>) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    if (reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      ref.current!.querySelectorAll('[data-animate]').forEach((element) => {
        gsap.fromTo(element, { y: 32 }, { y: 0, ease: 'none', scrollTrigger: { trigger: element, start: 'top 94%', end: 'top 65%', scrub: 0.5 } });
      });
      ref.current!.querySelectorAll('section h2').forEach((element) => {
        gsap.fromTo(element, { clipPath: 'inset(0 0 15% 0)', x: -12 }, { clipPath: 'inset(0 0 0% 0)', x: 0, ease: 'none', scrollTrigger: { trigger: element, start: 'top 95%', end: 'top 65%', scrub: 0.6 } });
      });
      gsap.to('.hero-field', { y: -56, scaleX: 1.12, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.7 } });
      gsap.fromTo('.home-scroll-line', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: true } });
      ref.current!.querySelectorAll('[data-work-image]').forEach((element) => {
        gsap.fromTo(element, { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      });
    }, ref);
    return () => ctx.revert();
  }, [ref, reduced]);
}
```

### 4.17 LAB experiment framework

**Experiment contract — `src/gfx/lab/types.ts`:**

```ts
export type ParamDef = {
  key: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  fmt?: (v: number) => string;
  options?: string[];
  toggle?: boolean;
};

export type Params = Record<string, number>;
export type LabPointer = { x: number; y: number; inside: boolean; down: boolean };

export type ExperimentProps = {
  params: React.MutableRefObject<Params>;
  pointer: React.MutableRefObject<LabPointer>;
  running: boolean;
  resetSignal: number;
  captureRef: React.MutableRefObject<(() => string) | null>;
  onStatus: (s: 'ready' | 'failed') => void;
  onMilestone?: (id: string) => void;
};

export type ExperimentKind = 'art' | 'physics' | 'simulation' | 'math';
export const kindLabel: Record<ExperimentKind, string> = {
  art: 'Generative art',
  physics: 'Physics approximation',
  simulation: 'Live simulation',
  math: 'Exact maths',
};

export type Experiment = {
  id: string;
  name: string;
  tagline: string;
  kind: ExperimentKind;
  hint: string;
  cursor?: string;
  how: string[];
  honesty: string;
  fallback: string;
  params: ParamDef[];
  Component: React.ComponentType<ExperimentProps>;
  fx?: (p: Params) => { distortion: number; hue: number; speed: number; density: number };
};

export const defaultsOf = (e: Experiment): Params =>
  Object.fromEntries(e.params.map((p) => [p.key, p.value]));
```

**Experiment registry — `src/gfx/lab/experiments.ts` (declarative configs; `Component` fields reference the engines below):**

Four registered experiments: `liquid` (Liquid Matter — fragment shader, params: turbulence, distortion, speed, iri, hue), `horizon` (Event Horizon — gravitational-lens fragment shader, params: mass, lens, orbit, disk, hue), `particles` (Particle Universe — CPU physics + GL points, params: density, gravity, swirl, speed, trails, hue), `geometry` (Geometry Engine — three.js parametric surface, params: lobes, twist, ripple, thick, spin, detail, hue, wire). Full file defines tags, explanations, `honesty` accuracy labels, and CSS-gradient fallbacks per experiment.

**Reusable shader-experiment wrapper — `src/gfx/lab/shaderExperiment.tsx`:**

```tsx
import { useEffect, useRef } from 'react';
import type { FragmentRenderer } from '@/gfx/webgl';
import { useShaderCanvas } from '@/gfx/useShaderCanvas';
import type { ExperimentProps, LabPointer, Params } from '@/gfx/lab/types';
import { useBus } from '@/lib/bus';
import { useQualityStore, type TierSettings } from '@/lib/quality';

export type ShaderFrame<S> = (ctx: {
  r: FragmentRenderer;
  p: Params;
  s: S;
  dt: number;
  pointer: LabPointer;
  reduced: boolean;
  q: TierSettings;
  milestone: ExperimentProps['onMilestone'];
}) => void;

export function shaderExperiment<S extends object>(frag: string, init: () => S, frame: ShaderFrame<S>) {
  return function ShaderExperiment({ params, pointer, running, resetSignal, captureRef, onStatus, onMilestone }: ExperimentProps) {
    const bus = useBus();
    const store = useQualityStore();
    const state = useRef<S>(init());
    const milestone = useRef(onMilestone);
    milestone.current = onMilestone;

    const { canvasRef, rendererRef, status } = useShaderCanvas(frag, {
      running,
      onFrame: (r, dt) =>
        frame({ r, p: params.current, s: state.current, dt, pointer: pointer.current, reduced: bus.reducedMotion, q: store.settings(), milestone: milestone.current }),
    });

    useEffect(() => {
      if (resetSignal) state.current = init();
    }, [resetSignal]);

    useEffect(() => {
      if (status === 'init') return;
      onStatus(status);
      captureRef.current =
        status === 'ready'
          ? () => {
              const r = rendererRef.current;
              if (!r) return null;
              frame({ r, p: params.current, s: state.current, dt: 0, pointer: pointer.current, reduced: true, q: store.settings(), milestone: undefined });
              r.render();
              return r.canvas.toDataURL('image/png');
            }
          : null;
      return () => {
        captureRef.current = null;
      };
    }, [status, onStatus, captureRef, rendererRef, params, pointer, store]);

    return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
  };
}
```

**Wired instances — `src/gfx/lab/shaderExperiments.ts`:**

```ts
import { shaderExperiment } from '@/gfx/lab/shaderExperiment';
import { horizonFrag, liquidFrag } from '@/gfx/lab/shaders.glsl';

const ease = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, k);

export const LiquidMatter = shaderExperiment(
  liquidFrag,
  () => ({ t: Math.random() * 40, mx: 0.5, my: 0.5, press: 0 }),
  ({ r, p, s, dt, pointer, reduced, q }) => {
    if (!reduced) s.t += dt * p.speed;
    const tx = pointer.inside ? pointer.x : 0.5 + Math.sin(s.t * 0.3) * 0.22;
    const ty = pointer.inside ? pointer.y : 0.5 + Math.cos(s.t * 0.23) * 0.18;
    s.mx = ease(s.mx, tx, dt * 5);
    s.my = ease(s.my, ty, dt * 5);
    s.press = ease(s.press, pointer.down ? 1 : pointer.inside ? 0.35 : 0, dt * 4);
    r.u1f('uTime', s.t);
    r.u2f('uMouse', s.mx, s.my);
    r.u1f('uPress', s.press);
    r.u1f('uTurb', p.turbulence);
    r.u1f('uDistort', p.distortion);
    r.u1f('uHue', p.hue);
    r.u1f('uIri', p.iri);
    r.u1f('uOct', q.octaves);
  },
);

export const EventHorizon = shaderExperiment(
  horizonFrag,
  () => ({ t: 0, hx: 0, hy: 0, maxed: false }),
  ({ r, p, s, dt, pointer, reduced, milestone }) => {
    if (!reduced) s.t += dt;
    const aspect = r.canvas.width / r.canvas.height;
    const tx = pointer.inside ? (pointer.x - 0.5) * aspect * 0.75 : Math.sin(s.t * 0.11) * 0.05;
    const ty = pointer.inside ? (pointer.y - 0.5) * 0.75 : Math.cos(s.t * 0.09) * 0.03;
    s.hx = ease(s.hx, tx, dt * 2.2);
    s.hy = ease(s.hy, ty, dt * 2.2);
    if (p.mass >= 1.95 && !s.maxed) {
      s.maxed = true;
      milestone?.('singularity');
    }
    r.u1f('uTime', s.t);
    r.u2f('uHole', s.hx, s.hy);
    r.u1f('uMass', p.mass);
    r.u1f('uLens', p.lens);
    r.u1f('uOrbit', p.orbit);
    r.u1f('uDisk', p.disk);
    r.u1f('uHue', p.hue);
  },
);
```

**LAB GLSL — `src/gfx/lab/shaders.glsl.ts` (liquid + gravitational lens + fractal):**

```ts
import { common } from '@/gfx/shaders/fragments.glsl';

export const liquidFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uPress;
uniform float uTurb; uniform float uDistort; uniform float uHue; uniform float uIri; uniform float uOct;
varying vec2 vUv;
${common}
void main(){
  float aspect = uRes.x / uRes.y;
  vec2 st = vec2(vUv.x * aspect, vUv.y);
  vec2 m = vec2(uMouse.x * aspect, uMouse.y);
  vec2 dm = st - m; float dl = length(dm);
  st -= dm * (0.22 + uPress * 0.35) * exp(-dl * dl * 9.0) * uDistort;
  st += normalize(dm + 1e-4) * sin(dl * 46.0 - uTime * 7.0) * 0.006 * uPress * exp(-dl * 5.0);
  vec2 p = st * 2.0; float t = uTime; float w = 1.5 + 3.5 * uTurb;
  vec2 q = vec2(fbm(p + t * 0.05, uOct), fbm(p + vec2(5.2, 1.3) - t * 0.04, uOct));
  vec2 r = vec2(fbm(p + w * q + vec2(1.7, 9.2) + t * 0.07, uOct), fbm(p + w * q + vec2(8.3, 2.8) - t * 0.06, uOct));
  float e = 0.008;
  float h = fbm(p + w * r, uOct);
  float hx = fbm(p + w * r + vec2(e, 0.0), uOct);
  float hy = fbm(p + w * r + vec2(0.0, e), uOct);
  vec3 n = normalize(vec3((h - hx) * 18.0, (h - hy) * 18.0, 0.22));
  vec3 L = normalize(vec3(m - st, 0.7));
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 48.0);
  float env = 0.5 + 0.5 * sin(n.x * 7.0 + n.y * 5.0 + t * 0.3);
  vec3 chrome = vec3(0.05, 0.05, 0.07) + vec3(0.78, 0.77, 0.86) * pow(env, 3.0) * 0.7;
  vec3 iri = pal(h * 2.4 + n.x * 0.8 + n.y * 0.3 + uHue);
  float fres = pow(1.0 - n.z, 1.5);
  vec3 col = mix(chrome, chrome * 0.35 + iri * (0.55 + fres), uIri) * (0.3 + h * 1.1);
  col += spec * vec3(1.0, 0.98, 1.0);
  col *= ss(1.3, 0.3, length(vUv - 0.5) * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const horizonFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uHole;
uniform float uMass; uniform float uLens; uniform float uOrbit; uniform float uDisk; uniform float uHue;
varying vec2 vUv;
${common}
vec3 sky(vec2 p){
  vec3 c = vec3(0.0);
  for (int i = 0; i < 3; i++){
    float s = 22.0 + float(i) * 26.0;
    vec2 g = p * s + float(i) * 13.1; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
    float h = hash(id);
    if (h > 0.9){
      vec2 o = vec2(hash(id + 1.3), hash(id + 2.7)) - 0.5;
      c += mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.85, 0.7), hash(id + 5.0)) * ss(0.09, 0.0, length(f - o * 0.7)) * (h - 0.9) * 9.0;
    }
  }
  float n = fbm(p * 1.4 + 3.0, 4.0);
  c += pal(n * 0.5 + uHue + 0.55) * 0.1 * ss(0.45, 0.9, n);
  return c;
}
vec4 disk(vec2 d, float rs, float t){
  vec2 q = vec2(d.x, d.y / 0.26);
  float rr = length(q); float ang = atan(q.y, q.x);
  float band = ss(rs * 2.6, rs * 3.4, rr) * ss(rs * 11.0, rs * 4.5, rr);
  float sw = fbm(vec2(ang * 2.0 + t * uOrbit * 1.4 / (rr * 6.0 + 0.2), rr * 26.0), 4.0);
  float beam = 1.0 + 0.85 * (-q.x / (rr + 1e-4));
  vec3 hot = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.92, 0.85), ss(rs * 9.0, rs * 3.0, rr));
  hot = mix(hot, pal(uHue + rr * 2.0), 0.25);
  return vec4(hot * (0.4 + sw * 1.3) * beam * uDisk, band);
}
void main(){
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 d = p - uHole; float r = length(d);
  float rs = 0.045 * uMass;
  float thetaE2 = rs * rs * 9.0 * uLens;
  vec2 src = p - d / (r * r + 1e-5) * thetaE2;
  vec2 sd = src - uHole;
  float t = uTime;
  vec3 col = sky(src * 1.1 + vec2(t * 0.004, 0.0));
  vec2 star = uHole + vec2(cos(t * uOrbit * 0.5), sin(t * uOrbit * 0.5) * 0.3) * rs * 16.0;
  vec2 ds = src - star;
  col += vec3(0.85, 0.9, 1.0) * 0.00035 / (dot(ds, ds) + 0.00002);
  vec4 back = disk(sd, rs, t);
  col = mix(col, back.rgb, back.a * 0.9);
  float shadow = ss(rs * 2.45, rs * 2.75, r);
  col *= shadow;
  col += vec3(1.0, 0.86, 0.7) * exp(-pow((r - rs * 2.6) / (rs * 0.09), 2.0)) * 0.9 * uDisk;
  if (d.y < 0.0){
    vec4 front = disk(d, rs, t);
    col = mix(col, front.rgb, front.a * ss(0.0, -rs * 0.6, d.y) * 0.95);
  }
  col *= ss(1.4, 0.3, length(vUv - 0.5) * 1.5);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 200.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export const recursionFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uCenter; uniform float uZoom;
uniform float uIter; uniform float uHue; uniform float uCycle; uniform float uJulia; uniform vec2 uC;
varying vec2 vUv;
${common}
void main(){
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 z; vec2 c;
  if (uJulia > 0.5){ z = p * 3.0 / uZoom; c = uC; }
  else { c = uCenter + p * 2.8 / uZoom; z = vec2(0.0); }
  float it = 0.0; float m2 = 0.0; float trap = 1e9;
  for (int i = 0; i < 600; i++){
    if (float(i) >= uIter) break;
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    m2 = dot(z, z);
    trap = min(trap, abs(z.y) + abs(z.x) * 0.15);
    if (m2 > 256.0) break;
    it += 1.0;
  }
  vec3 col;
  if (it >= uIter){
    col = vec3(0.015, 0.014, 0.024) + vec3(0.5, 0.4, 1.0) * 0.06 * ss(0.3, 0.0, trap);
  } else {
    float sm = it - log2(log2(m2)) + 4.0;
    float k = sqrt(max(sm, 0.0)) * uCycle * 0.35 + uHue + uTime * 0.015;
    vec3 iri = pal(k);
    float glow = ss(0.0, 1.0, sm / min(uIter, 120.0));
    col = mix(vec3(0.02, 0.02, 0.035), iri, 0.12 + 0.88 * pow(glow, 0.8));
    col += vec3(1.0) * pow(glow, 6.0) * 0.4;
  }
  col *= ss(1.4, 0.35, length(vUv - 0.5) * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
`;
```

### 4.18 LAB: Particle Universe (CPU physics, raw WebGL points) — `src/gfx/lab/ParticleUniverse.tsx`

```tsx
import { useEffect, useRef } from 'react';
import type { ExperimentProps } from '@/gfx/lab/types';
import { common } from '@/gfx/shaders/fragments.glsl';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';
import { useBus } from '@/lib/bus';

const MAX = { low: 5000, medium: 12000, high: 20000 } as const;

const pointVert = `
attribute vec3 aP; uniform float uAspect; uniform float uSize; varying float vS;
void main(){ vS = aP.z; gl_Position = vec4(aP.x / uAspect, aP.y, 0.0, 1.0); gl_PointSize = uSize * (1.0 + min(aP.z, 3.0) * 0.3); }
`;
const pointFrag = `
precision mediump float; varying float vS; uniform float uHue;
${common}
void main(){
  float a = ss(0.5, 0.05, length(gl_PointCoord - 0.5));
  vec3 c = mix(vec3(0.5, 0.46, 0.85), pal(uHue + vS * 0.22), min(vS * 0.7, 1.0));
  c += vec3(1.0) * ss(1.6, 4.0, vS) * 0.5;
  gl_FragColor = vec4(c * a * 0.5, 1.0);
}
`;
const fadeVert = `attribute vec2 aQ; void main(){ gl_Position = vec4(aQ, 0.0, 1.0); }`;
const fadeFrag = `precision mediump float; uniform float uA; void main(){ gl_FragColor = vec4(0.027, 0.027, 0.04, uA); }`;

function link(gl: WebGLRenderingContext, vs: string, fs: string) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'compile failed');
    gl.attachShader(prog, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link failed');
  return prog;
}

export function ParticleUniverse({ params, pointer, running, resetSignal, captureRef, onStatus }: ExperimentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const resetRef = useRef(false);
  const store = useQualityStore();
  const bus = useBus();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = store.get().caps.webgl ? canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }) : null;
    let pointProg: WebGLProgram;
    let fadeProg: WebGLProgram;
    try {
      if (!gl) throw new Error('no webgl');
      pointProg = link(gl, pointVert, pointFrag);
      fadeProg = link(gl, fadeVert, fadeFrag);
    } catch {
      onStatus('failed');
      return;
    }

    const N = MAX[store.get().tier];
    const pos = new Float32Array(N * 2);
    const vel = new Float32Array(N * 2);
    const data = new Float32Array(N * 3);
    let aspect = 1;
    let dpr = 1;
    let t = 0;

    const scatter = () => {
      for (let i = 0; i < N; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 0.9;
        pos[i * 2] = Math.cos(a) * r * aspect;
        pos[i * 2 + 1] = Math.sin(a) * r;
        vel[i * 2] = -Math.sin(a) * 0.25;
        vel[i * 2 + 1] = Math.cos(a) * 0.25;
      }
      gl.clearColor(0.027, 0.027, 0.04, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    const pBuf = gl.createBuffer();
    const qBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    const aP = gl.getAttribLocation(pointProg, 'aP');
    const aQ = gl.getAttribLocation(fadeProg, 'aQ');
    const uAspect = gl.getUniformLocation(pointProg, 'uAspect');
    const uSize = gl.getUniformLocation(pointProg, 'uSize');
    const uHue = gl.getUniformLocation(pointProg, 'uHue');
    const uA = gl.getUniformLocation(fadeProg, 'uA');
    gl.enable(gl.BLEND);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, store.settings().dpr);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(2, Math.floor(rect.width * dpr));
      canvas.height = Math.max(2, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = canvas.width / canvas.height;
      gl.clearColor(0.027, 0.027, 0.04, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
    resize();
    scatter();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const unsub = store.subscribe(resize);

    const frame = (_: number, rawDt: number) => {
      if (resetRef.current) {
        resetRef.current = false;
        scatter();
      }
      const p = params.current;
      const pt = pointer.current;
      const dt = rawDt * p.speed * (bus.reducedMotion ? 0.35 : 1);
      t += dt;
      const n = Math.floor(N * p.density);
      const ax = pt.inside ? (pt.x - 0.5) * 2 * aspect : Math.sin(t * 0.21) * aspect * 0.35;
      const ay = pt.inside ? (pt.y - 0.5) * 2 : Math.cos(t * 0.17) * 0.3;
      const g = p.gravity * 0.06 * (pt.down ? -2.4 : 1);
      const sw = p.swirl * 0.035;
      const damp = Math.exp(-dt * 0.8);

      for (let i = 0; i < n; i++) {
        const ix = i * 2;
        let x = pos[ix];
        let y = pos[ix + 1];
        const dx = ax - x;
        const dy = ay - y;
        const d2 = dx * dx + dy * dy + 0.012;
        const inv = 1 / (d2 * Math.sqrt(d2));
        let vx = (vel[ix] + (dx * g - dy * sw) * inv * dt) * damp;
        let vy = (vel[ix + 1] + (dy * g + dx * sw) * inv * dt) * damp;
        const sp = Math.hypot(vx, vy);
        if (sp > 4) {
          vx *= 4 / sp;
          vy *= 4 / sp;
        }
        x += vx * dt;
        y += vy * dt;
        if (x > aspect) x -= 2 * aspect;
        else if (x < -aspect) x += 2 * aspect;
        if (y > 1) y -= 2;
        else if (y < -1) y += 2;
        pos[ix] = x;
        pos[ix + 1] = y;
        vel[ix] = vx;
        vel[ix + 1] = vy;
        data[i * 3] = x;
        data[i * 3 + 1] = y;
        data[i * 3 + 2] = sp * 1.4;
      }

      gl.useProgram(fadeProg);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(uA, 1 - p.trails * 0.92);
      gl.bindBuffer(gl.ARRAY_BUFFER, qBuf);
      gl.enableVertexAttribArray(aQ);
      gl.vertexAttribPointer(aQ, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.useProgram(pointProg);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uSize, 1.7 * dpr);
      gl.uniform1f(uHue, p.hue);
      gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * 3));
      gl.enableVertexAttribArray(aP);
      gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    loopRef.current = createLoop(frame, { fpsCap: () => store.settings().fpsCap });
    captureRef.current = () => canvas.toDataURL('image/png');
    onStatus('ready');

    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
      captureRef.current = null;
      ro.disconnect();
      unsub();
      gl.deleteBuffer(pBuf);
      gl.deleteBuffer(qBuf);
      gl.deleteProgram(pointProg);
      gl.deleteProgram(fadeProg);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [store, bus, params, pointer, captureRef, onStatus]);

  useEffect(() => {
    if (running) loopRef.current?.start();
    else loopRef.current?.stop();
  }, [running]);

  useEffect(() => {
    if (resetSignal) resetRef.current = true;
  }, [resetSignal]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
```

### 4.19 LAB: Geometry Engine (three.js parametric surface) — `src/gfx/lab/GeometryEngine.tsx`

```tsx
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ExperimentProps } from '@/gfx/lab/types';
import { common } from '@/gfx/shaders/fragments.glsl';
import { createLoop, type Loop } from '@/lib/loop';
import { useQualityStore } from '@/lib/quality';
import { useBus } from '@/lib/bus';

const vert = /* glsl */ `
uniform float uTime; uniform float uLobes; uniform float uTwist; uniform float uRipple; uniform float uThick;
varying vec3 vN; varying vec3 vV; varying float vU;
const float TAU = 6.28318530718;
vec3 surf(float u, float v){
  float R = 1.0 + 0.18 * sin(uLobes * u);
  vec3 c = vec3(R * cos(u), R * sin(u), 0.24 * cos(uLobes * u) * min(uLobes, 1.0));
  vec3 e1 = vec3(cos(u), sin(u), 0.0);
  float wave = 1.0 + uRipple * 0.28 * sin(3.0 * u + 2.0 * v + uTime * 1.6);
  float a = uThick * wave; float b = uThick * 0.55 * wave;
  float th = uTwist * 0.5 * u;
  float lx = a * cos(v); float ly = b * sin(v);
  float px = lx * cos(th) - ly * sin(th); float py = lx * sin(th) + ly * cos(th);
  return c + e1 * px + vec3(0.0, 0.0, 1.0) * py;
}
void main(){
  float u = uv.x * TAU; float v = uv.y * TAU; float e = 0.002;
  vec3 p = surf(u, v);
  vec3 n = normalize(cross(surf(u + e, v) - p, surf(u, v + e) - p));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * n); vV = -mv.xyz; vU = uv.x;
  gl_Position = projectionMatrix * mv;
}
`;

const frag = /* glsl */ `
precision highp float;
uniform float uHue; uniform float uWire;
varying vec3 vN; varying vec3 vV; varying float vU;
${common}
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vV);
  vec3 L = normalize(vec3(0.6, 0.8, 0.7));
  float fres = pow(1.0 - abs(dot(N, V)), 2.4);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 64.0);
  vec3 iri = pal(uHue + fres * 0.55 + N.y * 0.18 + vU * 0.15);
  vec3 col = vec3(0.035, 0.034, 0.045) + vec3(0.06) * diff;
  col += iri * (0.12 + fres * 0.85);
  col += vec3(0.95, 0.93, 1.0) * spec * 0.9;
  col = mix(col, iri * 0.9 + 0.1, uWire * 0.6);
  gl_FragColor = vec4(col, 1.0);
}
`;

export default function GeometryEngine({ params, pointer, running, resetSignal, captureRef, onStatus }: ExperimentProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loopRef = useRef<Loop | null>(null);
  const resetRef = useRef(false);
  const store = useQualityStore();
  const bus = useBus();

  useEffect(() => {
    const canvas = canvasRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      if (!store.get().caps.webgl) throw new Error('no webgl');
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !store.get().caps.softwareGl && store.get().tier !== 'low',
        powerPreference: 'high-performance',
      });
    } catch {
      onStatus('failed');
      return;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x07070a, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0, 5.4);
    const uniforms = {
      uTime: { value: 0 },
      uLobes: { value: 3 },
      uTwist: { value: 2 },
      uRipple: { value: 0.5 },
      uThick: { value: 0.45 },
      uHue: { value: 0.55 },
      uWire: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, side: THREE.DoubleSide });
    let detail = 0;
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    const rebuild = (d: number) => {
      detail = d;
      mesh.geometry.dispose();
      mesh.geometry = new THREE.PlaneGeometry(1, 1, d, Math.max(12, Math.round(d * 0.4)));
    };

    const view = { rx: -0.55, ry: 0, vx: 0, vy: 0, t: 0, lastX: 0, lastY: 0, dragging: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(2, rect.width);
      const h = Math.max(2, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, store.settings().dpr));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = camera.aspect < 1 ? 5.4 / Math.max(camera.aspect, 0.55) : 5.4;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const unsub = store.subscribe(resize);

    const update = (dt: number) => {
      if (resetRef.current) {
        resetRef.current = false;
        Object.assign(view, { rx: -0.55, ry: 0, vx: 0, vy: 0, t: 0 });
      }
      const p = params.current;
      const pt = pointer.current;
      const d = Math.round(p.detail);
      if (d !== detail) rebuild(d);
      const reduced = bus.reducedMotion;
      if (!reduced) view.t += dt;

      if (pt.down && pt.inside) {
        if (view.dragging) {
          view.vy = (pt.x - view.lastX) * 7 / Math.max(dt, 1 / 120) * 0.016;
          view.vx = -(pt.y - view.lastY) * 7 / Math.max(dt, 1 / 120) * 0.016;
          view.ry += (pt.x - view.lastX) * 7;
          view.rx -= (pt.y - view.lastY) * 7;
        }
        view.dragging = true;
        view.lastX = pt.x;
        view.lastY = pt.y;
      } else {
        view.dragging = false;
        view.ry += view.vy;
        view.rx += view.vx;
        const k = Math.exp(-dt * 3);
        view.vx *= k;
        view.vy *= k;
        if (!reduced) view.ry += dt * p.spin * 0.45;
      }
      view.rx = Math.max(-1.5, Math.min(1.5, view.rx));
      group.rotation.set(view.rx, view.ry, 0, 'XYZ');

      uniforms.uTime.value = view.t;
      uniforms.uLobes.value = p.lobes;
      uniforms.uTwist.value = p.twist;
      uniforms.uRipple.value = p.ripple;
      uniforms.uThick.value = p.thick;
      uniforms.uHue.value = p.hue;
      uniforms.uWire.value = p.wire;
      material.wireframe = p.wire > 0.5;
    };

    const frame = (_: number, dt: number) => {
      update(dt);
      renderer.render(scene, camera);
    };

    loopRef.current = createLoop(frame, { fpsCap: () => store.settings().fpsCap });
    captureRef.current = () => {
      update(0);
      renderer.render(scene, camera);
      return canvas.toDataURL('image/png');
    };
    onStatus('ready');

    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
      captureRef.current = null;
      ro.disconnect();
      unsub();
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [store, bus, params, pointer, captureRef, onStatus]);

  useEffect(() => {
    if (running) loopRef.current?.start();
    else loopRef.current?.stop();
  }, [running]);

  useEffect(() => {
    if (resetSignal) resetRef.current = true;
  }, [resetSignal]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
```

### 4.20 Planet spheres (CSS-animation planets, no WebGL) — `src/gfx/planets/PlanetSphere.tsx`

Raster planet textures rotated via compositor-only CSS animation, with rAF-throttled scroll drift and offscreen pausing. `HorizonPlanet` (same file) wraps it for edge-cropped placement.

```tsx
import { useEffect, useRef, useState } from 'react';
import { PLANETS, type PlanetEdge, type PlanetId } from '@/gfx/planets/planetTextures';
import { useReducedMotion } from '@/lib/motion';
import { useInView } from '@/lib/useInView';

export type PlanetVariant = 'hero-half' | 'edge-half' | 'edge-rings' | 'gravity-core' | 'anchor' | 'wide' | 'compact';

const variantBox: Record<PlanetVariant, string> = {
  'hero-half': 'h-[210px] w-[210px] sm:h-[300px] sm:w-[300px] md:h-[380px] md:w-[380px] lg:h-[480px] lg:w-[480px] xl:h-[540px] xl:w-[540px]',
  'edge-half': 'h-[210px] w-[210px] sm:h-[290px] sm:w-[290px] lg:h-[390px] lg:w-[390px]',
  'edge-rings': 'aspect-[16/9] w-[300px] sm:w-[420px] lg:w-[540px]',
  'gravity-core': 'h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] lg:h-[410px] lg:w-[410px]',
  anchor: 'h-[190px] w-[190px] sm:h-[235px] sm:w-[235px] lg:h-[270px] lg:w-[270px]',
  wide: 'aspect-[16/9] w-[280px] sm:w-[370px] lg:w-[440px]',
  compact: 'aspect-[16/9] w-[180px] sm:w-[220px]',
};

/** Stationary directional shadow terminator keeps sunlit limbs consistent while surface texture rotates slowly underneath */
function terminatorFor(edge: PlanetEdge, luminous?: boolean, wide?: boolean) {
  if (luminous || wide) return undefined;
  if (edge === 'left') {
    return 'radial-gradient(circle at 72% 42%, transparent 32%, rgba(6, 6, 9, 0.34) 64%, rgba(6, 6, 9, 0.86) 88%)';
  }
  if (edge === 'right') {
    return 'radial-gradient(circle at 28% 42%, transparent 32%, rgba(6, 6, 9, 0.34) 64%, rgba(6, 6, 9, 0.86) 88%)';
  }
  return 'radial-gradient(circle at 36% 36%, transparent 36%, rgba(6, 6, 9, 0.28) 68%, rgba(6, 6, 9, 0.72) 92%)';
}

export function PlanetSphere({
  planet,
  variant = 'edge-half',
  edge,
  className = '',
  showMeta = false,
  anchor = true,
  parallax = 26,
}: {
  planet: PlanetId;
  variant?: PlanetVariant;
  /** Overrides default viewport edge alignment; places OrbitalTrail anchor on the visible inner limb */
  edge?: PlanetEdge;
  className?: string;
  showMeta?: boolean;
  /** Marks the visible limb/core coordinate that OrbitalTrail routes the spacecraft through */
  anchor?: boolean;
  parallax?: number;
}) {
  const spec = PLANETS[planet];
  const resolvedEdge = edge ?? spec.edge;
  const resolvedVariant: PlanetVariant = spec.wide && variant === 'edge-half' ? 'edge-rings' : variant;
  const reducedMotion = useReducedMotion();
  const [visRef, inView] = useInView<HTMLDivElement>({ rootMargin: '220px' });
  const driftRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [spec.image]);

  // Ultra-gentle GPU-composited scroll drift, automatically paused when offscreen or reduced-motion
  useEffect(() => {
    if (reducedMotion || parallax === 0 || !inView) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = visRef.current;
      const drift = driftRef.current;
      if (!el || !drift) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerNorm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const clamped = Math.max(-1, Math.min(1, centerNorm));
      const offsetY = clamped * -parallax;
      drift.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion, parallax, inView, visRef]);

  const isHalfEdge = resolvedVariant === 'hero-half' || resolvedVariant === 'edge-half' || resolvedVariant === 'edge-rings';

  // Position the orbital trail anchor right on the visible inner limb of half-cropped planets
  const anchorPosition =
    isHalfEdge && resolvedEdge === 'left'
      ? 'left-[79%] top-1/2'
      : isHalfEdge && resolvedEdge === 'right'
        ? resolvedVariant === 'edge-rings'
          ? 'left-[22%] top-1/2'
          : 'left-[21%] top-1/2'
        : 'left-1/2 top-1/2';

  const shouldAnimate = inView && !reducedMotion;
  const spinAnimation =
    spec.spinSeconds > 0
      ? `${spec.spinDirection === 1 ? 'planet-spin' : 'planet-spin-reverse'} ${spec.spinSeconds}s linear infinite`
      : 'saturn-precess 26s ease-in-out infinite';

  const terminator = terminatorFor(resolvedEdge, spec.luminous, spec.wide);

  return (
    <div ref={visRef} className={`pointer-events-none relative inline-flex flex-col items-center select-none ${className}`} aria-hidden={!showMeta}>
      <div className={`relative flex items-center justify-center ${variantBox[resolvedVariant]}`}>
        {/* Visible limb coordinate read by OrbitalTrail so spacecraft arcs graze each horizon cleanly */}
        {anchor && (
          <span
            data-planet-anchor={planet}
            className={`pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 ${anchorPosition}`}
          />
        )}

        {/* Restrained atmospheric corona halo matched to the planet accent */}
        <div
          className="pointer-events-none absolute inset-[11%] rounded-full opacity-[0.22] blur-3xl transition-opacity duration-700"
          style={{ background: spec.accent, opacity: loaded ? (spec.luminous ? 0.34 : 0.2) : 0.08 }}
        />

        {/* Crisp obsidian circular loading placeholder while image decodes */}
        {!loaded && (
          <div
            className="pointer-events-none absolute inset-[16%] rounded-full border border-white/[0.06] bg-obsidian-2/50"
          />
        )}

        {/* Scroll-drift layer (translate3d) */}
        <div ref={driftRef} className="relative h-full w-full will-change-transform">
          {/* Ultra-slow continuous axial rotation layer (compositor-only rotate, paused offscreen) */}
          <div
            className="h-full w-full will-change-transform"
            style={{
              animation: reducedMotion ? 'none' : spinAnimation,
              animationPlayState: shouldAnimate ? 'running' : 'paused',
            }}
          >
            <img
              ref={imgRef}
              src={spec.image}
              alt={spec.alt}
              loading={planet === 'sun' ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              onLoad={() => setLoaded(true)}
              className={`h-full w-full object-contain mix-blend-screen transition-opacity duration-700 ease-out ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                WebkitMaskImage: spec.mask,
                maskImage: spec.mask,
              }}
            />
          </div>

          {/* Stationary directional sunlight terminator over the rotating surface */}
          {terminator && (
            <div
              className="pointer-events-none absolute inset-[12%] rounded-full"
              style={{ background: terminator }}
            />
          )}
        </div>
      </div>

      {showMeta && (
        <p className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-platinum-muted">
          <span className="tabular-nums" style={{ color: spec.accent }}>
            {spec.index}
          </span>
          <span className="h-px w-3 bg-white/15" aria-hidden />
          <span>{spec.name}</span>
          <span className="tabular-nums text-platinum-dim">· {spec.au}</span>
        </p>
      )}
    </div>
  );
}
```

---

## 5. Layout & Component Wiring

### 5.1 App entry — `src/App.tsx` (verbatim)

```tsx
import { Suspense } from 'react';
import { PageTransition, PageReady } from '@/components/layout/PageTransition';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QualityProvider } from '@/lib/quality';
import { BusProvider } from '@/lib/bus';
import { AchievementsProvider } from '@/lib/achievements';
import { SoundProvider } from '@/lib/sound';
import { lazyNamed } from '@/lib/lazy';
import { TerminalProvider } from '@/components/ui/Terminal';
import { BackgroundCanvas } from '@/gfx/BackgroundCanvas';
import { Cursor } from '@/components/layout/Cursor';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AppErrorBoundary, RouteErrorBoundary } from '@/components/layout/ErrorBoundaries';
import { RouteLoader } from '@/components/ui/RouteLoader';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const AboutPage = lazyNamed(() => import('@/pages/AboutPage'), 'AboutPage');
const WorkPage = lazyNamed(() => import('@/pages/WorkPage'), 'WorkPage');
const WorkflowsPage = lazyNamed(() => import('@/pages/WorkflowsPage'), 'WorkflowsPage');
const DesignSystemPage = lazyNamed(() => import('@/pages/DesignSystemPage'), 'DesignSystemPage');
const ContactPage = lazyNamed(() => import('@/pages/ContactPage'), 'ContactPage');
const LabOverviewPage = lazyNamed(() => import('@/pages/LabOverviewPage'), 'LabOverviewPage');
const Laboratory = lazyNamed(() => import('@/components/sections/Laboratory'), 'Laboratory');
const MentalOS = lazyNamed(() => import('@/components/sections/MentalOS'), 'MentalOS');
const LabPage = lazyNamed(() => import('@/pages/LabPage'), 'LabPage');
const ProjectPage = lazyNamed(() => import('@/pages/ProjectPage'), 'ProjectPage');

try {
  if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
} catch {
  // Ignore SecurityError in restricted iframe sandboxes
}

function AppShell() {
  const { pathname } = useLocation();
  const isLab = pathname === '/lab/interfaces';

  return (
    <TerminalProvider>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-platinum px-4 py-2 text-sm text-obsidian transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <BackgroundCanvas />
      <div className="grain" aria-hidden />
      <Cursor />
      <Navbar />
      <PageTransition>{(displayed, ready) => <RouteErrorBoundary key={displayed.pathname} resetKey={displayed.pathname} onChunkRetry={() => window.location.reload()}>
        <Suspense fallback={<RouteLoader label="Entering route" />}>
          <PageReady onReady={ready} />
          <Routes location={displayed}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/workflows" element={<Navigate to="/lab/ai" replace />} />
            <Route path="/lab/ai" element={<WorkflowsPage />} />
            <Route path="/design-system" element={<Navigate to="/lab/design-system" replace />} />
            <Route path="/lab/design-system" element={<DesignSystemPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/lab" element={<LabOverviewPage />} />
            <Route path="/lab/interfaces" element={<LabPage />} />
            <Route path="/lab/experiments" element={<main id="main" className="relative z-10 pt-24"><Link to="/lab" className="ml-5 inline-flex py-4 text-platinum">← LAB overview</Link><Laboratory /></main>} />
            <Route path="/lab/mental-os" element={<main id="main" className="relative z-10 pt-24"><Link to="/lab" className="ml-5 inline-flex py-4 text-platinum">← LAB overview</Link><MentalOS /></main>} />
            <Route path="/projects" element={<Navigate to="/work" replace />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>}</PageTransition>
      {!isLab && <Footer />}
    </TerminalProvider>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <QualityProvider>
        <BusProvider>
          <AchievementsProvider>
            <SoundProvider>
              <BrowserRouter>
                <AppShell />
              </BrowserRouter>
            </SoundProvider>
          </AchievementsProvider>
        </BusProvider>
      </QualityProvider>
    </AppErrorBoundary>
  );
}
```

Wiring notes:

- `QualityProvider` (tiers, FPS governor) → `BusProvider` (pointer/scroll rAF bus) wrap everything; the site background canvas, custom cursor, navbar, and page transitions mount once above routed content.
- `PageTransition` holds back the routed subtree until the destination page signals readiness (`PageReady`), driving the platinum banner wipe.
- Every page component is lazy except Home/404; `Suspense` fallback is a `RouteLoader`.

### 5.2 Representative page — `src/pages/HomePage.tsx` (verbatim)

```tsx
import { useEffect, useRef } from 'react';
import { useHomeMotion } from '@/lib/useHomeMotion';
import { HomeJourney } from '@/components/sections/HomeJourney';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';
import { Hero } from '@/components/sections/Hero';
import { HomeHighlights } from '@/components/sections/HomeHighlights';
import { HomeFeaturedProjects } from '@/components/sections/HomeFeaturedProjects';
import { HomeCompactContact } from '@/components/sections/HomeCompactContact';
import { useDocumentMeta } from '@/lib/meta';
import { useRevealOnScroll } from '@/lib/useInView';
import { useParallax } from '@/lib/useParallax';
import { consumeHomeScroll, scrollToSection } from '@/lib/scroll';
import { useBus } from '@/lib/bus';

export function HomePage() {
  const bus = useBus();
  const mainRef = useRef<HTMLElement>(null);
  useHomeMotion(mainRef);
  const { hash } = useLocation();
  useDocumentMeta(site.title, site.description);
  useRevealOnScroll([]);
  useParallax([]);

  useEffect(() => {
    const saved = consumeHomeScroll();
    const id = requestAnimationFrame(() => {
      if (hash) scrollToSection(hash.slice(1));
      else if (saved !== null) window.scrollTo({ top: saved, behavior: 'instant' as ScrollBehavior });
      else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const observed = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            bus.tint.target = Number(el.dataset.tint);
            bus.calm.target = Number(el.dataset.calm ?? 0);
          }
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    );

    const observeAll = () => {
      document.querySelectorAll('section[data-tint]').forEach((s) => {
        if (!observed.has(s)) {
          observed.add(s);
          io.observe(s);
        }
      });
    };

    observeAll();
    const mo = new MutationObserver(() => observeAll());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [bus]);

  return (
    <main ref={mainRef} id="main" className="page-enter relative z-10">
      <div className="home-scroll-line pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-platinum/70" aria-hidden />
      <Hero />
      <HomeHighlights />
      <HomeFeaturedProjects />
      <HomeJourney />
      <HomeCompactContact />
    </main>
  );
}
```

How the layers stack on a typical page:

1. `BackgroundCanvas` — fixed `z-0` fullscreen WebGPU/WebGL fragment shader; hue/speed driven per-section by `data-tint`/`data-calm` attributes observed above.
2. Page content — `relative z-10`; sections opt into reveal (`data-animate`), parallax (`data-depth`), and GSAP scroll-scrub via `useHomeMotion`.
3. `Hero` mounts `HeroSignalField` (inline SVG + CSS keyframe breathing + pointer transform; `HeroScene.tsx` is unused); project cards and LAB previews mount `ShaderPreview` (raw WebGL, viewport-gated).
4. Decorative planets mount `PlanetSphere`/`HorizonPlanet` (CSS rotation + rAF scroll drift, paused offscreen).
5. Overlays (`ProjectOverlay`, `PageTransition` banner) animate with GSAP timelines; all honour reduced motion.

---

## 6. Component Inventory

Animation-mechanism legend: **WebGL** (raw WebGL context), **WebGPU**, **R3F** (react-three-fiber canvas), **three** (raw three.js), **rAF** (requestAnimationFrame loop), **scroll** (scroll listener), **IO** (IntersectionObserver only, gating), **GSAP**, **CSS** (declarative keyframes/transitions), **—** (none).

### Graphics engine (`src/gfx/`)

| Component / module | Path | Props / signature | Animation |
| --- | --- | --- | --- |
| `BackgroundCanvas` | `src/gfx/BackgroundCanvas.tsx` | none (site-root singleton) | WebGPU/WebGL + rAF (`createLoop`, fps-capped 12 under reduced motion) |
| `HeroScene` (default export, **unused**) | `src/gfx/HeroScene.tsx` | `{ bus: Bus; settings: TierSettings; active: boolean; softwareGl: boolean; pokeRef: MutableRefObject<number> }` | R3F + rAF — unreachable from active routes (`Hero` renders `HeroSignalField`) |
| `ShaderPreview` / `PreviewCanvas` | `src/gfx/ShaderPreview.tsx` | `{ mode: number; image?: string; alt?: string; className?: string; intensity?: number }` | WebGL + rAF, two-stage IO gating (550px mount / 300px run) |
| `PlanetSphere`, `HorizonPlanet` | `src/gfx/planets/PlanetSphere.tsx` | `PlanetSphere: { planet: PlanetId; variant?; edge?; className?; showMeta?; anchor?; parallax? }`; `HorizonPlanet: { planet; variant?; edge?; topClass?; opacityClass?; parallax? }` | CSS (planet-spin/saturn-precess) + rAF scroll drift, IO-paused |
| `useShaderCanvas` | `src/gfx/useShaderCanvas.ts` | `(frag: string, { running, onFrame, onInit? })` → `{ canvasRef, rendererRef, status }` | rAF via `createLoop`, ResizeObserver, quality-store subscription |
| `createFragmentRenderer` | `src/gfx/webgl.ts` | `(canvas, frag) → FragmentRenderer \| null` | — (driven by callers) |
| `createWebGPUBackground` / `createWebGLBackground` | `src/gfx/backgroundRenderers.ts` | `(canvas, onLost?)` / `(canvas)` → `BackgroundRenderer` | — (driven by BackgroundCanvas loop) |
| `createLoop` | `src/lib/loop.ts` | `(frame(time, dt), { fpsCap?, onFps? })` → `{ start, stop }` | rAF scheduler |
| Quality store / `useQuality` | `src/lib/quality.tsx` | context + `useSyncExternalStore`; `setMode('auto'\|'low'\|'medium'\|'high')` | — (governs all loops) |
| `BusProvider` / `useBus` | `src/lib/bus.tsx` | context; mutable pointer/scroll/lens/tint/fx/trail state | rAF smoothing tick + passive pointer/scroll listeners |
| `useInView`, `useRevealOnScroll` | `src/lib/useInView.ts` | `(options { rootMargin?, threshold?, once? })`; reveal scans `[data-animate]` | IO (+ MutationObserver for lazy sections) |
| `useParallax` | `src/lib/useParallax.ts` | `(deps?)` — drives `[data-depth]` elements | rAF + per-frame getBoundingClientRect (offscreen culled) |
| `useHomeMotion` | `src/lib/useHomeMotion.ts` | `(ref: RefObject<HTMLElement>)` | GSAP ScrollTrigger (scrubbed), disabled under reduced motion |
| `useReducedMotion` / motion prefs | `src/lib/motion.ts` | `useReducedMotion(): boolean`; `setMotionPref('system'\|'reduce'\|'full')` | — |
| `detectCapabilities` | `src/lib/capabilities.ts` | `() → Capabilities` | — (one-time probe) |

### LAB experiments (`src/gfx/lab/`) — only the active experiment is mounted

| Component | Path | Props | Animation |
| --- | --- | --- | --- |
| `LiquidMatter` | `shaderExperiments.ts` via `shaderExperiment.tsx` | `ExperimentProps` | WebGL + rAF |
| `EventHorizon` | `shaderExperiments.ts` via `shaderExperiment.tsx` | `ExperimentProps` | WebGL + rAF |
| `ParticleUniverse` | `src/gfx/lab/ParticleUniverse.tsx` | `ExperimentProps` | CPU physics + WebGL points + rAF |
| `GeometryEngine` | `src/gfx/lab/GeometryEngine.tsx` | `ExperimentProps` | three.js + rAF, drag/inertia |
| Experiment registry | `src/gfx/lab/experiments.ts` | `Experiment[]` (declarative params, honesty labels, fallbacks) | — |

`ExperimentProps` (shared contract): `{ params: MutableRefObject<Params>; pointer: MutableRefObject<LabPointer>; running: boolean; resetSignal: number; captureRef: MutableRefObject<(() => string) | null>; onStatus: (s: 'ready' | 'failed') => void; onMilestone?: (id: string) => void }`.

### LAB preview panels (`src/components/lab/`) — component-library showcase

| Component | Path | Animation |
| --- | --- | --- |
| `SolarPlanet3D` | `src/components/lab/SolarPlanet3D.tsx` | three.js + rAF loop, visibility-handled |
| `LabComponentPreviews` | `src/components/lab/LabComponentPreviews.tsx` | composition root for preview panels |
| `previews/DataGeometryPreviews` | `src/components/lab/previews/DataGeometryPreviews.tsx` | direct rAF ticks |
| `previews/MotionPreviews` | `src/components/lab/previews/MotionPreviews.tsx` | direct rAF ticks |
| `previews/PortfolioBackdropsPreviews` | `src/components/lab/previews/PortfolioBackdropsPreviews.tsx` | direct rAF ticks |
| `previews/ButtonsPreviews`, `CardsPreviews`, `TypographyNavPreviews` | `src/components/lab/previews/*.tsx` | CSS / hover states |

### Layout components (`src/components/layout/`)

| Component | Path | Props | Animation |
| --- | --- | --- | --- |
| `Navbar` | `Navbar.tsx` | none | passive scroll listener (scrolled state), CSS transitions |
| `Footer` | `Footer.tsx` | none | — |
| `Cursor` | `Cursor.tsx` | none | pointer-follow rAF; disabled on coarse pointers / reduced motion |
| `PageTransition`, `PageReady` | `PageTransition.tsx` | `PageTransition: { children: (location, ready) => ReactNode }`; `PageReady: { onReady: () => void }` | GSAP timeline (banner wipe); first-visit opener |
| `SettingsDock` / `SettingsControls` | `SettingsDock.tsx` | `SettingsControls: { className?: string }` | CSS transitions only |
| `SubpageShell` | `SubpageShell.tsx` | `{ route; title; description; desktopBreadcrumbLabel?; defaultTint: number; defaultCalm?; nextRoute?; children }` | — (delegates) |
| `AppErrorBoundary`, `RouteErrorBoundary` | `ErrorBoundaries.tsx` | standard React error boundary props | — |

### UI primitives (`src/components/ui/`)

| Component | Path | Props | Animation |
| --- | --- | --- | --- |
| `ChapterEyebrow` | `ChapterEyebrow.tsx` | `{ route; variant?: 'eyebrow'\|'breadcrumb'; planetOnly?; planetOverride?; suffix?; desktopLabel?; nextPrefix?; className? }` | CSS |
| `EditorialRibbon` | `EditorialRibbon.tsx` | none | CSS (`ribbon-scroll` 42s marquee); static wrapped list under reduced motion; hover pause |
| `InterestGlyph` | `InterestGlyph.tsx` | `{ name: string }` | CSS (`glyph-in`, `g-spin`, `g-tick`, `g-blink`, `g-write`, `g-pulse`) |
| `KindBadge` | `KindBadge.tsx` | `{ kind: ProjectKind }` | — |
| `LazySection` | `LazySection.tsx` | `{ id: string; planet: PlanetId; tint: string; calm?: string; label: string; minHeight?; rootMargin?; children }` | IO gating only (zero-CLS lazy hydration boundary) |
| `MagneticButton` | `MagneticButton.tsx` | `{ children; to?; href?; onClick?; type?; className?; strength?; external?; ariaLabel?; cursor? }` | pointer-event transform (no rAF); `press` active scale |
| `ProjectMotif` | `ProjectMotif.tsx` | `{ motif: Motif }` | CSS group-hover (`wave-bar`, `scan-down`, `ripple`) |
| `ProjectOverlay` | `ProjectOverlay.tsx` | `{ project: Project; origin?: HTMLElement; onClose: () => void }` | GSAP (shared-element clip-path from origin card); embeds `ShaderPreview` (WebGL) |
| `RouteLoader` | `RouteLoader.tsx` | `{ label?: string }` | CSS (`descend` sweep line) |
| `SectionHeading` | `SectionHeading.tsx` | `{ eyebrow; eyebrowNode?; index?; title; as?; className?; variant?: 'serif'\|'grotesk'\|'mono' }` | `data-animate` reveal |
| `SpaceGeometryPlate` | `SpaceGeometryPlate.tsx` | `{ variant: SpaceGeometryVariant; label?; caption?; aspectClass?; className? }` | SVG + CSS, IO-gated (`useInView` 160px), reduced-motion aware |
| `TerminalProvider` / `useTerminal` | `Terminal.tsx` | context provider | text state only; commands in `lib/terminalCommands.ts` |
| `Txt` helpers | `Txt.tsx` | `isPlaceholder`, `hasPlaceholder`, `isReal` | — |

### Design-system primitives (`src/design-system/primitives.tsx`)

| Component | Props | Animation |
| --- | --- | --- |
| `Container` | max-width/wrapper layout props | — |
| `Eyebrow` | label text props | — |
| `SurfaceFrame` | framed-surface props | — |
| `EditorialPlate` | plate content props | — |
| `MetricLedger` | metric list props | — |

(Exact signatures are published in `components.json` / `llms-full.txt`, generated from `src/design-system/primitives.tsx` at build time.)

### Section components (`src/components/sections/`)

Composition-level blocks (Hero, HomeFeaturedProjects, HomeCraft, HomeCompactContact, About, Arsenal, Contact, Experience, HeroSignalField, LabPanels, Laboratory, LiquidGateway, MentalOS, Projects, WorkflowPlayground, mentalOsApps). Their animation budget comes from `useHomeMotion` scrubbing, `data-animate` reveals, `ShaderPreview`/`PlanetSphere` mounts, `HeroSignalField` SVG breathing, and CSS keyframes. (`HeroScene`, `HomeHighlights`, and `HomeJourney` were retired; `EditorialRibbon` is unused; `LazySection` is only re-exported by `src/design-system/index.ts`.)

---

## Audit notes

### A. Bundle sizes (measured from `vite build`)

JavaScript chunks (minified / gzip):

| Chunk | Raw | Gzip | Notes |
| --- | --- | --- | --- |
| `vendor-three` | 473.96 kB | 119.69 kB | three.js; lazy-loaded on LAB routes only (`SolarPlanet3D`, `GeometryEngine`) |
| `vendor-react` | 163.17 kB | 53.52 kB | react + react-dom + router; on every page |
| `vendor-gsap` | 114.55 kB | 45.32 kB | GSAP + ScrollTrigger; on every page (page wipes) |
| `index` (entry) | 141.97 kB | 48.07 kB | app shell, BackgroundCanvas, providers, HomePage |
| `labLibrary` | 114.81 kB | 35.56 kB | 62 LAB item configs + code generators; LAB routes only |
| `LabPage` | 94.85 kB | 24.75 kB | interface-collection route |
| `DesignSystemPage` | 27.94 kB | 7.35 kB | |
| `WorkflowsPage` | 22.43 kB | 7.48 kB | |
| `MentalOS` | 22.35 kB | 7.22 kB | |
| `SolarPlanet3D` | 15.81 kB | 6.46 kB | raw three.js loop; LAB solar previews |
| `ContactPage` | 12.49 kB | 4.31 kB | |
| `AboutPage` | 10.88 kB | 3.53 kB | |
| `PortfolioBackdropsPreviews` | 9.54 kB | 3.61 kB | LAB previews, direct rAF ticks |
| `Laboratory` | 9.54 kB | 3.67 kB | experiments route section |
| `vendor-icons` | 9.63 kB | 3.61 kB | lucide-react tree |
| `SpaceGeometryPlate` | 7.73 kB | 2.33 kB | |
| `ProjectPage` | 5.35 kB | 1.92 kB | |
| `GeometryEngine` | 4.55 kB | 2.21 kB | lazy three.js experiment |
| `LabOverviewPage` | 3.77 kB | 1.65 kB | |
| `LabPanels` | 2.80 kB | 1.20 kB | |
| `SubpageShell` | 2.64 kB | 1.24 kB | |
| misc (`SectionHeading`, `ChapterEyebrow`, `types`) | ~2.3 kB | ~1.3 kB | |
| **JS total (all chunks)** | **~1,245 kB** | **~387 kB** | never loaded at once; see critical path below |

Other assets (updated after Helios 0.2 Phase 5, 2026-12-11 build):

| Asset | Size | Notes |
| --- | --- | --- |
| `index.css` | 95.83 kB / 17.28 kB gzip | includes Tailwind base/utilities + all keyframes + Helios 0.2 motion tokens |
| `index.html` | 3.86 kB / 1.38 kB gzip | |
| 16 dual-tier WebP planet textures | 10–55 kB (`compact`) / 41–168 kB (`full`); **902.79 kB total** (down from 5.21 MB JPEGs, **-82.7%**) | Dynamic per-planet `import()` (`planetTextures.ts`); `/` loads **0 kB** until Menu opens (`55.39 kB`), `/work` loads `21.50 kB`, `/about` loads `66.07 kB`, LAB showcases load `full` 1024px WebP |
| OG share image | `public/og-share.jpg` | Static public asset; 5 unreferenced legacy JPGs (`2.93 MB`) pruned from `src/assets/images/` |

Estimated initial critical path (home page, gzip, verified post-Phase 5 build): `vendor-react` (`110.63 kB`) + `vendor-gsap` (`45.32 kB`) + `vendor-icons` (`3.63 kB`) + `index` (`65.84 kB`) + `index.css` (`17.28 kB`) ≈ **242.7 kB** gzip, with **0 kB** of planet images fetched on initial `/` paint (down from `852.58 kB` eager `planet_sun_corona.jpg`). `vendor-three` (`477.38 kB` raw / `120.78 kB` gzip) is fetched only on LAB routes (`SolarPlanet3D`, `GeometryEngine`, `SpatialGallery`), NOT on the homepage; `labLibrary`/`LabPage` load only on LAB routes.

Audit observations (factual, updated 2026-12-11 after Phase 5):

- `vendor-three` at 477.38 kB raw (`120.78 kB` gzip) is the single largest chunk; it is already code-split and loads only when LAB 3D modules mount. The homepage uses SVG `HeroSignalField` and does **not** load `vendor-three`.
- `vendor-gsap` (`114.55 kB` raw / `45.32 kB` gzip) is in the initial path because `PageTransition` (page wipes) and `useHomeMotion` use it on entry.
- Phase 5 replaced the 8 statically referenced planet JPEGs (`5,210.53 kB`) with 16 dynamically imported dual-tier WebP assets (`902.79 kB` total), pruned 5 unreferenced JPGs (`2,933.58 kB`), deleted unreachable `HeroScene.tsx` / `sculpture.glsl.ts`, and removed unused `@react-three/fiber` from `package.json`. Total `src/assets/images/` dropped from `8.14 MB` → `902.79 kB` (**-88.9%**).

### B. Shader compilation & GPU lifecycle (updated for Helios 0.2 Phases 3–4, 2026-12-11)

Hardware GPU compile/link times remain device- and driver-dependent (not benchmarked on discrete hardware in this container; container runs SwiftShader WebGL). Verified source-level and live browser runtime behavior:

| Shader program | Source | When compiled | Optimizations & lifecycle |
| --- | --- | --- | --- |
| `backgroundFrag` (WebGL) | `fragments.glsl.ts` | `BackgroundCanvas` mount, WebGL path | Zero-alloc uniform packing (`backgroundUniforms.ts`, pre-sliced `Float32Array` views); uniform-branch skips when lens (`u2.w <= 0.001`) or max trail (`u3.w <= 0.001`) is idle; `webglcontextlost`/`restored` rebuilds program & VBO. |
| `backgroundWGSL` (WebGPU) | `background.wgsl.ts` | `BackgroundCanvas` mount, WebGPU path (`createRenderPipelineAsync`) | Mirrors identical uniform-branch skips; every async `await` checks unmount cancellation and destroys leaked devices; bounded 150ms retry → permanent WebGL fallback (`contextRecovery.ts`). |
| `fullscreenVert` | `fragments.glsl.ts` | with every `createFragmentRenderer` | Trivial fullscreen triangle; rebuilt automatically on `webglcontextrestored`. |
| `buildPreviewFrag(mode)` | `fragments.glsl.ts` | **specialized per `ShaderPreview` card** (modes `0..4`) | Compiles only the card's single visual mode (instead of a 5-mode uber-shader); skips hover lens when `uHover <= 0.001` and skips 4-octave dissolve `fbm` once `uReveal >= 1.1`. Fresh imperative `<canvas>` eliminates StrictMode `Shader compile failed: null`. |
| `sculptureVert`/`sculptureFrag` | ~~`sculpture.glsl.ts`~~ | **removed (Phase 5)** | Pruned along with unreachable `HeroScene.tsx` and unused `@react-three/fiber`. |
| `liquidFrag`, `horizonFrag` | `lab/shaders.glsl.ts` | when that LAB experiment is opened | Viewport-gated via `useShaderCanvas` with imperative `<canvas>` + context-loss recovery. |
| `pointVert`/`pointFrag`/`fadeFrag` | `lab/ParticleUniverse.tsx` | Particle Universe open | Imperative `<canvas>` + full dual-program/VBO rebuild on `webglcontextrestored`. |
| geometry `vert`/`frag` | `lab/GeometryEngine.tsx` | Geometry Engine open | Imperative `<canvas>` + `webglcontextlost`/`restored` pause/resume. |
| `SpatialGallery` (Three.js) | `lab/SpatialGallery.tsx` | Experiment `05 Spatial Gallery` open | Procedural sRGB `CanvasTexture` curved plates + PMREM horology astrolabe; imperative `<canvas>` + texture `needsUpdate` on context restore. |
| `SolarPlanet3D` (Three.js) | `components/lab/SolarPlanet3D.tsx` | LAB 3D planet previews | CPU-only canvas cache in `solarTextures.ts`; each renderer owns & disposes its own `THREE.CanvasTexture` handles cleanly. |

### C. Framerate targets & scheduling (updated for Helios 0.2 Phases 1–4)

These are the runtime targets enforced by `createLoop`, `qualityGovernor.ts`, and `perfStore` (`window.__HELIOS_PERF__()`):

| Surface / condition | Target | Enforced by |
| --- | --- | --- |
| Background canvas, auto/manual medium & high tier | 60 fps (yields to `15 fps` while an active LAB experiment runs) | `tierSettings` + `resolvePriorityFpsCap` |
| Background canvas, low tier / software-GL | 30 fps (at `dpr: 1` on software-GL) | `softwareTierSettings` |
| Background canvas, reduced motion | **0 Hz idle sleep** after static frame render (wakes on-demand on resize/quality/bus changes) | `BackgroundCanvas.tsx` + `createLoop` |
| Input bus (`BusProvider`) & `Cursor` | 60 fps while moving, **0 Hz idle sleep** once damped to equilibrium (`dt` exponential damping) | `busState.ts`, `damping.ts`, `createLoop` |
| DOM parallax (`useParallax`) | **0 listeners/loops** when no `[data-depth]` nodes exist; event-driven batched writes with **0 scroll-time `getBoundingClientRect()`** calls when active | `useParallax.ts` + `parallaxMath.ts` |
| ShaderPreview / LAB shader experiments | tier `fpsCap` (30/60/60); viewport-gated & paused on context loss | `useShaderCanvas` → `createLoop` |
| Particle Universe / Geometry Engine / Spatial Gallery / SolarPlanet3D | tier `fpsCap`; unified `createLoop` lifecycle & context tracking | `perfStore.trackContext` + `createLoop` |
| All loops, hidden tab | **0 Hz** (`cancelAnimationFrame` on `visibilitychange`, resets telemetry window on resume) | `createLoop` |

Auto-governor behaviour (`src/lib/qualityGovernor.ts`, auto mode only): evaluates **submitted FPS relative to the active `targetFps` cap** plus CPU submission p95 (never confusing an intentional 30 FPS cap, reduced motion, or hidden tab for lag). Downgrades after 2 consecutive underperforming windows, upgrades after 6 smooth windows with low CPU submit time up to `maxAuto`, with a 3-window cooldown and structured transition-reason logs.

### D. Structural facts (updated 2026-12-11, Helios 0.2 Phases 0–7 complete)

- **Active GPU budget**: One persistent fullscreen fragment canvas (`BackgroundCanvas`, WebGPU-first with bounded retry → WebGL fallback), zero R3F canvases (`@react-three/fiber` removed; homepage uses SVG `HeroSignalField`), one live LAB experiment canvas at a time, and viewport-gated `ShaderPreview` / `SolarPlanet3D` surfaces with leak-free disposal (`contexts: { webgl: 1, webgpu: 0, canvas2d: 0 }` on `/`).
- **Unified scheduling & telemetry**: All continuous visual workloads flow through `createLoop` with deterministic `start`/`pause`/`resume`/`sleep`/`wake`/`stepOnce`/`stop` lifecycles, 6-tier priority ordering (`input` → `experiment` → `primary` → `background` → `preview` → `decorative`), and allocation-free ring-buffer metrics exposed via `window.__HELIOS_PERF__()` (GPU frame time explicitly reported as `null` where unsupported).
- **DOM, observers & compositing (Phase 4)**: All `document.body` MutationObservers have been replaced with `<main>`-scoped incremental `addedNodes` observers (`domObserver.ts`, `useInView.ts`, `useSectionTint`); `Hero` display-name fitting batches reads/writes to a single pass; `.grain` uses `inset: -6%` + `contain: strict` + `translate3d` (-68% composited pixel area vs `-50%`); `FloatingDock` only applies drawer `backdrop-blur-xl` when expanded; and `PageTransition` cuts mandatory first-visit hold from `4800ms` → `900ms` (`220ms` repeat, `0ms` `?autostart=1`/reduced motion) while preserving the `2400ms` cinematic replay via terminal `reboot`.
- **Leaner assets & chunks (Phase 5)**: Pure planetary metadata (`planetMetadata.ts`) is decoupled from per-planet dynamic WebP loaders (`planetTextures.ts`); all 8 planetary JPEGs (`5.21 MB`) are replaced by 16 dual-tier WebP variants (`902.79 kB` total, **-82.7%**); `Navbar` lazy-mounts its compact Sun sphere only when open (`0 kB` planet images on initial `/`, `21.50 kB` on `/work`, `66.07 kB` on `/about`, `167.58 kB` full 1024px in LAB); and unused `@react-three/fiber`, `HeroScene.tsx`, `sculpture.glsl.ts`, and 5 unreferenced JPGs (`2.93 MB`) have been pruned.
- **Helios Observatory (Phase 6)**: Running `debug perf` (or `debug perf on|off|snapshot`) in the `~/invi` terminal lazy-mounts `PerfObservatory.tsx` (`23.28 kB` / `3.51 kB` gzip lazy chunk) sampling `perfStore` every `350ms` via dirty version checks with explicit `[MEASURED]`, `[DERIVED]`, and `[UNAVAILABLE]` provenance tags (`GPU Frame Time: N/A` without timestamp queries), Compact/Freeze/Copy JSON controls, and `0` DOM/listener/chunk overhead when closed.
- **Design-system integrity & docs (Phase 7)**: `src/design-system/canonical.js` is the single canonical source feeding `tailwind.config.js`, `src/design-system/tokens.ts`, and `src/gfx/planets/planetMetadata.ts`, parity-tested 1:1 against `:root` in `src/index.css` (which now exposes live `--helios-*`, `--font-*`, and `--ease-*` semantic aliases). All `67` LAB modules in `dist/components.json`, `dist/llms-full.txt`, and `dist/docs/*` pass automated parity checks, and root `README.md` documents architecture boundaries, validation, and real-hardware profiling.
- **Resilience & accessibility**: Every canvas path has a non-WebGL fallback (`static-backdrop`, per-experiment `fallback`), every WebGL/Three.js surface handles `webglcontextlost`/`webglcontextrestored`, and every animation honours `prefers-reduced-motion` plus user overrides (`sp:motion`).
- **Helios 0.2 roadmap status**: **Complete (Phases 0–7 verified; 61/61 unit tests passing).**
