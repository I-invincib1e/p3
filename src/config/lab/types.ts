import type { ParamDef, Params } from '@/gfx/lab/types';
import type { PlanetId } from '@/gfx/planets/planetTextures';

export type LabCategory =
  | 'backgrounds'
  | 'cards'
  | 'buttons'
  | 'motion'
  | 'solar'
  | 'typography'
  | 'navigation'
  | 'data'
  | 'geometry';

export type SolarBodyId =
  | 'sun'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export type LabBackdropId = 'obsidian' | 'blueprint' | 'starfield' | 'slate';

export const LAB_CATEGORY_ORDER: LabCategory[] = [
  'backgrounds',
  'cards',
  'buttons',
  'motion',
  'solar',
  'typography',
  'navigation',
  'data',
  'geometry',
];

export const labCategoryMeta: Record<LabCategory, { label: string; short: string; description: string }> = {
  backgrounds: {
    label: 'Backgrounds',
    short: 'Backgrounds',
    description: 'Full-viewport Hero and whole-portfolio WebGL backdrops, project abstract art shaders, and planetary horizon stages.',
  },
  cards: {
    label: 'Cards',
    short: 'Cards',
    description: 'Tactile dark surfaces with cursor specular sheen, 3D tilt, border beams, and depth stacks.',
  },
  buttons: {
    label: 'Buttons',
    short: 'Buttons',
    description: 'High-craft interactive triggers with magnetic physics, clip-path fills, and morphing states.',
  },
  motion: {
    label: 'Motion Objects',
    short: 'Motion',
    description: 'Parametric 3D forms, orbital scrubbers, particle fields, and physics-driven spatial motion.',
  },
  solar: {
    label: 'Solar System',
    short: 'Solar',
    description: 'Portfolio observatory horizon planets and interactive 3D drag-to-orbit celestial worlds.',
  },
  typography: {
    label: 'Typography',
    short: 'Type',
    description: 'Expressive display choreography: scroll-lit reading, scramble decodes, and proximity waves.',
  },
  navigation: {
    label: 'Navigation',
    short: 'Nav',
    description: 'Precision tabs, fuzzy command palettes, hierarchical rails, and proximity docks.',
  },
  data: {
    label: 'Data Display',
    short: 'Data',
    description: 'Editorial tabular ledgers, execution pipeline bars, and interactive sparkline telemetry.',
  },
  geometry: {
    label: 'Space Geometry',
    short: 'Geometry',
    description: 'Mathematical astronomical instruments: astrolabes, Lissajous waveguides, pulsars, and orreries.',
  },
};

export type LabItem = {
  id: string;
  name: string;
  category: LabCategory;
  tagline: string;
  description: string;
  useCases: string[];
  tech: string[];
  keywords?: string[];
  params: ParamDef[];
  shaderId?: string;
  solarBody?: SolarBodyId;
  portfolioPlanet?: PlanetId;
  abstractMode?: number;
  code: (values: Params) => string;
};
