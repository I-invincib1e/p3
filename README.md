# Rushikesh Pawar (Invi) — Portfolio, Helios Design System & LAB

Personal portfolio of **Rushikesh Pawar (Invi)**, built around the **Helios Design System** (obsidian, warm platinum, violet-silver, and planetary horizon architecture) and the **67-component interactive LAB studio**.

Original Helios foundations and LAB components are published under the MIT licence (`/lab-license.txt`). Personal biography, project writeups, and third-party libraries remain excluded from MIT reuse.

---

## Architecture & Clear Layer Boundaries

This repository separates three distinct layers so reusable design-system and experimental graphics work stay cleanly decoupled from personal portfolio copy:

1. **Personal Portfolio (`src/config/site.ts`, `src/config/projects.ts`, `src/config/arsenal.ts`, `src/pages/*`)**
   - Editorial homepage (`/`), case studies with `01 Grid || 02 Filmstrip + Horology Vernier Dial || 03 Index` switcher (`/work`, `/projects/:slug`), story & timeline (`/about`), and contact (`/contact`).
2. **Helios Design System (`src/design-system/*`, `src/index.css`, `tailwind.config.js`)**
   - Single canonical token source in `src/design-system/canonical.js` consumed by Tailwind (`tailwind.config.js`), TypeScript tokens (`src/design-system/tokens.ts`), planetary metadata (`src/gfx/planets/planetMetadata.ts`), and parity-tested 1:1 against `:root` in `src/index.css`.
   - Portable primitives (`Container`, `Eyebrow`, `SurfaceFrame`, `EditorialPlate`, `MetricLedger`) and live documentation at `/lab/design-system`.
3. **Interactive LAB & GPU Engine (`src/gfx/*`, `src/config/lab/*`, `src/components/lab/*`, `src/pages/LabPage.tsx`)**
   - 67 live-editable modules across 9 categories (`/lab/interfaces`), 5 real-time GPU studies (`/lab/experiments`, including the curved 3D WebGL Spatial Gallery), AI workflow diagrams (`/lab/ai`), and Mental OS (`/lab/mental-os`).

---

## Helios 0.2 Runtime Performance Architecture

- **Unified Scheduling (`src/lib/loop.ts`, `src/lib/damping.ts`)**: All continuous visual workloads use `createLoop` with deterministic `start`/`pause`/`resume`/`sleep`/`wake`/`stepOnce`/`stop` lifecycles, `0 Hz` idle & hidden-tab suspension, frame-rate-independent `dt` damping, and 6-tier priority yielding (`input` → `experiment` → `primary` → `background` → `preview` → `decorative`).
- **Telemetry & Cap-Aware Governor (`src/lib/perf.ts`, `src/lib/perfMeter.ts`, `src/lib/qualityGovernor.ts`)**: Allocation-free `Float64Array` ring buffers track callback Hz, submitted FPS, frame interval mean/p95/max, CPU submit ms, and live context counts via `window.__HELIOS_PERF__()`. Auto quality evaluates submitted FPS against the active cap so intentional 30 FPS or reduced-motion caps never trigger false downgrades.
- **GPU Resilience (`src/gfx/*`)**: WebGPU-first fullscreen background with bounded retry → WebGL fallback (`contextRecovery.ts`), zero-allocation pre-sliced uniform packing (`backgroundUniforms.ts`), specialized single-mode `ShaderPreview` fragment shaders, imperative fresh-canvas mounting, per-renderer Three.js texture ownership, and `webglcontextlost`/`webglcontextrestored` recovery across all WebGL/Three.js surfaces.
- **DOM & Asset Efficiency**: Event-driven layout-free parallax (`useParallax.ts`), `<main>`-scoped incremental `MutationObserver` helpers (`domObserver.ts`), single-pass batched hero typography fitting, compact `.grain` compositor layer (`inset: -6%`, `contain: strict`), responsive first-visit intro (`900ms`, `2400ms` cinematic replay via terminal `reboot`), and per-planet dynamically imported dual-tier WebP artwork (`compact` 512px for menus/horizons, `full` 1024px for LAB showcases).
- **Helios Observatory (`debug perf`)**: Press `` ` `` to open the `~/invi` terminal and run `debug perf` (or `debug perf snapshot`) to mount the lazy-loaded telemetry overlay (`PerfObservatory.tsx`). Closed state incurs zero DOM nodes, zero listeners, and zero lazy chunk bytes.

---

## Development & Validation

```bash
# Start Vite dev server on port 3000
npm run dev

# Static TypeScript typecheck
npm run typecheck

# ESLint check
npm run lint

# Run all 61 unit & token-parity tests (node:test via tsx)
npx --yes tsx --test src/lib/*.test.ts src/gfx/*.test.ts src/gfx/planets/*.test.ts src/design-system/*.test.ts

# Production build + agent-readable docs generation (dist/)
npm run build
```

---

## Agent-Readable Build Artifacts

Running `npm run build` executes `crawlerPages` (`crawler.config.ts` + `crawler.docsData.ts`) and emits plain-text & JSON documentation derived from the same source files that render the app:

- `dist/llms.txt` & `dist/llms-full.txt`
- `dist/design-system.json`
- `dist/components.json`
- `dist/docs/helios-tokens.md` & `dist/docs/lab-<category>.md`

---

## Real-Hardware Profiling Guide

Headless CI/container environments render WebGL on the CPU (SwiftShader) without hardware GPU timestamp queries. To collect real GPU frame timings and Core Web Vitals on desktop and mobile hardware:

1. **Build & serve production bundle**: `npm run build && npm run preview` (or inspect the deployed URL over HTTPS).
2. **Open Helios Observatory**: Press `` ` `` and run `debug perf` (or inspect `window.__HELIOS_PERF__()` in DevTools Console). Note that `GPU Frame Time` is honestly marked `UNAVAILABLE` whenever WebGL `EXT_disjoint_timer_query` / WebGPU timestamp queries are unavailable.
3. **Measure true GPU & Core Web Vitals in Chromium DevTools**:
   - **Performance panel**: Record 10s of scrolling on `/`, `/work`, and `/lab/experiments` with CPU `4×` throttling; verify idle settling (`0 Hz` on `input-bus` and `custom-cursor`), smooth 60 FPS pacing, and zero forced synchronous layouts during scroll.
   - **Rendering / Layers panel**: Confirm `.grain` remains compact, `background-canvas` stays at 1 WebGL/WebGPU context on `/`, and switching routes returns cleanly to `{ webgl: 1, webgpu: 0, canvas2d: 0 }` on `/`.
   - **Lighthouse / Web Vitals targets**: `LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`.
   - **WebGPU path**: Verify `backend: "WEBGPU"` on WebGPU-capable Chromium/Edge/Safari, and confirm clean fallback under DevTools WebGL context loss or disabled WebGPU flags.
