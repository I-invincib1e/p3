# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student), personal art-installation + luxury-tech feel; audience: recruiters, peers, design-savvy tech.
- Full working site required; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Positioning:** primary identity is **AI engineer with broader software skills**; hero leads with name + "AI Engineer" role + personal statement (suggested: "I build intelligent systems—and the software that makes them useful"). Backend/APIs/automation framed as enabling breadth behind AI work; non-AI projects shown as versatility evidence.
- **Architecture split (user-requested, confirmed):** main portfolio vs. a dedicated **LAB page** holding deeper exploration content. Main nav: **Home, Work, About, LAB, Contact**.
  - Main portfolio keeps: hero/intro, About/story, selected AI-led Work, contact; design-system/component showcases removed from homepage; small LAB invitation near page end (not a competing hero action).
  - LAB organized as one destination with internal sections: **Experiments** (graphics/simulations), **AI Explorations** (workflow demos/prototypes), **Interface Collection** (buttons, cards, nav studies), **Behind the Portfolio** (colors, typography, motion, design system); overview screen lets visitors pick a section.
  - Professional evidence vs. exploration: substantial finished AI/software projects stay in Work; smaller demos, visual studies, learning exercises go to LAB; finished work vs. prototypes vs. concepts clearly labeled; related items cross-linked contextually, not duplicated.
  - Personality preserved: planets, terminal, hidden discoveries, subtle motion stay throughout the portfolio; LAB carries dense controls, technical explanations, copyable examples. Mental OS moves into LAB with an optional invitation from About. Every LAB section has a clear return path (to work or LAB overview).
- Homepage narrative: meet me → explore my work → discover my experiments → contact me; AI-related projects lead the work section.
- Hero cleanup plan (not yet applied): remove "Current Orbit", "Hiring Scope", "Core Stack", proof-ledger rows, design-system link; understated availability line ("Open to AI engineering roles and selected collaborations."); single main action "View my work."
- Prior phases stand: Hero → About → Projects ("Selected Experiments") → Technical Arsenal → Laboratory → Contact ("Establish Connection"); role wording consistent across hero, About, site description. Mental OS relocation into LAB pending implementation.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour — in smaller discoverable moments, not every label.
- Discovery is ambient/mysterious, never gamified (no achievement notifications, counters, checklists).
- First-person personal voice; contact feels like reaching a person, not a sales enquiry.
- Section-specific typographic personality; progressive disclosure (concise at first view, depth on interaction).

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, or template feel.
- Type roles: Instrument Serif (editorial/personal), Inter (technical/structural), JetBrains Mono (terminal, experiment parameters). Oversized type, outline lettering, animated text masks used selectively.
- Spacing: responsive scale, content-sized sections, oversized negative space for cinematic transitions; strong secondary-text contrast and inter-section continuity.
- Chrome: minimal nav (Home/Work/About/LAB/Contact), discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; cinematic opening first visit only (localStorage), `reboot` replays, reduced-motion skips.
- Motion: section-specific, interruptible, reduced-motion safe, no scroll hijacking — hero sculpture deformation; About clipping-mask reveals + scroll-linked word highlights; Projects shared-element transitions into overlays (routes + scroll restoration); Arsenal drawn network connections; Lab optical dissolve; Contact tapering atmosphere.
- LAB page UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; slider changes don't restart sims; Advanced collapsible; dense technical content lives here, easy exit/return paths.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>` work (now targeting LAB page sections).
- Accessibility: semantic HTML, keyboard reachable, reduced-motion respected, WebGL/static fallbacks, readable content before shaders init; animations must not leave sections invisible on init failure.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (Low/Medium/High/Auto, persisted); DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Experiments built/typechecked individually; old unused lab shader removed.
- All preferences in localStorage; no backend. White-screen bug fixed; production build and TS checks pass.
- LAB-as-separate-page chosen to keep the main portfolio uncluttered and the AI-engineer identity dominant ("portfolio explains who you are; LAB reveals how you explore").

## Open questions & assumptions

- LAB page architecture not yet implemented: routing approach (single route with internal sections vs. nested routes), LAB overview layout, and nav updates pending.
- Mental OS placement in LAB (and About invitation link) planned but not built.
- Awaiting real hero personal-statement copy and final name/role hierarchy; real bio, project details, social links remain placeholders.
- Browser runtime unverified: all six lab experiments on phone + desktop, especially Artificial Life drawing and Geometry Engine drag.
- Discovered-secret edge case (switching away/back mid-transition disabling Capture) fixed but not runtime-tested.