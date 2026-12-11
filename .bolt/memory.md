# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student); primary identity: **AI engineer with broader software skills**. Audience: recruiters, peers, design-savvy tech.
- Full working site; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page (Experiments, AI Explorations, Interface Collection, Behind the Portfolio + overview screen). Finished projects in Work; demos/studies in LAB with finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk.
- **Liveliness directive (user):** site must feel active — scroll-driven storytelling, interactive working canvas (run a signal, inspect pipeline stages), expandable experience stories. Motion reveals thinking, not decoration.
- **Hero (user-driven):** hero sells visually, not textually. Banner doubles as full-screen loading/intro. **"RUSHIKESH PAWAR" edge-to-edge, one uninterrupted line near hero bottom** (fit-to-width, no cropped letters, verified narrow screens). Small line above: "AI Engineer · Software Developer · MCA Student". Upper space = pointer-reactive "signal field" (fine connected lines, iridescent form); static fallback for touch. Scroll: artwork stretches/recedes, no scroll trapping; discreet "View my work". No planets, floating cards, fake screens, dashboard controls.
- Projects: strongest AI project larger/distinctive; real screenshots or clearly labelled sketches; each shows contribution + one meaningful decision; varied layouts.
- **Pages are self-dedicated (user):** each page serves its own purpose only — no LAB promotion/invitations repeated on Home, About, or project pages; LAB stays in main navigation and cross-navigates within its own sections.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in discoverable moments.
- Discovery ambient/mysterious, never gamified (no achievement counters/checklists).
- First-person voice; progressive disclosure — concise at first view, depth on interaction.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial, incl. oversized hero name), Inter (technical), JetBrains Mono (terminal, experiment params).
- **Motion central:** scroll reveals/parallax site-wide; interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve; reading-progress line.
- Chrome: minimal nav; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; localStorage-gated first-visit intro, `reboot` replays.
- **Loading/transition system:** one shared platinum-white banner. First-visit opener ~5.5s with animated loading line, lifts bottom→top. **Page wipes on all routing:** banner slides down, brief hold, slides up to reveal destination once content ready; covers back/forward nav; same-page actions skip wipe; reduced-motion minimal variant; rapid-nav guards; scroll positions preserved.
- **Contextual banner text (user-directed):** opening banner shows the destination's title/caption (e.g. "LAB", "Selected Work", "About"), not generic "personal portfolio" text; generic portfolio captions removed site-wide.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths.
- **LAB previews (user-directed):** background previews show artwork only by default, no text overlay; a toggle button switches to sample-text overlay view; choice persists across preview switches; descriptions/controls outside artwork.
- **LAB list state (user-directed):** selected category must persist when opening an item and returning — no reset to "All"; preserve category, search, and list position; sensible default for directly opened item links.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise.
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements) — user explicitly flagged static tables.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Intro/loading banner is one unified system (opener + universal page wipes); reveal only when destination content ready; banner text is destination-specific.
- **Hero desktop-fit fix (implemented):** reduced header-to-hero gap, removed artwork's fixed desktop min-height so it yields to the name; ensures name and bottom info fit full desktop viewport. Not yet visually verified by user.
- **SEO/AI discoverability (implemented):** generated `sitemap.xml`, `robots.txt`, `llms.txt`, page-specific metadata, readable summaries + nav links for all 15 pages for non-JS crawlers; regenerated at publish.
- All preferences in localStorage; no backend. Production build and TS checks pass.
- **Project rename (user):** "Weeber" → **"Vent"** everywhere (names, descriptions, captions, search, addresses with old links preserved); whether description/contribution content changes is unconfirmed.
- **LAB reusability audit (new direction, no changes made yet):** goal is assessing whether LAB examples and the design system are genuinely usable by others. Plan: (1) classify each example as Ready to copy / Requires setup / Showcase only, identifying missing helpers/styling and preview-vs-copy mismatches; (2) audit design system — separate personal brand choices (colours, fonts) from reusable foundations; (3) check accessibility, loading failures, demanding artwork, and reuse permissions/licensing; (4) produce a prioritised readiness report with smallest changes for the strongest examples. Recommendation: smaller dependable collection first, honest labels over claiming everything production-ready.

## Open questions & assumptions

- **LAB reuse licensing (blocking audit framing):** should people freely reuse original examples commercially, or is LAB primarily an educational showcase? Awaiting user decision.
- **Vent rename:** does it include changed description/contribution text, or name-only? Awaiting user answer.
- **LAB fixes pending implementation/verification:** text-overlay toggle behaviour, category persistence (explicit reset identified), full LAB audit — phones currently get a curated subset rather than full collection; check keyboard access, preview switching failure recovery, favourites/search edge cases.
- Browser verification still needed for: intro/wipe timing feel, rapid-navigation behaviour, contextual banner text correctness, hero name fit on full desktop screens + mobile widths.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- Awaiting real bio, project details, social links (placeholders in use).
- Runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested.
- SEO additions not yet browser-verified; republish needed for sitemap/robots/llms.txt to go live.
- Reusability unknowns: several LAB backgrounds depend on portfolio-specific artwork helpers and styling — self-containment of each example unverified; design system documented vs.…