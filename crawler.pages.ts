import { person, siteRoutes } from './src/config/site';
import { projects, kindLabels } from './src/config/projects';

export { person };

export const productionUrl = 'https://shader-rich-ai-devel-xvov.bolt.host';

export const escape = (text: string) => text.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

export const pages = [
  { path: '/', title: `${person.name} — AI Engineer & Software Developer`, description: person.tagline, paragraphs: person.bio },
  ...siteRoutes.filter((route) => route.route !== '/').map((route) => ({ path: route.route, title: `${route.label} — ${person.name}`, description: route.summary, paragraphs: [route.summary] })),
  ...[
    ['/lab/interfaces', 'Interface Collection', 'Interactive interface studies and reusable visual experiments.'],
    ['/lab/experiments', 'Experiments', 'Browser-based shader, mathematical, and physics-inspired experiments.'],
    ['/lab/mental-os', 'Mental OS', 'A personal exploration of interests, learning, and experimental ideas.'],
  ].map(([path, title, description]) => ({ path, title, description, paragraphs: [description] })),
  ...projects.map((project) => ({ path: `/projects/${project.slug}`, title: `${project.name} — ${person.name}`, description: project.summary, paragraphs: [kindLabels[project.kind].label, `My contribution: ${project.role}`, ...project.overview] })),
];
