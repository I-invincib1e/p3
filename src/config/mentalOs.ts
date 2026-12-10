// Mental OS content for Invi (Rushikesh Pawar) — playful, personality-driven.

export const traits = [
  { name: 'Problem → product', type: 'Active', note: 'Turns messy real-world bottlenecks into working scripts, bots, or web apps.' },
  { name: 'Reverse-engineer', type: 'Passive', note: 'Triggers on contact with any black box, API, or clunky workflow.' },
  { name: 'Question the default', type: 'Passive', note: 'Cannot be disabled in settings. Has been tried.' },
  { name: 'Automation instinct', type: 'Active', note: 'If a task happens twice, a Python script is already halfway written.' },
  { name: 'Sci-fi daydreamer', type: 'Background', note: 'Always running. Occasionally turns into a project spec.' },
];

export const inventory: Record<string, { kind: string; effect: string }> = {
  Horology: { kind: 'Obsession', effect: 'Notices every clock in the room. Judges most of them.' },
  Gaming: { kind: 'Training ground', effect: 'Reads any interface as a skill tree waiting to be optimised.' },
  'Science fiction': { kind: 'Lens', effect: 'Treats the present as a rough draft of something stranger.' },
  Storytelling: { kind: 'Tool', effect: 'Every feature gets an origin story, whether it needs one or not.' },
  Psychology: { kind: 'Field manual', effect: 'Quietly wonders why you clicked that.' },
};

export const learningStatus: Record<string, string> = {
  completed: 'Done and dusted. Still revisited.',
  pursuing: 'Currently levelling up at Dr. Babasaheb Ambedkar Marathwada University (MCA CET — 93 percentile).',
  'in progress': 'Currently levelling up.',
  exploring: 'Reading, building small systems, asking questions.',
  practising: 'Using it on real products and freelance builds.',
  queued: 'Next on the list.',
};

export const learning = [
  { item: 'AI agents & voice AI', status: 'exploring' },
  { item: 'Backend systems & SaaS', status: 'practising' },
  { item: 'Workflow automation & APIs', status: 'practising' },
  { item: 'WebGPU & real-time graphics', status: 'exploring' },
];

export const ideaSeeds = {
  a: ['A Telegram bot', 'A voice agent', 'A Shopify automation', 'A terminal', 'A shader', 'A SaaS workflow', 'An assistant'],
  b: [
    'that predicts when you will stop debugging',
    'that turns messy support calls into clean structured tickets',
    'that renders your mood as liquid metal',
    'that ticks slower when you are in flow',
    'that automates every Friday storefront checklist',
    'that refuses to deploy without tests',
    'that narrates git commits like science fiction',
  ],
};
