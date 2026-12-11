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
- **Agent-readable design system:** LAB/design-system docs consumable by browserless agents — docs generated from the same configs that render the site so content can't drift; point coding agents at docs via AGENTS.md-style pointers.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in discoverable moments.
- Discovery ambient/mysterious, never gamified. First-person voice; progressive disclosure.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial, incl. oversized hero name), Inter (technical), JetBrains Mono (terminal, experiment params).
- **Motion:** scroll reveals/parallax site-wide; interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve; reading-progress line.
- Chrome: minimal nav; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; localStorage-gated first-visit intro, `reboot` replays.
- **Loading/transition system:** one shared platinum-white banner. First-visit opener ~5.5s, lifts bottom→top. **Page wipes on all routing** (down, hold, up); covers back/forward; same-page actions skip; reduced-motion variant; rapid-nav guards; scroll preserved. Wipe banner shows destination's title/caption, not generic text.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths. Background previews show artwork only by default; toggle switches to sample-text overlay; choice persists. Selected LAB category persists when opening an item and returning (preserve category, search, list position).
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise.
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements).
- Core tokens: base `#060609`, violet accent `#b99dff`, warm gold `#e8b36d`, ivory `#f0ece6` — now exposed as machine-readable tokens.
- **Switch component pattern (settled):** compact pill (~36×20) with vertically centred dot sliding between on/off ends; invisible 44px hit target preserved; settings panel already matched this — LAB panel was the outlier.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Intro/loading banner is one unified system; reveal only when destination content ready.
- **Hero desktop-fit fix (implemented):** reduced header-to-hero gap, no fixed desktop min-height; not yet visually verified by user.
- **SEO (implemented):** generated `sitemap.xml`, `robots.txt`, `llms.txt`, page metadata, non-JS-crawler summaries/links for all 15 pages; regenerated at publish.
- All preferences in localStorage; no backend. Production build, typecheck, and lint pass.
- **Project rename (user):** "Weeber" → **"Vent"** everywhere (names, descriptions, captions, search; old links preserved).
- **LAB reuse direction (user confirmed + partially implemented):** LAB examples are **freely reusable** (personal + commercial). Implemented: free reuse permission with third-party exclusions and setup warnings. Remaining: isolate copied examples from portfolio helpers; measure load/responsiveness/workload; render only visible examples, stop offscreen effects, quality limits, reduced-motion/unsupported fallbacks; self-contained copies; separate reusable foundations from personal branding; honest **Lightweight / Adaptive / Demanding** labels backed by measurement; small dependable first collection verified standalone.
- **Performance work (implemented):** background previews load on demand; nebula suspends offscreen/in hidden tabs, respects reduced motion, targets 30 fps; deferred-loading type mismatch fixed. No unsupported speed labels claimed.
- **Agent-docs generator (implemented):** extends existing crawler generator; emits `llms.txt` index, `llms-full.txt`, per-category Markdown under `/docs/`, `design-system.json`, `components.json` (with honest `requiresPortfolioHelpers` flag), and enriched LAB page HTML with real content (component lists, tokens, principles) so curl returns docs, not loading shell. `AGENTS.md` pointer file added. Technical note: Vite's config loader ignores project aliases, so docs generation runs at `closeBundle` — a data entry is bundled with esbuild (`@/` alias injected, image loader set) and evaluated; single source of truth stays in LAB configs.
- Static files only — no MCP server or extra server for now; docs distinguish example controls from component props; unverified info marked explicitly.

## Open questions & assumptions

- **Vent rename:** name-only, or includes changed description/contribution text? Awaiting user answer.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- Awaiting real bio, project details, social links (placeholders in use).
- **LAB pending:** text-overlay toggle behaviour verification, category persistence check, full performance/portability audit; standalone isolation of examples from portfolio helpers; real-device measurements; phones get curated subset; keyboard access, preview-switch failure recovery, favourites/search edge cases.
- Browser verification still needed: intro/wipe timing, rapid navigation, contextual banner text, hero name fit on full desktop + mobile.
- Runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested.
- SEO additions not browser-verified; republish needed for sitemap/robots/llms.txt to …