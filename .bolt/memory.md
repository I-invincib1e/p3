# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student); primary identity: **AI engineer with broader software skills**. Audience: recruiters, peers, design-savvy tech.
- Full working site; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page (Experiments, AI Explorations, Interface Collection, Behind the Portfolio + overview screen). Finished projects in Work; demos/studies in LAB with finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk.
- **Liveliness directive (user):** site must feel active — scroll-driven storytelling, interactive working canvas (run a signal, inspect pipeline stages), expandable experience stories. Motion reveals thinking, not decoration.
- **Hero (user-driven):** hero sells visually, not textually. Banner behaves as a full-screen loading/intro screen. **"RUSHIKESH PAWAR" edge-to-edge, one uninterrupted line near hero bottom** (fit-to-width, no cropped letters, verified narrow screens). Small line above: "AI Engineer · Software Developer · MCA Student". Upper space = abstract "signal field" (fine connected lines, iridescent form), pointer-reactive; composed version for touch; artwork never competes with name readability. Scroll: artwork stretches/recedes, no scroll trapping; "View my work" discreet. No planets, floating cards, fake screens, dashboard controls.
- Tight header-to-hero spacing per user.
- Projects section: strongest AI project larger/distinctive; real screenshots or clearly labelled sketches; each shows contribution + one meaningful decision; varied layouts. LAB invitation on homepage compact; Contact ("Establish Connection") ends with personal invitation.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in small discoverable moments.
- Discovery ambient/mysterious, never gamified (no achievement counters/checklists).
- First-person voice; progressive disclosure — concise at first view, depth on interaction.
- Visual interest from story/content/motion, not large decorative objects.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial, incl. oversized hero name), Inter (technical), JetBrains Mono (terminal, experiment params).
- **Motion central:** scroll reveals/parallax site-wide; interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve; reading-progress line.
- Chrome: minimal nav; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; localStorage-gated first-visit intro, `reboot` replays.
- **Loading/transition system (user-directed):**
  - First-visit opening: **5–6 seconds total**, polished animated loading line on platinum-white banner, banner lifts **bottom → top** to reveal portfolio. No fake loading percentages.
  - **Page wipes on all routing (Home/Work/About/LAB/Contact, project pages):** banner slides **down from top**, covers, brief hold, slides **upward** to reveal destination page; ~1.2–1.6s so browsing isn't tedious. Cover back/forward nav; no replay for same-page actions.
  - One shared banner — intro and wipes never overlap; reveal only when destination content ready; guard against rapid-nav stacking/stuck banner; preserve scroll positions and previews; immediate/minimal variant for reduced motion.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise (hero name fits width, hero not excessively tall).
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements) — user explicitly flagged static tables.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Decoration replaced with meaningful visuals + motion-driven storytelling; hero name uses fit-to-width sizing.
- Intro/loading banner is one unified system: first-visit cinematic opener + universal page-wipe transitions — user's latest direction (5–6s opener; down-cover/up-reveal wipes on every route change).
- All preferences in localStorage; no backend. Production build and TS checks pass.

## Open questions & assumptions

- New 5–6s opener duration and page-wipe transitions requested — not yet implemented/verified; wipe timing (1.2–1.6s) is my proposal, unconfirmed by user.
- Edge-to-edge hero name + signal field implemented but not visually verified in browser (mobile-width check, intro-timing review).
- Homepage redesign overall (working canvas, narrative restructure, scroll animations) implemented but not fully verified.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- LAB page details pending: routing approach, overview layout, nav updates; Mental OS placement in LAB + About invitation link not built.
- Awaiting real bio, project details, social links (placeholders in use).
- Runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested.