# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student), personal art-installation + luxury-tech feel; audience: recruiters, peers, design-savvy tech.
- Full working site required; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Positioning resolution (user raised identity crisis):** confirmed as personal portfolio, not agency. Rule: *you first, work second, experiments third*. Hero leads with name + personal statement (e.g. "Software developer, drawn to intelligent systems and unusual ideas"), not service-led headlines; framing is "software developer interested in AI" (recommended, awaiting user confirmation).
- Hero cleanup: remove "Current Orbit", "Hiring Scope", "Core Stack", proof-ledger rows and design-system link from opening screen; planet imagery frames the intro rather than replacing it. Homepage narrative: who I am → what I've built → what I'm exploring → how to reach me; short personal intro before featured projects.
- Voice shift: agency terms ("freelance delivery", "hiring scope", "project brief", "business transformation") replaced with first-person personal language ("I built", "I'm learning"); freelance work framed as journey, not services menu; contact feels like reaching a person.
- Lab/Terminal/planets/easter eggs retained as supporting evidence of curiosity; Lab framed as "Things I make to understand how they work"; design-system showcase demoted to behind-the-scenes discovery; navigation hierarchy favors Work/About/Contact.
- Prior phases stand: Phase IV structure Hero → About → Projects ("Selected Experiments") → Technical Arsenal → Laboratory → Mental OS → Contact ("Establish Connection").

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour — kept in smaller discoverable moments, not every label.
- Discovery is ambient/mysterious, never gamified (no achievement notifications, counters, checklists).
- Section-specific typographic personality; progressive disclosure (concise at first view, depth on interaction).

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, or template feel.
- Type roles: Instrument Serif (editorial/personal), Inter (technical/structural), JetBrains Mono (terminal, experiment parameters, Mental OS). Oversized type, outline lettering, animated text masks used selectively.
- Spacing: responsive scale, content-sized sections, oversized negative space for cinematic transitions; good secondary-text contrast and inter-section continuity.
- Chrome: minimal nav, discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; cinematic opening first visit only (localStorage), `reboot` replays, reduced-motion skips.
- Motion: section-specific, interruptible, reduced-motion safe, no scroll hijacking — hero sculpture deformation; About clipping-mask reveals + scroll-linked word highlights; Projects shared-element transitions into overlays (routes + scroll restoration); Arsenal drawn network connections; Lab optical dissolve; Mental OS boot/module transitions; Contact tapering atmosphere.
- Laboratory: six experiments (Liquid Matter, Event Horizon, Particle Universe, Artificial Life with drawable seeds, Infinite Recursion, Geometry Engine). Each with controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; slider changes don't restart sims; artwork dominant, Advanced collapsible. Terminal `lab` / `lab <name>` commands.
- Mental OS: compact game-style sheet — character identity, inventory/interests, learning tree, quest log, classified file (post-discovery), watch-face clock; no fake CPU stats or skill percentages.
- Hidden terminal = dev/secrets hub; all commands plus `lab` work.
- Accessibility: semantic HTML, keyboard reachable, reduced-motion respected, WebGL/WebGPU/static fallbacks, readable content before shaders init; animations must not leave sections invisible on init failure.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (Low/Medium/High/Auto, persisted); DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Experiments built/typechecked individually; old unused lab shader removed.
- All preferences in localStorage; no backend. White-screen bug fixed; production build and TS checks pass.

## Open questions & assumptions

- **Identity wording unconfirmed:** user hasn't answered whether primary framing is "software developer interested in AI" (recommended) vs "AI engineer with broader software skills"; hero personal-statement copy and name/role hierarchy pending this answer and real content.
- Browser runtime unverified: all six lab experiments on phone + desktop, especially Artificial Life drawing and Geometry Engine drag; awaiting feedback.
- Real name, bio, project details, social links remain placeholders until provided.
- Discovered-secret edge case (switching away/back mid-transition disabling Capture) fixed but not runtime-tested.