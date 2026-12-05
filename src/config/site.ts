// All personal copy lives here. Values in [square brackets] are placeholders and stay hidden from visitors until replaced.

export const person = {
  name: 'Sushant Pawar',
  firstName: 'Sushant',
  lastName: 'Pawar',
  title: ['Computer Scientist', 'Developer', 'AI Enthusiast'],
  tagline: 'Building things at the intersection of logic, curiosity and imagination.',
  bio: [
    "I'm a computer science graduate and MCA student interested in artificial intelligence, software engineering, interactive systems and experimental technology.",
    'I enjoy exploring how things work, questioning conventional approaches and turning unusual ideas into functional digital experiences.',
  ],
  location: '[Your city, Country]',
};

export const education = [
  { degree: 'Bachelor of Computer Science', status: 'Completed', period: '[Year – Year]', place: '[University name]' },
  { degree: 'Master of Computer Applications', status: 'In progress', period: '[Year] – present', place: '[University name]' },
];

export const interests = [
  { name: 'Horology', note: 'Mechanical proof that precision can be beautiful.' },
  { name: 'Gaming', note: 'Systems design disguised as entertainment.' },
  { name: 'Science fiction', note: 'Requirements documents from the future.' },
  { name: 'Storytelling', note: 'Every interface is a narrative with buttons.' },
  { name: 'Psychology', note: 'Debugging the most complex runtime there is.' },
];

export const principles = [
  { k: 'Logic', v: 'Understand the system before trying to bend it.' },
  { k: 'Curiosity', v: 'Question the default. Then question the answer.' },
  { k: 'Imagination', v: 'Make it work first — then make it make people wonder.' },
];

export const contact = {
  email: 'your.email@example.com',
  socials: [
    { id: 'github', label: 'GitHub', handle: '@your-username', url: '[https://github.com/your-username]' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'in/your-profile', url: '[https://www.linkedin.com/in/your-profile]' },
    { id: 'x', label: 'X / Twitter', handle: '@your-handle', url: '[https://x.com/your-handle]' },
    { id: 'instagram', label: 'Instagram', handle: '@your-handle', url: '[https://www.instagram.com/your-handle]' },
  ],
};

export const navLinks = [
  { id: 'about', label: 'About', index: '02' },
  { id: 'work', label: 'Work', index: '03' },
  { id: 'arsenal', label: 'Arsenal', index: '04' },
  { id: 'laboratory', label: 'Lab', index: '05' },
  { id: 'mental-os', label: 'Mental OS', index: '06' },
  { id: 'contact', label: 'Contact', index: '07' },
] as const;

export type SectionId = 'hero' | (typeof navLinks)[number]['id'];

export const site = {
  title: 'Sushant Pawar — Beyond the Interface',
  description:
    'Sushant Pawar — Computer Scientist, Developer and AI Enthusiast. Building things at the intersection of logic, curiosity and imagination.',
};
