// Featured projects and case studies — all five works including Nox with bespoke artwork.
import weeberImg from '@/assets/images/project_weeber_acoustics_1796806538283.jpg';
import noxImg from '@/assets/images/project_nox_relay_1796890592986.jpg';
import codesaathiImg from '@/assets/images/project_codesaathi_grid_1796806538012.jpg';
import cortanaImg from '@/assets/images/project_cortana_monolith_1796806539031.jpg';
import labImg from '@/assets/images/portfolio_og_share_1796806539955.jpg';

export type ProjectKind = 'previous' | 'experimental' | 'concept' | 'live';

export const kindLabels: Record<ProjectKind, { label: string; hint: string }> = {
  previous: { label: 'Previous work', hint: 'Startup work I contributed to' },
  experimental: { label: 'Independent build', hint: 'An active build or initiative' },
  concept: { label: 'Concept · Proposed', hint: 'An idea in exploration — not built yet' },
  live: { label: 'Live in this portfolio', hint: 'Running right now on your device' },
};

export type ProjectMotif = 'wave' | 'relay' | 'scan' | 'ghost' | 'ripple';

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
  imageAlt?: string;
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
    summary: 'Voice-first AI receptionist SaaS platform.',
    overview: [
      'Weeber is a voice-first AI receptionist SaaS platform built to answer, qualify, and route inbound business calls through natural conversation rather than rigid phone menus.',
      'As a Product & Engineering Contributor, I worked across conversational workflows, API orchestration, and product-facing interfaces—helping bridge real-time voice AI capabilities with practical SaaS reliability.',
    ],
    role: 'Product & Engineering Contributor',
    period: 'Mar 2026 – Aug 2026',
    status: 'Previous startup work',
    stack: ['Voice AI Systems', 'Python', 'API Integrations', 'SaaS Architecture'],
    explores: ['Voice-first interaction', 'AI-assisted reception', 'SaaS product engineering'],
    links: [{ label: 'Ask about this work', url: '/#contact' }],
    image: weeberImg,
    imageAlt: 'Dark brushed platinum acoustic wave resonator representing Weeber voice-first AI SaaS platform',
  },
  {
    slug: 'nox',
    index: '02',
    name: 'Nox',
    kind: 'experimental',
    mode: 1,
    motif: 'relay',
    caption: 'Automation that replies before you switch tabs',
    summary: 'Telegram userbot, workflow automation, and interactive command interfaces.',
    overview: [
      'Nox is an independent software project built around a modular Telegram userbot, automated command pipelines, and interactive message-driven interfaces.',
      'Designed as a personal automation playground, it explores event-driven Python scripting, stateful command routing, and clean user-facing controls right inside messaging workflows.',
    ],
    role: 'Creator & Developer',
    period: 'Independent project',
    status: 'Independent build',
    stack: ['Python', 'Telegram API', 'Workflow Automation', 'Interactive Interfaces'],
    explores: ['Telegram userbot architecture', 'Event-driven automation', 'Conversational UI'],
    links: [
      { label: 'Explore on GitHub', url: 'https://github.com/I-invincib1e' },
      { label: 'Ask about Nox', url: '/#contact' },
    ],
    image: noxImg,
    imageAlt: 'Matte obsidian and brushed platinum modular signal relay apparatus representing Nox automation engine',
  },
  {
    slug: 'codesaathi',
    index: '03',
    name: 'CodeSaathi Technologies',
    kind: 'experimental',
    mode: 2,
    motif: 'scan',
    caption: 'Turning ideas into practical software',
    summary: 'Independent technology initiative exploring functional software solutions.',
    overview: [
      'CodeSaathi Technologies is an independent technology initiative focused on exploring practical software solutions—from web applications and Shopify storefronts to workflow automation tools.',
      'It serves as a testing ground for turning real-world business problems into clean, maintainable digital products without unnecessary overhead.',
    ],
    role: 'Founder & Builder',
    period: 'Ongoing',
    status: 'Independent initiative',
    stack: ['SaaS Architecture', 'Shopify', 'Backend Development', 'API Integrations'],
    explores: ['Practical software products', 'E-commerce & web systems', 'Independent building'],
    links: [
      { label: 'Discuss a project', url: '/#contact' },
      { label: 'GitHub profile', url: 'https://github.com/I-invincib1e' },
    ],
    image: codesaathiImg,
    imageAlt: 'Architectural dark glass planes and platinum light grid representing CodeSaathi Technologies',
  },
  {
    slug: 'cortana',
    index: '04',
    name: 'CORTANA',
    kind: 'concept',
    mode: 2,
    motif: 'ghost',
    caption: 'Not built. Still thinking.',
    summary:
      'A proposed personal AI assistant concept exploring intelligent agents, contextual awareness, and system-level automation.',
    overview: [
      'CORTANA is a proposed personal AI assistant. It is a concept in exploration and has not been built yet.',
      'The concept explores three questions: what repetitive tasks an intelligent agent should handle autonomously, how much local context it should track, and how deeply it can integrate with everyday workflows without sacrificing user control.',
    ],
    role: 'Concept & research',
    period: 'Proposed',
    status: 'Concept · not yet built',
    stack: ['AI Agents', 'Python', 'Workflow Automation', 'API Orchestration'],
    explores: ['Intelligent agents', 'Contextual awareness', 'System-level automation'],
    links: [{ label: 'Share thoughts on the concept', url: '/#contact' }],
    image: cortanaImg,
    imageAlt: 'Dark smoked-quartz prism casting silver and violet light caustics representing CORTANA concept',
  },
  {
    slug: 'shader-laboratory',
    index: '05',
    name: 'Shader Laboratory',
    kind: 'live',
    mode: 3,
    motif: 'ripple',
    caption: 'Running on your GPU right now',
    summary: 'Six interactive graphics experiments integrated directly into this portfolio.',
    overview: [
      'The Shader Laboratory is a real-time graphics playground built into this site, with six experiments: Liquid Matter, Event Horizon, Particle Universe, Artificial Life, Infinite Recursion, and Geometry Engine.',
      'Each experiment states plainly whether it is a real simulation, exact mathematics, physically inspired, or an artistic approximation. Everything runs locally on your GPU, and Liquid Matter can project onto the site backdrop.',
    ],
    role: 'Design & development',
    period: 'Live',
    status: 'Live in this portfolio',
    stack: ['React', 'TypeScript', 'WebGL', 'GLSL', 'WebGPU', 'Three.js'],
    explores: ['Real-time graphics', 'Procedural shaders', 'Interactive systems'],
    links: [{ label: 'Open the Laboratory', url: '/#laboratory' }],
    image: labImg,
    imageAlt: 'Liquid brushed-platinum form suspended in obsidian space representing the Shader Laboratory',
  },
];

export const findProject = (slug: string | undefined) => projects.find((p) => p.slug === slug);
