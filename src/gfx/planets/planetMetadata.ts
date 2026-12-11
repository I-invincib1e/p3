/**
 * Pure planetary metadata (zero static image imports).
 *
 * Metadata-only consumers (`Navbar`, `ChapterEyebrow`, `Arsenal`, LAB configs,
 * and `crawlerPages` doc generators) import from this module so routes never
 * pull planetary texture URLs into the entry bundle unless a planet actually renders.
 */

import { CANONICAL_PLANETARY_ACCENTS } from '../../design-system/canonical.js';

export type PlanetId = 'sun' | 'mercury' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
export type PlanetEdge = 'left' | 'right' | 'center';
export type PlanetVariant = 'hero-half' | 'edge-half' | 'edge-rings' | 'gravity-core' | 'anchor' | 'wide' | 'compact';
export type PlanetTextureTier = 'compact' | 'full';

export type PlanetMetadata = {
  id: PlanetId;
  index: string;
  name: string;
  au: string;
  chapter: string;
  purpose: string;
  sectionId: string;
  alt: string;
  accent: string;
  wide?: boolean;
  /** Default viewport horizon edge for half-hemisphere framing */
  edge: PlanetEdge;
  /** Ultra-slow axial rotation period in seconds (0 uses gentle precession instead) */
  spinSeconds: number;
  spinDirection: 1 | -1;
  /** Self-luminous bodies (Sun) omit the directional shadow terminator */
  luminous?: boolean;
  /** Radial mask feathering so pure-black backgrounds blend invisibly into obsidian */
  mask: string;
};

export type PlanetSpec = PlanetMetadata;

export const PLANET_ORDER: PlanetId[] = ['sun', 'mercury', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

/**
 * Selects the optimal WebP resolution tier for a rendered planet surface:
 * - `compact` (512px / 688×384 WebP, ~10–55 KB) for decorative horizons, anchors, and menu thumbnails.
 * - `full` (1024px / 1376×768 WebP, ~41–164 KB) for hero-scale, ringed, gravity-core, or LAB full previews.
 */
export function resolvePlanetTextureTier(
  variant: PlanetVariant,
  quality: 'auto' | PlanetTextureTier = 'auto',
): PlanetTextureTier {
  if (quality === 'compact' || quality === 'full') return quality;
  if (variant === 'hero-half' || variant === 'edge-rings' || variant === 'gravity-core') {
    return 'full';
  }
  return 'compact';
}

export const PLANETS: Record<PlanetId, PlanetMetadata> = {
  sun: {
    id: 'sun',
    index: '01',
    name: 'Sun',
    au: '0.00 AU',
    chapter: 'Origin · Introduction',
    purpose: 'Center of the system — identity, fundamentals, and momentum',
    sectionId: 'hero',
    alt: 'High-resolution solar observatory photograph of the Sun with golden granulation and coronal loops',
    accent: CANONICAL_PLANETARY_ACCENTS.sol,
    edge: 'left',
    spinSeconds: 200,
    spinDirection: 1,
    luminous: true,
    mask: 'radial-gradient(circle at 50% 50%, black 46%, rgba(0,0,0,0.86) 56%, transparent 72%)',
  },
  mercury: {
    id: 'mercury',
    index: '02',
    name: 'Mercury',
    au: '0.39 AU',
    chapter: 'Core · Fundamentals',
    purpose: 'Dense, stripped-back rocky core — computer science and engineering discipline',
    sectionId: 'about',
    alt: 'Observatory photograph of planet Mercury with crisp silicate craters and sharp shadow terminator',
    accent: CANONICAL_PLANETARY_ACCENTS.mercury,
    edge: 'right',
    spinSeconds: 220,
    spinDirection: 1,
    mask: 'radial-gradient(circle at 50% 50%, black 48%, rgba(0,0,0,0.75) 58%, transparent 72%)',
  },
  earth: {
    id: 'earth',
    index: '03',
    name: 'Earth',
    au: '1.00 AU',
    chapter: 'Biosphere · Production',
    purpose: 'Living systems — where software ships into real startups and storefronts',
    sectionId: 'experience',
    alt: 'Orbital photograph of planet Earth showing continents, cloud formations, and night city lights along the terminator',
    accent: CANONICAL_PLANETARY_ACCENTS.earth,
    edge: 'left',
    spinSeconds: 175,
    spinDirection: 1,
    mask: 'radial-gradient(circle at 50% 50%, black 48%, rgba(0,0,0,0.8) 58%, transparent 72%)',
  },
  mars: {
    id: 'mars',
    index: '04',
    name: 'Mars',
    au: '1.52 AU',
    chapter: 'Frontier · Shipped Builds',
    purpose: 'Field engineering — products, concepts, and public open-source code',
    sectionId: 'work',
    alt: 'Observatory photograph of planet Mars highlighting terracotta deserts and Valles Marineris canyons',
    accent: CANONICAL_PLANETARY_ACCENTS.mars,
    edge: 'right',
    spinSeconds: 190,
    spinDirection: 1,
    mask: 'radial-gradient(circle at 50% 50%, black 48%, rgba(0,0,0,0.75) 58%, transparent 72%)',
  },
  jupiter: {
    id: 'jupiter',
    index: '05',
    name: 'Jupiter',
    au: '5.20 AU',
    chapter: 'Gravity · Exploration',
    purpose: 'Strongest gravitational pull — holding core technical domains in orbit',
    sectionId: 'arsenal',
    alt: 'Observatory photograph of planet Jupiter showing swirling cloud bands and the Great Red Spot',
    accent: CANONICAL_PLANETARY_ACCENTS.jupiter,
    edge: 'center',
    spinSeconds: 155,
    spinDirection: 1,
    mask: 'radial-gradient(circle at 50% 50%, black 48%, rgba(0,0,0,0.75) 58%, transparent 72%)',
  },
  saturn: {
    id: 'saturn',
    index: '06',
    name: 'Saturn',
    au: '9.58 AU',
    chapter: 'Rings · Visual Lab',
    purpose: 'Concentric rings of craft — real-time shaders and copyable UI modules',
    sectionId: 'laboratory',
    alt: 'Cassini observatory photograph of planet Saturn and its concentric translucent ring system',
    accent: CANONICAL_PLANETARY_ACCENTS.saturn,
    wide: true,
    edge: 'right',
    spinSeconds: 0,
    spinDirection: 1,
    mask: 'radial-gradient(ellipse 48% 45% at 50% 50%, black 58%, rgba(0,0,0,0.75) 74%, transparent 94%)',
  },
  uranus: {
    id: 'uranus',
    index: '07',
    name: 'Uranus',
    au: '19.2 AU',
    chapter: '98° Tilt · Automation',
    purpose: 'Sideways axial tilt — thinking differently through autonomous workflows',
    sectionId: 'workflows',
    alt: 'Observatory photograph of planet Uranus showing glacial cyan atmospheric haze and vertical ring',
    accent: CANONICAL_PLANETARY_ACCENTS.uranus,
    edge: 'left',
    spinSeconds: 230,
    spinDirection: -1,
    mask: 'radial-gradient(circle at 50% 50%, black 40%, rgba(0,0,0,0.75) 52%, transparent 69%)',
  },
  neptune: {
    id: 'neptune',
    index: '08',
    name: 'Neptune',
    au: '30.1 AU',
    chapter: 'Deep Signal · Contact',
    purpose: 'Outer horizon — off-duty curiosity and an open line for opportunities',
    sectionId: 'contact',
    alt: 'Observatory photograph of planet Neptune with deep cobalt bands and silver-violet methane cloud streaks',
    accent: CANONICAL_PLANETARY_ACCENTS.neptune,
    edge: 'right',
    spinSeconds: 195,
    spinDirection: 1,
    mask: 'radial-gradient(circle at 50% 50%, black 47%, rgba(0,0,0,0.78) 57%, transparent 71%)',
  },
};
