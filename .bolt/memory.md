# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student); primary identity: **AI engineer with broader software skills**. Audience: recruiters, peers, design-savvy tech.
- Full working site; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page (Experiments, AI Explorations, Interface Collection, Behind the Portfolio + overview screen). Finished projects in Work; demos/studies in LAB with finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk.
- **Liveliness directive (user):** site must feel active — scroll-driven storytelling, interactive working canvas, expandable experience stories. Motion reveals thinking, not decoration.
- **Hero (user-driven):** hero sells visually, not textually. Banner doubles as full-screen loading/intro. **"RUSHIKESH PAWAR" edge-to-edge, one uninterrupted line near hero bottom** (fit-to-width, verified narrow screens). Line above: "AI Engineer · Software Developer · MCA Student". Upper space = pointer-reactive "signal field"; static fallback for touch. Scroll: artwork stretches/recedes, no scroll trapping; discreet "View my work". No planets, floating cards, fake screens, dashboard controls.
- Projects: strongest AI project larger/distinctive; real screenshots or clearly labelled sketches; each shows contribution + one meaningful decision; varied layouts.
- **Pages are self-dedicated (user):** each page serves its own purpose only; LAB stays in main navigation and cross-navigates within its own sections.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in discoverable moments.
- Discovery ambient/mysterious, never gamified. First-person voice; progressive disclosure.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial, incl. oversized hero name), Inter (technical), JetBrains Mono (terminal, experiment params).
- **Motion:** scroll reveals/parallax site-wide; interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve; reading-progress line.
- Chrome: minimal nav; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; localStorage-gated first-visit intro, `reboot` replays.
- **Loading/transition system:** one shared platinum-white banner. First-visit opener ~5.5s, lifts bottom→top. **Page wipes on all routing** (down, hold, up); covers back/forward; same-page actions skip; reduced-motion variant; rapid-nav guards; scroll preserved.
- **Contextual banner text (user-directed):** wipe banner shows destination's title/caption, not generic text.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths.
- **LAB previews (user-directed):** background previews show artwork only by default; toggle switches to sample-text overlay; choice persists; descriptions/controls outside artwork.
- **LAB list state (user-directed):** selected category persists when opening an item and returning; preserve category, search, list position.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise.
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements).

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Intro/loading banner is one unified system; reveal only when destination content ready.
- **Hero desktop-fit fix (implemented):** reduced header-to-hero gap, no fixed desktop min-height; not yet visually verified by user.
- **SEO (implemented):** generated `sitemap.xml`, `robots.txt`, `llms.txt`, page metadata, non-JS-crawler summaries/links for all 15 pages; regenerated at publish.
- All preferences in localStorage; no backend. Production build and TS checks pass.
- **Project rename (user):** "Weeber" → **"Vent"** everywhere (names, descriptions, captions, search; old links preserved).
- **LAB reuse direction (user confirmed + implementation started):** LAB examples are **freely reusable** (personal + commercial). Implemented so far: free reuse permission with third-party exclusions and setup warnings added for original LAB/Helios code. Remaining plan: isolate copied examples from portfolio helpers; measure load/responsiveness/workload before judging; render only visible examples, stop offscreen effects, quality limits, reduced-motion/unsupported fallbacks; self-contained copies; separate reusable foundations from personal branding; honest **Lightweight / Adaptive / Demanding** labels backed by measurement; focused readiness report with small dependable first collection verified standalone. Cost should be intentional and explainable, not removed.
- **Performance work (implemented):** background previews load on demand; nebula animation suspends offscreen/in hidden tabs, respects reduced motion, targets 30 fps; type mismatch in deferred-loading check fixed; checks pass. No unsupported speed labels claimed.

## Open questions & assumptions

- **Vent rename:** name-only, or includes changed description/contribution text? Awaiting user answer.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- Awaiting real bio, project details, social links (placeholders in use).
- **LAB pending:** text-overlay toggle behaviour verification, category persistence check, full performance/portability audit; standalone isolation of examples from portfolio helpers; real-device performance measurements; phones get curated subset; keyboard access, preview-switch failure recovery, favourites/search edge cases.
- Browser verification still needed: intro/wipe timing, rapid navigation, contextual banner text, hero name fit on full desktop + mobile.
- Runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested.
- SEO additions not browser-verified; republish needed for sitemap/robots/llms.txt to go live.
- Design system documentation split (personal brand vs reusable foundations) not yet done.