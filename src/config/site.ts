// Personal copy, education, experience, and site navigation. Bracketed values stay hidden until replaced.

export const person = {
  name: 'Rushikesh Pawar',
  firstName: 'Rushikesh',
  lastName: 'Pawar',
  alias: 'Invi',
  title: ['Software Developer', 'AI & Automation Enthusiast'],
  tagline: 'Turning real-world problems into functional AI, SaaS, and automated software.',
  availability: 'Open to job opportunities and freelance projects',
  bio: [
    "I'm Rushikesh Pawar, a software developer and MCA student with hands-on experience in AI-powered applications, SaaS development, e-commerce and automation.",
    "My experience includes contributing to a voice AI startup, maintaining Shopify storefronts and building independent software projects. I'm particularly interested in intelligent agents, backend systems, automation and practical applications of artificial intelligence.",
    'I enjoy exploring emerging technologies, solving real-world problems and turning ideas into functional software products while continuously strengthening my computer science fundamentals.',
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
    summary:
      'Contributed across product and engineering for a voice-first AI receptionist SaaS platform handling inbound call flows and operator tooling.',
    highlights: [
      'Shaped conversational workflows, API integrations, and real-time voice AI response paths.',
      'Collaborated on SaaS architecture and product iterations from early prototypes toward production reliability.',
    ],
    areas: ['Voice AI systems', 'SaaS architecture', 'API integrations'],
    projectSlug: 'weeber',
  },
  {
    id: 'shopify',
    index: '02',
    role: 'Freelance Shopify Developer',
    organization: 'Independent',
    period: 'Aug 2025 – Present',
    current: true,
    summary:
      'Maintaining live Shopify storefronts, refining commerce experiences, and automating operational workflows for independent merchants.',
    highlights: [
      'Maintained storefronts, theme adjustments, and catalog configurations for dependable day-to-day e-commerce operations.',
      'Connected storefront workflows with practical automation and third-party APIs to cut repetitive manual work.',
    ],
    areas: ['Shopify development', 'Workflow automation', 'API integrations'],
  },
  {
    id: 'sap-sd',
    index: '03',
    role: 'SAP Sales & Distribution Operations',
    organization: 'Enterprise Operations',
    period: 'Previous experience',
    summary:
      'Worked inside structured enterprise sales and distribution workflows—grounding how I think about business processes, data integrity, and operational software.',
    highlights: [
      'Navigated end-to-end order, billing, and distribution operations inside an enterprise SAP environment.',
      'Built an appreciation for where rigid manual workflows break down—and where thoughtful software automation actually helps.',
    ],
    areas: ['Backend systems thinking', 'Workflow automation', 'Operational clarity'],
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
  { k: 'Fundamentals', v: 'Understand the underlying system before automating around it.' },
  { k: 'Pragmatism', v: 'Ship functional software that solves a real problem first.' },
  { k: 'Curiosity', v: 'Explore emerging tools honestly—learn by building, not hype.' },
];

export const contact = {
  email: '[your.email@example.com]',
  socials: [
    { id: 'github', label: 'GitHub', handle: '@I-invincib1e', url: 'https://github.com/I-invincib1e' },
    { id: 'linkedin', label: 'LinkedIn', handle: '[in/your-profile]', url: '[https://www.linkedin.com/in/your-profile]' },
    { id: 'x', label: 'X / Twitter', handle: '[@your-handle]', url: '[https://x.com/your-handle]' },
  ],
};

export const navLinks = [
  { id: 'about', label: 'About', index: '02', topBar: true },
  { id: 'experience', label: 'Experience', index: '03', topBar: true },
  { id: 'work', label: 'Work', index: '04', topBar: true },
  { id: 'arsenal', label: 'Areas', index: '05', topBar: false },
  { id: 'laboratory', label: 'Lab', index: '06', topBar: true },
  { id: 'mental-os', label: 'Mental OS', index: '07', topBar: false },
  { id: 'contact', label: 'Contact', index: '08', topBar: true },
] as const;

export type SectionId = 'hero' | (typeof navLinks)[number]['id'];

export const site = {
  title: 'Rushikesh Pawar — Software Developer & AI Enthusiast',
  description:
    'Rushikesh Pawar (Invi) — Software Developer and MCA student building AI-powered applications, SaaS platforms, Shopify storefronts, and automation systems.',
};
