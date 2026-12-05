# Project memory

## Product intent & audience

- Shader-rich interactive developer portfolio for a computer scientist / AI engineer; experimental art installation + luxury tech brand, not a conventional portfolio.
- Audience: recruiters, peers, design-savvy tech audiences; success = "how was this built?" wonder.
- Full working site required (all controls functional); personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Phase IV (Narrative, Motion & Experimental Depth) built:** section order now Hero → About ("Human Behind the Machine") → Projects ("Selected Experiments") → Technical Arsenal → Laboratory → Mental OS → Contact ("Establish Connection"); navigation, anchors, terminal commands and section indices updated to match.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional. Sophisticated restraint — subtle, not flashy; playful depth via hidden terminal, easter eggs, dry developer humour, discoverable layers.
- Discoveries feel mysterious and organic, never gamified: no achievement notifications, counters, or checklists; discovery = ambient scene response.
- Phase IV adds section-specific personality: typographic identity per section rather than one shared serif/italic treatment; progressive disclosure keeps initial view concise with depth on interaction.

## Visual design & UX direction

- Palette unchanged: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, or template feel.
- Typography now role-based: **Instrument Serif** for editorial moments/personal statements, **Inter** for technical content and structural headings, **JetBrains Mono** for terminal, experiment parameters and Mental OS. Selective oversized type, outline lettering, custom tracking, animated text masks.
- **Spacing system:** consistent responsive scale; sections sized by content (no forced full-viewport heights); oversized negative space reserved for cinematic transitions; improved secondary-text contrast and inter-section visual continuity.
- Frame cleanup retained: minimal nav, discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; cinematic opening sequence first visit only (localStorage), `reboot` replays, reduced-motion skips.
- **Motion system (section-specific, interruptible, reduced-motion safe, no scroll hijacking):** hero typography/sculpture layering with scroll-driven sculpture deformation; About clipping-mask reveals + scroll-linked word highlighting + contextual interest visuals; Projects unique per-project motion with shared-element transitions into expanded overlays (routes + scroll restoration preserved); Arsenal progressively drawn network connections; Lab optical dissolve between experiments; Mental OS optional assembly/boot + game-inspired module transitions; Contact tapering atmosphere + restrained signature animation.
- **Laboratory rebuilt — six distinct experiments:** Liquid Matter (iridescent fluid, cursor interaction), Event Horizon (gravitational lensing), Particle Universe (attract/repel field), Artificial Life (Gray-Scott reaction-diffusion, drawable seeds), Infinite Recursion (interactive fractal), Geometry Engine (parametric 3D surface). Each has own controls, Reset, Capture, "How it works" panel, honest accuracy label (real simulation / exact maths / physically inspired / artistic approximation). Only active experiment renders; slider changes don't restart the sim; artwork dominant, Advanced collapsible. Terminal: `lab` lists, `lab <name>` jumps directly.
- **Mental OS redesigned:** compact game-style interface after Laboratory — character sheet (identity), inventory/interests, learning tree, quest log/experimental ideas, classified file (only after a real discovery), horology-inspired watch-face clock. No fake CPU stats or skill percentages.
- Hidden terminal remains dev/secrets hub; all prior commands plus new `lab` commands work.
- Accessibility: semantic HTML, keyboard reachable, reduced-motion respected, WebGL/WebGPU/static fallbacks, content readable before shaders init; scroll animations must not leave sections invisible on init failure (engineering requirement verified).

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (Low/Medium/High/Auto, persisted) in settings panel; DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Progressive implementation: experiments built and typechecked individually rather than shipped as one unverified batch; old unused lab shader removed.
- All preferences in localStorage; no backend.
- White-screen bug (unwired sections) fixed previously; production build and TypeScript checks pass.

## Open questions & assumptions

- **Browser runtime unverified:** user asked to test all six experiments on phone and desktop, especially drawing in Artificial Life and dragging the Geometry Engine shape; awaiting feedback.
- Real name, bio, project details, social links remain placeholders until provided.
- Discovered-secret edge case (switching away/back mid-transition disabling Capture) was fixed but not runtime-tested.