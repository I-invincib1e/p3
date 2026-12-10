// Featured projects and case studies — each rendered with its own live procedural abstract art shader.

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
    links: [{ label: 'Ask about this work', url: '/contact' }],
    imageAlt: 'Generative abstract acoustic ribbons and solar-violet harmonics representing Weeber voice AI',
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
      { label: 'Ask about Nox', url: '/contact' },
    ],
    imageAlt: 'Generative abstract cyan and silver signal interference contours representing Nox automation',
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
      { label: 'Discuss a project', url: '/contact' },
      { label: 'GitHub profile', url: 'https://github.com/I-invincib1e' },
    ],
    imageAlt: 'Generative abstract architectural light planes and warm platinum strata representing CodeSaathi Technologies',
  },
  {
    slug: 'cortana',
    index: '04',
    name: 'CORTANA',
    kind: 'concept',
    mode: 3,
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
    links: [{ label: 'Share thoughts on the concept', url: '/contact' }],
    imageAlt: 'Generative abstract orbital prism caustics representing CORTANA personal AI concept',
  },
  {
    slug: 'shader-laboratory',
    index: '05',
    name: 'Shader Laboratory',
    kind: 'live',
    mode: 4,
    motif: 'ripple',
    caption: 'Running on your GPU right now',
    summary: 'Interactive graphics experiments, Hero backdrops, and 62 live components integrated directly into this portfolio.',
    overview: [
      'The Shader Laboratory is a real-time graphics and UI workbench built into this site—combining full-viewport WebGL Hero backdrops, all five procedural project abstract art shaders, portfolio observatory planets, 3D drag-to-orbit Solar System worlds, and 62 interactive Helios components.',
      'Each module runs locally in the browser and shares portable Helios tokens with copyable single-file React TSX.',
    ],
    role: 'Design & development',
    period: 'Live',
    status: 'Live in this portfolio',
    stack: ['React', 'TypeScript', 'WebGL', 'GLSL', 'WebGPU', 'Three.js'],
    explores: ['Real-time graphics', 'Procedural shaders', 'Interactive systems'],
    links: [{ label: 'Open the Lab studio', url: '/lab' }],
    imageAlt: 'Generative iridescent liquid obsidian-chrome abstract art representing the Shader Laboratory',
  },
];

export const findProject = (slug: string | undefined) => projects.find((p) => p.slug === slug);

