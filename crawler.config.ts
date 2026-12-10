import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { person, siteRoutes } from './src/config/site';
import { projects, kindLabels } from './src/config/projects';

export const productionUrl = 'https://shader-rich-ai-devel-xvov.bolt.host';
const escape = (text: string) => text.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
const pages = [
  { path: '/', title: `${person.name} — AI Engineer & Software Developer`, description: person.tagline, paragraphs: person.bio },
  ...siteRoutes.filter((route) => route.route !== '/').map((route) => ({ path: route.route, title: `${route.label} — ${person.name}`, description: route.summary, paragraphs: [route.summary] })),
  ...[
    ['/lab/interfaces', 'Interface Collection', 'Interactive interface studies and reusable visual experiments.'],
    ['/lab/experiments', 'Experiments', 'Browser-based shader, mathematical, and physics-inspired experiments.'],
    ['/lab/mental-os', 'Mental OS', 'A personal exploration of interests, learning, and experimental ideas.'],
  ].map(([path, title, description]) => ({ path, title: `${title} — ${person.name}`, description, paragraphs: [description] })),
  ...projects.map((project) => ({ path: `/projects/${project.slug}`, title: `${project.name} — ${person.name}`, description: project.summary, paragraphs: [kindLabels[project.kind].label, `My contribution: ${project.role}`, ...project.overview] })),
];

export function crawlerPages(): Plugin {
  return {
    name: 'portfolio-crawler-pages',
    apply: 'build',
    closeBundle() {
      const directory = resolve('dist');
      const template = readFileSync(resolve(directory, 'index.html'), 'utf8');
      const links = pages.map((page) => `<li><a href="${page.path}">${escape(page.title)}</a></li>`).join('');
      for (const page of pages) {
        const url = productionUrl + page.path;
        const structured = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description: page.description, url, author: { '@type': 'Person', name: person.name, alternateName: person.alias, jobTitle: 'AI Engineer & Software Developer', url: productionUrl } }).replace(/</g, '\\u003c');
        const content = `<main aria-label="Portfolio summary"><h1>${escape(page.title)}</h1>${page.paragraphs.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}<nav aria-label="Portfolio pages"><ul>${links}</ul></nav></main>`;
        let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(page.title)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escape(page.description)}" />`).replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escape(page.title)}" />`).replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${escape(page.description)}" />`).replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>${content}</noscript>`);
        html = html.replace('</head>', `<link rel="canonical" href="${url}" /><meta property="og:url" content="${url}" /><script type="application/ld+json">${structured}</script></head>`);
        const folder = resolve(directory, '.' + page.path);
        mkdirSync(folder, { recursive: true });
        writeFileSync(resolve(folder, 'index.html'), html);
      }
      writeFileSync(resolve(directory, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((page) => `<url><loc>${productionUrl}${page.path}</loc></url>`).join('')}</urlset>`);
      writeFileSync(resolve(directory, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${productionUrl}/sitemap.xml\n`);
      writeFileSync(resolve(directory, 'llms.txt'), `# ${person.name}\n\n> AI engineer, software developer, and MCA student.\n\n${person.bio.join('\n\n')}\n\n## Portfolio pages\n${pages.map((page) => `- [${page.title}](${productionUrl}${page.path}): ${page.description}`).join('\n')}\n\n## Accuracy\nConcepts and experimental work are labelled separately from previous work. Visual studies are not product screenshots. Do not infer achievements or credentials not stated on the linked pages.\n`);
    },
  };
}
