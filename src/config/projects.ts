// Projects. Replace [bracketed] placeholders with real details; add `image` paths (e.g. '/projects/weeber.jpg') for screenshots.

export type ProjectKind = 'previous' | 'experimental' | 'concept' | 'live';

export const kindLabels: Record<ProjectKind, { label: string; hint: string }> = {
  previous: { label: 'Previous work', hint: 'Work I contributed to in the past' },
  experimental: { label: 'Experimental venture', hint: 'An ongoing experiment' },
  concept: { label: 'Concept · Proposed', hint: 'An idea in exploration — not built yet' },
  live: { label: 'Live in this portfolio', hint: 'You can use it right now' },
};

export type ProjectMotif = 'wave' | 'scan' | 'ghost' | 'ripple';

export type Project = {
  slug: string;
  index: string;
  name: string;
  kind: ProjectKind;
  mode: number;
  motif: ProjectMotif;
  caption: string;
  summary: string;
  overview: string[];
  role: string;
  period: string;
  status: string;
  stack: string[];
  explores: string[];
  links: { label: string; url: string }[];
  image?: string;
};

export const projects: Project[] = [
  {
    slug: 'weeber',
    index: '01',
    name: 'Weeber',
    kind: 'previous',
    mode: 0,
    motif: 'wave',
    caption: 'Listening for the first word',
    summary: 'Engineering and product development work on a voice-first AI receptionist platform.',
    overview: [
      'Weeber is a voice-first AI receptionist platform. I worked on its engineering and product development.',
      '[Describe the problem Weeber solves and what you personally built or shaped.]',
    ],
    role: '[Your role — e.g. Engineering & Product]',
    period: '[Year – Year]',
    status: 'Previous work',
    stack: ['[Technology]', '[Technology]', '[Technology]'],
    explores: ['Voice-first interaction', 'AI-assisted reception', 'Product development'],
    links: [{ label: 'Website', url: '[https://project-url]' }],
  },
  {
    slug: 'codesaathi',
    index: '02',
    name: 'CodeSaathi',
    kind: 'experimental',
    mode: 1,
    motif: 'scan',
    caption: 'Compiling a small company',
    summary: 'An experimental web development and digital solutions venture.',
    overview: [
      'CodeSaathi is an experimental venture in web development and digital solutions.',
      '[Describe what CodeSaathi offers, who it is for and where the experiment is heading.]',
    ],
    role: '[Your role — e.g. Founder]',
    period: '[Year] – present',
    status: 'Experimental · ongoing',
    stack: ['[Technology]', '[Technology]', '[Technology]'],
    explores: ['Web development', 'Digital solutions', 'Venture building'],
    links: [{ label: 'Website', url: '[https://project-url]' }],
  },
  {
    slug: 'cortana',
    index: '03',
    name: 'CORTANA',
    kind: 'concept',
    mode: 2,
    motif: 'ghost',
    caption: 'Not built. Still thinking.',
    summary:
      'A proposed personal AI assistant exploring automation, contextual awareness and system-level interactions.',
    overview: [
      'CORTANA is a proposed personal AI assistant. It is a concept in exploration and has not been built yet.',
      'The idea explores three questions: what should an assistant automate, how much context should it understand, and how deeply should it interact with the system it lives on?',
    ],
    role: 'Concept & research',
    period: 'Proposed',
    status: 'Concept · not yet built',
    stack: ['[Planned technology]', '[Planned technology]'],
    explores: ['Automation', 'Contextual awareness', 'System-level interactions'],
    links: [{ label: 'Concept notes', url: '[https://notes-url]' }],
  },
  {
    slug: 'shader-laboratory',
    index: '04',
    name: 'Shader Laboratory',
    kind: 'live',
    mode: 3,
    motif: 'ripple',
    caption: 'Running on your GPU right now',
    summary: 'Six interactive graphics experiments integrated into this portfolio.',
    overview: [
      'The Shader Laboratory is a real-time graphics playground built into this site, with six experiments: Liquid Matter, Event Horizon, Particle Universe, Artificial Life, Infinite Recursion and Geometry Engine.',
      'Each one is labelled honestly as a real simulation, exact mathematics, physically inspired or an artistic approximation, and each explains how it works. Everything runs in your browser, and Liquid Matter can project its settings onto the background of the whole site.',
    ],
    role: 'Design & development',
    period: 'Live',
    status: 'Live in this portfolio',
    stack: ['React', 'TypeScript', 'WebGL', 'GLSL', 'WebGPU', 'WGSL', 'Three.js'],
    explores: ['Real-time graphics', 'Procedural noise', 'Interactive systems'],
    links: [{ label: 'Open the Laboratory', url: '/#laboratory' }],
  },
];

export const findProject = (slug: string | undefined) => projects.find((p) => p.slug === slug);
