# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student); primary identity: **AI engineer with broader software skills**. Audience: recruiters, peers, design-savvy tech.
- Full working site; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page (Experiments, AI Explorations, Interface Collection, Behind the Portfolio + overview screen). Finished projects in Work; demos/studies in LAB with finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk.
- **Liveliness directive (user):** site must feel active — scroll-driven storytelling, interactive working canvas (run a signal, inspect pipeline stages), expandable experience stories. Motion reveals thinking, not decoration.
- **Hero (user-driven):** hero sells visually, not textually. Banner doubles as full-screen loading/intro. **"RUSHIKESH PAWAR" edge-to-edge, one uninterrupted line near hero bottom** (fit-to-width, no cropped letters, verified narrow screens). Small line above: "AI Engineer · Software Developer · MCA Student". Upper space = pointer-reactive "signal field" (fine connected lines, iridescent form); static fallback for touch. Scroll: artwork stretches/recedes, no scroll trapping; discreet "View my work". No planets, floating cards, fake screens, dashboard controls.
- Projects: strongest AI project larger/distinctive; real screenshots or clearly labelled sketches; each shows contribution + one meaningful decision; varied layouts.
- **Pages are self-dedicated (user):** each page serves its own purpose only — no LAB promotion on Home, About, or project pages; LAB stays in main navigation and cross-navigates within its own sections.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in discoverable moments.
- Discovery ambient/mysterious, never gamified (no achievement counters/checklists).
- First-person voice; progressive disclosure — concise at first view, depth on interaction.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial, incl. oversized hero name), Inter (technical), JetBrains Mono (terminal, experiment params).
- **Motion central:** scroll reveals/parallax site-wide; interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve; reading-progress line.
- Chrome: minimal nav; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; localStorage-gated first-visit intro, `reboot` replays.
- **Loading/transition system:** one shared platinum-white banner. First-visit opener ~5.5s with animated loading line, lifts bottom→top. **Page wipes on all routing:** banner slides down, brief hold, slides up once content ready; covers back/forward nav; same-page actions skip wipe; reduced-motion minimal variant; rapid-nav guards; scroll positions preserved.
- **Contextual banner text (user-directed):** opening banner shows the destination's title/caption (e.g. "LAB", "Selected Work"), not generic text.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths.
- **LAB previews (user-directed):** background previews show artwork only by default; toggle switches to sample-text overlay view; choice persists; descriptions/controls outside artwork.
- **LAB list state (user-directed):** selected category persists when opening an item and returning; preserve category, search, list position; sensible default for direct links.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise.
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements).

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Intro/loading banner is one unified system (opener + universal page wipes); reveal only when destination content ready.
- **Hero desktop-fit fix (implemented):** reduced header-to-hero gap, artwork no fixed desktop min-height; ensures name and bottom info fit full desktop viewport. Not yet visually verified by user.
- **SEO/AI discoverability (implemented):** generated `sitemap.xml`, `robots.txt`, `llms.txt`, page metadata, readable summaries + nav links for all 15 pages for non-JS crawlers; regenerated at publish.
- All preferences in localStorage; no backend. Production build and TS checks pass.
- **Project rename (user):** "Weeber" → **"Vent"** everywhere (names, descriptions, captions, search, addresses with old links preserved).
- **LAB reuse direction (user confirmed):** examples are **freely reusable** (personal + commercial) — reuse permission settled. New goal: LAB should demonstrate **efficient, fast-loading design** — rich visuals without unnecessary browser workload. Plan: (1) add clear reuse permission, MIT-style licence with copyright retained, separating original work from third-party resources; (2) measure load/responsiveness/workload before judging (representative examples, demanding artwork, hidden/idle effects); (3) reduce waste — render only visible examples, stop offscreen effects, lighter drawing methods where appearance holds, quality limits, useful reduced-motion/unsupported fallbacks; (4) portability — identify external dependencies, self-contained copies, separate reusable foundations from personal branding, honest **Lightweight / Adaptive / Demanding** labels backed by measurement; (5) focused readiness report with a small dependable first collection, verified in a minimal standalone setting. Cost should be intentional and explainable, not removed.

## Open questions & assumptions

- **Vent rename:** name-only, or includes changed description/contribution text? Awaiting user answer.
- **LAB fixes pending implementation/verification:** text-overlay toggle behaviour, category persistence, full performance/portability audit; phones get a curated subset rather than full collection; check keyboard access, preview switching failure recovery, favourites/search edge cases.
- Browser verification still needed for: intro/wipe timing feel, rapid-navigation behaviour, contextual banner text correctness, hero name fit on full desktop screens + mobile widths.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- Awaiting real bio, project details, social links (placeholders in use).
- Runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested.
- SEO additions not yet browser-verified; republish needed for sitemap/robots/llms.txt to go live.
- Reusability unknowns: several LAB backgrounds depend on portfolio-specific artwork helpers/styling — self-containment per example unverified; design system documentation split (personal brand vs reusable foundations) not yet done; per-example performance measurements not yet taken.