import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { build as esbuildBuild } from 'esbuild';
import { pathToFileURL } from 'node:url';
import { productionUrl, pages, escape, person } from './crawler.pages';
import type { designTokens, designSystemMeta, heliosSwatches, heliosTypeScale, heliosPrinciples } from '@/design-system/tokens';

const HELIOS_RULES = {
  must: [
    'Use #060609 as the base canvas colour for dark surfaces; #f0ece6 is the primary ink.',
    'Reserve the violet accent (#b99dff / #9d7aff) for interactive states, focus, and one highlight per section (roughly 10% of the viewport).',
    'Animate only transform and opacity, using the provided expo (cubic-bezier(0.16, 1, 0.3, 1)) or spring (cubic-bezier(0.34,1.56,0.64,1)) curves.',
    'Honour prefers-reduced-motion: every animated canvas must provide a static or paused fallback.',
    'Keep interactive targets at least 44x44 px.',
    'Stop requestAnimationFrame loops when a canvas is offscreen or the tab is hidden.',
    'Load Fraunces, Plus Jakarta Sans, and JetBrains Mono (or their declared fallbacks) when copying typography components.',
  ],
  mustNot: [
    'Stack two fixed WebGL backdrops on the same page.',
    'Use pure black (#000) or pure white (#fff); the canvas is #060609 and ink is #f0ece6.',
    'Place body copy over unscrimed WebGL artwork; keep a dark reading scrim between artwork and text.',
    'Add glassmorphism panels or neon glow chrome; surfaces are hairline-bordered obsidian plates.',
    'Treat copied LAB examples as verified production code without testing them in your own setup; see the setup notes per component.',
  ],
} as const;

const PRIMITIVES = [
  {
    name: 'Container',
    description: 'Centred 1440px max-width page wrapper.',
    props: '{ children: ReactNode; className?: string }',
    stylingDeps: 'Tailwind class max-w-[1440px]; no CSS variables required.',
  },
  {
    name: 'Eyebrow',
    description: 'Monospace uppercase label row with optional index number and trailing meta text.',
    props: '{ children: ReactNode; index?: string; meta?: string; className?: string }',
    stylingDeps: 'Uses the .eyebrow CSS class, violet-300, and platinum-dim colour tokens from the portfolio stylesheet.',
  },
  {
    name: 'SurfaceFrame',
    description: 'Single-elevation obsidian panel with a 9% hairline border.',
    props: '{ children: ReactNode; className?: string }',
    stylingDeps: 'Uses bg-obsidian-2/45 and a white/[0.09] border; pair with the canvas token #060609.',
  },
  {
    name: 'EditorialPlate',
    description: 'Figure with an obsidian gradient scrim and bottom-left / bottom-right monospace captions.',
    props: '{ children: ReactNode; className?: string }',
    stylingDeps: 'Uses the .editorial-plate CSS class, bg-obsidian/85 scrim gradient, and platinum-muted token.',
  },
  {
    name: 'MetricLedger',
    description: 'Hairline-grid statistic ledger (definition list) with 2-4 responsive columns.',
    props: '{ items: { label: string; value: string; note?: string }[]; columns?: 2 | 3 | 4; className?: string }',
    stylingDeps: 'Uses bg-obsidian-2/85, platinum tokens, and the font-display (Fraunces) family.',
  },
] as const;

type LabItemDoc = {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  useCases: string[];
  tech: string[];
  keywords: string[];
  graphics: string;
  requiresPortfolioHelpers: boolean;
  helperImports: string[];
  params: {
    key: string;
    label: string;
    type: 'number' | 'options' | 'toggle';
    default: number;
    min?: number;
    max?: number;
    step?: number;
    options?: string[];
    previewOnly?: boolean;
  }[];
  code: string;
};

type DocsData = {
  productionUrl: string;
  person: { name: string; alias: string; tagline: string; bio: string[] };
  siteRoutes: { route: string; label: string; summary: string }[];
  labLibrary: LabItemDoc[];
  labCategoryMeta: Record<string, { label: string; short: string; description: string }>;
  labCategoryOrder: string[];
  designTokens: typeof designTokens;
  designSystemMeta: typeof designSystemMeta;
  heliosSwatches: typeof heliosSwatches;
  heliosTypeScale: typeof heliosTypeScale;
  heliosPrinciples: typeof heliosPrinciples;
};

async function loadDocsData(): Promise<DocsData> {
  const outfile = resolve('node_modules/.vite-temp/docs-data.mjs');
  mkdirSync(resolve('node_modules/.vite-temp'), { recursive: true });
  await esbuildBuild({
    entryPoints: [resolve('crawler.docsData.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    packages: 'external',
    alias: { '@': resolve('src') },
    loader: { '.jpg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl' },
    outfile,
    logLevel: 'silent',
  });
  const module = await import(pathToFileURL(outfile).href);
  return module.docsData;
}

function paramTable(params: LabItemDoc['params']): string {
  const rows = params.map((p) => {
    const domain = p.type === 'options' ? `options: ${p.options!.join(' | ')}` : p.type === 'toggle' ? 'on/off' : `range ${p.min}–${p.max}, step ${p.step}`;
    return `| \`${p.key}\` | ${p.type}${p.previewOnly ? ' (preview only)' : ''} | \`${p.default}\` | ${domain} |`;
  });
  return ['| key | type | default | domain |', '| --- | --- | --- | --- |', ...rows].join('\n');
}

function labItemMarkdown(doc: LabItemDoc): string {
  const setup = doc.requiresPortfolioHelpers
    ? `**Setup:** the generated code imports portfolio helpers (\`${doc.helperImports.join('`, `')}\`). Copy those helper files too, or rewrite the imports against your own utilities before use. Not independently verified standalone.`
    : '**Setup:** self-contained snippet (imports only React or its declared libraries). Check imports, styles, and motion behaviour in your own setup before production use.';
  return [
    `### ${doc.name}`,
    '',
    `- id: \`${doc.id}\``,
    `- Category: ${doc.category} · Rendering: ${doc.graphics}`,
    `- ${doc.tagline}`,
    '',
    doc.description,
    '',
    `**Use cases:** ${doc.useCases.join(' · ')}`,
    `**Tech:** ${doc.tech.join(', ')}`,
    '',
    setup,
    '',
    '**Preview controls** (these parameterise the generated code; preview-only toggles affect the in-site artwork layout, not the exported component):',
    '',
    paramTable(doc.params),
    '',
    '<details><summary>Generated example code (default parameter values)</summary>',
    '',
    '```tsx',
    doc.code,
    '```',
    '',
    '</details>',
    '',
  ].join('\n');
}

function categoryMarkdown(category: string, data: DocsData): string {
  const docs = data.labLibrary.filter((d) => d.category === category);
  const meta = data.labCategoryMeta[category];
  return [
    `# Helios LAB — ${meta.label}`,
    '',
    `${meta.description}`,
    '',
    `${docs.length} component${docs.length === 1 ? '' : 's'}. License: MIT for original LAB code (personal and commercial use permitted) — see [lab-license.txt](${productionUrl}/lab-license.txt). Third-party libraries (React, Three.js, lucide-react) keep their own licenses.`,
    '',
    ...docs.map(labItemMarkdown),
  ].join('\n');
}

function tokensMarkdown(data: DocsData): string {
  return [
    '# Helios Design System — Tokens & Foundations',
    '',
    data.designSystemMeta.tagline,
    '',
    `Palette ratio: ${data.designSystemMeta.paletteRatio}. Author: ${data.designSystemMeta.author}.`,
    '',
    '## Colour tokens',
    '',
    '| token | value | CSS variable | role |',
    '| --- | --- | --- | --- |',
    ...data.heliosSwatches.map((s) => `| \`${s.token}\` | \`${s.value}\` | \`${s.cssVar}\` | ${s.role} |`),
    '',
    'Planetary accents (used by the solar/geometry studies): ' +
      Object.entries(data.designTokens.planetaryAccents).map(([k, v]) => `${k} \`${v}\``).join(', ') +
      '.',
    '',
    '## Typography',
    '',
    `- Display: ${data.designTokens.typography.display}`,
    `- Sans: ${data.designTokens.typography.sans}`,
    `- Mono: ${data.designTokens.typography.mono}`,
    '',
    '| role | family | size | leading | tracking | usage |',
    '| --- | --- | --- | --- | --- | --- |',
    ...data.heliosTypeScale.map((t) => `| ${t.role} | ${t.family} | ${t.size} | ${t.leading} | ${t.tracking} | ${t.usage} |`),
    '',
    '## Motion',
    '',
    `- ease-expo: ${data.designTokens.motion.easeExpo}`,
    `- ease-spring: ${data.designTokens.motion.easeSpring}`,
    '- Animate transform/opacity only, under ~200ms for interactive feedback; honour reduced motion.',
    '',
    '## Layout',
    '',
    `- Max content width: ${data.designTokens.layout.maxWidth}`,
    `- Minimum touch target: ${data.designTokens.layout.minTouchTargetPx}px`,
    '',
    '## Principles',
    '',
    ...data.heliosPrinciples.map((p) => `${p.index}. **${p.title}** — ${p.summary}`),
    '',
    '## Helios primitives (React)',
    '',
    'These are documented in `components.json` under `primitives`. They depend on the portfolio stylesheet (custom Tailwind palette plus `.eyebrow` / `.editorial-plate` classes and Fraunces / Plus Jakarta Sans / JetBrains Mono fonts) — they are a brand-flavoured starting point, not a drop-in theme. Adapt colours, type, and contrast checking to your own brand.',
    '',
    PRIMITIVES.map((p) => `### ${p.name}\n\n- ${p.description}\n- Props: \`${p.props}\`\n- Styling deps: ${p.stylingDeps}`).join('\n\n'),
    '',
    '## Rules for building with Helios',
    '',
    ...HELIOS_RULES.must.map((r) => `- Must: ${r}`),
    ...HELIOS_RULES.mustNot.map((r) => `- Must not: ${r}`),
    '',
    `License: MIT for original Helios/LAB code — [lab-license.txt](${productionUrl}/lab-license.txt). Contrast ratios quoted in roles are claimed values from the design process, not independently re-measured.`,
  ].join('\n');
}

const labCategoryFile = (category: string) => `docs/lab-${category}.md`;

function buildLlmsIndex(data: DocsData): string {
  return [
    `# ${data.person.name} (${data.person.alias})`,
    '',
    '> AI engineer, software developer, and MCA student.',
    '',
    data.person.bio.join('\n\n'),
    '',
    '## Portfolio pages',
    ...pages.map((page) => `- [${page.title}](${productionUrl}${page.path}): ${page.description}`),
    '',
    '## Helios design system (reusable, MIT)',
    `- [Tokens & foundations](${productionUrl}/docs/helios-tokens.md): exact colour, typography, motion, and layout tokens plus Must/Must-not rules.`,
    `- [design-system.json](${productionUrl}/design-system.json): the same tokens as JSON.`,
    `- [components.json](${productionUrl}/components.json): every LAB component with id, description, exact parameter defaults/types, helper requirements, and generated example code.`,
    ...data.labCategoryOrder.map((c) => `- [${data.labCategoryMeta[c].label}](${productionUrl}/${labCategoryFile(c)}): ${data.labLibrary.filter((i) => i.category === c).length} components.`),
    `- [License](${productionUrl}/lab-license.txt): MIT for original LAB and Helios code (personal + commercial). Third-party libraries excluded.`,
    '',
    '## Rules for building with Helios (full list in /docs/helios-tokens.md and /llms-full.txt)',
    ...HELIOS_RULES.must.slice(0, 4).map((r) => `- Must: ${r}`),
    ...HELIOS_RULES.mustNot.slice(0, 3).map((r) => `- Must not: ${r}`),
    '',
    '## Accuracy',
    'Concepts and experimental work are labelled separately from previous work. Visual studies are not product screenshots. Parameter defaults and code samples are generated from the same source configuration that renders the site; components importing `@/` helpers are not verified standalone. Do not infer achievements or credentials not stated on the linked pages.',
  ].join('\n');
}

function buildLlmsFull(data: DocsData): string {
  return [
    buildLlmsIndex(data),
    '',
    '---',
    '',
    '# Full documentation',
    '',
    tokensMarkdown(data),
    '',
    ...data.labCategoryOrder.map((c) => categoryMarkdown(c, data)),
  ].join('\n');
}

// --- LAB route enrichment for non-JS agents --------------------------------

function labRouteExtras(data: DocsData): Record<string, string> {
  return {
    '/lab': [
      '<h2>Helios design system</h2>',
      `<p>${escape(data.designSystemMeta.tagline)} Canvas ${data.designTokens.colors.canvas}, ink ${data.designTokens.colors.foreground}, accent ${data.designTokens.colors.accent}. Tokens: ${productionUrl}/design-system.json</p>`,
      '<h2>LAB component library</h2>',
      `<p>${data.labLibrary.length} reusable interface studies across ${data.labCategoryOrder.length} categories. Machine-readable index: ${productionUrl}/components.json</p>`,
      `<ul>${data.labCategoryOrder.map((c) => `<li>${escape(data.labCategoryMeta[c].label)}: ${escape(data.labCategoryMeta[c].description)}</li>`).join('')}</ul>`,
      `<p>Full docs for agents: ${productionUrl}/llms-full.txt · License: ${productionUrl}/lab-license.txt</p>`,
    ].join(''),
    '/lab/design-system': [
      '<h2>Helios tokens</h2>',
      `<ul>${data.heliosSwatches.map((s) => `<li>${escape(s.token)}: ${s.value} — ${escape(s.role)}</li>`).join('')}</ul>`,
      `<p>Type: ${escape(data.designTokens.typography.display)} / ${escape(data.designTokens.typography.sans)} / ${escape(data.designTokens.typography.mono)}. Motion: ${escape(data.designTokens.motion.easeExpo)}, ${escape(data.designTokens.motion.easeSpring)}.</p>`,
      `<h2>Principles</h2><ul>${data.heliosPrinciples.map((p) => `<li>${p.index} ${escape(p.title)} — ${escape(p.summary)}</li>`).join('')}</ul>`,
      `<p>Full tokens doc: ${productionUrl}/docs/helios-tokens.md · JSON: ${productionUrl}/design-system.json</p>`,
    ].join(''),
    '/lab/interfaces': [
      '<h2>LAB component library (interface collection)</h2>',
      `<p>${data.labLibrary.length} components, each documented with exact parameter types, defaults, helper requirements, and generated example code.</p>`,
      data.labCategoryOrder.map((c) => {
        const items = data.labLibrary.filter((d) => d.category === c);
        return `<h3>${escape(data.labCategoryMeta[c].label)}</h3><p>${escape(data.labCategoryMeta[c].description)}</p><ul>${items.map((d) => `<li>${escape(d.name)} (id: ${d.id}, ${d.graphics}) — ${escape(d.tagline)}</li>`).join('')}</ul>`;
      }).join(''),
      `<p>Machine-readable catalogue: ${productionUrl}/components.json · Per-category docs under /docs/ · License: ${productionUrl}/lab-license.txt</p>`,
    ].join(''),
  };
}

export function crawlerPages(): Plugin {
  return {
    name: 'portfolio-crawler-pages',
    apply: 'build',
    async closeBundle() {
      const directory = resolve('dist');
      const template = readFileSync(resolve(directory, 'index.html'), 'utf8');
      const data = await loadDocsData();
      const docsUrl = data.productionUrl || productionUrl;
      const extras = labRouteExtras(data);
      const links = pages.map((page) => `<li><a href="${page.path}">${escape(page.title)}</a></li>`).join('');
      for (const page of pages) {
        const url = docsUrl + page.path;
        const structured = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description: page.description, url, author: { '@type': 'Person', name: person.name, alternateName: person.alias, jobTitle: 'AI Engineer & Software Developer', url: docsUrl } }).replace(/</g, '\\u003c');
        const content = `<main aria-label="Portfolio summary"><h1>${escape(page.title)}</h1>${page.paragraphs.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}${extras[page.path] ?? ''}<nav aria-label="Portfolio pages"><ul>${links}</ul></nav></main>`;
        let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(page.title)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escape(page.description)}" />`).replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escape(page.title)}" />`).replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escape(page.description)}" />`).replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>${content}</noscript>`);
        html = html.replace('</head>', `<link rel="canonical" href="${url}" /><meta property="og:url" content="${url}" /><script type="application/ld+json">${structured}</script></head>`);
        const folder = resolve(directory, '.' + page.path);
        mkdirSync(folder, { recursive: true });
        writeFileSync(resolve(folder, 'index.html'), html);
      }

      writeFileSync(resolve(directory, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((page) => `<url><loc>${docsUrl}${page.path}</loc></url>`).join('')}</urlset>`);
      writeFileSync(resolve(directory, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${docsUrl}/sitemap.xml\n`);

      // Agent-readable documentation, generated from the same source configs the site renders.
      writeFileSync(resolve(directory, 'llms.txt'), buildLlmsIndex(data));
      writeFileSync(resolve(directory, 'llms-full.txt'), buildLlmsFull(data));

      mkdirSync(resolve(directory, 'docs'), { recursive: true });
      writeFileSync(resolve(directory, 'docs', 'helios-tokens.md'), tokensMarkdown(data));
      for (const category of data.labCategoryOrder) {
        writeFileSync(resolve(directory, labCategoryFile(category)), categoryMarkdown(category, data));
      }

      writeFileSync(
        resolve(directory, 'design-system.json'),
        JSON.stringify(
          {
            name: data.designSystemMeta.name,
            fullName: data.designSystemMeta.fullName,
            tagline: data.designSystemMeta.tagline,
            author: data.designSystemMeta.author,
            paletteRatio: data.designSystemMeta.paletteRatio,
            tokens: data.designTokens,
            swatches: data.heliosSwatches,
            typeScale: data.heliosTypeScale,
            principles: data.heliosPrinciples,
            rules: HELIOS_RULES,
            license: `${docsUrl}/lab-license.txt`,
            docs: {
              tokensMarkdown: `${docsUrl}/docs/helios-tokens.md`,
              componentsJson: `${docsUrl}/components.json`,
              fullDocs: `${docsUrl}/llms-full.txt`,
            },
            note: 'Contrast ratios in swatch roles are claimed values from the design process, not independently re-measured. Helios primitives depend on the portfolio stylesheet; see docs for styling dependencies.',
          },
          null,
          2,
        ),
      );

      writeFileSync(
        resolve(directory, 'components.json'),
        JSON.stringify(
          {
            name: 'Helios LAB component catalogue',
            author: data.designSystemMeta.author,
            license: `${docsUrl}/lab-license.txt`,
            generatedFrom: 'The same lab configuration files that render the LAB interface collection page.',
            categories: Object.fromEntries(data.labCategoryOrder.map((c) => [c, { label: data.labCategoryMeta[c].label, description: data.labCategoryMeta[c].description, docs: `${docsUrl}/${labCategoryFile(c)}` }])),
            itemCount: data.labLibrary.length,
            items: data.labLibrary,
            note: 'requiresPortfolioHelpers is true when the generated code imports "@/..." modules from this portfolio; copy those helpers or rewrite imports before standalone use. Params marked previewOnly are in-site preview layout toggles that do not affect the exported component. Rendering workload for WebGL/three.js items is device-dependent and no benchmark numbers are published.',
          },
          null,
          2,
        ),
      );
    },
  };
}
