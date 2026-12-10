// Personal copy, education, experience, and site navigation. Bracketed values stay hidden until replaced.

export const person = {
  name: 'Rushikesh Pawar',
  firstName: 'Rushikesh',
  lastName: 'Pawar',
  alias: 'Invi',
  title: ['AI Engineer', 'Software Developer'],
  tagline: 'I build intelligent systems—and the software that makes them useful.',
  availability: 'Open to AI engineering roles and selected collaborations',
  bio: [
    'I’m an AI engineer and MCA student exploring intelligent systems through the software I build.',
    'My work spans voice AI, backend systems, APIs, and automation. I enjoy connecting those pieces into something useful—and understanding the fundamentals behind them.',
  ],
  location: 'Chhatrapati Sambhajinagar, Maharashtra, India',
};

export type EducationEntry = {
  degree: string;
  status: string;
  period: string;
  place: string;
  highlight?: string;
};

export const education: EducationEntry[] = [
  {
    degree: 'Master of Computer Applications',
    status: 'Pursuing',
    period: 'MCA · Present',
    place: 'Dr. Babasaheb Ambedkar Marathwada University',
    highlight: 'MCA CET — 93 percentile',
  },
  {
    degree: 'Bachelor of Computer Science',
    status: 'Completed',
    period: 'Graduated 2025',
    place: '',
  },
];

export type ExperienceEntry = {
  id: string;
  index: string;
  role: string;
  organization: string;
  period: string;
  current?: boolean;
  summary: string;
  highlights: string[];
  areas: string[];
  projectSlug?: string;
};

export const experience: ExperienceEntry[] = [
  {
    id: 'weeber',
    index: '01',
    role: 'Product & Engineering Contributor',
    organization: 'Weeber',
    period: 'Mar 2026 – Aug 2026',
    summary: 'Built conversational workflows and SaaS tooling for a voice-first AI receptionist platform.',
    highlights: [
      'Engineered inbound call routing, API integrations, and real-time voice response flows.',
      'Moved early product prototypes toward reliable multi-tenant SaaS architecture.',
    ],
    areas: ['Voice AI', 'SaaS Architecture', 'APIs'],
    projectSlug: 'weeber',
  },
  {
    id: 'shopify',
    index: '02',
    role: 'Freelance Shopify Developer',
    organization: 'Independent',
    period: 'Aug 2025 – Present',
    current: true,
    summary: 'Maintaining live Shopify storefronts and automating backend merchant operations.',
    highlights: [
      'Shipped storefront refinements, catalog updates, and dependable commerce UX.',
      'Automated order and inventory workflows via webhooks and third-party APIs.',
    ],
    areas: ['Shopify', 'Automation', 'Webhooks'],
  },
  {
    id: 'sap-sd',
    index: '03',
    role: 'SAP Sales & Distribution Operations',
    organization: 'Enterprise Operations',
    period: 'Previous experience',
    summary: 'Operated inside enterprise order, billing, and distribution pipelines in SAP.',
    highlights: [
      'Handled end-to-end order and billing cycles with strict data integrity.',
      'Learned firsthand where manual enterprise ops break—and where automation wins.',
    ],
    areas: ['Systems Thinking', 'Process Automation', 'Data Integrity'],
  },
];

export const interests = [
  { name: 'Horology', note: 'Mechanical proof that precision can be beautiful.' },
  { name: 'Gaming', note: 'Systems design disguised as entertainment.' },
  { name: 'Science fiction', note: 'Requirements documents from the future.' },
  { name: 'Storytelling', note: 'Every interface is a narrative with buttons.' },
  { name: 'Psychology', note: 'Debugging the most complex runtime there is.' },
];

export const principles = [
  { k: 'Fundamentals', v: 'Master the system before automating around it.' },
  { k: 'Pragmatism', v: 'Ship working software that solves real friction first.' },
  { k: 'Curiosity', v: 'Learn emerging tools by building—not hype.' },
];

export type GitHubRepo = {
  name: string;
  language: string;
  summary: string;
  url: string;
  tags: string[];
};

export const githubRepos: GitHubRepo[] = [
  {
    name: 'Advanced-terminal-chatbot',
    language: 'Python',
    summary: 'Multi-provider terminal AI assistant for structured CLI workflows across OpenAI and Anthropic.',
    url: 'https://github.com/I-invincib1e/Advanced-terminal-chatbot',
    tags: ['AI Agents', 'CLI', 'Multi-Provider'],
  },
  {
    name: 'Bagent',
    language: 'Python',
    summary: 'Modular Python agent toolkit for scriptable task orchestration and developer automation.',
    url: 'https://github.com/I-invincib1e/Bagent',
    tags: ['Python', 'Automation', 'Agents'],
  },
  {
    name: 'Go-Pro',
    language: 'Go',
    summary: 'Fast compiled Go CLI utility exploring concurrency patterns and systems fundamentals.',
    url: 'https://github.com/I-invincib1e/Go-Pro',
    tags: ['Go', 'Systems', 'CLI'],
  },
];

// TODO: Replace these placeholder contact constants with your real email and social profiles.
export const TODO_CONTACT_EMAIL = 'rushikesh.pawar.todo@example.com';
export const TODO_LINKEDIN_HANDLE = 'in/rushikesh-pawar-todo';
export const TODO_LINKEDIN_URL = 'https://www.linkedin.com/in/rushikesh-pawar-todo';
export const TODO_X_HANDLE = '@invi_todo';
export const TODO_X_URL = 'https://x.com/invi_todo';

export const contact = {
  email: TODO_CONTACT_EMAIL,
  socials: [
    { id: 'github', label: 'GitHub', handle: '@I-invincib1e', url: 'https://github.com/I-invincib1e' },
    { id: 'linkedin', label: 'LinkedIn', handle: TODO_LINKEDIN_HANDLE, url: TODO_LINKEDIN_URL },
    { id: 'x', label: 'X / Twitter', handle: TODO_X_HANDLE, url: TODO_X_URL },
  ],
};

export type SiteRouteItem = {
  id: 'home' | 'work' | 'about' | 'workflows' | 'design-system' | 'lab' | 'contact';
  route: string;
  label: string;
  shortLabel: string;
  index: string;
  planet: 'sun' | 'mars' | 'mercury' | 'uranus' | 'jupiter' | 'saturn' | 'neptune';
  planetName: string;
  planetLabel: string;
  summary: string;
  desktopNote?: string;
};

export const siteRoutes: SiteRouteItem[] = [
  {
    id: 'home',
    route: '/',
    label: 'Home',
    shortLabel: 'Home',
    index: '01',
    planet: 'sun',
    planetName: 'Sol',
    planetLabel: 'Sol · 0.00 AU',
    summary: 'Focused overview, flagship projects, and quick signal.',
  },
  {
    id: 'work',
    route: '/work',
    label: 'Work & Stack',
    shortLabel: 'Work',
    index: '02',
    planet: 'mars',
    planetName: 'Mars',
    planetLabel: 'Mars · 1.52 AU',
    summary: 'Complete case studies, open-source GitHub repos, and interactive skill constellation.',
  },
  {
    id: 'about',
    route: '/about',
    label: 'About & Story',
    shortLabel: 'About',
    index: '03',
    planet: 'mercury',
    planetName: 'Mercury',
    planetLabel: 'Mercury · 0.39 AU',
    summary: 'Biography, BAMU MCA credentials, engineering principles, and career timeline.',
  },
  {
    id: 'workflows',
    route: '/lab/ai',
    label: 'AI Workflows',
    shortLabel: 'Workflows',
    index: '04',
    planet: 'uranus',
    planetName: 'Uranus',
    planetLabel: 'Uranus · 19.2 AU',
    summary: 'Interactive voice & automation pipeline simulator paired with the live Liquid Matter shader.',
  },
  {
    id: 'design-system',
    route: '/lab/design-system',
    label: 'Helios System',
    shortLabel: 'Helios',
    index: '05',
    planet: 'jupiter',
    planetName: 'Jupiter',
    planetLabel: 'Jupiter · 5.20 AU',
    summary: 'Tokens, color ratios, Fraunces + Jakarta typography, motion curves, and primitives behind this portfolio.',
  },
  {
    id: 'lab',
    route: '/lab',
    label: 'LAB',
    shortLabel: 'LAB',
    index: '06',
    planet: 'saturn',
    planetName: 'Saturn',
    planetLabel: 'Saturn · 9.58 AU',
    summary: 'Personal experiments, AI explorations, interface studies, and the design behind this portfolio.',
  },
  {
    id: 'contact',
    route: '/contact',
    label: 'Contact',
    shortLabel: 'Contact',
    index: '07',
    planet: 'neptune',
    planetName: 'Neptune',
    planetLabel: 'Neptune · 30.1 AU',
    summary: 'Open roles, freelance project brief composer, direct channels, and off-duty curiosities.',
  },
];

export const mainRoutes = ['home', 'work', 'about', 'lab', 'contact'].map((id) => siteRoutes.find((item) => item.id === id)!);

export function getSiteRoute(route: string): SiteRouteItem {
  return siteRoutes.find((r) => r.route === route || r.id === route) ?? siteRoutes[0];
}

export const navLinks = [
  { id: 'about', label: 'About', index: '03', planet: 'Mercury', topBar: true, route: '/about' },
  { id: 'experience', label: 'Experience', index: '03', planet: 'Earth', topBar: false, route: '/about#experience' },
  { id: 'work', label: 'Work', index: '02', planet: 'Mars', topBar: true, route: '/work' },
  { id: 'arsenal', label: 'Areas', index: '02', planet: 'Jupiter', topBar: false, route: '/work#arsenal' },
  { id: 'laboratory', label: 'Lab', index: '06', planet: 'Saturn', topBar: true, route: '/lab' },
  { id: 'workflows', label: 'Workflows', index: '04', planet: 'Uranus', topBar: true, route: '/workflows' },
  { id: 'contact', label: 'Contact', index: '07', planet: 'Neptune', topBar: true, route: '/contact' },
] as const;

export type SectionId = 'hero' | (typeof navLinks)[number]['id'];

export const site = {
  title: 'Rushikesh Pawar — AI Engineer & Software Developer',
  description:
    'Rushikesh Pawar (Invi) — AI engineer and MCA student exploring intelligent systems, backend engineering, and automation through personal projects and experiments.',
};
