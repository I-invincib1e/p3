// Mental OS content — playful, personality-driven. Edit freely. Bracketed items stay hidden until replaced.

export const traits = [
  { name: 'Reverse-engineer', type: 'Passive', note: 'Triggers on contact with any closed box, black box or locked settings menu.' },
  { name: 'Question the default', type: 'Passive', note: 'Cannot be disabled in settings. Has been tried.' },
  { name: 'Idea → interface', type: 'Active', note: 'Converts unusual ideas into things you can actually click.' },
  { name: 'Rabbit-hole diver', type: 'Dormant', note: 'Wakes up around 1 a.m. with forty open tabs.' },
  { name: 'Sci-fi daydreamer', type: 'Background', note: 'Always running. Occasionally useful.' },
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
  'in progress': 'Currently levelling up.',
  exploring: 'Reading, building small things, asking questions.',
  practising: 'Using it for real, getting better by repetition.',
  queued: 'Next on the list.',
};

export const learning = [
  { item: 'Artificial intelligence', status: 'exploring' },
  { item: 'Interactive systems & real-time graphics', status: 'exploring' },
  { item: 'Software engineering', status: 'practising' },
  { item: '[Add what you are learning right now]', status: 'queued' },
];

export const ideaSeeds = {
  a: ['A watch', 'A terminal', 'A game', 'A shader', 'A story engine', 'An assistant', 'A browser tab'],
  b: [
    'that predicts when you will stop debugging',
    'that explains your own code back to you, politely',
    'that renders your mood as liquid metal',
    'that ticks slower when you are in flow',
    'that turns psychology papers into boss fights',
    'that refuses to deploy on Fridays',
    'that narrates commits like science fiction',
  ],
};
