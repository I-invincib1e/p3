# Helios Craft Plan & Methodology Log

> A live engineering plan and chronological change log documenting how we evolve Rushikesh Pawar's portfolio using **Helios-native craft** informed by our Awwwards case studies (`herasymenkox.com`, `awwwards.com`, `continuance.ai`, `monument.tv`) while keeping `/`, `/work`, and `/lab` fast, crawlable, accessible, and visually faithful to the Obsidian / Platinum / Planetary Accent system.

---

## 1. Implementation Plan (Helios-Native)

### Architectural Principles
- **Zero-compromise accessibility & crawlability**: `/` and `/work` remain semantic HTML with immediate first paint and zero blank-paint WebGL blocking. GPU experimentation stays inside `/lab/experiments` where lazy-loaded chunks (`vendor-three`) belong.
- **Compositor-first motion**: Hover micro-interactions use pure CSS `transform` (`180ms`, `cubic-bezier(0.16, 1, 0.3, 1)`), with full `prefers-reduced-motion` and `html.reduce-motion` parity.
- **No unnecessary animation loops**: Time displays use a single 1-second `setInterval`, scroll tracking uses passive listeners, and WebGL scenes run through `createLoop` + `perfStore` telemetry + `observeResize`.
- **Decoupled testable logic**: Pure state and math modules live in `src/lib/*.ts` with deterministic `node:test` suites (`src/lib/*.test.ts`) run before every browser verification pass.

### Workstreams

| ID | Feature | Target Surface | Core Files | Acceptance Checks |
|---|---|---|---|---|
| **WS-A** | Pure Logic & Test Harness | Shared `src/lib` | `src/lib/studioClock.ts`, `src/lib/studioClock.test.ts`, `src/lib/workGallery.ts`, `src/lib/workGallery.test.ts` | Deterministic IST formatting (including midnight `00:00:00`), vernier tick calibration, slide clamping/wrapping, and scroll-to-index resolution pass `node:test`. |
| **WS-B** | Dual-Slot Kinetic Rolling Text + Live Local Studio Clock (IST) | `Hero`, `FloatingDock`, global CSS | `src/index.css`, `src/components/ui/RollingText.tsx`, `src/components/ui/StudioClock.tsx`, `src/components/sections/Hero.tsx`, `src/components/layout/FloatingDock.tsx` | Pure CSS `translateY(-100%)` compositor roll (0 JS listeners, 0 rAF, disabled under reduced motion); quiet tabular `HH:MM:SS IST` readout in Hero top rail and Floating Dock expanded tray. |
| **WS-C** | `01 \|\| 02 \|\| 03` View Switcher + Horology Vernier Dial | `/work` (`Projects`) | `src/components/sections/WorkFilmstrip.tsx`, `src/components/sections/WorkSpecIndex.tsx`, `src/components/sections/Projects.tsx` | Seamless switching between `01` Editorial Grid, `02` Horizontal Filmstrip with center crosshair & calibrated horology vernier ruler (keyboard Left/Right, Prev/Next, clickable ticks, snap-scroll), and `03` Compact Spec Index; category filter syncs cleanly without out-of-bounds index; zero horizontal page overflow on `390px` mobile. |
| **WS-D** | Curved 3D Spatial Gallery Study | `/lab/experiments` (Experiment `05`) | `src/gfx/lab/SpatialGallery.tsx`, `src/gfx/lab/experiments.ts`, `src/components/sections/Laboratory.tsx` | Lazy-loaded Three.js WebGL stage featuring procedural `CanvasTexture` case-study plates (`SRGBColorSpace` + anisotropy, zero external asset 404s), central PBR metallic horology astrolabe (`RoomEnvironment`), morphable Orbital Ring ↔ Barrel-Warped Curved Wall geometry, drag inertia (`THREE.MathUtils.damp`), `createLoop` (`lab-spatial-gallery`), `perfStore.trackContext`, `observeResize`, and complete GPU disposal on unmount. |

---

## 2. Methodology & Change Log

Each entry records **what changed**, **why we built it that way**, **trade-offs**, and **verified evidence**.

### Entry 001 — Helios 0.2 Baseline & Phase 1 Runtime Telemetry
- **Goal**: Establish truthful runtime telemetry before optimizing or adding visual features.
- **Changes**:
  - Created `/HELIOS_0.2_PLAN.md` and audited `DESIGN_SYSTEM_SNAPSHOT.md`.
  - Built allocation-free `src/lib/perfMeter.ts`, enriched `src/lib/perf.ts` (`window.__HELIOS_PERF__()`), decoupled `src/lib/qualityGovernor.ts`, and refactored `src/lib/loop.ts` to separate animation callback cadence, submitted FPS, frame interval p95, and CPU submission duration.
  - Added 14 deterministic unit tests (`perfMeter.test.ts`, `loop.test.ts`, `qualityGovernor.test.ts`).
- **Methodology takeaway**: Separating pure math/state (`perfMeter`, `qualityGovernor`) from React/DOM made bugs like the `t = 0` falsy timestamp sentinel immediately catchable before hitting the browser.

### Entry 002 — Awwwards-Inspired Floating Command Dock
- **Goal**: Study `awwwards.com` navigation craft and build a Helios-native 3-part floating bottom dock without copying branding or breaking mobile ergonomics.
- **Changes**:
  - Built pure helpers `src/lib/floatingDock.ts` + `src/lib/floatingDock.test.ts` (4 tests) and UI `src/components/layout/FloatingDock.tsx`.
  - Synced with `Navbar.tsx` (`data-menu-open` + `helios:menu-toggle`), added `IntersectionObserver` footer auto-hide, passive scroll progress hairline, and `Alt+K` / `Esc` shortcuts.
- **Verification**: Live headless Chromium check at `1440×900` and `390×844` (mobile dock height `54px` = `6.4%` of viewport, well under `15%` cap; footer overlap avoided via `opacity: 0`). Caught and fixed invalid Tailwind v3 opacity stops (`/96` -> `/95`) and planetary accent key (`sun` -> `sol`) during visual inspection.

### Entry 003 — ResizeObserver Loop Hardening
- **Goal**: Eliminate `ResizeObserver loop completed with undelivered notifications.` runtime warnings across responsive viewports.
- **Changes**:
  - Created `src/lib/safeResizeObserver.ts` (`observeResize` batching callbacks via `requestAnimationFrame`) and replaced all 7 raw `ResizeObserver` call sites (`Hero.tsx`, `useShaderCanvas.ts`, `PortfolioBackdropsPreviews.tsx`, `MotionPreviews.tsx`, `GeometryEngine.tsx`, `ParticleUniverse.tsx`, `SolarPlanet3D.tsx`), plus added a `0.5px` width-delta guard in `Hero.tsx`.
- **Verification**: Stress-resized `/` across `1440 -> 1024 -> 768 -> 390 -> 1440` in Chromium with `0` window errors and `0` console errors.

### Entry 004 — Awwwards Case Study Synthesis (`herasymenkox.com`, `continuance.ai`, `monument.tv`)
- **Goal**: Distill repeatable craft techniques from award-winning editorial portfolios without importing their failure modes.
- **Findings**:
  - **Adopt**: `01 || 02 || 03` multi-mode archive switcher with precision tick-mark dial (reimagined through Rushikesh's *Horology* lens as a Vernier Dial), crisp `180ms` dual-slot vertical rolling text on hover, quiet live local studio clock (`IST`), and a curved 3D WebGL gallery *isolated* to `/lab/experiments`.
  - **Reject**: Full-viewport WebGL-only homepage (`herasymenkox.com` fails gracefully poorly on SwiftShader / assistive tech) and custom DOM scroll-jacking on primary editorial reading routes.

### Entry 005 — Workstreams A–D Implementation & Live Browser Critique *(Verified)*
- **WS-A (Pure Logic & Test Harness)**:
  - Added `src/lib/studioClock.ts` + `src/lib/studioClock.test.ts` (3 tests: UTC→IST `+05:30`, midnight `00:00:00` normalization, leading zero stability).
  - Added `src/lib/workGallery.ts` + `src/lib/workGallery.test.ts` (5 tests: `01`/`02`/`03` mode registry, index clamping/wrapping, calibrated major/mid/sub vernier tick math for `N = 5`, `N = 1`, `N = 0`, scroll-to-index resolution, needle progress).
  - Total unit test suite: **26 / 26 passing** via `node:test`.
- **WS-B (Dual-Slot Kinetic Rolling Text + Live IST Studio Clock)**:
  - Added compositor-only `.roll-text` CSS utility in `src/index.css` (`180ms cubic-bezier(0.16, 1, 0.3, 1)`, zero JS/rAF, fully neutralized under `prefers-reduced-motion` and `html.reduce-motion`).
  - Built `src/components/ui/RollingText.tsx` and `src/components/ui/StudioClock.tsx`, wired into `Hero.tsx` top rail + primary CTA and `FloatingDock.tsx` recessed nav items, primary CTA, and expanded drawer footer.
- **WS-C (`01 || 02 || 03` View Switcher + Horology Vernier Dial on `/work`)**:
  - Built `src/components/sections/WorkFilmstrip.tsx` (optical center crosshair hairline, snap-scroll plate track, keyboard `←`/`→`/`Home`/`End`, and calibrated Horology Vernier Dial) and `src/components/sections/WorkSpecIndex.tsx` (compact architectural spec index with `Preview` + `Open →`).
  - Integrated `01 Grid || 02 Filmstrip || 03 Index` control bar beside the category filter in `src/components/sections/Projects.tsx`.
- **WS-D (Curved 3D Spatial Gallery in `/lab/experiments`)**:
  - Built lazy-loaded `src/gfx/lab/SpatialGallery.tsx` (procedural sRGB `CanvasTexture` plates for all 5 case studies, cylindrical barrel-curvature vertex deformation with zero per-frame allocations, central PBR metallic 12-tick Horology Astrolabe with `RoomEnvironment`, morphable Orbital Ring ↔ Curved Barrel Wall mode, `createLoop` workload `lab-spatial-gallery`, `perfStore.trackContext`, `observeResize`, full GPU disposal).
  - Registered as Experiment `05` in `src/gfx/lab/experiments.ts` and updated `Laboratory.tsx` (`Five ways to bend a pixel`, `md:grid-cols-5`, `touch-none` on `spatial`).
- **Real Defects Caught & Fixed via Visual Browser Inspection (Methodology Proof)**:
  1. *StrictMode `forceContextLoss()` collision on `SpatialGallery`*: On the first Chromium check, React StrictMode double-invoked the effect on a reused `<canvas>` element after `forceContextLoss()`, triggering the fallback message. **Fix**: mounted `renderer.domElement` imperatively into a host `<div ref={hostRef} />` and removed it on cleanup so every mount gets a fresh WebGL context (`hasCanvas: true`, `1358×645`, `failedFallback: false`, `spatialActive: true`).
  2. *Horology Vernier Dial tick alignment*: On v1 screenshot, major ticks spanned `0%..100%` while the 5 button columns centered at `10%, 30%, 50%, 70%, 90%`. **Fix**: applied `marginInline: ${50 / projects.length}%` to the tick rail & needle wrapper so every major tick aligns pixel-exact over its column center for any filtered count.
  3. *Filmstrip corner text & Curved Wall plate spacing*: Removed redundant top-corner plate labels that overlapped `ProjectMotif` (`nox.relay`) and widened Curved Wall angular spacing (`0.36 -> 0.49 rad`, `Z: -0.85`) so all 5 curved plates separate cleanly with zero overlap.
- **Verified Live Runtime Checks (`1440×900` & `390×844` Chromium)**:
  - `0` uncaught `pageerror`s across `/`, `/work` (`01`/`02`/`03`), and `/lab/experiments` (`05 Spatial Gallery`).
  - `0px` horizontal overflow on `/` desktop and `/work` filmstrip mobile (`390px`).
  - `window.__HELIOS_PERF__()` confirmed `lab-spatial-gallery` active workload and `contexts.webgl: 2` (`ShaderStage` + `SpatialGallery`), zero leaked contexts on route exit.


### Entry 006 — Lightweight Space & Typography LAB Library Expansion (63 → 67 Components)
- **Goal**: Distill the strongest craft patterns from our second Awwwards & Space/Planet UI study (*Pangram Pangram*, *Solar Journey*, *Astro*, *NASA Eyes*, *100,000 Stars*, *In Space We Trust*) into reusable Helios LAB library components **without** adding GSAP, Three.js, WebGL contexts, or continuous `requestAnimationFrame` loops.
- **Changes**:
  - Created pure astronomical & logarithmic math module `src/lib/celestialMath.ts` + deterministic unit tests `src/lib/celestialMath.test.ts` (4 tests covering RA/DEC wrapping/clamping, pointer reticle offsets, and 21-order logarithmic scale formatting across `m`, `km`, `AU`, and `ly`).
  - Added 4 standalone, zero-GSAP, zero-ThreeJS LAB components in `src/components/lab/previews/SpaceCraftPreviews.tsx` and registered them with copyable single-file TSX in `src/config/lab/uiAndGeometry.ts` + `src/components/lab/LabComponentPreviews.tsx`:
    1. **Variable Font Playground** (`variable-font-playground`, Typography) — live editable Fraunces specimen morphing OpenType `wght` / `SOFT` / `opsz` & tracking via pure CSS `font-variation-settings`.
    2. **Celestial Telemetry HUD** (`celestial-telemetry-hud`, Data Display) — `1px` crosshair sky reticle with corner brackets, planetary target lock, and live tabular `AU`, `km/s`, `RA`, and `DEC` telemetry.
    3. **Fresnel Atmosphere Orb** (`fresnel-atmosphere-orb`, Space Geometry) — layered CSS radial gradients + SVG meridian hairlines delivering Fresnel limb scattering and pointer-driven solar terminator with zero GPU overhead.
    4. **Logarithmic Scale Scrubber** (`logarithmic-scale-scrubber`, Navigation) — `10⁰ m` → `10²¹ m` cosmic scale zoom navigator with concentric SVG aperture and clickable landmark stops.
  - Updated library counts (`67`) across `src/config/projects.ts` and `MetricLedger` sample data; `crawlerPages` regenerates `/components.json` and `/docs/lab-*.md` automatically on build.
- **Verification**: 30/30 `node:test` unit tests pass, `typecheck` & `lint` 0 errors, live Chromium inspection of all 4 components at `1440×900` confirmed `0` errors, `webglContexts: 1` (zero GPU contexts added), synced Customization Inspector controls, and softened the Fresnel Orb outer corona gradient fade.
- **Helios 0.2 Status Checkpoint**: Phases **0**, **1**, and **2** of `HELIOS_0.2_PLAN.md` are complete; Phases **3–7** (shader/context hardening, event-driven DOM/parallax, asset delivery, `debug perf` Observatory, and final token/README audit) remain next.

### Entry 007 — Helios 0.2 Phase 2: Animation Lifecycles, Idle Suspension & Frame-Rate Independence *(Verified)*
- **Goal**: Give every continuous visual workload deterministic start/pause/resume/sleep/wake/disposal lifecycles, eliminate wasted `60 Hz` idle ticks and frame-rate-dependent smoothing, and enforce workload priority ordering.
- **Changes**:
  - **Pure Frame-Rate-Independent Math (`src/lib/damping.ts`, `src/lib/busState.ts`)**: Replaced fixed-step 60 Hz lerp/decay factors (`0.12`, `0.86`, `0.965`, `0.22`, `0.08`, `0.92`, `0.88`, `0.78`) with exact exponential `dt` damping (`1 - Math.exp(-lambda * dt)`), plus deterministic equilibrium detection (`isBusSettled`, `dampSnap`, `decaySnap`). Added 7 unit tests (`damping.test.ts`, `busState.test.ts`) proving identical trajectories across 30, 60, and 120 Hz.
  - **Unified Lifecycle & Priority Scheduler (`src/lib/loop.ts`, `src/lib/perf.ts`, `src/lib/perfMeter.ts`)**: Added `start`, `pause`, `resume`, `sleep`, `wake`, `stepOnce`, and `stop` lifecycle controls; returning `false` from a frame callback puts the loop into `0 Hz` idle sleep and zeroes `callbackHz` / `submittedFps` telemetry immediately. Enforced 6-tier priority ordering (`input` → `experiment` → `primary` → `background` → `preview` → `decorative`) with `resolvePriorityFpsCap` so ambient backgrounds yield budget when a LAB experiment is actively running. Expanded `loop.test.ts` with 3 lifecycle & priority tests.
  - **Global & Feature Workloads Migrated**:
    - `BusProvider` (`src/lib/bus.tsx`): Added reactive property setters on `lens.target`, `tint`, `overdrive.on`, `pulse.value`, `calm.target`, `scroll.y`, and `fx.*` so external mutations wake the loop automatically while idle state sleeps at `0 Hz` with zero consumer API changes.
    - `Cursor` (`src/components/layout/Cursor.tsx`), `useParallax` (`src/lib/useParallax.ts`), `BackgroundCanvas` (`src/gfx/BackgroundCanvas.tsx`), `useShaderCanvas` / `ShaderPreview`, `Arsenal`, `SolarPlanet3D`, LAB experiments (`shaderExperiment`, `ParticleUniverse`, `GeometryEngine`, `SpatialGallery`), and LAB previews (`PortfolioBackdropsPreviews`, `MotionPreviews`, `DataGeometryPreviews`, `TypographyNavPreviews`) now share unified lifecycles, `dt` damping, and `0 Hz` idle / reduced-motion suspension (`useParallax` also skips loop creation completely on routes with zero `[data-depth]` nodes).
- **Verified Live Runtime Checks (`1440×900` Chromium + `node:test`)**:
  - **40 / 40** unit tests pass (`node:test`), `tsc --noEmit` 0 errors, `lint` 0 errors, clean production build.
  - Stationary `/` settles `custom-cursor` and `input-bus` cleanly to `state: "idle", running: false, cbHz: 0, fps: 0` (`activeWorkloads: 1`, `suspendedWorkloads: 2`, `transitions: 0`); pointer movement wakes them instantaneously.
  - Under `prefers-reduced-motion: reduce`, `background-canvas` renders the static nebula frame (visually verified against desktop baseline) and drops to `0 Hz` (`state: "idle", target: 0`), waking on-demand only on resize/quality/bus visual changes.
  - Multi-route traversal (`/` → `/lab/experiments` → `/lab/interfaces` → `/`) produced `0` uncaught `pageerror`s and confirmed `contexts: { webgl: 1, webgpu: 0, canvas2d: 0 }` on return (zero leaked loops or contexts).

### Entry 008 — Helios 0.2 Phase 3: Graphics, Shader & Context Resilience *(Verified)*
- **Goal**: Eliminate per-frame uniform allocations, apply visually identical shader branch/specialization optimizations, resolve the recurring StrictMode multi-context `Shader compile failed: null` warning, isolate Three.js GPU texture ownership per renderer, and harden WebGL context-loss and WebGPU device-loss recovery across every GPU surface.
- **Changes**:
  - **Zero-Allocation Uniform Packing & Pre-Sliced Views (`src/gfx/backgroundUniforms.ts`, `src/gfx/backgroundRenderers.ts`, `src/gfx/BackgroundCanvas.tsx`, `src/components/lab/previews/PortfolioBackdropsPreviews.tsx`)**: Replaced per-frame 52-float array literals and 6 `.subarray()` calls with in-place `packBackgroundUniforms` + pre-allocated `Float32Array` sub-views (`createBackgroundUniformViews`), packing `maxTrailStrength` into `u3.w` (`out[15]`). Added 3 unit tests (`src/gfx/backgroundUniforms.test.ts`).
  - **Visually Identical Shader Optimizations (`src/gfx/shaders/fragments.glsl.ts`, `src/gfx/shaders/background.wgsl.ts`, `src/gfx/ShaderPreview.tsx`)**: Added uniform-branch early skips in GLSL & WGSL when cursor lens (`u2.w <= 0.001`) or trail strength (`u3.w <= 0.001`) is negligible, compiled specialized single-mode fragment shaders (`buildPreviewFrag(mode)`) for each `ShaderPreview` card instead of a 5-mode uber-shader, and skipped the 4-octave dissolve `fbm` pass once `uReveal >= 1.1` and hover lensing when `uHover <= 0.001`.
  - **Root-Cause Fix for `Error: Shader compile failed: null` (`src/gfx/useShaderCanvas.ts`, `src/gfx/ShaderPreview.tsx`, `src/gfx/lab/shaderExperiment.tsx`, `src/gfx/lab/ParticleUniverse.tsx`, `src/gfx/lab/GeometryEngine.tsx`, `src/components/lab/previews/PortfolioBackdropsPreviews.tsx`)**: Diagnosed that `webgl.ts`'s `dispose()` called `WEBGL_lose_context.loseContext()` on React-owned `<canvas>` nodes reused during React StrictMode double-mount, returning an already-lost context on mount #2. Switched all WebGL canvas hosts to mount fresh imperative `<canvas>` elements inside `<div ref={hostRef}>` (removed on cleanup), completely eliminating the collision while keeping clean GPU slot release.
  - **Per-Renderer Three.js Texture Ownership (`src/components/lab/solarTextures.ts`, `src/components/lab/SolarPlanet3D.tsx`)**: Split `solarTextures.ts` so only CPU-side 2D `HTMLCanvasElement`s are cached globally while `createPlanetTextures(body, maxAnisotropy)` creates fresh per-renderer `THREE.CanvasTexture` handles with `markNeedsUpdate()` and `dispose()`, preventing cross-context WebGL texture sharing and leaks.
  - **WebGL Context-Loss & WebGPU Device-Loss Recovery (`src/gfx/contextRecovery.ts`, `src/gfx/webgl.ts`, `src/gfx/backgroundRenderers.ts`, `src/gfx/BackgroundCanvas.tsx`, `src/gfx/lab/SpatialGallery.tsx`)**: Built deterministic recovery policy (`createRecoveryPolicy` + 3 unit tests in `contextRecovery.test.ts`), guarded all WebGPU `await` boundaries against unmount cancellation (destroying leaked devices immediately), ignored intentional `'destroyed'` device loss, added 150ms bounded WebGPU retry → WebGL fallback, and wired `webglcontextlost` (`e.preventDefault()`, pause loop) / `webglcontextrestored` (rebuild programs/VBOs/textures, resume loop) across all WebGL and Three.js renderers. Left unreachable `HeroScene.tsx` / `sculpture.glsl.ts` untouched per plan.
- **Verified Live Runtime Checks (`1440×900` Chromium + `node:test`)**:
  - **46 / 46** unit tests pass (`node:test`), `tsc --noEmit` 0 errors, `lint` 0 errors, clean production build.
  - `0` pageErrors, `0` consoleErrors, and **`0` `Shader compile failed: null` warnings** across `/`, `/work`, `/lab/experiments`, and `/lab/interfaces`.
  - Live `WEBGL_lose_context` → `restoreContext()` injection on `background-canvas` transitioned cleanly from `state: "paused"` (`isLostDuring: true`) back to `state: "running"` (`isLostAfter: false`, `contexts.webgl: 1`).
  - Visually verified `/` clean hero, `/work` (3 visible specialized `ShaderPreview` cards, `contexts.webgl: 4`), all 5 `/lab/experiments` (`Liquid`, `Horizon`, `Particles`, `Geometry`, `Spatial Gallery`), and `/lab/interfaces` (`Saturn (3D Orbit)` via `SolarPlanet3D`, `contexts.webgl: 2`), returning to `/` with `contexts: { webgl: 1, webgpu: 0, canvas2d: 0 }`.

### Entry 009 — Helios 0.2 Phase 4: DOM, Layout, Observer & Compositing Efficiency *(Verified)*
- **Goal**: Eliminate scroll-time layout polling and transformed-rect parallax feedback drift, narrow broad `document.body` MutationObservers to `<main>`, batch `Hero` text-fit layout reads/writes, reduce `.grain` and hidden-drawer compositing overhead, and cut the `4800ms` first-visit blocking intro delay while preserving cinematic `reboot` replay.
- **Changes**:
  - **Pure Parallax & Font-Fit Math (`src/lib/parallaxMath.ts`, `src/lib/parallaxMath.test.ts`)**: Added `recoverUntransformedDocTop`, `computeParallaxOffset`, and `computeFittedFontSize` with 3 unit tests proving zero geometric feedback drift across 20 repeated re-measurements, exact viewport culling, and single-pass linear font scaling.
  - **Event-Driven Layout-Free Parallax (`src/lib/useParallax.ts`)**: Separated mount/resize layout reads (Phase 1) from scroll-time `style.translate` writes (Phase 2) using cached untransformed document coordinates — zero `getBoundingClientRect()` calls during scroll. Uses `observeScopedMatches` on `<main>` so lazy-mounted `[data-depth]` nodes wake parallax automatically while routes with zero `[data-depth]` nodes register zero listeners and zero loops.
  - **Scoped `<main>` Observers (`src/lib/domObserver.ts`, `src/lib/useInView.ts`, `src/pages/HomePage.tsx`, `src/components/layout/SubpageShell.tsx`, `src/pages/ProjectPage.tsx`)**: Replaced all three `document.body` MutationObservers that previously re-scanned the entire document on every UI mutation with `observeScopedMatches` inspecting only newly added/removed elements inside `<main>`, and consolidated duplicate section tint logic into shared `useSectionTint`.
  - **Batched `Hero` Text Fit & Compositing Audit (`src/components/sections/Hero.tsx`, `src/index.css`, `src/components/layout/FloatingDock.tsx`)**: Replaced `Hero`'s 3-pass reflow loop with a single batched read + write (`1px` accuracy: `1343px / 1344px`) plus optional optical-sizing refinement only when error exceeds `1.5px`. Shrunk `.grain` fixed compositor layer from `inset: -50%` (400% viewport area) to `inset: -6%` (125% area, -68% rasterized pixels) with `contain: strict` and `translate3d` keyframes. Scoped `FloatingDock` drawer `backdrop-blur-xl` to expanded state only.
  - **Responsive Intro Timing (`src/lib/introTiming.ts`, `src/lib/introTiming.test.ts`, `src/components/layout/PageTransition.tsx`)**: Reduced first-visit blocking hold from `4800ms` → `900ms` (`220ms` repeat visit, `180ms` route hold), added `0ms` `?autostart=1` & reduced-motion bypass, and preserved the full `2400ms` cinematic replay for explicit terminal `reboot`.
- **Real Defect Caught & Fixed During Browser Verification**:
  - *`sp:reboot` suppressed on `?autostart=1` URLs*: Round 1 Chromium test caught `resolveIntroHoldMs` returning `0ms` when both `isReboot: true` and `autostart: true` were active. **Fix**: Reordered precedence in `src/lib/introTiming.ts` (`reducedMotion` → `isReboot` → `autostart`) and expanded `introTiming.test.ts`; Round 2 confirmed `rebootVisibleAt300: true`, `rebootStillCinematicAt1500: true`, and `firstVisitVisibleMs: 1623ms`.
- **Verified Live Runtime Checks (`1440×900` Chromium + `node:test`)**:
  - **51 / 51** unit tests pass (`node:test`), `tsc --noEmit` 0 errors, `lint` 0 errors, clean production build.
  - `0` pageErrors / consoleErrors across `/`, `/about`, `/work`, `/lab/experiments`, `/`; `contexts: { webgl: 1, webgpu: 0, canvas2d: 0 }` on return to `/`.
  - Updated `DESIGN_SYSTEM_SNAPSHOT.md` audit notes to stay synchronized with completed Helios 0.2 Phases 0–4.

### Entry 010 — Helios 0.2 Phase 5: Leaner Asset & Chunk Delivery *(Verified)*
- **Goal**: Decouple `Navbar` and metadata-only consumers from static imports of all 8 planetary JPEG textures (5.21 MB), migrate planetary artwork to dual-tier WebP variants (compact horizon/menu vs. full LAB resolution), prune confirmed unreachable code/assets and unused `@react-three/fiber`, and record exact before/after payload metrics.
- **Changes**:
  - **Pure Metadata vs. Lazy WebP Loader Split (`src/gfx/planets/planetMetadata.ts`, `src/gfx/planets/planetMetadata.test.ts`, `src/gfx/planets/planetTextures.ts`)**: Separated pure planetary metadata (`PLANET_ORDER`, `PLANETS`, `resolvePlanetTextureTier`) with zero image imports from per-planet dynamic `import()` WebP loaders (`loadPlanetTextureUrl`, `getCachedPlanetTextureUrl`). Added 2 unit tests verifying tier selection and metadata invariants.
  - **Dual-Tier WebP Planet Pipeline (`src/assets/images/planets/*.webp`)**: Converted all 8 legacy planet JPEGs (`5,210.53 kB`) into 16 dual-tier WebP files (`902.79 kB` total, **-82.7%**): 8 `compact` variants (`512×512`, Saturn `688×384`, q82 = `204.55 kB` combined) and 8 `full` variants (`1024×1024`, Saturn `1376×768`, q84 = `698.24 kB` combined). Each asset compiles to a tiny `0.06 kB` Vite dynamic chunk so routes fetch only the planet(s) they render.
  - **Viewport-Gated Loading & Lazy Menu Planet (`src/gfx/planets/PlanetSphere.tsx`, `src/components/layout/Navbar.tsx`, `src/components/lab/previews/PortfolioBackdropsPreviews.tsx`)**: Added `quality?: 'auto' | 'compact' | 'full'` to `PlanetSphere` and `HorizonPlanet`; `Navbar` now mounts `<PlanetSphere quality="compact" />` only when `menuOpen === true` (zero planet bytes on `/` until Menu opens), while LAB showcases explicitly pass `quality="full"` (`1024×1024`). Migrated all 8 metadata-only consumers (`ChapterEyebrow`, `Arsenal`, `LazySection`, `LabComponentPreviews`, `PortfolioBackdropsPreviews`, `config/lab/types.ts`, `solarSystem.ts`, `backgroundsAndMotion.ts`) to `planetMetadata`.
  - **Dead Code, Asset & Dependency Pruning (`package.json`, `src/gfx/`, `src/assets/images/`)**: Removed unused `@react-three/fiber` from `package.json`, deleted unreachable `src/gfx/HeroScene.tsx` and `src/gfx/shaders/sculpture.glsl.ts`, deleted 5 unreferenced legacy JPGs (`2,933.58 kB` combined: `portfolio_og_share_*.jpg` and 4 `project_*.jpg`), and removed the 8 superseded `planet_*.jpg` originals (`5,210.53 kB`). Kept `LazySection.tsx` (re-exported by `src/design-system/index.ts`).
- **Before vs. After Route & Bundle Payload (`npm run build`)**:
  - `src/assets/images/` total footprint: `8,144.11 kB` → `902.79 kB` (**-88.9%**)
  - `dist/assets/` planet texture total: `5,210.53 kB` (8 JPEGs) → `902.79 kB` (16 dual-tier WebPs, **-82.7%**)
  - `/` (Homepage, menu closed): `852.58 kB` (`planet_sun_corona.jpg`) → **`0 kB`** (**-100%**)
  - `/` (Opening Menu): `852.58 kB` → **`55.39 kB`** (`sun-sm.webp`, **-93.5%**)
  - `/work`: `609.24 kB` (`planet_mars_frontier.jpg`) → **`21.50 kB`** (`mars-sm.webp`, **-96.5%**)
  - `/about`: `1,363.46 kB` (`mercury` + `earth` JPEGs) → **`66.07 kB`** (`mercury-sm.webp` + `earth-sm.webp`, **-95.2%**)
  - `/lab/interfaces?item=portfolio-sun`: `852.58 kB` → **`167.58 kB`** (`sun.webp` full 1024px, **-80.3%**)
  - JS/CSS chunks: `index.js` `232.07 kB` (`65.84 kB` gzip), `vendor-react` `358.42 kB` (`110.63 kB` gzip), `vendor-gsap` `114.55 kB` (`45.32 kB` gzip), `vendor-icons` `9.71 kB` (`3.63 kB` gzip), `vendor-three` `477.38 kB` (`120.78 kB` gzip, lazy LAB-only), `LabPage` `184.00 kB` (`33.91 kB` gzip), `labLibrary` `125.66 kB` (`38.66 kB` gzip), `index.css` `95.83 kB` (`17.28 kB` gzip). `crawlerPages` docs (`llms.txt`, `llms-full.txt`, `components.json`, `design-system.json`) emitted cleanly.
- **Verified Live Runtime Checks (`1440×900` Chromium + `node:test`)**:
  - **53 / 53** unit tests pass (`node:test`), `tsc --noEmit` 0 errors, `lint` 0 errors, `npm run build` PASS (`8.46s`).
  - Headless Chromium network & visual check confirmed `0` pageErrors, `0` consoleErrors, `0` 404s; `/` closed menu fired `0` planet requests; opening Menu fetched only `sun-sm.webp` (`512×512`); `/work` fetched only `mars-sm.webp` (`512×512`, crisp render verified); `/about` fetched only `mercury-sm.webp` & `earth-sm.webp` (`512×512`); `/lab/interfaces?item=portfolio-sun` fetched full-res `sun.webp` (`1024×1024`, crisp corona render verified).
  - Updated `HELIOS_0.2_PLAN.md` and `DESIGN_SYSTEM_SNAPSHOT.md` to stay synchronized with completed Phases 0–5.

### Entry 011 — Helios 0.2 Phase 6: Helios Observatory (`debug perf`) *(Verified)*
- **Goal**: Build an opt-in, zero-overhead-when-closed Helios Observatory panel toggled from the `~/invi` terminal (`debug perf`), powered by the Phase 1 `perfStore` telemetry store, displaying active backend, quality mode/tier, callback Hz vs. submitted FPS, frame interval mean/p95, CPU submit ms, active/suspended workloads, context counts, visibility, motion preference, and governor transitions with explicit provenance tags (`MEASURED`, `DERIVED`, `UNAVAILABLE`).
- **Changes**:
  - **Pure Observatory View-Model & Parser (`src/lib/perfObservatory.ts`, `src/lib/perfObservatory.test.ts`, `src/lib/perf.ts`)**: Created `buildObservatoryViewModel`, `classifyWorkloadPacing`, `formatTerminalPerfSummary`, and `parseDebugPerfCommand` with 4 new `node:test` unit tests verifying command parsing, pacing states (`suspended`, `capped`, `on-target`, `below-target`), and strict separation of `MEASURED`, `DERIVED`, and `UNAVAILABLE` metrics. Added `getListenerCount()` to `perfStore`.
  - **Lazy Zero-Overhead Helios Observatory UI (`src/components/ui/PerfObservatory.tsx`, `src/components/ui/Terminal.tsx`)**: Created a Helios-native obsidian/violet/monospace instrument panel (`PerfObservatory`, lazily code-split into a `23.25 kB` / `3.50 kB` gzip chunk) mounted ONLY when `observatoryOpen === true`. Uses a gentle 350ms `perfStore.getVersion()` dirty-check poll when open (preventing per-frame React re-renders), and exposes Compact/Expand, Freeze/Live, Copy JSON, and Close controls. Unmounting leaves `0` DOM nodes, `0` intervals, and `0` telemetry subscribers.
  - **Terminal Integration (`src/lib/terminalCommands.ts`)**: Added `debug perf [on|off|toggle|snapshot]`, Tab autocomplete for `debug`, updated `help`, and upgraded `stats`/`fps`/`renderer`/`gpu` to print the honest provenance-tagged telemetry readout directly from `perfStore`.
- **Visual Polish Caught During Chromium Review**:
  - Round 1 caught vertical height/opacity bleed when Terminal and Observatory overlapped; tightened `max-h` and elevated background opacity to `bg-obsidian/[0.98]`.
  - Round 2 caught `"HELIOS OBSERVATORY"` truncating to `"HELIOS OBSERVAT…"` at `420px` width; widened panel to `min(448px, calc(100vw - 1.5rem))` with `0.18em` tracking so the full title fits cleanly.
- **Verified Live Runtime Checks (`1440×900` Chromium + `node:test`)**:
  - **57 / 57** unit tests pass (`node:test`), `tsc --noEmit` 0 errors, `lint` 0 errors, `npm run build` PASS (`8.26s`).
  - Headless Chromium confirmed `0` pageErrors, `0` consoleErrors, `0` DOM nodes and `0` `ui/PerfObservatory.tsx` network requests before `debug perf`, live cross-route tracking (`GL 1` on `/` → `GL 3` + `shader-canvas-2` on `/work`), live governor transition logging (`04 · GOVERNOR TRANSITIONS (2)`), honest `GPU Frame Time: N/A [UNAVAILABLE]` display, working Compact/Expand and Freeze/Live toggles, and clean `0`-node unmount on `debug perf off`.
  - Updated `HELIOS_0.2_PLAN.md` and `DESIGN_SYSTEM_SNAPSHOT.md` to stay synchronized with completed Phases 0–6.

### Entry 012 — Helios 0.2 Phase 7: Design-System Integrity & Documentation *(Verified — Roadmap Complete)*
- **Goal**: Deduplicate Helios design tokens across `src/index.css`, `tailwind.config.js`, `src/design-system/tokens.ts`, and `src/gfx/planets/planetMetadata.ts` without visual changes; verify LAB previews, generated TSX snippets, and `crawlerPages` docs stay synchronized; update `DESIGN_SYSTEM_SNAPSHOT.md`; and add a root `README.md` covering setup, architecture boundaries, validation, and real-hardware profiling.
- **Changes**:
  - **Single Canonical Token Source (`src/design-system/canonical.js`, `src/design-system/canonical.d.ts`, `tailwind.config.js`, `src/design-system/tokens.ts`, `src/gfx/planets/planetMetadata.ts`, `src/index.css`)**: Consolidated all 27 RGB channel triplets, 8 planetary accents, 3 font stacks, 2 easing curves, and layout constants into `canonical.js`. Wired `tailwind.config.js`, `tokens.ts` (computing hex values via `rgbChannelToHex`), and `planetMetadata.ts` directly to it, and exposed portable `--helios-*`, `--font-*`, and `--ease-*` semantic aliases on `:root` in `src/index.css`.
  - **Export Snippet & Crawler Fixes (`src/pages/DesignSystemPage.tsx`, `crawler.config.ts`)**: Fixed missing outer string quotes around `typography.display/sans/mono` in `DesignSystemPage.tsx`'s copyable TypeScript token export (`tsTokenSnippet`), and added `.webp` loader support in `crawler.config.ts`.
  - **Automated Parity Tests (`src/design-system/tokens.test.ts`)**: Added 4 `node:test` assertions verifying 1:1 parity between `src/index.css` `:root` RGB channels and `canonical.js`, presence of every published `heliosSwatches` `--helios-*` variable on `:root`, Tailwind ↔ `designTokens` alignment, and `PLANETS` ↔ `CANONICAL_PLANETARY_ACCENTS` parity.
  - **Root Documentation (`README.md`, `DESIGN_SYSTEM_SNAPSHOT.md`, `HELIOS_0.2_PLAN.md`)**: Authored root `README.md` detailing clear boundaries between personal portfolio content, reusable Helios foundations, and experimental LAB modules, plus setup, validation commands, agent docs, and a dedicated real-hardware GPU & Core Web Vitals profiling guide.
- **Verified Live Runtime Checks (`1440×900` Chromium + `node:test` + Docs Audit)**:
  - **61 / 61** unit tests pass (`node:test`), `tsc --noEmit` 0 errors, `lint` 0 errors, `npm run build` PASS (`8.45s`).
  - Docs parity check verified `dist/components.json` (`67` unique items, `0` empty code exports), `dist/llms-full.txt` (`0` missing component names), `dist/design-system.json` (`#060609`, `9` swatches), and all `10` docs in `dist/docs/`.
  - Headless Chromium on `/lab/design-system` confirmed `0` errors, crisp Jupiter WebP horizon, and live computed `--helios-canvas: rgb(6 6 9)`, `--helios-surface: rgb(13 12 19)`, `--helios-fg: rgb(240 236 230)`, `--helios-accent: rgb(185 157 255)`, and `--ease-expo: cubic-bezier(0.16, 1, 0.3, 1)`.
  - **Helios 0.2 Roadmap Status**: All 8 phases (**Phases 0–7**) completed, verified, and logged.

### Entry 013 — Home Page 4-Act Proof-First Restructure (`/` Deduplication & Lab Portal) *(Verified)*
- **Goal**: Audit `/` against elite individual Awwwards-caliber portfolios (Snellenberg, Benoist, Freiberg, Coursey, Herasymenko), eliminate duplicated work/bio/CTA repetition on the main page, move proof ahead of philosophy, and surface the Helios Component Library & Lab directly on `/`.
- **Diagnosis Fixed**:
  - Removed back-to-back duplication where **Vent** and **Shopify/CodeSaathi** appeared in `HomeFeaturedProjects` and immediately again inside `HomeJourney` (`Vent` expanded by default).
  - Removed split `/about` CTAs (`HomeHighlights` + unnumbered `HomeJourney`), missing `04 /` section numbering, repeated availability copy between Hero and Contact, duplicate `~/invi` terminal trigger above the Footer, and 3× repetitive `"Generative visual study · Not a product screenshot"` stamps on project cards.
- **Changes**:
  - **Lightweight Home Config (`src/config/home.ts`, `src/config/home.test.ts`)**: Added `HOME_FEATURED_SLUGS` (`['weeber', 'nox', 'shader-laboratory']`), `getHomeFeaturedProjects()`, and `homeCraftPortals` (3 LAB portals without importing heavy LAB bundles into the `/` entry chunk) plus 2 `node:test` unit tests.
  - **Act 01 → 02 → 03 → 04 Sequence (`src/pages/HomePage.tsx`, `src/components/sections/Hero.tsx`, `HomeFeaturedProjects.tsx`, `HomeCraft.tsx`, `HomeCompactContact.tsx`)**:
    - `01 / Signal` (`Hero`): Pointed `Scroll to explore` directly to `#work`.
    - `02 / Selected work` (`HomeFeaturedProjects`): Promoted immediately after Hero with **Vent**, **Nox**, and live **Shader Laboratory**; consolidated the procedural-plate note into one editorial header caption and tightened card metadata (`role · period` + `Open dossier →`).
    - `03 / Approach & The Lab` (`HomeCraft`): Replaced `HomeHighlights.tsx` and `HomeJourney.tsx` (deleted) with a focused 2-sentence thesis, single `/about` and `/lab/design-system` links, a hairline-ruled 3-column LAB index (`/lab/interfaces`, `/lab/ai`, `/lab/experiments`), and a quiet `Off-duty lenses` signature strip.
    - `04 / Next conversation` (`HomeCompactContact`): Updated eyebrow to `04 /`, removed repeated availability line and duplicate `~/invi` button, and added `RollingText` to the primary CTA.
- **Visual Polish Caught During Chromium Review**:
  - Round 1 caught `data-animate` on individual `<li>` columns in `HomeCraft` causing vertical `border-l` hairlines to protrude ~12px below `<ol>`'s bottom rule during GSAP scroll scrub, and missing whitespace before `<br />` in display headings for screen-reader text. Moved `data-animate` onto `<ol>` and added explicit spaces before `<br />`; Round 2 confirmed razor-flush grid alignment.
- **Verified Live Runtime Checks (`1440×900` + `390×844` Chromium + `node:test`)**:
  - **63 / 63** unit tests pass (`node:test`), `compile_applet` + `lint_applet` 0 errors.
  - Headless Chromium verified `4` sequential sections (`hero`, `work`, `craft`, `contact`), `Vent` appearing once on `/`, working `ProjectOverlay` open/close, live `/lab/ai` portal navigation, intact `/about` experience ledger, `0` horizontal overflow on desktop and mobile (`390×844`), and `0` console/page errors.

