// Technical Arsenal constellation. Nodes with `placeholder: true` render as "uncharted" stars — replace them with your real stack.

export type ArsenalGroup = 'languages' | 'frameworks' | 'tools' | 'interests';

export const groupMeta: Record<ArsenalGroup, { label: string; color: string }> = {
  languages: { label: 'Languages', color: '#e9e7f0' },
  frameworks: { label: 'Frameworks', color: '#b096ff' },
  tools: { label: 'Tools & runtimes', color: '#7fe7ff' },
  interests: { label: 'Fields of interest', color: '#ff9ec7' },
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
  { id: 'ai', label: 'Artificial Intelligence', group: 'interests', x: 50, y: 18, note: 'The field that keeps asking what "thinking" actually means.', links: ['se', 'interactive', 'lang1'] },
  { id: 'se', label: 'Software Engineering', group: 'interests', x: 22, y: 40, note: 'Turning ideas into systems that survive contact with reality.', links: ['ts', 'react', 'lang1', 'lang2'] },
  { id: 'interactive', label: 'Interactive Systems', group: 'interests', x: 78, y: 38, note: 'Interfaces that respond, react and occasionally surprise.', links: ['three', 'glsl', 'webgpu'] },
  { id: 'exp', label: 'Experimental Tech', group: 'interests', x: 62, y: 82, note: 'Where the unusual ideas get a chance to run.', links: ['webgpu', 'wgsl', 'ai'] },

  { id: 'ts', label: 'TypeScript', group: 'languages', x: 34, y: 62, note: 'Used to build this portfolio.', links: ['react', 'three'] },
  { id: 'glsl', label: 'GLSL', group: 'languages', x: 88, y: 60, note: 'Shading language behind the visuals on this page.', links: ['three', 'webgl'] },
  { id: 'wgsl', label: 'WGSL', group: 'languages', x: 74, y: 70, note: 'WebGPU shading language — powers the background where supported.', links: ['webgpu'] },
  { id: 'lang1', label: '[Language]', group: 'languages', x: 10, y: 22, note: 'Uncharted star — add a language you work with.', links: ['tool1'], placeholder: true },
  { id: 'lang2', label: '[Language]', group: 'languages', x: 8, y: 66, note: 'Uncharted star — add a language you work with.', links: ['tool2'], placeholder: true },

  { id: 'react', label: 'React', group: 'frameworks', x: 46, y: 46, note: 'Interface layer of this portfolio.', links: ['three'] },
  { id: 'three', label: 'Three.js', group: 'frameworks', x: 64, y: 54, note: 'Renders the hero sculpture and particles.', links: ['webgl'] },
  { id: 'fw1', label: '[Framework]', group: 'frameworks', x: 30, y: 86, note: 'Uncharted star — add a framework you use.', links: ['se'], placeholder: true },

  { id: 'webgl', label: 'WebGL', group: 'tools', x: 92, y: 84, note: 'The fallback graphics path for every browser.', links: [] },
  { id: 'webgpu', label: 'WebGPU', group: 'tools', x: 86, y: 16, note: 'Next-generation GPU access in the browser.', links: [] },
  { id: 'tool1', label: '[Tool]', group: 'tools', x: 28, y: 10, note: 'Uncharted star — add a tool you rely on.', links: [], placeholder: true },
  { id: 'tool2', label: '[Tool]', group: 'tools', x: 16, y: 88, note: 'Uncharted star — add a tool you rely on.', links: [], placeholder: true },
];
