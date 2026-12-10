# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student); primary identity: **AI engineer with broader software skills**. Audience: recruiters, peers, design-savvy tech.
- Full working site; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page (Experiments, AI Explorations, Interface Collection, Behind the Portfolio + overview screen). Finished projects in Work; demos/studies in LAB with finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk.
- **Liveliness directive (user):** site must feel active — scroll-driven storytelling, interactive working canvas (run a signal, inspect pipeline stages), expandable experience stories. Motion reveals thinking, not decoration.
- **Hero (user-driven):** hero sells visually, not textually. Banner doubles as full-screen loading/intro. **"RUSHIKESH PAWAR" edge-to-edge, one uninterrupted line near hero bottom** (fit-to-width, no cropped letters, verified narrow screens). Small line above: "AI Engineer · Software Developer · MCA Student". Upper space = pointer-reactive "signal field" (fine connected lines, iridescent form); static fallback for touch. Scroll: artwork stretches/recedes, no scroll trapping; discreet "View my work". No planets, floating cards, fake screens, dashboard controls.
- Tight header-to-hero spacing per user. **User re-flagged desktop overflow: full-screen desktop viewport caused the name to spill below the fold; fix = minimize/clear header and hero top padding, artwork flexes/shrinks (no fixed min-height) so name + bottom info always fit within the viewport.**
- Projects: strongest AI project larger/distinctive; real screenshots or clearly labelled sketches; each shows contribution + one meaningful decision; varied layouts. LAB invitation on homepage compact; Contact ("Establish Connection") ends with personal invitation.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in discoverable moments.
- Discovery ambient/mysterious, never gamified (no achievement counters/checklists).
- First-person voice; progressive disclosure — concise at first view, depth on interaction.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial, incl. oversized hero name), Inter (technical), JetBrains Mono (terminal, experiment params).
- **Motion central:** scroll reveals/parallax site-wide; interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve; reading-progress line.
- Chrome: minimal nav; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; localStorage-gated first-visit intro, `reboot` replays.
- **Loading/transition system (user-directed, implemented):** one shared platinum-white banner. First-visit opener ~5.5s with animated loading line, lifts bottom→top. **Page wipes on all routing:** banner slides down, brief hold, slides up to reveal destination once content ready; covers back/forward nav; same-page actions skip wipe; reduced-motion minimal variant; rapid-nav guards; scroll positions preserved.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise.
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements) — user explicitly flagged static tables.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Intro/loading banner is one unified system (opener + universal page wipes); reveal only when destination content ready.
- **Hero desktop-fit fix (implemented):** reduced header-to-hero gap, removed artwork's fixed desktop min-height so it yields to the name; ensures name and bottom info fit full desktop viewport. Not yet visually verified by user.
- **SEO/AI discoverability (implemented):** generated `sitemap.xml`, `robots.txt`, `llms.txt`, page-specific metadata, readable summaries + nav links for all 15 pages for non-JS crawlers; regenerated at publish. Doesn't guarantee indexing/citations.
- All preferences in localStorage; no backend. Production build and TS checks pass.

## Open questions & assumptions

- Browser verification still needed for: intro/wipe timing feel, rapid-navigation behavior, **hero name fit on full desktop screens after padding/min-height fix, plus mobile widths**.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- LAB page details pending: routing approach, overview layout, nav updates; Mental OS placement in LAB + About invitation link not built.
- Awaiting real bio, project details, social links (placeholders in use).
- Runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested.
- SEO additions not yet browser-verified; republish needed for sitemap/robots/llms.txt to go live.