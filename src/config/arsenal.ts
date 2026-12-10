// Technical areas of hands-on experience and ongoing interest (not claims of advanced proficiency).

export type ArsenalGroup = 'ai' | 'backend' | 'platforms';

export const groupMeta: Record<ArsenalGroup, { label: string; color: string }> = {
  ai: { label: 'AI & Automation', color: '#ff9ec7' },
  backend: { label: 'Backend & Architecture', color: '#b096ff' },
  platforms: { label: 'Platforms & Craft', color: '#7fe7ff' },
};

export type ArsenalNode = {
  id: string;
  label: string;
  group: ArsenalGroup;
  x: number;
  y: number;
  note: string;
  links: string[];
  placeholder?: boolean;
};

export const arsenal: ArsenalNode[] = [
  // AI & Automation (larger interest anchors)
  {
    id: 'ai-agents',
    label: 'AI & AI Agents',
    group: 'ai',
    x: 50,
    y: 16,
    note: 'Hands-on exploration of practical artificial intelligence, tool-using agents, and context-aware workflows.',
    links: ['voice-ai', 'python', 'automation', 'ai-eng'],
  },
  {
    id: 'voice-ai',
    label: 'Voice AI Systems',
    group: 'ai',
    x: 80,
    y: 22,
    note: 'Explored through startup product work on Weeber—real-time conversational call flows and voice-first UX.',
    links: ['ai-agents', 'apis', 'saas'],
  },
  {
    id: 'automation',
    label: 'Workflow Automation',
    group: 'ai',
    x: 78,
    y: 48,
    note: 'Connecting messaging bots, webhooks, and storefront events to eliminate repetitive manual steps.',
    links: ['ai-agents', 'python', 'apis', 'shopify'],
  },
  {
    id: 'ai-eng',
    label: 'AI-Assisted Engineering',
    group: 'ai',
    x: 48,
    y: 72,
    note: 'Using modern AI coding workflows thoughtfully to prototype faster while validating every system detail.',
    links: ['ai-agents', 'saas', 'git'],
  },

  // Backend & Architecture
  {
    id: 'python',
    label: 'Python Development',
    group: 'backend',
    x: 20,
    y: 22,
    note: 'Go-to language for scripting, Telegram automation (Nox), backend services, and AI experimentation.',
    links: ['ai-agents', 'backend', 'automation'],
  },
  {
    id: 'backend',
    label: 'Backend Development',
    group: 'backend',
    x: 24,
    y: 48,
    note: 'Building dependable server logic, data models, and event pipelines that keep applications predictable.',
    links: ['python', 'apis', 'saas', 'git'],
  },
  {
    id: 'saas',
    label: 'SaaS Architecture',
    group: 'backend',
    x: 52,
    y: 44,
    note: 'Experience shaping multi-part web products—from onboarding and operator dashboards to backend integrations.',
    links: ['backend', 'voice-ai', 'apis', 'ai-eng'],
  },
  {
    id: 'apis',
    label: 'API Integrations',
    group: 'backend',
    x: 18,
    y: 72,
    note: 'Wiring third-party platforms, webhooks, messaging APIs, and commerce services into cohesive workflows.',
    links: ['backend', 'automation', 'shopify', 'voice-ai'],
  },

  // Platforms & Craft
  {
    id: 'shopify',
    label: 'Shopify Development',
    group: 'platforms',
    x: 76,
    y: 74,
    note: 'Freelance experience maintaining live e-commerce storefronts, theme updates, and merchant automations.',
    links: ['apis', 'automation', 'git'],
  },
  {
    id: 'git',
    label: 'Git & GitHub',
    group: 'platforms',
    x: 34,
    y: 88,
    note: 'Everyday version control, branching discipline, and public shipping under @I-invincib1e.',
    links: ['backend', 'ai-eng', 'shopify'],
  },
];
