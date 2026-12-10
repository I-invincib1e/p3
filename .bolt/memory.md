# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student); primary identity: **AI engineer with broader software skills**. Audience: recruiters, peers, design-savvy tech.
- Full working site; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page (Experiments, AI Explorations, Interface Collection, Behind the Portfolio + overview screen). Finished projects in Work; demos/studies in LAB with finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk; reads as one story with short transitions.
- **Liveliness directive (user):** site felt "dead" — must feel active. Added scroll-driven storytelling (scroll-linked headings, parallax project imagery, reading-progress line), an interactive working canvas (visitors can run a signal and inspect pipeline stages), expandable experience stories, and a "beyond coding" interests glimpse. Direction: reveal thinking through motion + hands-on interaction (Lusion pacing, Bruno Simon playfulness), not added decoration.
- Hero: reduced height, "working canvas" of connected real-work fragments, availability line ("Open to AI engineering roles and selected collaborations."), single CTA "View my work". Planets removed from homepage; no planet in contact section.
- Projects section: strongest AI project larger/distinctive; real screenshots or clearly labelled sketches; each shows contribution + one meaningful decision; varied layouts.
- LAB invitation on homepage is compact curiosity preview; contact ("Establish Connection") ends with direct personal invitation.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour in small discoverable moments.
- Discovery ambient/mysterious, never gamified (no achievement notifications/counters/checklists).
- First-person voice; progressive disclosure — concise at first view, depth on interaction.
- Emphasis: "look inside an AI engineer's mind," visual interest from story/content/motion, not large decorative objects.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, template feel.
- Type: Instrument Serif (editorial), Inter (technical), JetBrains Mono (terminal, experiment params). Oversized/outline type and animated text masks used selectively.
- **Motion now central:** scroll-based reveals and parallax used site-wide; motion explains relationships/sequences; must stay interruptible, reduced-motion safe, no scroll hijacking. Shared-element transitions Projects→overlays; LAB optical dissolve. Reading-progress line present.
- Space filled with fine connecting lines, cropped project imagery, oversized typography (planet-free).
- Chrome: minimal nav; discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; cinematic opening first visit only (localStorage), `reboot` replays.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit paths.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>`.
- Accessibility: semantic HTML, keyboard reachable, WebGL/static fallbacks, readable before shaders init; mobile concise.
- **Tables/lists must have active interactions** (expandable rows/stages, inspectable elements) — user explicitly flagged static tables as a problem.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Decoration replaced with meaningful visuals (real work fragments, sketches) + motion-driven storytelling.
- All preferences in localStorage; no backend. Production build and TS checks pass; white-screen bug fixed.

## Open questions & assumptions

- Homepage redesign (working canvas, planet removal, narrative restructure, scroll animations) implemented but **not visually verified in browser**.
- Do real AI-project screenshots exist? If not, clearly labelled system sketches — awaiting user's answer.
- LAB page details pending: routing approach, overview layout, nav updates; Mental OS placement in LAB + About invitation link not built.
- Awaiting real hero statement copy, bio, project details, social links (placeholders in use).
- Browser runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); new scroll interactions and canvas stage inspection untested at runtime.