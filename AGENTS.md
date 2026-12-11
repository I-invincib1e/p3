# Agent guide

This repository is the source of the personal portfolio of Rushikesh Pawar (Invi), including the **Helios design system** and the **LAB component library**, both published under the MIT licence for personal and commercial reuse.

## Agent-readable documentation (published with the site)

When the site builds, it publishes plain-text documentation that any agent can fetch with a simple HTTP GET — no JavaScript execution required:

- `/llms.txt` — index: portfolio map, Helios token summary, Must/Must-not rules, links to all docs.
- `/llms-full.txt` — everything in one file: tokens, principles, primitives, and every LAB component with exact parameter types, defaults, helper requirements, and generated example code.
- `/design-system.json` — machine-readable Helios tokens (colours, typography, motion, layout), swatches, type scale, principles, and rules.
- `/components.json` — machine-readable catalogue of every LAB component: id, name, category, description, parameter schema with defaults, `requiresPortfolioHelpers` flag, and generated example code.
- `/docs/helios-tokens.md` — tokens and foundations in Markdown.
- `/docs/lab-<category>.md` — per-category component docs (backgrounds, cards, buttons, motion, solar, typography, navigation, data, geometry).
- `/lab-license.txt` — MIT licence scope: original LAB and Helios code only; third-party libraries and personal content excluded.

Base URL: https://shader-rich-ai-devel-xvov.bolt.host

## Rules for agents reusing this work

- The docs are generated from the same configuration files that render the site, so parameter defaults and code samples match what is published. Do not invent additional props or tokens.
- Components whose generated code imports `@/...` helpers (`requiresPortfolioHelpers: true`) are not verified standalone: copy the helper modules or rewrite the imports, then test in your own setup.
- Params marked `previewOnly` in `components.json` are in-site preview layout toggles; they do not exist on the exported component.
- No performance benchmarks are published. WebGL/three.js items are device-dependent; measure in your own target environment.
- Respect the Must/Must-not rules in the token docs when building new surfaces with this system.

## Regenerating the docs

The docs are emitted by the `crawlerPages` Vite plugin at build time (`crawler.config.ts`, data assembled in `crawler.docsData.ts`). Run `npm run build`; artifacts land in `dist/`. Content changes happen in `src/config/lab/*`, `src/design-system/*`, and `src/config/site.ts` — never edit generated files by hand.
