# Helios 0.2 — Runtime Intelligence & Performance Engineering Plan

- **Project:** Rushikesh Pawar (`Invi`) Portfolio — Helios Design System & LAB Component Library
- **Remote Repository:** `https://github.com/I-invincib1e/p3` (local container workspace has no `.git` metadata)
- **Plan Created:** 2026-12-11
- **Baseline Source Fingerprint (SHA-256 across 124 `src/` files + root build/config files):** `4d16edb59b62d3d28922be993fb9909578f13a3f5a5dfcea55458ea277090386`
- **Governing Principles:** Preserve the existing visual design, Helios tokens, copy, and user-facing features. Prioritize verified correctness and measurable runtime improvements over speculative optimization. Clearly distinguish confirmed measurements from targets, estimates, and environment limitations.

---

## Pre-Implementation Adjustments (Incorporated)

1. **Repository provenance:** The project tracks upstream at `https://github.com/I-invincib1e/p3`, while local builds in this workspace are fingerprinted by date and deterministic SHA-256 source hashes because `.git` metadata is absent locally.
2. **Early instrumentation split:** Minimal, low-overhead runtime telemetry (`src/lib/perf.ts`) is introduced in **Phase 1** so optimizations in Phases 2–5 can be evaluated with concrete counters and frame timings; the terminal-accessible **Helios Observatory UI** (`debug perf`) is built in **Phase 6**.
3. **Visual regression references first:** Headless Chromium screenshots (`playwright-cli`) are captured before modifying rendering, motion, textures, or compositing so subsequent phases can be verified against an unchanged visual baseline.

---

## Phased Engineering Roadmap

### Phase 0 — Establish an Accurate Baseline *(Completed 2026-12-11)*
- Verify active rendering paths (confirming the homepage uses SVG-based `HeroSignalField` rather than `HeroScene`/`@react-three/fiber`) and catalog unreachable/unused graphics modules and unbundled assets.
- Record exact dependencies, production chunk sizes, image/texture weights, and route-level loading costs.
- Inventory all active `requestAnimationFrame` loops, WebGL/WebGPU/2D contexts, DOM observers, and global listeners.
- Record baseline `typecheck`, `lint`, and `build` outputs plus deterministic source fingerprints.
- Capture visual regression baselines in `.playwright-cli/` via headless Chromium (`1440×900` and `390×844`).
- Correct inaccurate architectural claims in `DESIGN_SYSTEM_SNAPSHOT.md`.

### Phase 1 — Reliable Telemetry, Minimal Instrumentation & Quality Governor Correctness *(Completed 2026-12-11)*
- Separate **rAF callback rate** from **submitted frame rate** in `src/lib/loop.ts`; measure submitted frame intervals (mean/p95) and CPU submission time (`performance.now()` around frame execution) separately.
- Fix FPS limiting (`fpsCap`), `visibilitychange` / hidden-tab window resets, and elapsed-time reset after tab resume so returning from a background tab never triggers false low-FPS samples.
- Fix quality-governor decisions in `src/lib/quality.tsx` so intentional caps (`low` tier 30 FPS, `softwareGl` 30 FPS, `reducedMotion` 12 FPS) never trigger misleading downgrades or block valid upgrades, and record explicit transition reasons.
- Introduce minimal, zero-UI runtime telemetry (`src/lib/perf.ts`) tracking active workloads, backend, callback Hz, submitted FPS, frame interval mean/p95, CPU submission ms, active contexts, visibility, motion state, and quality transition history—designed to stay lightweight until queried or observed in Phase 6.
- Add deterministic `node:test` unit tests covering the scheduler (`src/lib/loop.test.ts`) and quality governor (`src/lib/quality.test.ts`).

### Phase 2 — Animation Lifecycles & Frame-Rate Independence *(Completed 2026-12-11)*
- Give continuous workloads (`BusProvider`, `BackgroundCanvas`, `Cursor`, `useParallax`, `ShaderPreview`, `SolarPlanet3D`, LAB previews) deterministic start, pause, resume, and disposal lifecycles while keeping native browser scheduling.
- Suspend inactive/hidden/off-screen effects and move static/settled visuals (`Cursor` when pointer is stationary, `BusProvider` when damped to equilibrium, `BackgroundCanvas` under `reducedMotion`) to idle/on-demand rendering.
- Replace frame-rate-dependent smoothing factors (`0.12`, `0.86`, `0.965`, `0.18`) with elapsed-time (`dt`) exponential damping (`1 - Math.exp(-lambda * dt)`).
- Enforce priority order: input responsiveness → active LAB experiments → primary visuals → ambient background → secondary previews → decorative motion.

### Phase 3 — Graphics, Shader & Context Resilience *(Completed 2026-12-11)*
- Review shader workloads, uniform upload allocations (eliminating per-frame array literals in `BackgroundCanvas`), texture ownership, WebGL context creation counts (addressing the observed `/work` multi-context `Shader compile failed: null` warning under software WebGL), and async WebGPU initialization.
- Evaluate negligible-trail skipping, specialized shaders, and quality-tier variants individually with before/after CPU submission measurements rather than assuming gains.
- Strengthen WebGL `webglcontextlost` / `webglcontextrestored` handling in `webgl.ts` / `useShaderCanvas.ts` and WebGPU `device.lost` recovery in `backgroundRenderers.ts`.
- Do **not** spend optimization effort on `HeroScene.tsx` / `sculpture.glsl.ts` unless active usage is restored (currently unreachable).

### Phase 4 — DOM, Layout & Compositing Efficiency *(Completed 2026-12-11)*
- Replace idle 60Hz `getBoundingClientRect()` polling in `useParallax.ts` with scroll/resize-driven updates, fix transformed-rect feedback loops, and support lazy-mounted content.
- Batch DOM reads/writes (including `Hero.tsx` text fitting), narrow broad `MutationObserver(document.body, { subtree: true })` registrations in `HomePage.tsx`, `SubpageShell.tsx`, and `useInView.ts`.
- Audit `.grain` SVG filter animation, backdrop blurs, and filter transitions without altering visual identity.
- Reduce mandatory first-visit blocking intro delay (`4800ms` in `PageTransition.tsx`) while preserving an optional/replayable cinematic intro via `reboot`.

### Phase 5 — Leaner Asset & Chunk Delivery *(Completed 2026-12-11)*
- Decouple `Navbar.tsx` and metadata-only consumers from static imports of all 8 planetary JPEG textures (5.21 MB) so routes only load the planet artwork they actually render.
- Evaluate modern image formats (WebP/AVIF) and responsive resolutions; separate lightweight horizon/thumbnail art from full LAB textures.
- Verify unused dependencies (`@react-three/fiber`) and unreachable assets (`project_*.jpg`, `HeroScene.tsx`) before pruning or isolating.
- Record before/after route payload and production chunk sizes.

### Phase 6 — Helios Observatory (`debug perf`) *(Completed 2026-12-11)*
- Add terminal command `debug perf` (toggleable overlay/panel) powered by the Phase 1 telemetry store (`src/lib/perf.ts`).
- Display: active backend, quality mode/tier, callback Hz vs. submitted FPS, frame interval mean/p95, CPU submission ms, active workloads, WebGL/WebGPU/2D contexts, document visibility, motion preference, and quality-transition reasons.
- Clearly tag measured values vs. estimates vs. unavailable metrics (e.g., GPU frame time when `EXT_disjoint_timer_query` / timestamp queries are unavailable); ensure zero DOM/React overhead when closed.

### Phase 7 — Design-System Integrity & Documentation *(Completed 2026-12-11)*
- Audit duplicate token definitions across `src/index.css`, `tailwind.config.js`, and `src/design-system/tokens.ts`; establish one canonical source without visual changes.
- Verify LAB component previews, generated TSX snippets, and crawler-emitted docs (`llms.txt`, `llms-full.txt`, `design-system.json`, `components.json`) stay synchronized.
- Update outdated architectural descriptions in `DESIGN_SYSTEM_SNAPSHOT.md` and add a root `README.md` covering setup, architecture, validation, and real-hardware profiling steps.
- Preserve clear boundaries between personal portfolio content, reusable Helios foundations, and experimental LAB modules.

---

## Phase Gates & Acceptance Targets

Every phase is gated on:
1. `npm run typecheck` (`0` errors)
2. `npm run lint` (`0` errors)
3. `npm run build` (clean Vite + `crawlerPages` doc generation)
4. Relevant `node:test` unit tests (`npx --yes tsx --test ...`)
5. Browser verification via `playwright-cli` (no uncaught console errors, preserved navigation, experiments, presets, favourites, code exports, keyboard/touch access, and reduced-motion behavior)

**Performance Targets (targets — NOT current verified results):**
- Pacing accuracy at 30 / 60 FPS caps without drift or false downgrades
- Idle suspension when hidden or settled
- Leak-free multi-route navigation (contexts, observers, listeners, rAF loops)
- Real-hardware Core Web Vitals targets: `LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`

**Profiling Environment Limitation:**
- This container runs headless Chromium with CPU software WebGL (SwiftShader) and no hardware GPU. True GPU frame timing, real-hardware WebGPU performance, and production Core Web Vitals require profiling on real desktop/mobile hardware (instructions to be documented in Phase 7).

---

## Phase 0 Baseline Record (2026-12-11)

### 1. Active vs. Unreachable Rendering Paths
- **Homepage Hero (`/`):** Active path is `Hero.tsx` → `HeroSignalField.tsx` (34-path inline SVG + CSS `hero-signal-breathe` keyframe + pointer transform).
- **Unreachable / Unused Graphics & UI Code:**
  - `src/gfx/HeroScene.tsx` (imports `@react-three/fiber` and `src/gfx/shaders/sculpture.glsl.ts`) — **0 importers** across `src/`.
  - `src/gfx/shaders/sculpture.glsl.ts` — imported only by unused `HeroScene.tsx`.
  - `@react-three/fiber` dependency in `package.json` — referenced only by unused `HeroScene.tsx`.
  - `src/components/ui/EditorialRibbon.tsx` — **0 importers** across `src/`.
  - `src/components/ui/LazySection.tsx` — only re-exported by `src/design-system/index.ts`, unused by live routes.
  - Unbundled raster files in `src/assets/images/`: `portfolio_og_share_1796806539955.jpg` (536 KB) and four `project_*.jpg` files (2.40 MB combined) are not emitted to `dist/assets/`.
- **Snapshot Corrections Required in `DESIGN_SYSTEM_SNAPSHOT.md`:**
  - Line 59 erroneously states `@react-three/fiber only for the hero (one <Canvas> in the entire app)`, `raw WebGL2/WebGPU` (`webgl.ts` actually requests `'webgl'`, not `'webgl2'`), and `raw three.js for two LAB experiments and the 3D solar planet` (only `GeometryEngine.tsx` and `SolarPlanet3D.tsx` import `three`; `ParticleUniverse.tsx` uses raw WebGL).

### 2. Production Bundle & Asset Inventory (Baseline Build)
- **Build:** `npm run build` succeeded in `8.40s` (`1689` modules transformed).
- **Typecheck:** `npm run typecheck` passed (`0` errors).
- **Lint:** `npm run lint` passed (`0` errors, `9` pre-existing `react-refresh/only-export-components` warnings).
- **Core JS/CSS Chunks:**
  - `index.css`: `87.05 kB` (`16.14 kB` gzip)
  - `index.js` (entry): `184.78 kB` (`51.93 kB` gzip)
  - `vendor-react.js`: `358.42 kB` (`110.63 kB` gzip)
  - `vendor-gsap.js`: `114.55 kB` (`45.32 kB` gzip)
  - `vendor-icons.js`: `9.63 kB` (`3.61 kB` gzip)
  - `vendor-three.js` (lazy — `/lab/interfaces`, `/lab/experiments`): `473.96 kB` (`119.69 kB` gzip)
  - `LabPage.js`: `158.11 kB` (`29.27 kB` gzip) + `labLibrary.js`: `114.81 kB` (`35.56 kB` gzip)
  - Route chunks: `DesignSystemPage` `46.59 kB`, `MentalOS` `39.14 kB`, `WorkflowsPage` `36.43 kB`, `WorkPage` `31.45 kB`, `ContactPage` `22.11 kB`, `AboutPage` `20.55 kB`, `SolarPlanet3D` `17.01 kB`, `Laboratory` `15.36 kB`, `ProjectPage` `10.04 kB`, `LabOverviewPage` `5.92 kB`, `GeometryEngine` `4.66 kB`.
- **Bundled Planetary JPEGs (`5,210,535 bytes` / `5.21 MB` total, statically referenced via `planetTextures.ts` imported by `Navbar.tsx`):**
  - `planet_sun_corona`: `852.58 kB`
  - `planet_uranus_ice`: `711.84 kB`
  - `planet_mercury_cratered`: `692.92 kB`
  - `planet_earth_orbital`: `670.54 kB`
  - `planet_mars_frontier`: `609.24 kB`
  - `planet_jupiter_storms`: `600.67 kB`
  - `planet_neptune_deep`: `552.70 kB`
  - `planet_saturn_rings`: `520.04 kB`

### 3. Active Loops, Contexts, Observers & Listeners Inventory
- **Global Continuous Loops (mounted on all routes):**
  1. `BusProvider` (`src/lib/bus.tsx`) — raw `requestAnimationFrame` loop; never suspends on hidden tab or idle state; frame-rate-dependent smoothing.
  2. `BackgroundCanvas` (`src/gfx/BackgroundCanvas.tsx`) — `createLoop` WebGPU/WebGL fullscreen shader; allocates 5 temporary arrays per frame (`data.set([...])`); feeds raw callback rate to `quality.reportFps`.
  3. `Cursor` (`src/components/layout/Cursor.tsx`) — raw `requestAnimationFrame` loop on fine-pointer devices; never suspends when pointer is stationary; frame-rate-dependent lerp.
- **Route/Feature Loops:**
  - `useParallax` (`src/lib/useParallax.ts`) — unconditional 60Hz `requestAnimationFrame` calling `getBoundingClientRect()` on every `[data-depth]` element on Home and all `SubpageShell` pages.
  - `useShaderCanvas` (`src/gfx/useShaderCanvas.ts`) — per-card WebGL `createLoop` used by `ShaderPreview` (3 on Home, 5 on `/work`, 1 on `/projects/:slug`).
  - `ParticleUniverse`, `GeometryEngine`, `SolarPlanet3D`, `MotionPreviews`, `DataGeometryPreviews`, `TypographyNavPreviews` — LAB-scoped loops.
  - `GSAP` ticker — `PageTransition.tsx` (mandatory `4800ms` first-visit intro gate) and `useHomeMotion.ts` (`ScrollTrigger` scrubs).
- **DOM Observers:**
  - Broad `MutationObserver(document.body, { childList: true, subtree: true })` in `HomePage.tsx`, `SubpageShell.tsx`, and `useInView.ts` (`useRevealOnScroll`).
  - `IntersectionObserver` instances for section tints, reveal-on-scroll, `ShaderPreview`, `Arsenal`, `About`.
  - `ResizeObserver` instances in `Hero.tsx` (text fit), `useShaderCanvas.ts`, `ParticleUniverse.tsx`, `GeometryEngine.tsx`, `SolarPlanet3D.tsx`.
- **Browser Baseline Observation (`/work`):**
  - Headless Chromium captured 4 visual regression references (`.playwright-cli/baseline-home-desktop.png`, `baseline-work-desktop.png`, `baseline-lab-desktop.png`, `baseline-home-mobile.png`) with `0` uncaught JS errors.
  - Observed console warning on `/work`: `Error: Shader compile failed: null` in `src/gfx/webgl.ts` when mounting multiple concurrent `ShaderPreview` WebGL contexts under software WebGL + StrictMode (logged for Phase 3).

---

## Progress Ledger

| Phase | Status | Summary of Completed Work | Validation Results | Deferred / Unresolved Notes |
| --- | --- | --- | --- | --- |
| **Phase 0** | **Done** (2026-12-11) | Audited active vs. unreachable graphics paths, recorded exact bundle/asset/loop/observer baselines, captured 4 visual regression baselines in `.playwright-cli/`, corrected inaccurate claims in `DESIGN_SYSTEM_SNAPSHOT.md`. | `typecheck`: PASS; `lint`: PASS (0 errors, 9 warnings); `build`: PASS (`8.40s`); Browser: 0 errors on `/`, `/work`, `/lab` (1440×900 & 390×844). | Hardware GPU profiling unavailable in container (SwiftShader only). Multi-context `/work` shader warning deferred to Phase 3. Unused `HeroScene.tsx` / `@react-three/fiber` removal deferred to Phase 5. |
| **Phase 1** | **Done** (2026-12-11) | Built shared allocation-free `src/lib/perfMeter.ts` (`createWorkloadMeter` using `Float64Array` ring buffers for callback Hz, submitted FPS, frame interval mean/p95/max, and CPU submit mean/p95/max), enriched zero-UI `src/lib/perf.ts` (`window.__HELIOS_PERF__` + aggregate `summary`), decoupled cap-aware quality governor (`src/lib/qualityGovernor.ts`), upgraded `src/lib/loop.ts`, instrumented all primary rAF/WebGL workloads (`BackgroundCanvas`, `useShaderCanvas`, `BusProvider`, `Cursor`, `useParallax`, `Arsenal`, `GeometryEngine`, `ParticleUniverse`, `SolarPlanet3D`, `PortfolioBackdropsPreviews`), tracked WebGL/WebGPU context counts (`webgl.ts`, `backgroundRenderers.ts`, Three.js LAB renderers), and added 14 `node:test` unit tests (`perfMeter.test.ts`, `loop.test.ts`, `qualityGovernor.test.ts`). | `node:test`: 14/14 PASS; `typecheck`: PASS (0 errors); `lint`: PASS (0 errors, 9 pre-existing warnings); `build`: PASS; Headless Chromium (`1440×900`): 0 console errors; `/` exposes 4 active workloads (`background-canvas`, `input-bus`, `custom-cursor`, `dom-parallax`); `/lab/experiments` verified clean unmount of `dom-parallax`, `totalCallbackHz: 180.0` vs `totalSubmittedFps: 89.5`, idle `custom-cursor` (`60Hz` callbacks / `0` submitted FPS) exposed for Phase 2, `transitions: []` (no false downgrade), visual parity confirmed against `baseline-home-desktop.png`. | Observatory UI (`debug perf`) intentionally deferred to Phase 6. `gpuFrameTimeMs` explicitly reported as `null` (unsupported without timestamp queries / hardware profiler). |
| **Phase 2** | **Done** (2026-12-11) | Added frame-rate-independent exponential damping (`src/lib/damping.ts`, `src/lib/busState.ts`), upgraded `src/lib/loop.ts` + `src/lib/perf.ts` + `src/lib/perfMeter.ts` with deterministic `start`/`pause`/`resume`/`sleep`/`wake`/`stepOnce`/`stop` lifecycles, `0 Hz` idle suspension, and 6-tier priority ordering (`input` → `experiment` → `primary` → `background` → `preview` → `decorative`) with priority FPS yielding (`resolvePriorityFpsCap`). Migrated `BusProvider`, `Cursor`, `BackgroundCanvas`, `useParallax`, `useShaderCanvas`, `ShaderPreview`, `Arsenal`, `SolarPlanet3D`, LAB experiments (`shaderExperiment`, `ParticleUniverse`, `GeometryEngine`, `SpatialGallery`), and LAB previews (`PortfolioBackdropsPreviews`, `MotionPreviews`, `DataGeometryPreviews`, `TypographyNavPreviews`) to unified lifecycles, `dt`-based damping, and `0 Hz` idle/reduced-motion suspension. Added 10 new `node:test` unit tests (`damping.test.ts`, `busState.test.ts`, expanded `loop.test.ts`). | `node:test`: 40/40 PASS; `typecheck`: PASS (0 errors); `lint`: PASS (0 errors); `build`: PASS; Headless Chromium (`1440×900`): 0 uncaught errors across `/`, `/lab/experiments`, `/lab/interfaces`, `/`; stationary `/` settles both `custom-cursor` and `input-bus` to `state: "idle", running: false, cbHz: 0, fps: 0` (`activeWorkloads: 1`, `suspendedWorkloads: 2`, `transitions: 0`); `prefers-reduced-motion: reduce` renders static nebula and drops `background-canvas` to `0 Hz` (`state: "idle", target: 0`); returning to `/` confirms `contexts: { webgl: 1, webgpu: 0, canvas2d: 0 }` (0 leaked contexts/workloads). | Pre-existing SwiftShader software-WebGL + StrictMode `Shader compile failed: null` console warning on multi-context cards deferred to Phase 3 as planned. |
| **Phase 3** | **Done** (2026-12-11) | Eliminated per-frame uniform heap allocations (`src/gfx/backgroundUniforms.ts` with pre-sliced `Float32Array` views + `u3.w` max-trail strength packing); added visually identical uniform-branch skips in GLSL (`fragments.glsl.ts`) & WGSL (`background.wgsl.ts`) for negligible trails, inactive hover lens, and post-reveal dissolve (`uReveal >= 1.1`); compiled specialized single-mode `ShaderPreview` shaders (`buildPreviewFrag(mode)`); fixed the React StrictMode `WEBGL_lose_context` collision (`Shader compile failed: null`) across `useShaderCanvas`, `ParticleUniverse`, `GeometryEngine`, and `ObsidianNebulaHeroPreview` via fresh imperative `<canvas>` mounting; decoupled cross-context Three.js texture ownership in `solarTextures.ts` / `SolarPlanet3D.tsx` (CPU canvas cache + per-renderer `CanvasTexture` ownership & disposal); hardened `webglcontextlost`/`webglcontextrestored` recovery across all WebGL/Three.js surfaces and async cancellation + bounded retry WebGPU `device.lost` recovery (`src/gfx/contextRecovery.ts`, `backgroundRenderers.ts`, `BackgroundCanvas.tsx`). Added 6 new `node:test` unit tests (`backgroundUniforms.test.ts`, `contextRecovery.test.ts`). | `node:test`: 46/46 PASS; `typecheck`: PASS (0 errors); `lint`: PASS (0 errors); `build`: PASS; Headless Chromium (`1440×900`): `0` pageErrors, `0` consoleErrors, **`0` `Shader compile failed: null` warnings** across `/`, `/work`, `/lab/experiments`, `/lab/interfaces`; live `WEBGL_lose_context` → `restoreContext()` on `background-canvas` transitioned `paused` (`isLost: true`) → `running` (`isLost: false`, `contexts.webgl: 1`); all 3 visible `/work` `ShaderPreview` cards, all 5 LAB experiments (`Liquid`, `Horizon`, `Particles`, `Geometry`, `Spatial`), and `Saturn (3D Orbit)` rendered cleanly with `contexts: { webgl: 1, webgpu: 0, canvas2d: 0 }` on return to `/`. | `HeroScene.tsx` / `sculpture.glsl.ts` left untouched (unreachable; removal deferred to Phase 5). Hardware WebGPU device-loss verified via deterministic state-machine unit tests (`contextRecovery.test.ts`) + async cancellation guards; container runs SwiftShader WebGL. |
| **Phase 4** | **Done** (2026-12-11) | Built pure layout-free parallax & single-pass font-fit math (`src/lib/parallaxMath.ts` + 3 unit tests in `parallaxMath.test.ts`), scoped mutation helper (`src/lib/domObserver.ts`), and pure intro curtain timing policy (`src/lib/introTiming.ts` + 2 unit tests in `introTiming.test.ts`). Refactored `useParallax.ts` to cache untransformed document coordinates (eliminating `getBoundingClientRect()` during scroll and transformed-rect feedback drift), batch DOM reads/writes, support lazy-mounted `[data-depth]` nodes, and stay completely dormant (`0` listeners/loops) when no parallax targets exist. Replaced all three `document.body` MutationObservers in `useInView.ts`, `HomePage.tsx`, `SubpageShell.tsx`, and `ProjectPage.tsx` with `<main>`-scoped incremental `addedNodes` observers + shared `useSectionTint`. Batched `Hero.tsx` display-name fitting (3 forced reflows → 1 read + optional optical-sizing refinement). Reduced `.grain` fixed compositor layer from `inset: -50%` (400% viewport area) to `inset: -6%` (125% area, -68% pixels) with `contain: strict` + `translate3d`, gated `FloatingDock` drawer `backdrop-blur-xl` to expanded state only, and cut mandatory first-visit `PageTransition` blocking hold from `4800ms` → `900ms` (`220ms` repeat, `2400ms` cinematic `reboot` replay, `0ms` under reduced motion / `?autostart=1`). | `node:test`: 51/51 PASS; `typecheck`: PASS (0 errors); `lint`: PASS (0 errors); `build`: PASS; Headless Chromium (`1440×900`): `0` pageErrors, `0` consoleErrors across `/`, `/about`, `/work`, `/lab/experiments`, `/`; first-visit visible curtain duration `1623ms` (900ms hold + 550ms lift, vs old ~5500ms), `?autostart=1` instant `0ms` bypass, explicit `sp:reboot` plays full cinematic replay; `Hero` batched fit `1343px / 1344px` (`overflowX: 0`); `.grain` `1.12×1.12` viewport (`contain: strict`); `hasParallaxWhenEmpty: false` on `/` and dynamically injected lazy `[data-depth]` verified `0` feedback drift across resize (`0px -67.5px` === `0px -67.5px`, settles `idle`). | — |
| **Phase 5** | **Done** (2026-12-11) | Split pure planetary metadata (`src/gfx/planets/planetMetadata.ts` + 2 unit tests in `planetMetadata.test.ts`) from dynamic per-planet WebP loaders (`src/gfx/planets/planetTextures.ts`), converting all 8 planetary JPEGs (5.21 MB) into 16 dual-tier WebP variants (`compact` 512px / 688×384 = `204.55 kB` total; `full` 1024px / 1376×768 = `698.24 kB` total; `902.79 kB` combined = **-82.7%**). Updated `PlanetSphere`/`HorizonPlanet` with viewport-gated per-planet WebP loading + `quality` tiering (`compact` for menus/horizons, `full` for LAB showcases), switched `Navbar` to lazy-mount its Sun sphere only when `menuOpen === true`, migrated all 8 metadata-only consumers to `planetMetadata`, and pruned unreachable files (`HeroScene.tsx`, `sculpture.glsl.ts`, 5 unreferenced `project_*.jpg`/`portfolio_og_share_*.jpg` files = `2.93 MB`, 8 superseded legacy planet JPEGs) plus unused `@react-three/fiber` from `package.json`. Total `src/assets/images/` shrunk from `8,144.11 kB` → `902.79 kB` (**-88.9%**). | `node:test`: 53/53 PASS; `typecheck`: PASS (0 errors); `lint`: PASS (0 errors); `build`: PASS (`8.46s`, `dist/llms.txt` + `dist/components.json` + `dist/design-system.json` emitted cleanly); Headless Chromium (`1440×900`): `0` pageErrors, `0` consoleErrors, `0` 404s; `/` (closed menu) fetches **`0` planet images (`0 kB` vs `852.58 kB`, -100%)**; opening Menu on `/` fetches only `sun-sm.webp` (`55.39 kB`, -93.5%); `/work` fetches only `mars-sm.webp` (`21.50 kB` vs `609.24 kB`, -96.5%); `/about` fetches only `mercury-sm.webp` + `earth-sm.webp` (`66.07 kB` vs `1,363.46 kB`, -95.2%); `/lab/interfaces?item=portfolio-sun` fetches full-res `1024×1024` `sun.webp` (`167.58 kB` vs `852.58 kB`, -80.3%). | `LazySection.tsx` retained (re-exported by `src/design-system/index.ts`). `index.js` (`232.07 kB` / `65.84 kB` gzip) and `vendor-*` chunks remain cleanly split with zero static raster imports. |
| **Phase 6** | **Done** (2026-12-11) | Built pure Helios Observatory view-model, provenance classifier, and command parser (`src/lib/perfObservatory.ts` + 4 unit tests in `perfObservatory.test.ts`), added `getListenerCount()` to `src/lib/perf.ts`, created the lazy-loaded Helios-native telemetry overlay (`src/components/ui/PerfObservatory.tsx`, `23.25 kB` / `3.50 kB` gzip lazy chunk) with throttled 350ms dirty-checked sampling, explicit `[MEASURED]`, `[DERIVED]`, and `[UNAVAILABLE]` provenance badges (honestly tagging `GPU Frame Time: N/A` without timestamp queries), Compact/Expand, Freeze/Live, Copy JSON, and Close controls. Wired `debug perf [on|off|toggle|snapshot]` + upgraded `stats` + Tab autocomplete into `src/lib/terminalCommands.ts` and `src/components/ui/Terminal.tsx` with conditional lazy mounting so closed state incurs `0` DOM nodes, `0` telemetry listeners, and `0` lazy chunk bytes. | `node:test`: 57/57 PASS; `typecheck`: PASS (0 errors); `lint`: PASS (0 errors); `build`: PASS (`8.26s`, `PerfObservatory` cleanly code-split); Headless Chromium (`1440×900`): `0` pageErrors, `0` consoleErrors; closed state confirmed `0` Observatory DOM nodes & `0` `ui/PerfObservatory.tsx` requests; `debug perf snapshot` printed `[MEASURED]`/`[DERIVED]`/`[UNAVAILABLE]` inline; `debug perf` mounted live Observatory showing `WEBGL SW-GL`, `auto · low / low`, `visible · full`, `GL 1 → GL 3` cross-route tracking on `/work` (`shader-canvas-2`), live governor transitions (`04 · GOVERNOR TRANSITIONS (2)`), `GPU Frame Time: N/A`, working Compact/Expand & Freeze/Live controls, and clean `0`-node unmount via `debug perf off` & close button. | Container renders via SwiftShader software WebGL (low FPS in headless CPU rendering is accurately surfaced by Observatory). Real hardware profiling guide deferred to Phase 7 `README.md`. |
| **Phase 7** | **Done** (2026-12-11) | Established a single canonical ESM token source (`src/design-system/canonical.js` + `canonical.d.ts`) consumed directly by `tailwind.config.js`, `src/design-system/tokens.ts` (hex derived programmatically via `rgbChannelToHex`), and `src/gfx/planets/planetMetadata.ts`. Added portable `--helios-*`, `--font-*`, and `--ease-*` semantic CSS aliases on `:root` in `src/index.css` so every published token in `design-system.json` works live; fixed missing outer quotes on typography strings in `DesignSystemPage.tsx`'s TypeScript export snippet; added `.webp` loader support in `crawler.config.ts`; added 4 automated token-parity unit tests (`src/design-system/tokens.test.ts`); added root `README.md` covering architecture boundaries, setup, validation, agent docs, and real-hardware profiling; and synchronized `DESIGN_SYSTEM_SNAPSHOT.md`, `HELIOS_CRAFT_LOG.md`, and `HELIOS_0.2_PLAN.md`. | `node:test`: 61/61 PASS; `typecheck`: PASS (0 errors); `lint`: PASS (0 errors); `build`: PASS (`8.45s`); Parity audit confirmed all `67` LAB components in `dist/components.json` have unique IDs, non-empty TSX code (`0` empty), `0` missing entries in `dist/llms-full.txt`, and all `10` markdown docs emitted in `dist/docs/`; Headless Chromium (`1440×900`) on `/lab/design-system` confirmed `0` errors, crisp Jupiter WebP render, and live computed `--helios-canvas`, `--helios-surface`, `--helios-fg`, `--helios-accent`, and `--ease-expo` values. | Helios 0.2 roadmap (Phases 0–7) complete. Real-hardware WebGPU & CWV profiling steps documented in root `README.md`. |
