# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student); primary identity: **AI engineer with broader software skills**. Audience: recruiters, peers, design-savvy tech.
- Full working site; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page (Experiments, AI Explorations, Interface Collection, Behind the Portfolio + overview screen). Finished projects in Work; demos/studies in LAB with finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk.
- **Liveliness directive (user):** site must feel active — scroll-driven storytelling, interactive working canvas (run a signal, inspect pipeline stages), expandable experience stories. Motion reveals thinking, not decoration.
- **Hero (user-driven):** hero sells visually, not textually. **Banner now behaves as a full-screen loading/intro screen**: name appears with short animated line, then lifts away to reveal hero; shorter intro for returning visitors (localStorage), skipped for reduced-motion. **"RUSHIKESH PAWAR" edge-to-edge, one uninterrupted line near hero bottom** (small deliberate margins, no cropped letters, scale to fit width — verified on narrow screens). Single small line above: "AI Engineer · Software Developer · MCA Student". Large supporting paragraphs removed. Upper space = abstract "signal field" (fine connected lines, iridescent form), pointer-reactive; composed version for touch; artwork never competes with name readability. Scroll: artwork stretches/recedes, no scroll trapping; "View my work" discreet. No planets, floating cards, fake screens, dashboard controls.
- User also wants tight spacing: header-to-hero gap kept small.
- Projects section: strongest AI project larger/distinctive; real screenshots or clearly labelled sketches; each shows contribution + one meaningful decision; varied layouts. LAB invitation on homepage compact; Contact ("Establish Connection") ends with personal invitation.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in small discoverable moments.
- Discovery ambient/mysterious, never gamified (no achievement counters/checklists).
- First-person voice; progressive disclosure — concise at first view, depth on interaction.
- Visual interest from story/content/motion, not large decorative objects.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial, incl. oversized hero name), Inter (technical), JetBrains Mono (terminal, experiment params). Oversized/outline type and animated text masks used selectively.
- **Motion central:** scroll reveals/parallax site-wide; motion explains relationships; interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve; reading-progress line.
- Space filled with fine connecting lines, cropped project imagery, oversized typography (planet-free).
- Chrome: minimal nav; tight header-to-hero spacing per user; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; full-screen cinematic intro first visit only (localStorage), `reboot` replays — banner reveal folds into this opening-sequence system.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise (hero name must fit width, hero not excessively tall).
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements) — user explicitly flagged static tables.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Decoration replaced with meaningful visuals (real work fragments, sketches) + motion-driven storytelling; hero name uses fit-to-width sizing rather than cropping.
- Intro/loading banner doubles as first-visit cinematic sequence — one system, not two overlays.
- All preferences in localStorage; no backend. Production build and TS checks pass.

## Open questions & assumptions

- Full-screen intro banner + edge-to-edge name + signal field: implemented (banner-as-loader + tightened header spacing latest), **not visually verified in browser** — needs mobile-width check and intro-timing review.
- Homepage redesign overall (working canvas, narrative restructure, scroll animations) implemented but not fully verified in browser.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- LAB page details pending: routing approach, overview layout, nav updates; Mental OS placement in LAB + About invitation link not built.
- Awaiting real bio, project details, social links (placeholders in use).
- Runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested.