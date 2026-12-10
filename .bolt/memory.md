# Project memory

## Product intent & audience

- Interactive shader-rich developer portfolio for Rushikesh Pawar (MCA student), personal art-installation + luxury-tech feel; audience: recruiters, peers, design-savvy tech.
- Full working site required; personal content uses clearly editable placeholders; no invented achievements, stats, or credentials.
- **Positioning:** primary identity is **AI engineer with broader software skills**; hero leads with name + "AI Engineer" role + personal statement. Backend/APIs/automation framed as enabling breadth behind AI work.
- **Architecture:** main portfolio (Home, Work, About, LAB, Contact) + dedicated LAB page with internal sections: Experiments, AI Explorations, Interface Collection, Behind the Portfolio; overview screen for section selection. Substantial finished projects in Work; demos/studies in LAB with clear finished/prototype/concept labels; cross-linked, not duplicated.
- Homepage narrative: who I am → how I think → what I've built → what I explore → let's talk; short transitions so it reads as one story.
- **Homepage redesign decision (current direction):** planets removed from homepage as distracting; replaced with an editorial "working canvas" in the hero — connected fragments from real work (e.g. voice workflow, interface detail, engineering note) that feel like a glimpse into his thinking, not a dashboard. Reduced hero height so next section is visible.
- Hero cleanup: understated availability line ("Open to AI engineering roles and selected collaborations."); single main action "View my work"; proof-ledger/design-system links removed.
- Projects section: strongest AI project gets larger distinctive presentation; genuine screenshots or clearly labelled system sketches (no invented product screens); each shows contribution + one meaningful decision; varied layouts, concepts separated from completed work.
- LAB invitation on homepage is a compact curiosity preview, not a full showcase; contact section has no planet; ends with direct personal invitation.
- Prior phases stand: hero → About → Selected Experiments (AI-led) → Technical Arsenal → LAB invitation → Contact ("Establish Connection"); Mental OS relocation into LAB pending.

## Brand personality & voice

- Cinematic, mysterious, intellectually curious; editorial over promotional; playful depth via hidden terminal, easter eggs, dry humour — in smaller discoverable moments, not every label.
- Discovery is ambient/mysterious, never gamified (no achievement notifications, counters, checklists).
- First-person voice; contact feels like reaching a person. Progressive disclosure: concise at first view, depth on interaction.
- **Shifted emphasis:** less "space-themed website," more "a look inside an AI engineer's mind and work" — visual interest from story and content, not large decorative objects.

## Visual design & UX direction

- Palette: near-black obsidian, platinum-white type, single electric violet accent, thin iridescent shimmer. No glassmorphism cards, excess neon, or template feel.
- Type roles: Instrument Serif (editorial/personal), Inter (technical/structural), JetBrains Mono (terminal, experiment parameters). Oversized type, outline lettering, animated text masks used selectively.
- **Planet-free homepage:** space filled with fine connecting lines, cropped project imagery, selective oversized typography; restrained motion used to reveal relationships/explain sequences, not keep everything moving.
- Spacing: responsive scale, content-sized sections, oversized negative space for cinematic transitions; strong secondary-text contrast.
- Chrome: minimal nav, discreet settings panel (graphics quality, ambient sound, reduce-motion) bottom-right; cinematic opening first visit only (localStorage), `reboot` replays.
- Motion: section-specific, interruptible, reduced-motion safe, no scroll hijacking; shared-element transitions from Projects into overlays; Lab optical dissolve.
- LAB UX: artwork dominant; Controls, Reset, Capture, "How it works", honest accuracy label; only active experiment renders; sliders don't restart sims; Advanced collapsible; clear exit/return paths.
- Hidden terminal = dev/secrets hub; all commands plus `lab` / `lab <name>` work.
- Accessibility: semantic HTML, keyboard reachable, reduced-motion respected, WebGL/static fallbacks, readable before shaders init; mobile concise — visuals support text, not push it down.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Three.js/R3F + GLSL + GSAP; JSX + Tailwind + lucide-react per `.bolt/prompt`; `@/` alias; minimal extra deps.
- Performance: quality tiers (persisted), DPR cap, lazy init, offscreen/hidden-tab suspension, resource disposal; only active lab experiment rendered.
- Planets cut because they competed with the personal story; replacing decoration with meaningful visuals (real work fragments, sketches) rather than another large object.
- All preferences in localStorage; no backend. White-screen bug fixed; production build and TS checks pass.

## Open questions & assumptions

- Homepage redesign (hero working canvas, planet removal, narrative restructure) not yet implemented.
- Do real AI-project screenshots exist? If not, use clearly labelled system sketches — awaiting user's answer.
- LAB page implementation details pending: routing approach, overview layout, nav updates; Mental OS placement in LAB plus About invitation link not built.
- Awaiting real hero statement copy, bio, project details, social links (placeholders in use).
- Browser runtime unverified: all six lab experiments on phone + desktop (esp. Artificial Life drawing, Geometry Engine drag); discovered-secret transition edge case fix untested at runtime.