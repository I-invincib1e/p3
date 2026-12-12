import type { Project } from './projects';

export const HOME_FEATURED_SLUGS = ['weeber', 'nox', 'shader-laboratory'] as const;

export type HomeCraftPortal = {
  index: string;
  title: string;
  meta: string;
  summary: string;
  to: string;
  cta: string;
};

export const homeCraftPortals: HomeCraftPortal[] = [
  {
    index: '01',
    title: 'Helios Component Library',
    meta: '67 live components · Copyable TSX',
    summary: 'Interactive backgrounds, horology dials, cards, typography, and motion primitives sharing one canonical token source.',
    to: '/lab/interfaces',
    cta: 'Browse library',
  },
  {
    index: '02',
    title: 'AI Workflows Simulator',
    meta: 'Voice & automation · Interactive',
    summary: 'Step-through voice receptionist routing and event-driven automation flows paired with the live Liquid Matter shader.',
    to: '/lab/ai',
    cta: 'Open simulator',
  },
  {
    index: '03',
    title: 'Shaders & Orbital Lab',
    meta: 'GLSL · WebGL · Three.js',
    summary: 'Curved spatial galleries, procedural planet shaders, and real-time GPU studies isolated from the core editorial routes.',
    to: '/lab/experiments',
    cta: 'Enter studio',
  },
];

export function getHomeFeaturedProjects(allProjects: readonly Project[]): Project[] {
  const bySlug = new Map(allProjects.map((project) => [project.slug, project]));
  return HOME_FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter((p): p is Project => Boolean(p));
}
